import { useEffect, useRef, useState } from 'react';
import { pomodoroApi } from '../api/pomodoroApi';
import { getApiData } from '../constants/studySpaces';

const TIMER_LENGTHS = {
  Pomodoro: 25 * 60,
  'Short Break': 5 * 60,
  'Long Break': 15 * 60,
};

export function formatClock(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

export function usePomodoroTimer(onComplete, authenticated = false) {
  const [mode, setMode] = useState('Pomodoro');
  const [lengths, setLengths] = useState(TIMER_LENGTHS);
  const [seconds, setSeconds] = useState(TIMER_LENGTHS.Pomodoro);
  const [isRunning, setIsRunning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [autoCycle, setAutoCycle] = useState(false);
  const [focusRounds, setFocusRounds] = useState(0);
  const activeSession = useRef(null);
  const completedSession = useRef(null);
  const startPending = useRef(false);

  useEffect(() => {
    if (!authenticated) return undefined;
    let current = true;
    pomodoroApi.settings().then((response) => {
      if (!current) return;
      const settings = getApiData(response);
      const next = { Pomodoro: (settings.focusMinutes || 25) * 60, 'Short Break': (settings.breakMinutes || 5) * 60, 'Long Break': 15 * 60 };
      setLengths(next);
      setSeconds((remaining) => remaining === TIMER_LENGTHS.Pomodoro ? next.Pomodoro : remaining);
      setSyncError('');
    }).catch(() => {
      if (current) setSyncError('Không tải được cài đặt tài khoản; đồng hồ đang dùng thời lượng mặc định.');
    });
    return () => { current = false; };
  }, [authenticated]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = window.setInterval(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || seconds !== 0) return;

    setIsRunning(false);
    if (mode === 'Pomodoro' && activeSession.current && completedSession.current !== activeSession.current) {
      const sessionId = activeSession.current;
      completedSession.current = sessionId;
      pomodoroApi.complete(sessionId)
        .then(() => {
          if (activeSession.current !== sessionId) return;
          activeSession.current = null;
          setSyncError('');
        })
        .catch(() => {
          if (activeSession.current !== sessionId) return;
          completedSession.current = null;
          setSyncError('Phiên đã kết thúc nhưng chưa đồng bộ được. Bạn có thể thử lưu lại.');
        });
    }
    if (mode === 'Pomodoro') {
      const nextRound = (focusRounds + 1) % 4;
      setFocusRounds(nextRound);
      if (autoCycle) {
        const nextMode = nextRound === 0 ? 'Long Break' : 'Short Break';
        setMode(nextMode);
        setSeconds(lengths[nextMode]);
      }
    } else if (autoCycle) {
      setMode('Pomodoro');
      setSeconds(lengths.Pomodoro);
    }
    onComplete(mode);
  }, [autoCycle, focusRounds, isRunning, lengths, mode, onComplete, seconds]);

  const selectMode = (nextMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSeconds(lengths[nextMode]);
    activeSession.current = null;
  };

  const startOrPause = async () => {
    if (isRunning) { setIsRunning(false); return; }
    if (startPending.current) return;
    if (seconds === 0) setSeconds(lengths[mode]);
    startPending.current = true;
    setIsStarting(true);
    if (mode === 'Pomodoro' && authenticated && !activeSession.current) {
      try {
        const response = await pomodoroApi.start();
        activeSession.current = getApiData(response).id;
        setSyncError('');
      } catch {
        setSyncError('Không tạo được phiên trên tài khoản; đồng hồ vẫn chạy trên thiết bị.');
      }
    }
    startPending.current = false;
    setIsStarting(false);
    setIsRunning(true);
  };

  const reset = () => {
    setIsRunning(false);
    setSeconds(lengths[mode]);
    activeSession.current = null;
    completedSession.current = null;
    setSyncError('');
  };

  const retrySync = async () => {
    const sessionId = activeSession.current;
    if (!sessionId || seconds !== 0) return;
    try {
      await pomodoroApi.complete(sessionId);
      activeSession.current = null;
      completedSession.current = sessionId;
      setSyncError('');
    } catch {
      setSyncError('Vẫn chưa đồng bộ được phiên. Kiểm tra kết nối rồi thử lại.');
    }
  };

  const toggleAutoCycle = () => setAutoCycle((enabled) => !enabled);

  const saveSettings = async (focusMinutes, breakMinutes) => {
    const next = { Pomodoro: focusMinutes * 60, 'Short Break': breakMinutes * 60, 'Long Break': 15 * 60 };
    if (authenticated) await pomodoroApi.saveSettings({ focusMinutes, breakMinutes });
    setLengths(next);
    setSeconds((remaining) => remaining === lengths[mode] ? next[mode] : remaining);
    setSyncError('');
  };

  return {
    mode,
    seconds,
    isRunning,
    isStarting,
    syncError,
    retrySync,
    autoCycle,
    focusRounds,
    toggleAutoCycle,
    selectMode,
    startOrPause,
    reset,
    lengths,
    saveSettings,
  };
}
