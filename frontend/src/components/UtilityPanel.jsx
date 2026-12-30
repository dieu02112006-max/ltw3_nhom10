import { useState } from 'react';
import { navGroups } from '../constants/studySpaces';
import { noteApi } from '../api/noteApi';
import { taskApi } from '../api/taskApi';
import RoomList from './RoomList';
import SoundPanel from './SoundPanel';
import CalendarPanel from './CalendarPanel';
import MediaPanel from './MediaPanel';
import MorePanel from './MorePanel';
import TimerPanel from './TimerPanel';

export default function UtilityPanel({
  activeTool,
  rooms,
  myRooms,
  toolItems,
  session,
  onOpenAuth,
  onClose,
  onCreateRoom,
  onJoinRoom,
  onJoinCode,
  onOpenInvite,
  onOpenProfile,
  onSelectTool,
  onToggleFullscreen,
  fullscreen,
}) {
  const [roomTab, setRoomTab] = useState('public');
  const [roomSearch, setRoomSearch] = useState('');
  const roomResults = (roomTab === 'public' ? rooms : myRooms).filter(room =>
    `${room.name} ${room.space?.name ?? ''}`.toLocaleLowerCase('vi').includes(roomSearch.trim().toLocaleLowerCase('vi')));
  const title = navGroups.flat().find((item) => item.id === activeTool)?.label ?? 'Tools';

  return (
    <section className="floating-panel utility-panel">
      <div className="utility-heading">
        <strong>{title}</strong>
        <button onClick={onClose} aria-label="Close panel">
          ×
        </button>
      </div>

      {activeTool === 'rooms' ? (
        <>
          <div className="room-panel-actions">
            <button className="panel-create" onClick={onCreateRoom}>＋ Tạo phòng</button>
            <button className="panel-create" onClick={onJoinCode}>Nhập mã mời</button>
          </div>
          <div className="room-tabs">
            <button aria-pressed={roomTab === 'public'} onClick={() => setRoomTab('public')}>Công khai</button>
            <button aria-pressed={roomTab === 'mine'} onClick={() => setRoomTab('mine')}>Phòng của tôi</button>
          </div>
          <input className="room-search" value={roomSearch} onChange={event => setRoomSearch(event.target.value)} placeholder="Tìm phòng học…" aria-label="Tìm phòng học" />
          <RoomList rooms={roomResults} onJoin={onJoinRoom} />
        </>
      ) : activeTool === 'tasks' || activeTool === 'notes' ? (
        <ToolItems activeTool={activeTool} items={toolItems} session={session} onOpenAuth={onOpenAuth} />
      ) : activeTool === 'sounds' ? (
        <SoundPanel />
      ) : activeTool === 'timer' ? (
        <TimerPanel />
      ) : activeTool === 'calendar' ? (
        <CalendarPanel session={session} onOpenAuth={onOpenAuth} />
      ) : activeTool === 'media' ? (
        <MediaPanel />
      ) : activeTool === 'more' ? (
        <MorePanel onSelectTool={onSelectTool} onCreateRoom={onCreateRoom} onJoinRoom={onJoinCode}
          onOpenInvite={onOpenInvite} onOpenProfile={onOpenProfile} session={session} onOpenAuth={onOpenAuth} />
      ) : (
        <div className="panel-empty">This tool will be connected soon.</div>
      )}
    </section>
  );
}

function ToolItems({ activeTool, items, session, onOpenAuth }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const isTasks = activeTool === 'tasks';
  const api = isTasks ? taskApi : noteApi;
  const records = items.items;

  async function createRecord(event) {
    event.preventDefault();
    if (!title.trim() || (!isTasks && !description.trim())) return;
    setBusy(true);
    setMessage('');
    try {
      await api.create(isTasks
        ? { title: title.trim(), description: description.trim(), dueDate: dueDate || null }
        : { title: title.trim(), content: description.trim() });
      setTitle('');
      setDescription('');
      setDueDate('');
      await items.refresh();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Không lưu được. Hãy đăng nhập và kiểm tra backend.');
    } finally { setBusy(false); }
  }

  async function changeRecord(item, changes) {
    setMessage('');
    try {
      await api.update(item.id, { ...item, ...changes });
      await items.refresh();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Không cập nhật được nội dung.');
    }
  }

  async function deleteRecord(item) {
    setMessage('');
    try { await api.remove(item.id); await items.refresh(); }
    catch (error) { setMessage(error.response?.data?.message || 'Không xóa được nội dung.'); }
  }

  function beginEdit(item) {
    setEditingId(item.id);
    setEditTitle(item.title || '');
    setEditBody(isTasks ? item.description || '' : item.content || '');
    setEditDueDate(item.dueDate?.slice(0, 16) || '');
  }

  async function saveEdit(event, item) {
    event.preventDefault();
    try {
      const changes = isTasks
        ? { title: editTitle.trim(), description: editBody, dueDate: editDueDate ? `${editDueDate}:00` : item.dueDate, status: item.status }
        : { title: editTitle.trim(), content: editBody };
      await api.update(item.id, changes);
      setEditingId(null);
      await items.refresh();
    } catch (error) { setMessage(error.response?.data?.message || 'Không cập nhật được nội dung.'); }
  }

  return (
    <>
      <div className="utility-subtitle">{isTasks ? 'Công việc của bạn' : 'Ghi chú của bạn'}</div>
      {!session && <button className="tool-login-button" onClick={() => onOpenAuth('login')}>Đăng nhập để đồng bộ {isTasks ? 'công việc' : 'ghi chú'}</button>}
      {session && <form className="tool-create-form" onSubmit={createRecord}>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={isTasks ? 'Tên công việc…' : 'Tiêu đề ghi chú…'} aria-label={isTasks ? 'Tên công việc' : 'Tiêu đề ghi chú'} maxLength={200} required />
        {!isTasks && <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Nội dung ghi chú…" aria-label="Nội dung ghi chú" required />}
        {isTasks && <><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Mô tả (không bắt buộc)" aria-label="Mô tả công việc" /><input type="datetime-local" value={dueDate} onChange={(event) => setDueDate(event.target.value)} aria-label="Thời hạn công việc" /></>}
        <button disabled={busy || !title.trim()}>{busy ? 'Đang lưu…' : '＋ Thêm'}</button>
      </form>}
      {items.error && <div className="panel-empty">{items.error}</div>}
      {message && <div className="tool-action-message" role="alert">{message}</div>}
      {items.loading && <div className="panel-empty">Đang tải dữ liệu…</div>}
      {records.length > 0 ? (
        records.map((item, index) => (
          <div className={`utility-row tool-data-row ${item.status === 'DONE' ? 'tool-data-done' : ''}`} key={item.id ?? index}>
            {editingId === item.id ? <form className="tool-edit-form" onSubmit={(event) => saveEdit(event, item)}><input value={editTitle} onChange={(event) => setEditTitle(event.target.value)} aria-label="Tiêu đề" required maxLength={200} />{isTasks ? <><input value={editBody} onChange={(event) => setEditBody(event.target.value)} aria-label="Mô tả công việc" /><input type="datetime-local" value={editDueDate} onChange={(event) => setEditDueDate(event.target.value)} aria-label="Thời hạn công việc" /></> : <textarea value={editBody} onChange={(event) => setEditBody(event.target.value)} aria-label="Nội dung ghi chú" required />}<div><button type="submit">Lưu</button><button type="button" onClick={() => setEditingId(null)}>Hủy</button></div></form> : <>
            {isTasks && <button className="tool-item-check" onClick={() => changeRecord(item, { status: item.status === 'DONE' ? 'TODO' : 'DONE' })} aria-label={item.status === 'DONE' ? 'Mở lại công việc' : 'Hoàn thành công việc'}>{item.status === 'DONE' ? '✓' : '○'}</button>}
            <span className="tool-item-copy"><strong>{item.title ?? 'Chưa có tiêu đề'}</strong><small>{item.description ?? item.dueDate ?? item.content ?? ''}</small></span>
            <button className="tool-item-edit" onClick={() => beginEdit(item)} aria-label={isTasks ? 'Sửa công việc' : 'Sửa ghi chú'}>✎</button>
            <button className="tool-item-delete" onClick={() => deleteRecord(item)} aria-label={isTasks ? 'Xóa công việc' : 'Xóa ghi chú'}>×</button>
            </>}
          </div>
        ))
      ) : !items.loading && !items.error ? (
        <div className="panel-empty">
          {!session ? 'Đăng nhập để xem dữ liệu trong tài khoản.' : isTasks ? 'Chưa có công việc nào trong tài khoản.' : 'Chưa có ghi chú nào trong tài khoản.'}
        </div>
      ) : null}
    </>
  );
}
