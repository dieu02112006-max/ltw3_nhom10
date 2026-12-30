import { useCallback, useEffect, useMemo, useState } from 'react';
import DatabaseManager from './DatabaseManager.jsx';
import { adminApi } from './api/adminApi';
import { musicApi } from './api/musicApi';
import { roomApi } from './api/roomApi';
import { spaceApi } from './api/spaceApi';
import { getApiData } from './constants/studySpaces';

const navGroups = [
  { label: 'TỔNG QUAN', items: [{ id: 'overview', label: 'Tổng quan', icon: 'grid' }] },
  { label: 'QUẢN LÝ', items: [
    { id: 'users', label: 'Người dùng', icon: 'users' },
    { id: 'rooms', label: 'Phòng học', icon: 'door' },
    { id: 'library', label: 'Thư viện nội dung', icon: 'layers' },
  ] },
  { label: 'HỆ THỐNG', items: [{ id: 'settings', label: 'Cài đặt', icon: 'settings' }] },
];

const pageTitles = { overview: 'Tổng quan', users: 'Người dùng', rooms: 'Phòng học', library: 'Thư viện nội dung', settings: 'Cài đặt' };

function initials(value = '') {
  return value.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?';
}

function displayDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date(value));
}

function Icon({ name, size = 18 }) {
  const glyphs = { grid: '▦', users: '♙', door: '⌂', layers: '▤', settings: '⚙', search: '⌕', chevron: '›', download: '↓', shield: '◇', check: '✓' };
  return <span aria-hidden="true" style={{ width: size, height: size, display: 'inline-grid', placeItems: 'center', fontSize: size }}>{glyphs[name] || '•'}</span>;
}

function Avatar({ email, color = 'blue' }) {
  return <span className={`avatar avatar-${color}`}>{initials(email)}</span>;
}

function Status({ active }) {
  return <span className={`status ${active ? '' : 'status-muted'}`}><i />{active ? 'Hoạt động' : 'Đã khóa'}</span>;
}

export default function AdminApp({ user, onHome, onLogout }) {
  const [activePage, setActivePage] = useState('overview');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [data, setData] = useState({ users: [], rooms: [], spaces: [], music: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshData = useCallback(async () => {
    setLoading(true);
    const results = await Promise.allSettled([adminApi.users(), roomApi.admin(), spaceApi.list(), musicApi.list()]);
    setData({
      users: results[0].status === 'fulfilled' ? results[0].value : [],
      rooms: results[1].status === 'fulfilled' ? getApiData(results[1].value) : [],
      spaces: results[2].status === 'fulfilled' ? getApiData(results[2].value) : [],
      music: results[3].status === 'fulfilled' ? getApiData(results[3].value) : [],
    });
    const failedServices = results.flatMap((result, index) => result.status === 'rejected' ? [['Người dùng', 'Phòng học', 'Không gian', 'Âm thanh'][index]] : []);
    setError(failedServices.length ? `Chưa tải được dữ liệu: ${failedServices.join(', ')}.` : '');
    setLoading(false);
  }, []);

  useEffect(() => { refreshData(); }, [refreshData]);

  const members = useMemo(() => data.users.map((account, index) => ({
    ...account,
    email: account.email,
    name: account.email,
    roleLabel: account.role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên',
    active: account.status === 'ACTIVE',
    initials: initials(account.email),
    color: ['blue', 'peach', 'green', 'pink'][index % 4],
  })), [data.users]);

  const rooms = useMemo(() => data.rooms.map((room, index) => ({
    id: room.id,
    name: room.name,
    scene: room.space?.name || 'Chưa chọn không gian',
    members: room.memberCount,
    limit: room.maxMembers,
    private: room.type === 'PRIVATE',
    status: room.active ? 'Đang hoạt động' : 'Đã đóng',
    owner: members.find((member) => member.id === room.ownerId)?.email || `Tài khoản #${room.ownerId}`,
    tone: ['room-library', 'room-sunrise', 'room-night', 'room-beach'][index % 4],
  })), [data.rooms, members]);

  const library = useMemo(() => [
    ...data.spaces.map((space) => ({ id: `space-${space.id}`, name: space.name, type: 'Không gian', detail: space.description || space.category, active: true, color: 'blue' })),
    ...data.music.map((track) => ({ id: `music-${track.id}`, name: track.title, type: 'Âm thanh', detail: `${track.category} · ${track.durationSeconds} giây`, active: track.active, color: 'green' })),
  ], [data.music, data.spaces]);

  const filteredMembers = useMemo(() => members.filter((member) => `${member.email} ${member.roleLabel} ${member.status}`.toLowerCase().includes(search.toLowerCase())), [members, search]);
  const filteredRooms = useMemo(() => rooms.filter((room) => `${room.name} ${room.owner} ${room.scene}`.toLowerCase().includes(search.toLowerCase())), [rooms, search]);
  const filteredLibrary = useMemo(() => library.filter((item) => `${item.name} ${item.type} ${item.detail}`.toLowerCase().includes(search.toLowerCase())), [library, search]);

  function exportReport() {
    const rows = [['ID', 'Email', 'Vai trò', 'Trạng thái', 'Ngày tạo'], ...filteredMembers.map(({ id, email, role, status, createdAt }) => [id, email, role, status, createdAt])];
    const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')}`;
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'studyspace-users.csv';
    link.click();
    URL.revokeObjectURL(url);
    setNotice('Đã xuất danh sách tài khoản từ database.');
  }

  async function closeRoom(id) {
    if (!window.confirm('Đóng phòng này cho tất cả thành viên?')) return;
    try {
      await roomApi.adminClose(id);
      setNotice('Đã đóng phòng học.');
      await refreshData();
    } catch (err) { setError(err.response?.data?.message || 'Không đóng được phòng.'); }
  }

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setActivePage('overview'); }}><span className="brand-mark"><Icon name="grid" size={23} /></span><span className="brand-copy"><strong>studyspace</strong><small>ADMIN CONSOLE</small></span></a>
        <nav className="side-nav" aria-label="Điều hướng quản trị">{navGroups.map((group) => <div className="nav-group" key={group.label}><span className="nav-heading">{group.label}</span>{group.items.map((item) => <button className={`nav-item ${activePage === item.id ? 'nav-item-active' : ''}`} key={item.id} onClick={() => { setActivePage(item.id); setSearch(''); setNotice(''); }}><Icon name={item.icon} size={18} /><span>{item.label}</span></button>)}</div>)}</nav>
        <div className="sidebar-bottom"><div className="profile-menu"><Avatar email={user?.email || user?.displayName || 'Admin'} color="violet" /><span className="profile-copy"><strong>{user?.displayName || user?.email || 'Admin'}</strong><small>Quản trị viên</small></span></div></div>
      </aside>

      <main className="main-panel"><header className="topbar"><div className="breadcrumbs"><span>Quản trị</span><Icon name="chevron" size={14} /><strong>{pageTitles[activePage]}</strong></div><div className="topbar-actions"><button className="button button-outline" onClick={onHome}>Trang người dùng</button><button className="button button-outline" onClick={onLogout}>Đăng xuất</button><label className="search-box"><Icon name="search" size={17} /><input aria-label="Tìm kiếm" placeholder="Tìm kiếm dữ liệu thật..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><button className="button button-outline" onClick={refreshData}>Làm mới</button></div></header>
        <div className="page-content">
          {notice && <div className="notice" role="status"><Icon name="check" size={16} />{notice}<button aria-label="Đóng thông báo" onClick={() => setNotice('')}>×</button></div>}
          {error && <div className="database-feedback" role="alert">{error} Dữ liệu hiển thị bên dưới chỉ gồm những API tải thành công.</div>}
          {activePage === 'overview' && <Overview users={members} rooms={filteredRooms} spaces={data.spaces} music={data.music} loading={loading} adminName={user?.displayName || user?.email || 'Admin'} onExport={exportReport} onNavigate={setActivePage} />}
          {activePage === 'users' && <DatabaseManager users={filteredMembers} loading={loading} search={search} onUsersChange={refreshData} />}
          {activePage === 'rooms' && <RoomsPage rooms={filteredRooms} loading={loading} onCloseRoom={closeRoom} />}
          {activePage === 'library' && <LibraryPage items={filteredLibrary} loading={loading} />}
          {activePage === 'settings' && <SettingsPage />}
          <footer className="page-footer"><span>© 2026 Study Space</span><span><i /> Dữ liệu lấy từ API và MySQL</span></footer>
        </div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Overview({ users, rooms, spaces, music, loading, adminName, onExport, onNavigate }) {
  const openRooms = rooms.filter((room) => room.status === 'Đang hoạt động');
  return <>
    <PageHeading eyebrow="BẢNG ĐIỀU KHIỂN QUẢN TRỊ" title={`Chào ${adminName}`} description="Tổng quan được tính từ dữ liệu hiện có trong database." action={<button className="button button-outline" onClick={onExport}><Icon name="download" size={16} />Xuất người dùng</button>} />
    <section className="stats-grid" aria-label="Thống kê tổng quan">
      <StatCard label="Tài khoản" value={loading ? '…' : users.length} change="Từ auth-service" icon="users" tone="lavender" />
      <StatCard label="Phòng đang mở" value={loading ? '…' : openRooms.length} change={`Trong ${rooms.length} phòng đã tải`} icon="door" tone="mint" />
      <StatCard label="Không gian" value={loading ? '…' : spaces.length} change="Danh mục từ room-service" icon="layers" tone="blue-tone" />
      <StatCard label="Bản nhạc" value={loading ? '…' : music.length} change="Thư viện nhạc từ database" icon="music" tone="peach-tone" />
    </section>
    <section className="lower-grid">
      <article className="panel members-panel"><div className="panel-heading"><div><h2>Tài khoản</h2><p>Người dùng thực trong database</p></div><button className="text-button" onClick={() => onNavigate('users')}>Xem tất cả <Icon name="chevron" size={15} /></button></div>
        {users.length ? <div className="table-scroll"><table><thead><tr><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th></tr></thead><tbody>{users.slice(0, 5).map((member) => <tr key={member.id}><td>{member.email}</td><td>{member.roleLabel}</td><td><Status active={member.active} /></td><td>{displayDate(member.createdAt)}</td></tr>)}</tbody></table></div> : <EmptyState text={loading ? 'Đang tải tài khoản…' : 'Database chưa có tài khoản.'} />}
      </article>
      <article className="panel rooms-panel"><div className="panel-heading"><div><h2>Phòng học</h2><p>Phòng thật từ room-service</p></div><button className="text-button" onClick={() => onNavigate('rooms')}>Mở danh sách <Icon name="chevron" size={15} /></button></div>
        <div className="featured-rooms">{openRooms.slice(0, 4).map((room) => <div className="featured-room" key={room.id}><span className="room-thumb room-library"><Icon name="door" size={19} /></span><span className="featured-room-copy"><strong>{room.name}</strong><small>{room.scene}</small></span><span className="room-count">{room.members}/{room.limit}</span></div>)}{!loading && openRooms.length === 0 && <EmptyState text="Chưa có phòng đang hoạt động." />}</div>
      </article>
    </section>
    <section className="panel admin-data-note"><strong>Thống kê phiên học</strong><p>Chưa có API tổng hợp Pomodoro cho toàn bộ người dùng; số liệu không được tự tạo.</p></section>
  </>;
}

function StatCard({ label, value, change, icon, tone }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon name={icon} size={18} /></span></div><strong className="stat-value">{value}</strong><div className="stat-change"><span className="change-dot" />{change}</div></article>;
}

function EmptyState({ text }) {
  return <div className="empty-state"><span><Icon name="search" size={20} /></span><p>{text}</p></div>;
}

function RoomsPage({ rooms, loading, onCloseRoom }) {
  return <><PageHeading eyebrow="KHÔNG GIAN HỌC TẬP" title="Phòng học" description="Danh sách phòng được lấy trực tiếp từ room-service." action={<span className="page-count"><span />{rooms.filter((room) => room.status === 'Đang hoạt động').length} phòng đang mở</span>} />
    <div className="room-grid">{rooms.map((room) => <article className="panel room-card" key={room.id}><div className={`room-cover ${room.tone}`}><span className="room-cover-icon"><Icon name="door" size={27} /></span><span className="room-privacy">{room.private ? 'Riêng tư' : 'Công khai'}</span></div><div className="room-card-body"><div className="room-card-title"><h2>{room.name}</h2></div><p>{room.scene}</p><div className="room-card-footer"><span className="owner">{room.owner}</span><span className="room-count">{room.members}/{room.limit}</span></div><div className="room-status-row"><span>{room.status}</span><span>ID #{room.id}</span></div>{room.status === 'Đang hoạt động' && <button className="button button-outline" onClick={() => onCloseRoom(room.id)}>Đóng phòng</button>}</div></article>)}
      {!loading && rooms.length === 0 && <div className="panel empty-panel"><EmptyState text="Database chưa có phòng học." /></div>}
      {loading && <div className="panel empty-panel"><EmptyState text="Đang tải danh sách phòng…" /></div>}
    </div>
  </>;
}

function LibraryPage({ items, loading }) {
  const [tab, setTab] = useState('Tất cả');
  const visibleItems = items.filter((item) => tab === 'Tất cả' || item.type === tab);
  return <><PageHeading eyebrow="THƯ VIỆN NỘI DUNG" title="Không gian & âm thanh" description="Danh mục nội dung được lấy từ MySQL." action={<span className="page-count"><Icon name="layers" size={16} />{items.length} mục</span>} />
    <div className="page-toolbar"><div className="filter-tabs">{['Tất cả', 'Không gian', 'Âm thanh'].map((option) => <button key={option} className={tab === option ? 'filter-active' : ''} onClick={() => setTab(option)}>{option}</button>)}</div><span className="toolbar-note">{visibleItems.length} mục</span></div>
    <div className="library-grid">{visibleItems.map((item) => <article className="panel library-card" key={item.id}><span className={`library-icon ${item.color}`}><Icon name={item.type === 'Âm thanh' ? 'music' : 'layers'} size={21} /></span><span className="library-content"><span className="library-type">{item.type}</span><strong>{item.name}</strong><small>{item.detail}</small></span><span className={`library-switch ${item.active ? 'switch-on' : ''}`}><i /></span></article>)}{!loading && visibleItems.length === 0 && <div className="panel empty-panel"><EmptyState text="Không có nội dung trong database." /></div>}</div>
  </>;
}

function SettingsPage() {
  return <><PageHeading eyebrow="CẤU HÌNH" title="Cài đặt" description="Thông tin cấu hình ứng dụng." /><div className="settings-grid"><section className="panel settings-panel"><div className="settings-title"><span className="settings-icon"><Icon name="layers" size={18} /></span><span><h2>Thông tin nền tảng</h2><p>Giá trị cấu hình của ứng dụng.</p></span></div><div className="settings-row"><span>Tên</span><strong>Study Space</strong></div><div className="settings-row"><span>Múi giờ</span><strong>Asia/Ho_Chi_Minh</strong></div><div className="settings-row"><span>Database</span><strong>MySQL</strong></div></section></div></>;
}
