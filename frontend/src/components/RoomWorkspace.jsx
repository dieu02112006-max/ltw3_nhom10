import { useEffect, useRef, useState } from 'react';
import { useRoomConnection } from '../hooks/useRoomConnection';

export default function RoomWorkspace({ room, spaces, userId, busy, minimized, onClose, onExit, onUpdate }) {
  const { status, messages, online, historyError, send, pomodoro, sendPomodoro } = useRoomConnection(room.id);
  const [draft, setDraft] = useState('');
  const [settings, setSettings] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [name, setName] = useState(room.name);
  const [type, setType] = useState(room.type);
  const [capacity, setCapacity] = useState(room.maxMembers);
  const [spaceId, setSpaceId] = useState(room.space?.id ?? '');
  const [copied, setCopied] = useState(false);
  const messageList = useRef(null);
  const followMessages = useRef(true);
  const owner = String(room.ownerId) === String(userId);

  useEffect(() => {
    if (messageList.current && followMessages.current) messageList.current.scrollTop = messageList.current.scrollHeight;
  }, [messages, minimized, settings]);

  function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (content && send(content)) setDraft('');
  }

  async function save(event) {
    event.preventDefault();
    if (await onUpdate('settings', { name: name.trim(), type, maxMembers: Number(capacity), spaceId: spaceId ? Number(spaceId) : null })) setSettings(false);
  }

  async function copyCode() {
    try { await navigator.clipboard.writeText(room.inviteCode); setCopied(true); }
    catch { setCopied(false); }
  }

  if (minimized) return null;

  return (
    <div className="modal-shade room-workspace-shade">
      <section className="room-modal room-workspace" role="dialog" aria-modal="true" aria-label="Phòng học">
        <button className="modal-close" onClick={onClose} aria-label="Thu nhỏ phòng">×</button>
        <span className="modal-eyebrow">PHÒNG HỌC · {room.type === 'PRIVATE' ? 'RIÊNG TƯ' : 'CÔNG KHAI'}</span>
        <h2>{room.name}</h2>
        <p>{room.space?.name ?? 'Không gian chung'} · {room.memberCount}/{room.maxMembers} thành viên</p>
        <div className="room-workspace-actions">
          <button onClick={() => setSettings(false)} aria-pressed={!settings}>Trò chuyện</button>
          {owner && <button onClick={() => setSettings(true)} aria-pressed={settings}>Cài đặt phòng</button>}
        </div>
        {settings ? (
          <div className="room-settings">
            <form onSubmit={save}>
              <label>Tên phòng<input required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>
              <label>Chế độ<select value={type} onChange={e => setType(e.target.value)}><option value="PUBLIC">Công khai</option><option value="PRIVATE">Riêng tư</option></select></label>
              <label>Không gian<select value={spaceId} onChange={e => setSpaceId(e.target.value)}><option value="">Không gian chung</option>{spaces.map(space => <option key={space.id} value={space.id}>{space.name}</option>)}</select></label>
              <label>Số thành viên tối đa<input required type="number" min={Math.max(2, room.memberCount)} max="100" value={capacity} onChange={e => setCapacity(e.target.value)} /></label>
              <button className="modal-submit" disabled={busy || !name.trim()}>Lưu thay đổi</button>
            </form>
            <label>Mã mời</label>
            <div className="room-invite-code"><strong>{room.inviteCode}</strong><button onClick={copyCode}>{copied ? 'Đã sao chép' : 'Sao chép'}</button></div>
            <button className="room-secondary" disabled={busy} onClick={async () => { setCopied(false); await onUpdate('invite'); }}>Đổi mã mời</button>
          </div>
        ) : (
          <>
            <div className="room-connection-status"><span className={status === 'connected' ? 'room-online' : ''}>●</span> {status === 'connected' ? `Đã kết nối · ${online.length} đang online` : status === 'connecting' ? 'Đang kết nối…' : status === 'unavailable' ? 'Phòng đã đóng hoặc bạn không còn quyền truy cập.' : 'Mất kết nối, đang thử lại…'}</div>
            <SharedTimer state={pomodoro} connected={status === 'connected'} onAction={sendPomodoro} />
            {historyError && <small role="alert">{historyError}</small>}
            <div className="room-messages" ref={messageList} aria-live="polite" onScroll={event => {
              const list = event.currentTarget;
              followMessages.current = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
            }}>
              {messages.length === 0 && <small>Chưa có tin nhắn.</small>}
              {messages.map(message => <div key={message.id} className={String(message.userId) === String(userId) ? 'room-message own' : 'room-message'}>
                <small>{String(message.userId) === String(userId) ? 'Bạn' : message.senderName} · {new Date(message.sentAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</small>
                <span>{message.content}</span>
              </div>)}
            </div>
            <form className="room-message-form" onSubmit={sendMessage}>
              <input aria-label="Tin nhắn" placeholder="Nhập tin nhắn…" maxLength={500} value={draft} onChange={e => setDraft(e.target.value)} />
              <button disabled={status !== 'connected' || !draft.trim()}>Gửi</button>
            </form>
          </>
        )}
        {confirm ? <div className="room-confirm" role="alert">
          <span>{confirm === 'close' ? 'Đóng phòng cho tất cả thành viên?' : 'Rời phòng học này?'}</span>
          <button disabled={busy} onClick={() => onExit(confirm)}>Xác nhận</button>
          <button onClick={() => setConfirm('')}>Hủy</button>
        </div> : <div className="room-workspace-actions">
          <button onClick={() => setConfirm(owner ? 'close' : 'leave')}>{owner ? 'Đóng phòng' : 'Rời phòng'}</button>
          <button onClick={onClose}>Về không gian học</button>
        </div>}
      </section>
    </div>
  );
}

function SharedTimer({ state, connected, onAction }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!state?.running) return;
    const interval = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(interval);
  }, [state?.running]);
  if (!state) return <div className="room-connection-status">Đang đồng bộ Pomodoro…</div>;
  const seconds = Math.max(0, state.running && state.endsAt
    ? Math.ceil((new Date(state.endsAt).getTime() - now) / 1000) : state.remainingSeconds);
  const phase = { FOCUS: 'Tập trung', SHORT_BREAK: 'Nghỉ ngắn', LONG_BREAK: 'Nghỉ dài' }[state.phase];
  return <div className="room-shared-timer">
    <strong>{phase} · {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</strong>
    <div className="room-workspace-actions">
      <button disabled={!connected} onClick={() => onAction(state.running ? 'PAUSE' : 'RESUME')}>{state.running ? 'Tạm dừng' : 'Bắt đầu'}</button>
      <button disabled={!connected} onClick={() => onAction('RESET')}>Đặt lại</button>
      <select aria-label="Chọn giai đoạn Pomodoro" disabled={!connected} value={state.phase} onChange={e => onAction(e.target.value)}>
        <option value="FOCUS">Tập trung</option><option value="SHORT_BREAK">Nghỉ ngắn</option><option value="LONG_BREAK">Nghỉ dài</option>
      </select>
    </div>
    <small>Phiên tập trung được ghi cho người bắt đầu.</small>
  </div>;
}
