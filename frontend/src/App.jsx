import { useCallback, useMemo, useState } from 'react';
import ChatPanel from './components/ChatPanel';
import RoomModal from './components/RoomModal';
import SpacesPanel from './components/SpacesPanel';
import TimerWidget from './components/TimerWidget';
import Toast from './components/Toast';
import ToolRail from './components/ToolRail';
import TopBar from './components/TopBar';
import UtilityPanel from './components/UtilityPanel';
import { getSpaceArt, getSpacePhoto, navGroups } from './constants/studySpaces';
import { usePomodoroTimer } from './hooks/usePomodoroTimer';
import { useStudyData, useToolItems } from './hooks/useStudyData';
import { roomApi } from './api/roomApi';

export default function App() {
  const [activeTool, setActiveTool] = useState('spaces');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [panelTab, setPanelTab] = useState('Videos');
  const [chatOpen, setChatOpen] = useState(false);
  const [modal, setModal] = useState('');
  const [notice, setNotice] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('PUBLIC');
  const [roomSpaceId, setRoomSpaceId] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);

  const notify = useCallback((message) => {
    setNotice(message);
    window.clearTimeout(notify.timeoutId);
    notify.timeoutId = window.setTimeout(() => setNotice(''), 3200);
  }, []);

  const {
    activeSpace,
    categories,
    favoriteIds,
    favorites,
    loading,
    rooms,
    setActiveSpace,
    spaces,
    toggleFavorite,
    loadData,
  } = useStudyData(notify);

  const toolItems = useToolItems(activeTool);
  const handleTimerComplete = useCallback(
    () => notify('Phiên tập trung hoàn tất. Nghỉ một chút nhé!'),
    [notify],
  );
  const timer = usePomodoroTimer(handleTimerComplete);

  const visibleSpaces = useMemo(() => {
    const source = panelTab === 'Favorites' ? favorites : spaces;
    const searchTerm = search.trim().toLocaleLowerCase('vi');

    return source.filter((space) => {
      const matchesCategory = category === 'All' || space.category === category;
      const text = `${space.name} ${space.category} ${space.description ?? ''}`
        .toLocaleLowerCase('vi');

      return matchesCategory && text.includes(searchTerm);
    });
  }, [category, favorites, panelTab, search, spaces]);

  const visibleRooms = useMemo(() => {
    const searchTerm = search.trim().toLocaleLowerCase('vi');

    return rooms.filter((room) => {
      const text = `${room.name} ${room.space?.name ?? ''}`.toLocaleLowerCase('vi');
      return text.includes(searchTerm);
    });
  }, [rooms, search]);

  const selectTool = (tool) => {
    setActiveTool(tool);

    if (tool === 'rooms') setModal('join');

    if (tool === 'timer') {
      document.querySelector('.timer-widget')?.classList.add('widget-pulse');
    }

    const upcomingTools = ['sounds', 'calendar', 'media', 'more'];
    if (upcomingTools.includes(tool)) {
      const label = navGroups.flat().find((item) => item.id === tool)?.label ?? 'Tool';
      notify(`${label} sẽ được kết nối trong phiên bản tiếp theo.`);
    }
  };

  const openJoinModal = (room) => {
    setInviteCode(room?.inviteCode ?? '');
    setModal('join');
  };

  const createRoom = async (event) => {
    event.preventDefault();
    setBusy(true);

    try {
      await roomApi.create({
        name: roomName,
        type: roomType,
        spaceId: roomSpaceId ? Number(roomSpaceId) : activeSpace?.id ?? null,
        maxMembers: 8,
      });

      setModal('');
      setRoomName('');
      await loadData();
      notify('Study room created.');
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Đăng nhập để tạo phòng học.'
        : 'Không tạo được phòng học. Kiểm tra API.';
      notify(message);
    } finally {
      setBusy(false);
    }
  };

  const joinRoom = async (event) => {
    event.preventDefault();
    setBusy(true);

    try {
      await roomApi.join(inviteCode);
      setModal('');
      setInviteCode('');
      await loadData();
      notify('Đã tham gia phòng học.');
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Đăng nhập để tham gia phòng học.'
        : 'Mã phòng chưa đúng hoặc phòng đã đóng.';
      notify(message);
    } finally {
      setBusy(false);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setFullscreen(true);
      } else {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      notify('Trình duyệt không hỗ trợ toàn màn hình.');
    }
  };

  const selectedCategoryLabel = getSpaceArt(activeSpace).label;

  return (
    <main
      className="lifeat-shell"
      style={{ '--scene-image': `url("${getSpacePhoto(activeSpace, 1800)}")` }}
    >
      <div className="scene-overlay" />

      <TopBar
        fullscreen={fullscreen}
        onOpenInvite={() => openJoinModal()}
        onSelectTool={selectTool}
        onToggleFullscreen={toggleFullscreen}
        onToast={notify}
      />

      <ToolRail activeTool={activeTool} onSelectTool={selectTool} />

      {activeTool === 'spaces' && (
        <SpacesPanel
          activeSpace={activeSpace}
          categories={categories}
          favoriteIds={favoriteIds}
          loading={loading}
          panelTab={panelTab}
          search={search}
          spaces={visibleSpaces}
          selectedCategory={category}
          onClose={() => setActiveTool('')}
          onSelectCategory={setCategory}
          onSelectSpace={setActiveSpace}
          onSetPanelTab={setPanelTab}
          onSearch={setSearch}
          onToggleFavorite={toggleFavorite}
          onToast={notify}
        />
      )}

      {activeTool && !['spaces', 'timer'].includes(activeTool) && (
        <UtilityPanel
          activeTool={activeTool}
          rooms={visibleRooms}
          toolItems={toolItems}
          onClose={() => setActiveTool('spaces')}
          onCreateRoom={() => setModal('create')}
          onJoinRoom={openJoinModal}
        />
      )}

      <TimerWidget
        mode={timer.mode}
        seconds={timer.seconds}
        isRunning={timer.isRunning}
        onReset={timer.reset}
        onSelectMode={timer.selectMode}
        onStartOrPause={timer.startOrPause}
      />

      <div className="scene-status">
        <span className="scene-live-dot" />
        {activeSpace?.name ?? 'Choose a space'}
        <span>·</span>
        {selectedCategoryLabel ?? 'Focus mode'}
      </div>

      <button
        className="chat-fab"
        onClick={() => setChatOpen((open) => !open)}
        aria-label="Open chat"
      >
        {chatOpen ? '×' : '▢'}
        <span className="chat-online">{rooms.length || ''}</span>
      </button>

      {chatOpen && (
        <ChatPanel
          rooms={rooms}
          onClose={() => setChatOpen(false)}
          onCreateRoom={() => setModal('create')}
          onJoinRoom={openJoinModal}
        />
      )}

      {modal && (
        <RoomModal
          modal={modal}
          busy={busy}
          inviteCode={inviteCode}
          roomName={roomName}
          roomType={roomType}
          roomSpaceId={roomSpaceId}
          spaces={spaces}
          onClose={() => setModal('')}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          onInviteCodeChange={setInviteCode}
          onRoomNameChange={setRoomName}
          onRoomTypeChange={setRoomType}
          onRoomSpaceChange={setRoomSpaceId}
        />
      )}

      <Toast message={notice} />
    </main>
  );
import { useEffect, useState } from 'react';
import AuthPage from './pages/AuthPage.jsx';
import { authApi } from './api/authApi.js';
import { taskApi } from './api/taskApi.js';
import { noteApi } from './api/noteApi.js';
import { pomodoroApi } from './api/pomodoroApi.js';
import { statsApi } from './api/statsApi.js';
const scenes = [
  { name: 'Thư viện yên tĩnh', image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=85', tag: 'YÊN TĨNH', icon: '⌕' },
  { name: 'Chiều bên cửa sổ', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85', tag: 'THƯ GIÃN', icon: '☼' },
  { name: 'Góc học ấm áp', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85', tag: 'TẬP TRUNG', icon: '⌂' },
];
const menu = [{ icon: '⌂', label: 'Tổng quan' }, { icon: '▦', label: 'Không gian' }, { icon: '◷', label: 'Phòng học' }, { icon: '▤', label: 'Thống kê' }];

function Dashboard({ user, onLogout }) {
  const [active, setActive] = useState('Tổng quan');
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState('');
  const [noteId, setNoteId] = useState(null);
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [weekMinutes, setWeekMinutes] = useState(0);
  const [liveSessionSeconds, setLiveSessionSeconds] = useState(0);
  const [selectedScene, setSelectedScene] = useState(0);
  const [sound, setSound] = useState(false);
  const [toast, setToast] = useState('');
  const [roomModal, setRoomModal] = useState(false);

  const refreshWeekStats = async () => {
    const to = new Date(); const from = new Date(); from.setDate(to.getDate() - 6);
    const dateString = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
    const response = await statsApi.summary({ from: dateString(from), to: dateString(to) });
    setWeekMinutes(response.data?.totalFocusMinutes || 0);
  };

  useEffect(() => {
    let cancelled = false;
    taskApi.list().then(response => {
      if (!cancelled) setTasks((response.data || []).map(task => ({ id: task.id, text: task.title, done: task.status === 'DONE', time: task.dueDate ? new Date(task.dueDate).toLocaleDateString('vi-VN') : 'Hôm nay' })));
    }).catch(() => { if (!cancelled) setToast('Không tải được công việc từ productivity-service.'); });
    noteApi.list().then(response => {
      if (cancelled) return;
      const first = response.data?.[0];
      setNoteId(first?.id ?? null);
      setNotes(first?.content || '');
      setNotesLoaded(true);
    }).catch(() => { if (!cancelled) { setNotesLoaded(true); setToast('Không tải được ghi chú từ productivity-service.'); } });
    pomodoroApi.settings().then(response => {
      if (cancelled || !response.data) return;
      setFocusMinutes(response.data.focusMinutes); setBreakMinutes(response.data.breakMinutes); setSeconds(response.data.focusMinutes * 60);
    }).catch(() => { if (!cancelled) setToast('Không tải được cấu hình Pomodoro.'); });
    refreshWeekStats().catch(() => { if (!cancelled) setToast('Không tải được thống kê học tập.'); });
    return () => { cancelled = true; };
  }, [user.id]);
  useEffect(() => {
    if (!notesLoaded) return;
    const timer = setTimeout(async () => {
      if (!notes.trim()) return;
      try {
        const response = noteId
          ? await noteApi.update(noteId, { content: notes })
          : await noteApi.create({ title: 'Ghi chú nhanh', content: notes });
        if (!noteId && response.data?.id) setNoteId(response.data.id);
      } catch { setToast('Không lưu được ghi chú. Hãy kiểm tra productivity-service.'); }
    }, 700);
    return () => clearTimeout(timer);
  }, [notes, noteId, notesLoaded]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setLiveSessionSeconds(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    const timer = setInterval(() => refreshWeekStats().catch(() => {}), 30_000);
    return () => clearInterval(timer);
  }, [user.id]);
  useEffect(() => {
    if (!running || seconds !== 0) return;
    setRunning(false);
    const completedId = sessionId;
    setSessionId(null);
    if (completedId) pomodoroApi.complete(completedId).then(() => { setLiveSessionSeconds(0); setToast('Hoàn thành phiên tập trung!'); return refreshWeekStats(); }).catch(() => setToast('Phiên đã hết giờ nhưng chưa lưu được.'));
    setSeconds(focusMinutes * 60);
  }, [running, seconds, sessionId, focusMinutes]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const addTask = async (event) => {
    event.preventDefault();
    if (!newTask.trim()) return;
    try {
      const response = await taskApi.create({ title: newTask.trim(), description: '', dueDate: null });
      const task = response.data;
      setTasks([{ id: task.id, text: task.title, done: task.status === 'DONE', time: 'Hôm nay' }, ...tasks]);
      setNewTask('');
    } catch { setToast('Không lưu được công việc. Hãy kiểm tra productivity-service.'); }
  };
  const toggleTask = async (id) => {
    const current = tasks.find(task => task.id === id);
    if (!current) return;
    try {
      await taskApi.update(id, { status: current.done ? 'TODO' : 'DONE' });
      setTasks(items => items.map(task => task.id === id ? { ...task, done: !task.done } : task));
    } catch (error) { setToast(error.response?.data?.message || 'Không cập nhật được công việc.'); }
  };
  const toggleTimer = async () => {
    if (running) { setRunning(false); return; }
    if (sessionId) { setRunning(true); return; }
    try {
      const response = await pomodoroApi.start({ focusMinutes, breakMinutes });
      setLiveSessionSeconds(0);
      setSessionId(response.data?.id ?? null);
      setRunning(true);
    } catch { setToast('Không bắt đầu được phiên Pomodoro. Hãy kiểm tra productivity-service.'); }
  };
  const completeCount = tasks.filter(task => task.done).length;
  const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#home" onClick={() => setActive('Tổng quan')}><span className="brand-mark">s</span><span>still<span className="brand-light">space</span><small>YOUR STUDY SANCTUARY</small></span></a>
      <div className="side-label">KHÔNG GIAN CỦA BẠN</div>
      <nav>{menu.map(item => <button key={item.label} className={`nav-item ${active === item.label ? 'selected' : ''}`} onClick={() => setActive(item.label)}><span className="nav-icon">{item.icon}</span>{item.label}{item.label === 'Phòng học' && <span className="nav-count">2</span>}</button>)}</nav>
      <div className="side-divider" />
      <div className="side-label">GẦN ĐÂY</div>
      <button className="recent-room" onClick={() => setToast('Đang mở phòng Góc nhỏ của An')}><span className="room-thumb room-one">☕</span><span>Góc nhỏ của An<small><i className="online-dot" /> 3 người đang học</small></span></button>
      <button className="recent-room" onClick={() => setToast('Đang mở phòng Thư viện đêm')}><span className="room-thumb room-two">☾</span><span>Thư viện đêm<small><i className="online-dot" /> 5 người đang học</small></span></button>
      <button className="create-room" onClick={() => setRoomModal(true)}><span>＋</span> Tạo phòng mới</button>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-spark">✳</span><strong>Một chút động lực?</strong><p>Tiến bộ nhỏ hôm nay sẽ tạo nên thay đổi lớn ngày mai.</p><button onClick={() => setToast('Bạn đang làm rất tốt. Cứ tiếp tục nhé!')}>Đọc lời nhắn <span>↗</span></button></div><button className="profile" onClick={onLogout}><span className="avatar">{(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}</span><span><strong>{user.displayName || user.email}</strong><small>Đăng xuất</small></span><span className="dots">↪</span></button></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Không gian của bạn <span>/</span> <strong>{active}</strong></div><div className="top-actions"><button className="icon-button" aria-label="Thông báo" onClick={() => setToast('Bạn đã cập nhật mọi thứ ✨')}>♧<i /></button><span className="top-divider" /><button className="avatar mini">{(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}</button></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="date-label"><span>THỨ TƯ</span><i /> 09 THÁNG 12, 2026</div><h1>Chào buổi sáng, {user.displayName || 'bạn'} <span className="wave">✳</span></h1><p>Một ngày mới, một cơ hội mới để tiến gần hơn đến mục tiêu của bạn.</p></div><div className="streak"><span className="streak-icon">◷</span><span><small>TẬP TRUNG 7 NGÀY</small><strong>{weekMinutes + Math.floor(liveSessionSeconds / 60)} <em>phút</em></strong></span><span className="streak-arrow">↗</span></div></section>

        <section className="focus-card"><div className="focus-copy"><div className="section-kicker light-kicker"><span className="live-dot" /> PHIÊN TẬP TRUNG</div><h2>Thời gian cho<br />điều quan trọng.</h2><p>Tập trung vào một việc, nghỉ ngơi khi cần.</p><button className="focus-start" onClick={toggleTimer}>{running ? 'Tạm dừng' : 'Bắt đầu tập trung'} <span>{running ? 'Ⅱ' : '→'}</span></button><div className="focus-meta"><span>◷ &nbsp;{focusMinutes} phút tập trung</span><span>☕ &nbsp;{breakMinutes} phút nghỉ</span></div></div><div className="timer-area"><div className="timer-ring"><div className="timer-inner"><span>{time}</span><small>{running ? 'ĐANG TẬP TRUNG' : 'SẴN SÀNG BẮT ĐẦU'}</small></div></div><div className="timer-controls"><button onClick={() => { setRunning(false); setSessionId(null); setLiveSessionSeconds(0); setSeconds(focusMinutes * 60); }}>↺</button><span>Chu kỳ 1 / 4</span><button onClick={() => { const next = Math.min(120, focusMinutes + 5); setFocusMinutes(next); setSeconds(next * 60); pomodoroApi.saveSettings({ focusMinutes: next, breakMinutes }); }}>＋</button></div></div><div className="focus-decoration deco-one"/><div className="focus-decoration deco-two"/></section>

        <section className="section-block spaces-section"><div className="section-heading"><div><div className="section-kicker">TÌM NHỊP ĐIỆU CỦA BẠN</div><h2>Chọn không gian</h2></div><button className="text-link" onClick={() => setActive('Không gian')}>Khám phá tất cả <span>→</span></button></div><div className="scene-grid">{scenes.map((scene, i) => <button key={scene.name} className={`scene-card ${selectedScene === i ? 'scene-selected' : ''}`} style={{ backgroundImage: `linear-gradient(180deg, rgba(16,30,28,.02) 20%, rgba(12,27,25,.75) 100%), url("${scene.image}")` }} onClick={() => { setSelectedScene(i); setToast(`Đã chọn ${scene.name}`); }}><span className="scene-tag">{scene.tag}</span><span className="scene-info"><span><strong>{scene.name}</strong><small>{scene.icon} &nbsp; Không gian cá nhân</small></span><span className="scene-arrow">↗</span></span>{selectedScene === i && <span className="scene-check">✓</span>}</button>)}</div></section>

        <div className="lower-grid"><section className="panel task-panel"><div className="panel-heading"><div><div className="section-kicker">TỪNG BƯỚC NHỎ</div><h2>Việc cần làm <span className="task-number">{tasks.length}</span></h2></div><button className="more-button" onClick={() => setToast(`${completeCount}/${tasks.length} việc đã hoàn thành`)}>···</button></div><form className="add-task" onSubmit={addTask}><span>＋</span><input value={newTask} onChange={event => setNewTask(event.target.value)} placeholder="Thêm một việc cần làm..." /><button aria-label="Thêm việc">↵</button></form><div className="task-list">{tasks.map(task => <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}><button className="task-check" onClick={() => toggleTask(task.id)} aria-label="Đánh dấu hoàn thành">{task.done && '✓'}</button><span className="task-text">{task.text}</span><span className="task-time">{task.time}</span></div>)}</div><button className="panel-link" onClick={() => setToast('Danh sách việc cần làm đã được lưu')}>Xem tất cả công việc <span>→</span></button></section>

        <section className="panel note-panel"><div className="panel-heading"><div><div className="section-kicker">GHI LẠI Ý TƯỞNG</div><h2>Góc ghi chú</h2></div><button className="more-button" onClick={() => setToast('Ghi chú được lưu tự động')}>↗</button></div><div className="note-paper"><div className="note-date">THỨ HAI · 09 THÁNG 12</div><textarea value={notes} onChange={event => setNotes(event.target.value)} aria-label="Nội dung ghi chú" /><div className="note-footer"><span>✎ &nbsp;Lưu tự động</span><span>↗</span></div></div><button className="panel-link" onClick={() => setToast('Mở toàn bộ ghi chú')}>Mở sổ ghi chú <span>→</span></button></section></div>

        <section className="room-banner"><div className="room-banner-icon">◉</div><div><div className="section-kicker">HỌC CÙNG NHAU, XA MÀ GẦN</div><h2>Không cần học một mình.</h2><p>Ghé thăm phòng chung và gặp những người cũng đang tập trung.</p></div><div className="member-stack"><span className="face face-a">M</span><span className="face face-b">L</span><span className="face face-c">H</span><span className="face face-d">+8</span><small>đang học ngay lúc này</small></div><button onClick={() => setActive('Phòng học')}>Tìm phòng học <span>→</span></button></section>
        <footer><span>stillspace © 2026</span><span>Chậm lại một chút. Tập trung vào điều quan trọng.</span><button onClick={() => setSound(!sound)}>{sound ? '♫ Âm thanh bật' : '♬ Âm thanh tắt'}</button></footer>
      </div>
    </main>
    {toast && <div className="toast"><span>✳</span>{toast}</div>}
    {roomModal && <div className="modal-backdrop" onClick={() => setRoomModal(false)}><div className="room-modal" onClick={event => event.stopPropagation()}><button className="modal-close" onClick={() => setRoomModal(false)}>×</button><div className="section-kicker">KHÔNG GIAN CHUNG</div><h2>Tạo phòng học mới</h2><p>Mời bạn bè cùng bước vào một nhịp học tập thật dễ chịu.</p><label>Tên phòng<input defaultValue="Góc học tập của An" /></label><label>Loại phòng<select><option>Riêng tư · Chỉ người có mã mời</option><option>Công khai · Mọi người đều có thể tham gia</option></select></label><button className="modal-submit" onClick={() => { setRoomModal(false); setToast('Phòng học của bạn đã sẵn sàng!'); }}>Tạo phòng học <span>→</span></button></div></div>}
  </div>;
}

export default function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('vs-user') || 'null'); } catch { return null; }
  });
  useEffect(() => {
    const expired = () => setSession(null);
    window.addEventListener('vs-session-expired', expired);
    return () => window.removeEventListener('vs-session-expired', expired);
  }, []);
  function login(data) {
    localStorage.setItem('vs-token', data.accessToken);
    localStorage.setItem('vs-refresh', data.refreshToken);
    localStorage.setItem('vs-user', JSON.stringify(data.user));
    setSession(data.user);
  }
  async function logout() {
    const refreshToken = localStorage.getItem('vs-refresh');
    try { await authApi.logout({ refreshToken }); } catch { /* Local sign-out still works if the service is offline. */ }
    localStorage.removeItem('vs-token');
    localStorage.removeItem('vs-refresh');
    localStorage.removeItem('vs-user');
    setSession(null);
  }
  return session ? <Dashboard user={session} onLogout={logout} /> : <AuthPage onLogin={login} />;

}
