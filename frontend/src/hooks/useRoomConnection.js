import { useCallback, useEffect, useRef, useState } from 'react';
import { roomApi } from '../api/roomApi';
import { getApiData } from '../constants/studySpaces';

function socketUrl() {
  const api = new URL(import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api', window.location.href);
  api.protocol = api.protocol === 'https:' ? 'wss:' : 'ws:';
  api.pathname = '/ws';
  api.search = '';
  api.searchParams.set('access_token', localStorage.getItem('vs-token') || '');
  return api.toString();
}

function frame(command, headers = {}, body = '') {
  return command + '\n' + Object.entries(headers).map(([key, value]) => key + ':' + value).join('\n') + '\n\n' + body + '\0';
}

function mergeMessages(previous, incoming) {
  const byId = new Map([...previous, ...incoming].map(message => [message.id, message]));
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export function useRoomConnection(roomId) {
  const socket = useRef(null);
  const [status, setStatus] = useState('connecting');
  const [messages, setMessages] = useState([]);
  const [online, setOnline] = useState([]);
  const [pomodoro, setPomodoro] = useState(null);
  const [historyError, setHistoryError] = useState('');

  useEffect(() => {
    if (!roomId) return;
    let active = true;
    let retry;
    let attempts = 0;
    setMessages([]);
    setOnline([]);
    setPomodoro(null);
    setHistoryError('');

    async function connect() {
      if (!active) return;
      setStatus('connecting');
      try {
        await roomApi.get(roomId);
      } catch (error) {
        if (!active) return;
        if ([401, 403, 404].includes(error.response?.status)) {
          setStatus('unavailable');
          return;
        }
        setStatus('disconnected');
        retry = window.setTimeout(connect, Math.min(15000, 1000 * 2 ** attempts++));
        return;
      }
      if (!active) return;
      const ws = new WebSocket(socketUrl(), ['v12.stomp']);
      socket.current = ws;
      let buffer = '';
      ws.onopen = () => ws.send(frame('CONNECT', { 'accept-version': '1.2', host: 'localhost', 'heart-beat': '0,0' }));
      ws.onmessage = async event => {
        if (!active) return;
        buffer += event.data;
        let end;
        while ((end = buffer.indexOf('\0')) !== -1) {
          const raw = buffer.slice(0, end).replace(/^\n+/, '');
          buffer = buffer.slice(end + 1);
          const separator = raw.indexOf('\n\n');
          if (separator < 0) continue;
          const command = raw.slice(0, raw.indexOf('\n'));
          const body = raw.slice(separator + 2);
          if (command === 'CONNECTED') {
            attempts = 0;
            setStatus('connected');
            ws.send(frame('SUBSCRIBE', { id: 'chat', destination: `/topic/rooms/${roomId}/chat` }));
            ws.send(frame('SUBSCRIBE', { id: 'presence', destination: `/topic/rooms/${roomId}/presence` }));
            ws.send(frame('SUBSCRIBE', { id: 'pomodoro', destination: `/topic/rooms/${roomId}/pomodoro` }));
            ws.send(frame('SEND', { destination: `/app/rooms/${roomId}/presence` }));
            ws.send(frame('SEND', { destination: `/app/rooms/${roomId}/pomodoro`, 'content-type': 'application/json' }, JSON.stringify({ action: 'SYNC' })));
            try {
              const response = await roomApi.history(roomId);
              if (active) { setMessages(old => mergeMessages(old, getApiData(response))); setHistoryError(''); }
            } catch {
              if (active) setHistoryError('Không tải được lịch sử trò chuyện.');
            }
          } else if (command === 'MESSAGE') {
            try {
              const data = JSON.parse(body);
              if (Array.isArray(data.users)) setOnline(data.users);
              else if (data.phase) setPomodoro(data);
              else if (data.id != null) setMessages(old => mergeMessages(old, [data]));
            } catch { /* Ignore malformed messages. */ }
          } else if (command === 'ERROR') {
            ws.close();
          }
        }
      };
      ws.onclose = () => {
        if (!active) return;
        setStatus('disconnected');
        setOnline([]);
        retry = window.setTimeout(connect, Math.min(15000, 1000 * 2 ** attempts++));
      };
      ws.onerror = () => ws.close();
    }
    connect();
    return () => {
      active = false;
      window.clearTimeout(retry);
      const ws = socket.current;
      socket.current = null;
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(frame('SEND', { destination: `/app/rooms/${roomId}/presence/leave` }));
        ws.close();
      } else if (ws?.readyState === WebSocket.CONNECTING) ws.close();
    };
  }, [roomId]);

  const send = useCallback(content => {
    if (socket.current?.readyState !== WebSocket.OPEN || status !== 'connected') return false;
    socket.current.send(frame('SEND', { destination: `/app/rooms/${roomId}/chat`, 'content-type': 'application/json' }, JSON.stringify({ content })));
    return true;
  }, [roomId, status]);
  const sendPomodoro = useCallback(action => {
    if (socket.current?.readyState !== WebSocket.OPEN || status !== 'connected') return;
    socket.current.send(frame('SEND', { destination: `/app/rooms/${roomId}/pomodoro`, 'content-type': 'application/json' }, JSON.stringify({ action })));
  }, [roomId, status]);
  return { status, messages, online, historyError, send, pomodoro, sendPomodoro };
}
