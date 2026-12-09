import { useMemo, useState } from 'react';
import DatabaseManager from './DatabaseManager.jsx';

const members = [
  { id: 1, name: 'Admin', email: 'admin@studyroom.vn', initials: 'AD', color: 'violet', role: 'Quản trị viên', status: 'Hoạt động', joined: '01 Th12, 2026', minutes: 0 },
  { id: 2, name: 'Minh An', email: 'an.nguyen@gmail.com', initials: 'MA', color: 'peach', role: 'Thành viên', status: 'Hoạt động', joined: '02 Th12, 2026', minutes: 50 },
  { id: 3, name: 'Thanh Bình', email: 'binh.tran@gmail.com', initials: 'TB', color: 'blue', role: 'Thành viên', status: 'Hoạt động', joined: '03 Th12, 2026', minutes: 50 },
  { id: 4, name: 'Linh Chi', email: 'chi.le@gmail.com', initials: 'LC', color: 'pink', role: 'Thành viên', status: 'Hoạt động', joined: '04 Th12, 2026', minutes: 90 },
  { id: 5, name: 'Quốc Dũng', email: 'dung.pham@gmail.com', initials: 'QD', color: 'green', role: 'Thành viên', status: 'Đã khóa', joined: '05 Th12, 2026', minutes: 135 },
];

const rooms = [
  { id: 1, name: 'Học cùng nhau buổi sáng', owner: 'Minh An', scene: 'Quán cà phê', members: 2, limit: 10, private: false, status: 'Đang hoạt động', tone: 'room-sunrise', icon: 'sun' },
  { id: 2, name: 'Ôn thi cuối kỳ', owner: 'Thanh Bình', scene: 'Thư viện', members: 1, limit: 8, private: false, status: 'Đang hoạt động', tone: 'room-library', icon: 'book' },
  { id: 3, name: 'Phòng riêng nhóm 10', owner: 'Linh Chi', scene: 'Bàn học đêm', members: 1, limit: 5, private: true, status: 'Đang hoạt động', tone: 'room-night', icon: 'moon' },
  { id: 4, name: 'Luyện IELTS', owner: 'Linh Chi', scene: 'Bãi biển hoàng hôn', members: 1, limit: 6, private: false, status: 'Đang hoạt động', tone: 'room-beach', icon: 'cloud' },
  { id: 5, name: 'Phòng cũ đã đóng', owner: 'Admin', scene: 'Ngày mưa', members: 0, limit: 10, private: false, status: 'Đã đóng', tone: 'room-rain', icon: 'cloud' },
];

const library = [
  { id: 1, name: 'Quán cà phê', type: 'Không gian', detail: 'Hình ảnh · Phòng học ấm cúng', active: true, icon: 'coffee', color: 'peach' },
  { id: 2, name: 'Thư viện', type: 'Không gian', detail: 'Hình ảnh · Yên tĩnh và tập trung', active: true, icon: 'book', color: 'blue' },
  { id: 3, name: 'Ngày mưa', type: 'Không gian', detail: 'Video · Khung cảnh ngày mưa', active: true, icon: 'cloud', color: 'blue' },
  { id: 4, name: 'Bàn học đêm', type: 'Không gian', detail: 'Hình ảnh · Ánh đèn dịu nhẹ', active: true, icon: 'moon', color: 'violet' },
  { id: 5, name: 'Bãi biển hoàng hôn', type: 'Không gian', detail: 'Hình ảnh · Âm thanh thiên nhiên', active: true, icon: 'sun', color: 'pink' },
  { id: 6, name: 'Rừng thông', type: 'Không gian', detail: 'Video · Không gian thiên nhiên', active: true, icon: 'cloud', color: 'green' },
  { id: 7, name: 'Phòng ngủ ấm cúng', type: 'Không gian', detail: 'Hình ảnh · Góc học tập riêng', active: true, icon: 'moon', color: 'peach' },
  { id: 8, name: 'Thành phố về đêm', type: 'Không gian', detail: 'Video · Ánh đèn thành phố', active: true, icon: 'sun', color: 'violet' },
  { id: 9, name: 'Cánh đồng lúa', type: 'Không gian', detail: 'Hình ảnh · Đang ẩn', active: false, icon: 'sun', color: 'green' },
  { id: 1, name: 'Lofi Study Beats', type: 'Âm thanh', detail: 'Lofi · Nhạc nền tập trung', active: true, icon: 'music', color: 'green' },
  { id: 2, name: 'Soft Rain', type: 'Âm thanh', detail: 'Rain · Tiếng mưa nhẹ nhàng', active: true, icon: 'cloud', color: 'blue' },
  { id: 3, name: 'White Noise', type: 'Âm thanh', detail: 'White noise · Âm thanh nền', active: true, icon: 'audio', color: 'violet' },
  { id: 4, name: 'Cafe Ambience', type: 'Âm thanh', detail: 'Ambient · Tiếng quán cà phê', active: true, icon: 'coffee', color: 'peach' },
  { id: 5, name: 'Piano Focus', type: 'Âm thanh', detail: 'Piano · Giai điệu thư giãn', active: true, icon: 'music', color: 'peach' },
  { id: 6, name: 'Forest Birds', type: 'Âm thanh', detail: 'Nature · Tiếng chim trong rừng', active: true, icon: 'audio', color: 'green' },
  { id: 7, name: 'Ocean Waves', type: 'Âm thanh', detail: 'Nature · Sóng biển dịu êm', active: true, icon: 'cloud', color: 'blue' },
  { id: 8, name: 'Jazz Night', type: 'Âm thanh', detail: 'Jazz · Giai điệu ban đêm', active: true, icon: 'music', color: 'violet' },
  { id: 9, name: 'Brown Noise', type: 'Âm thanh', detail: 'White noise · Đang ẩn', active: false, icon: 'audio', color: 'violet' },
];

const weeklyActivity = [
  { day: 'T2', minutes: 135 },
  { day: 'T3', minutes: 115 },
  { day: 'T4', minutes: 75 },
  { day: 'T5', minutes: 0 },
  { day: 'T6', minutes: 0 },
  { day: 'T7', minutes: 0 },
  { day: 'CN', minutes: 0 },
];

const databaseNavItems = [
  { id: 'users', label: 'Người dùng', icon: 'users', badge: '05', tableName: 'users' },
  { id: 'profiles', label: 'Hồ sơ', icon: 'users', badge: '05', tableName: 'profiles' },
  { id: 'refresh_tokens', label: 'Refresh tokens', icon: 'shield', badge: '05', tableName: 'refresh_tokens' },
  { id: 'rooms', label: 'Phòng học', icon: 'door', badge: '05', tableName: 'rooms' },
  { id: 'room_members', label: 'Thành viên phòng', icon: 'users', badge: '05', tableName: 'room_members' },
  { id: 'scenes', label: 'Không gian nền', icon: 'layers', badge: '09', tableName: 'scenes' },
  { id: 'music', label: 'Âm thanh', icon: 'music', badge: '09', tableName: 'music' },
  { id: 'tasks', label: 'Công việc', icon: 'check', badge: '05', tableName: 'tasks' },
  { id: 'notes', label: 'Ghi chú', icon: 'book', badge: '05', tableName: 'notes' },
  { id: 'pomodoro_sessions', label: 'Phiên Pomodoro', icon: 'clock', badge: '05', tableName: 'pomodoro_sessions' },
  { id: 'pomodoro_settings', label: 'Cài đặt Pomodoro', icon: 'settings', badge: '05', tableName: 'pomodoro_settings' },
  { id: 'study_stats', label: 'Thống kê học tập', icon: 'focus', badge: '05', tableName: 'study_stats' },
  { id: 'chat_messages', label: 'Tin nhắn', icon: 'more', badge: '05', tableName: 'chat_messages' },
  { id: 'user_preferences', label: 'Tùy chọn người dùng', icon: 'settings', badge: '05', tableName: 'user_preferences' },
];

const databaseTablePages = new Set(databaseNavItems.map((item) => item.id));

const navGroups = [
  {
    label: 'TỔNG QUAN',
    items: [{ id: 'overview', label: 'Tổng quan', icon: 'grid' }],
  },
  {
    label: 'QUẢN LÝ DỮ LIỆU',
    items: databaseNavItems,
  },
  {
    label: 'HỆ THỐNG',
    items: [{ id: 'settings', label: 'Cài đặt', icon: 'settings' }],
  },
];

const pageTitles = {
  overview: 'Tổng quan',
  members: 'Thành viên',
  rooms: 'Phòng học',
  library: 'Thư viện nội dung',
  users: 'Người dùng',
  profiles: 'Hồ sơ',
  refresh_tokens: 'Refresh tokens',
  room_members: 'Thành viên phòng',
  scenes: 'Không gian nền',
  music: 'Âm thanh',
  tasks: 'Công việc',
  notes: 'Ghi chú',
  pomodoro_sessions: 'Phiên Pomodoro',
  pomodoro_settings: 'Cài đặt Pomodoro',
  study_stats: 'Thống kê học tập',
  chat_messages: 'Tin nhắn',
  user_preferences: 'Tùy chọn người dùng',
  settings: 'Cài đặt',
};

function Icon({ name, size = 18, strokeWidth = 1.8 }) {
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    users: <><path d="M16 20v-1.6a3.4 3.4 0 0 0-3.4-3.4H7.4A3.4 3.4 0 0 0 4 18.4V20" /><circle cx="10" cy="7.5" r="3.5" /><path d="M16 4.2a3.5 3.5 0 0 1 0 6.7M20 20v-1.6a3.4 3.4 0 0 0-2.5-3.3" /></>,
    door: <><path d="M5 21V4.8a1.8 1.8 0 0 1 1.5-1.8l10-1.7A1.8 1.8 0 0 1 18.7 3v18" /><path d="M3 21h18M14 11.5h.01" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    down: <path d="m7 10 5 5 5-5" />,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    focus: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7" /></>,
    moon: <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" />,
    cloud: <path d="M20 16.2A4.3 4.3 0 0 0 18.5 8a6.5 6.5 0 0 0-12.4 1.8A3.5 3.5 0 0 0 7 16.5h11.3" />,
    coffee: <><path d="M10 2v2m4-2v2M4 8h14v7a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V8Zm14 2h1a3 3 0 1 1 0 6h-2" /><path d="M3 22h16" /></>,
    music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
    audio: <><path d="M3 10v4m4-8v12m4-16v20m4-14v8m4-11v14m4-10v6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5m-5 5V3" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    logout: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
    sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.sparkles}</svg>;
}

function Avatar({ member, size = '' }) {
  return <span className={`avatar avatar-${member.color} ${size ? `avatar-${size}` : ''}`}>{member.initials}</span>;
}

function Status({ children, muted = false }) {
  return <span className={`status ${muted ? 'status-muted' : ''}`}><i />{children}</span>;
}

function App({ user, onHome, onLogout }) {
  const [activePage, setActivePage] = useState('overview');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  const filteredMembers = useMemo(() => members.filter((member) => {
    return `${member.name} ${member.email}`.toLowerCase().includes(search.toLowerCase());
  }), [search]);

  const filteredRooms = useMemo(() => rooms.filter((room) => {
    return `${room.name} ${room.owner} ${room.scene}`.toLowerCase().includes(search.toLowerCase());
  }), [search]);

  const filteredLibrary = useMemo(() => library.filter((item) =>
    `${item.name} ${item.type} ${item.detail}`.toLowerCase().includes(search.toLowerCase())
  ), [search]);

  const exportReport = () => {
    const rows = [['ID', 'Tên', 'Email', 'Vai trò', 'Trạng thái', 'Phút tập trung'], ...filteredMembers.map(({ id, name, email, role, status, minutes }) => [id, name, email, role, status, minutes])];
    const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')}`;
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'studyspace-thanh-vien.csv';
    link.click();
    URL.revokeObjectURL(url);
    setNotice('Báo cáo thành viên đã được tải xuống.');
  };

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setActivePage('overview'); }}>
          <span className="brand-mark"><Icon name="focus" size={23} strokeWidth={2} /></span>
          <span className="brand-copy"><strong>studyspace</strong><small>ADMIN CONSOLE</small></span>
        </a>
        <nav className="side-nav" aria-label="Điều hướng quản trị">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <span className="nav-heading">{group.label}</span>
              {group.items.map((item) => (
                <button className={`nav-item ${activePage === item.id ? 'nav-item-active' : ''}`} key={item.id} aria-label={item.label} title={item.tableName || item.label} onClick={() => { setActivePage(item.id); setSearch(''); setNotice(''); }}>
                  <Icon name={item.icon} size={18} />
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="profile-menu" onClick={() => setNotice('Bạn đang sử dụng bảng điều khiển quản trị.')}>
            <Avatar member={members[0]} />
            <span className="profile-copy"><strong>Admin</strong><small>Quản trị viên</small></span>
            <Icon name="more" size={18} />
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumbs"><span>Quản trị</span><Icon name="chevron" size={14} /><strong>{pageTitles[activePage]}</strong></div>
          <div className="topbar-actions">
            <button className="button button-outline" onClick={onHome}>Trang người dùng</button>
            <button className="button button-outline" onClick={onLogout}>Đăng xuất</button>
            <label className="search-box">
              <Icon name="search" size={17} />
              <input aria-label="Tìm kiếm" placeholder="Tìm kiếm..." value={search} onChange={(event) => setSearch(event.target.value)} />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button notification-button" aria-label="Thông báo" onClick={() => setNotice('Bạn đã xem tất cả thông báo mới.')}>
              <Icon name="bell" size={18} /><i />
            </button>
          </div>
        </header>

        <div className="page-content">
          {notice && <div className="notice" role="status"><Icon name="check" size={16} />{notice}<button aria-label="Đóng thông báo" onClick={() => setNotice('')}><Icon name="close" size={15} /></button></div>}
          {activePage === 'overview' && <Overview onNavigate={setActivePage} onExport={exportReport} search={search} filteredMembers={filteredMembers} filteredRooms={filteredRooms} adminName={user?.displayName ?? 'Admin'} />}
          {databaseTablePages.has(activePage) && <DatabaseManager tableName={activePage} search={search} />}
          {activePage === 'settings' && <SettingsPage />}
          <footer className="page-footer"><span>© 2026 Study Space</span><span><i /> Bản xem trước · dữ liệu mẫu</span></footer>
        </div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Overview({ onNavigate, onExport, search, filteredMembers, filteredRooms, adminName }) {
  return (
    <>
      <PageHeading eyebrow="BẢNG ĐIỀU KHIỂN QUẢN TRỊ" title={`Chào ${adminName} ✨`} description="Đây là những gì đang diễn ra trong không gian học tập của bạn." action={<button className="button button-outline" onClick={onExport}><Icon name="download" size={16} />Xuất báo cáo</button>} />
      <section className="stats-grid" aria-label="Thống kê tổng quan">
        <StatCard label="Tổng thành viên" value="05" change="Theo cơ sở dữ liệu mẫu" icon="users" tone="lavender" />
        <StatCard label="Phòng đang hoạt động" value="04" change="01 phòng riêng tư" icon="door" tone="mint" />
        <StatCard label="Thời gian tập trung" value={<>325<span> phút</span></>} change="9 phiên Pomodoro hoàn thành" icon="clock" tone="peach-tone" />
        <StatCard label="Nội dung thư viện" value="16" change="8 không gian · 8 âm thanh" icon="layers" tone="blue-tone" />
      </section>

      <section className="overview-grid">
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div><h2>Hoạt động học tập</h2><p>Thời gian tập trung trong tuần này</p></div>
            <span className="select-button">Tuần này<Icon name="down" size={14} /></span>
          </div>
          <div className="chart-summary"><strong>5<span> giờ 25 phút</span></strong><span className="trend">3 ngày</span><small>có ghi nhận</small></div>
          <div className="chart-area">
            <div className="chart-y-labels"><span>5 giờ</span><span>3 giờ</span><span>1 giờ</span><span>0</span></div>
            <div className="chart-bars">
              <div className="chart-gridline line-one" /><div className="chart-gridline line-two" /><div className="chart-gridline line-three" />
              {weeklyActivity.map((item) => <div className="bar-column" key={item.day}><div className={`bar ${item.minutes ? 'bar-highlight' : 'bar-empty'}`} style={{ height: `${item.minutes / 3}%` }} title={item.minutes ? `${item.minutes} phút` : 'Chưa có dữ liệu'} /><span>{item.day}</span></div>)}
            </div>
          </div>
          <div className="chart-legend"><span /><small>Phút tập trung mỗi ngày</small><span className="chart-period">07 — 13 Tháng 12, 2026</span></div>
        </article>
        <article className="panel focus-panel">
          <div className="panel-heading"><div><h2>Phiên Pomodoro</h2><p>Tổng hợp từ dữ liệu thống kê</p></div><span className="session-icon"><Icon name="focus" size={17} /></span></div>
          <div className="session-summary"><span className="session-ring"><Icon name="clock" size={23} /></span><span><strong>09</strong><small>phiên hoàn thành</small></span></div>
          <div className="goal-copy"><span className="goal-dot" /><span>Tổng thời gian tập trung</span><strong>325 phút</strong></div>
          <div className="goal-note"><span className="goal-note-icon"><Icon name="sparkles" size={15} /></span><span><strong>Mỗi phiên là một bước tiến.</strong><small>Thống kê được tổng hợp từ dữ liệu mẫu.</small></span></div>
        </article>
      </section>

      <section className="lower-grid">
        <article className="panel members-panel">
          <div className="panel-heading">
            <div><h2>Thành viên gần đây</h2><p>Các tài khoản trong Study Space</p></div>
            <button className="text-button" onClick={() => onNavigate('users')}>Xem tất cả<Icon name="chevron" size={15} /></button>
          </div>
          <MembersTable members={search ? filteredMembers.slice(0, 4) : members.slice(0, 4)} compact />
        </article>
        <article className="panel rooms-panel">
          <div className="panel-heading">
            <div><h2>Phòng học nổi bật</h2><p>Không gian đang mở</p></div>
            <button className="text-button" onClick={() => onNavigate('rooms')}>Tất cả<Icon name="chevron" size={15} /></button>
          </div>
          <div className="featured-rooms">
            {filteredRooms.filter((room) => room.status === 'Đang hoạt động').slice(0, 3).map((room) => (
              <div className="featured-room" key={room.id}>
                <span className={`room-thumb ${room.tone}`}><Icon name={room.icon} size={19} /></span>
                <span className="featured-room-copy"><strong>{room.name}</strong><small>{room.scene}</small></span>
                <span className="room-count"><Icon name="users" size={14} />{room.members}/{room.limit}</span>
              </div>
            ))}
            {filteredRooms.filter((room) => room.status === 'Đang hoạt động').length === 0 && <EmptyState text="Không tìm thấy phòng học phù hợp." />}
          </div>
        </article>
      </section>
    </>
  );
}

function StatCard({ label, value, change, icon, tone }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon name={icon} size={18} /></span></div><strong className="stat-value">{value}</strong><div className="stat-change"><span className="change-dot" />{change}</div></article>;
}

function MembersTable({ members: rows, compact = false }) {
  return (
    <div className="table-scroll">
      <table className={compact ? 'compact-table' : ''}>
        <thead><tr><th>Thành viên</th><th>Vai trò</th><th>Trạng thái</th><th>{compact ? 'Ngày tham gia' : 'Tập trung'}</th>{!compact && <th />}</tr></thead>
        <tbody>
          {rows.map((member) => <tr key={member.id}>
            <td><div className="member-cell"><Avatar member={member} /><span><strong>{member.name}</strong><small>{member.email}</small></span></div></td>
            <td><span className={`role-label ${member.role === 'Quản trị viên' ? 'role-admin' : ''}`}>{member.role === 'Quản trị viên' && <Icon name="shield" size={13} />}{member.role}</span></td>
            <td><Status muted={member.status === 'Đã khóa'}>{member.status}</Status></td>
            <td className="date-cell">{compact ? member.joined : `${member.minutes} phút`}</td>
            {!compact && <td><button className="more-button" aria-label={`Tùy chọn ${member.name}`}><Icon name="more" /></button></td>}
          </tr>)}
          {rows.length === 0 && <tr><td colSpan={compact ? 4 : 5}><EmptyState text="Không tìm thấy thành viên phù hợp." /></td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function MembersPage({ members: rows, filter, onFilter, onExport }) {
  return (
    <>
      <PageHeading eyebrow="QUẢN LÝ TÀI KHOẢN" title="Thành viên" description="Theo dõi tài khoản và hoạt động của cộng đồng học tập." action={<button className="button button-outline" onClick={onExport}><Icon name="download" size={16} />Xuất danh sách</button>} />
      <div className="page-toolbar">
        <div className="filter-tabs">{['Tất cả', 'Hoạt động', 'Đã khóa'].map((option) => <button key={option} className={filter === option ? 'filter-active' : ''} onClick={() => onFilter(option)}>{option}<span>{option === 'Tất cả' ? '05' : option === 'Hoạt động' ? '04' : '01'}</span></button>)}</div>
        <span className="toolbar-note">{rows.length} thành viên</span>
      </div>
      <section className="panel full-table-panel"><MembersTable members={rows} /><div className="table-footer"><span>Hiển thị <strong>{rows.length}</strong> trên tổng số <strong>05</strong> tài khoản</span><div><button disabled>Trước</button><button className="page-number">1</button><button disabled>Sau</button></div></div></section>
    </>
  );
}

function RoomsPage({ rooms: rows, filter, onFilter }) {
  return (
    <>
      <PageHeading eyebrow="KHÔNG GIAN HỌC TẬP" title="Phòng học" description="Tổng quan các phòng học và trạng thái hoạt động hiện tại." action={<span className="page-count"><span />{rows.filter((room) => room.status === 'Đang hoạt động').length} phòng đang mở</span>} />
      <div className="page-toolbar">
        <div className="filter-tabs">{['Tất cả', 'Đang hoạt động', 'Đã đóng'].map((option) => <button key={option} className={filter === option ? 'filter-active' : ''} onClick={() => onFilter(option)}>{option}<span>{option === 'Tất cả' ? '05' : option === 'Đang hoạt động' ? '04' : '01'}</span></button>)}</div>
        <span className="toolbar-note">{rows.length} phòng học</span>
      </div>
      <div className="room-grid">
        {rows.map((room) => <article className="panel room-card" key={room.id}>
          <div className={`room-cover ${room.tone}`}><span className="room-cover-icon"><Icon name={room.icon} size={27} /></span><span className="room-privacy">{room.private ? 'Riêng tư' : 'Công khai'}</span></div>
          <div className="room-card-body">
            <div className="room-card-title"><h2>{room.name}</h2><button className="more-button" aria-label={`Tùy chọn ${room.name}`}><Icon name="more" /></button></div>
            <p><Icon name="sun" size={14} />{room.scene}</p>
            <div className="room-card-footer"><span className="owner"><Avatar member={members.find((member) => member.name === room.owner) || members[0]} size="tiny" />{room.owner}</span><span className="room-count"><Icon name="users" size={14} />{room.members}/{room.limit}</span></div>
            <div className="room-status-row"><Status muted={room.status === 'Đã đóng'}>{room.status}</Status><span>ID #{String(room.id).padStart(3, '0')}</span></div>
          </div>
        </article>)}
        {rows.length === 0 && <div className="panel empty-panel"><EmptyState text="Không tìm thấy phòng học phù hợp." /></div>}
      </div>
    </>
  );
}

function LibraryPage({ items }) {
  const [tab, setTab] = useState('Tất cả');
  const visibleItems = items.filter((item) => tab === 'Tất cả' || item.type === tab);
  return (
    <>
      <PageHeading eyebrow="KHÔNG GIAN & ÂM THANH" title="Thư viện nội dung" description="Quản lý các khung cảnh và âm thanh tạo nên trải nghiệm tập trung." action={<span className="page-count"><Icon name="layers" size={16} />16 nội dung đang bật</span>} />
      <div className="page-toolbar">
        <div className="filter-tabs">{['Tất cả', 'Không gian', 'Âm thanh'].map((option) => <button key={option} className={tab === option ? 'filter-active' : ''} onClick={() => setTab(option)}>{option}<span>{option === 'Tất cả' ? '18' : '09'}</span></button>)}</div>
        <span className="toolbar-note">16 nội dung đang bật · 2 đang ẩn</span>
      </div>
      <div className="library-grid">
        {visibleItems.map((item) => <article className="panel library-card" key={`${item.type}-${item.id}`}>
          <span className={`library-icon ${item.color}`}><Icon name={item.icon} size={21} /></span>
          <span className="library-content"><span className="library-type">{item.type}</span><strong>{item.name}</strong><small>{item.detail}</small></span>
          <span className={`library-switch ${item.active ? 'switch-on' : ''}`} aria-label={item.active ? 'Đang bật' : 'Đang tắt'}><i /></span>
        </article>)}
        {visibleItems.length === 0 && <div className="panel empty-panel"><EmptyState text="Không tìm thấy nội dung." /></div>}
      </div>
    </>
  );
}

function SettingsPage() {
  return (
    <>
      <PageHeading eyebrow="TÙY CHỈNH KHÔNG GIAN" title="Cài đặt" description="Thông tin cơ bản và cấu hình các dịch vụ Study Space." />
      <div className="settings-grid">
        <section className="panel settings-panel"><div className="settings-title"><span className="settings-icon"><Icon name="focus" size={18} /></span><span><h2>Thông tin không gian</h2><p>Cấu hình chung cho nền tảng.</p></span></div><div className="settings-row"><span>Tên không gian</span><strong>Study Space</strong></div><div className="settings-row"><span>Múi giờ</span><strong>Asia/Ho_Chi_Minh (UTC+7)</strong></div><div className="settings-row"><span>Ngôn ngữ</span><strong>Tiếng Việt</strong></div></section>
        <section className="panel settings-panel"><div className="settings-title"><span className="settings-icon mint"><Icon name="shield" size={18} /></span><span><h2>Dịch vụ nền tảng</h2><p>Cổng được khai báo trong cấu hình dự án.</p></span></div>{[['API Gateway', '8080'], ['Auth Service', '8081'], ['Room Service', '8082'], ['Realtime Service', '8083'], ['Productivity Service', '8084']].map(([name, port]) => <div className="service-row" key={name}><span className="service-indicator" /><strong>{name}</strong><span className="service-status">Cổng {port}</span></div>)}</section>
        <section className="panel settings-panel pomodoro-settings"><div className="settings-title"><span className="settings-icon peach-tone"><Icon name="clock" size={18} /></span><span><h2>Pomodoro mặc định</h2><p>Thiết lập thời lượng học tập gợi ý.</p></span></div><div className="pomodoro-values"><div><strong>25<small>phút</small></strong><span>Thời gian tập trung</span></div><span className="pomodoro-separator">/</span><div><strong>5<small>phút</small></strong><span>Thời gian nghỉ ngắn</span></div></div><div className="pomodoro-footnote"><Icon name="sparkles" size={15} /> Thành viên có thể tùy chỉnh thời gian của riêng mình.</div></section>
      </div>
    </>
  );
}

function EmptyState({ text }) {
  return <div className="empty-state"><span><Icon name="search" size={20} /></span><p>{text}</p></div>;
}

export default App;
