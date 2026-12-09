import { useEffect, useMemo, useState } from 'react';

const tablesSeed = [
  {
    name: 'users', label: 'Người dùng', description: 'Tài khoản và quyền truy cập', mode: 'full', key: ['id'], unique: ['email'], autoKey: 'id',
    columns: ['id', 'email', 'role', 'status', 'created_at', 'updated_at'],
    fields: ['email', 'role', 'status'],
    options: { role: ['USER', 'ADMIN'], status: ['ACTIVE', 'LOCKED'] },
    rows: [
      { id: 1, email: 'admin@studyroom.vn', role: 'ADMIN', status: 'ACTIVE', created_at: '2026-12-01 08:00', updated_at: '2026-12-01 08:00' },
      { id: 2, email: 'an.nguyen@gmail.com', role: 'USER', status: 'ACTIVE', created_at: '2026-12-02 09:15', updated_at: '2026-12-02 09:15' },
      { id: 3, email: 'binh.tran@gmail.com', role: 'USER', status: 'ACTIVE', created_at: '2026-12-03 10:30', updated_at: '2026-12-03 10:30' },
      { id: 4, email: 'chi.le@gmail.com', role: 'USER', status: 'ACTIVE', created_at: '2026-12-04 14:00', updated_at: '2026-12-04 14:00' },
      { id: 5, email: 'dung.pham@gmail.com', role: 'USER', status: 'LOCKED', created_at: '2026-12-05 19:45', updated_at: '2026-12-06 08:00' },
    ],
  },
  {
    name: 'profiles', label: 'Hồ sơ', description: 'Tên hiển thị và thông tin cá nhân', mode: 'full', key: ['user_id'],
    columns: ['user_id', 'display_name', 'avatar_url', 'bio'],
    fields: ['user_id', 'display_name', 'avatar_url', 'bio'],
    optional: ['avatar_url', 'bio'],
    rows: [
      { user_id: 1, display_name: 'Admin', avatar_url: '/assets/avatars/admin.png', bio: 'Quản trị viên hệ thống' },
      { user_id: 2, display_name: 'Minh An', avatar_url: '/assets/avatars/an.png', bio: 'Sinh viên năm 3, thích học ban đêm' },
      { user_id: 3, display_name: 'Thanh Bình', avatar_url: '/assets/avatars/binh.png', bio: 'Đang ôn thi cuối kỳ' },
      { user_id: 4, display_name: 'Linh Chi', avatar_url: '', bio: 'Học tiếng Anh mỗi ngày' },
      { user_id: 5, display_name: 'Quốc Dũng', avatar_url: '', bio: '' },
    ],
  },
  {
    name: 'refresh_tokens', label: 'Refresh tokens', description: 'Phiên đăng nhập và trạng thái thu hồi', mode: 'revoke', key: ['id'], autoKey: 'id',
    columns: ['id', 'user_id', 'expires_at', 'revoked', 'created_at'],
    fields: [], rows: [
      { id: 1, user_id: 1, expires_at: '2026-12-15 08:00', revoked: false, created_at: '2026-12-08 08:00' },
      { id: 2, user_id: 2, expires_at: '2026-12-16 09:15', revoked: false, created_at: '2026-12-09 09:15' },
      { id: 3, user_id: 3, expires_at: '2026-12-14 10:30', revoked: true, created_at: '2026-12-07 10:30' },
      { id: 4, user_id: 4, expires_at: '2026-12-17 14:00', revoked: false, created_at: '2026-12-09 14:00' },
      { id: 5, user_id: 5, expires_at: '2026-12-12 19:45', revoked: true, created_at: '2026-12-05 19:45' },
    ],
  },
  {
    name: 'rooms', label: 'Phòng học', description: 'Phòng, chủ sở hữu và trạng thái', mode: 'full', key: ['id'], autoKey: 'id',
    columns: ['id', 'name', 'description', 'owner_id', 'is_private', 'max_members', 'scene_id', 'music_id', 'status', 'created_at', 'updated_at'],
    fields: ['name', 'description', 'owner_id', 'is_private', 'max_members', 'scene_id', 'music_id', 'status'],
    options: { is_private: ['Không', 'Có'], status: ['ACTIVE', 'CLOSED'] },
    optional: ['description', 'scene_id', 'music_id'],
    rows: [
      { id: 1, name: 'Học cùng nhau buổi sáng', description: 'Phòng học yên tĩnh, bắt đầu lúc 6h30', owner_id: 2, is_private: 'Không', max_members: 10, scene_id: 1, music_id: 1, status: 'ACTIVE', created_at: '2026-12-05 06:30', updated_at: '2026-12-05 06:30' },
      { id: 2, name: 'Ôn thi cuối kỳ', description: 'Cùng nhau ôn thi, giữ im lặng nhé', owner_id: 3, is_private: 'Không', max_members: 8, scene_id: 2, music_id: 2, status: 'ACTIVE', created_at: '2026-12-06 19:00', updated_at: '2026-12-06 19:00' },
      { id: 3, name: 'Phòng riêng nhóm 10', description: 'Chỉ dành cho thành viên nhóm', owner_id: 4, is_private: 'Có', max_members: 5, scene_id: 4, music_id: 3, status: 'ACTIVE', created_at: '2026-12-07 20:00', updated_at: '2026-12-07 20:00' },
      { id: 4, name: 'Luyện IELTS', description: 'Phòng luyện nghe và đọc IELTS', owner_id: 4, is_private: 'Không', max_members: 6, scene_id: 5, music_id: 5, status: 'ACTIVE', created_at: '2026-12-08 09:00', updated_at: '2026-12-08 09:00' },
      { id: 5, name: 'Phòng cũ đã đóng', description: 'Phòng đã kết thúc', owner_id: 1, is_private: 'Không', max_members: 10, scene_id: 3, music_id: 4, status: 'CLOSED', created_at: '2026-12-01 10:00', updated_at: '2026-12-04 22:00' },
    ],
  },
  {
    name: 'room_members', label: 'Thành viên phòng', description: 'Quan hệ người dùng — phòng học', mode: 'full', key: ['room_id', 'user_id'],
    columns: ['room_id', 'user_id', 'joined_at'], fields: ['room_id', 'user_id', 'joined_at'],
    rows: [
      { room_id: 1, user_id: 2, joined_at: '2026-12-09 06:30' },
      { room_id: 1, user_id: 3, joined_at: '2026-12-09 06:45' },
      { room_id: 2, user_id: 4, joined_at: '2026-12-09 19:05' },
      { room_id: 3, user_id: 1, joined_at: '2026-12-09 20:10' },
      { room_id: 4, user_id: 5, joined_at: '2026-12-09 09:10' },
    ],
  },
  {
    name: 'scenes', label: 'Không gian nền', description: 'Ảnh và video làm nền phòng học', mode: 'full', key: ['id'], autoKey: 'id',
    columns: ['id', 'name', 'media_url', 'type', 'is_active', 'created_at'],
    fields: ['name', 'media_url', 'type', 'is_active'],
    options: { type: ['IMAGE', 'VIDEO'], is_active: ['Bật', 'Tắt'] },
    rows: [
      { id: 1, name: 'Quán cà phê', media_url: '/assets/scenes/cafe.jpg', type: 'IMAGE', is_active: 'Bật', created_at: '2026-12-02 10:48' },
      { id: 2, name: 'Thư viện', media_url: '/assets/scenes/library.jpg', type: 'IMAGE', is_active: 'Bật', created_at: '2026-12-02 10:48' },
      { id: 3, name: 'Ngày mưa', media_url: '/assets/scenes/rainy.mp4', type: 'VIDEO', is_active: 'Bật', created_at: '2026-12-02 10:48' },
      { id: 4, name: 'Bàn học đêm', media_url: '/assets/scenes/night.jpg', type: 'IMAGE', is_active: 'Bật', created_at: '2026-12-02 10:48' },
      { id: 5, name: 'Bãi biển hoàng hôn', media_url: '/assets/scenes/beach.jpg', type: 'IMAGE', is_active: 'Bật', created_at: '2026-12-03 09:00' },
      { id: 6, name: 'Rừng thông', media_url: '/assets/scenes/forest.mp4', type: 'VIDEO', is_active: 'Bật', created_at: '2026-12-03 09:00' },
      { id: 7, name: 'Phòng ngủ ấm cúng', media_url: '/assets/scenes/bedroom.jpg', type: 'IMAGE', is_active: 'Bật', created_at: '2026-12-03 09:00' },
      { id: 8, name: 'Thành phố về đêm', media_url: '/assets/scenes/city.mp4', type: 'VIDEO', is_active: 'Bật', created_at: '2026-12-03 09:00' },
      { id: 9, name: 'Cánh đồng lúa', media_url: '/assets/scenes/field.jpg', type: 'IMAGE', is_active: 'Tắt', created_at: '2026-12-03 09:00' },
    ],
  },
  {
    name: 'music', label: 'Âm thanh', description: 'Nhạc nền và âm thanh tập trung', mode: 'full', key: ['id'], autoKey: 'id',
    columns: ['id', 'title', 'audio_url', 'category', 'is_active'],
    fields: ['title', 'audio_url', 'category', 'is_active'],
    options: { is_active: ['Bật', 'Tắt'] }, optional: ['category'],
    rows: [
      { id: 1, title: 'Lofi Study Beats', audio_url: '/assets/music/lofi-1.mp3', category: 'lofi', is_active: 'Bật' },
      { id: 2, title: 'Soft Rain', audio_url: '/assets/music/rain.mp3', category: 'rain', is_active: 'Bật' },
      { id: 3, title: 'White Noise', audio_url: '/assets/music/white.mp3', category: 'white-noise', is_active: 'Bật' },
      { id: 4, title: 'Cafe Ambience', audio_url: '/assets/music/cafe.mp3', category: 'ambient', is_active: 'Bật' },
      { id: 5, title: 'Piano Focus', audio_url: '/assets/music/piano.mp3', category: 'piano', is_active: 'Bật' },
      { id: 6, title: 'Forest Birds', audio_url: '/assets/music/forest.mp3', category: 'nature', is_active: 'Bật' },
      { id: 7, title: 'Ocean Waves', audio_url: '/assets/music/ocean.mp3', category: 'nature', is_active: 'Bật' },
      { id: 8, title: 'Jazz Night', audio_url: '/assets/music/jazz.mp3', category: 'jazz', is_active: 'Bật' },
      { id: 9, title: 'Brown Noise', audio_url: '/assets/music/brown.mp3', category: 'white-noise', is_active: 'Tắt' },
    ],
  },
  {
    name: 'tasks', label: 'Công việc', description: 'Danh sách việc cần làm của thành viên', mode: 'full', key: ['id'], autoKey: 'id',
    columns: ['id', 'user_id', 'title', 'description', 'due_date', 'status', 'created_at', 'updated_at'],
    fields: ['user_id', 'title', 'description', 'due_date', 'status'],
    options: { status: ['TODO', 'DONE'] }, optional: ['description', 'due_date'],
    rows: [
      { id: 1, user_id: 2, title: 'Làm báo cáo đồ án', description: 'Hoàn thành chương 3 và 4', due_date: '2026-12-12 23:59', status: 'TODO', created_at: '2026-12-05 09:00', updated_at: '2026-12-05 09:00' },
      { id: 2, user_id: 2, title: 'Nộp bài tập lập trình', description: '', due_date: '2026-12-10 12:00', status: 'DONE', created_at: '2026-12-04 09:00', updated_at: '2026-12-08 11:00' },
      { id: 3, user_id: 3, title: 'Ôn chương 1-3', description: 'Làm lại bài tập cuối chương', due_date: '2026-12-11 20:00', status: 'TODO', created_at: '2026-12-06 19:00', updated_at: '2026-12-06 19:00' },
      { id: 4, user_id: 4, title: 'Học 20 từ vựng mới', description: 'Học theo flashcard', due_date: '2026-12-09 22:00', status: 'DONE', created_at: '2026-12-08 07:00', updated_at: '2026-12-09 21:00' },
      { id: 5, user_id: 5, title: 'Đọc tài liệu mạng', description: 'Đọc xong slide tuần 12', due_date: '', status: 'TODO', created_at: '2026-12-07 15:00', updated_at: '2026-12-07 15:00' },
    ],
  },
  {
    name: 'notes', label: 'Ghi chú', description: 'Ghi chú cá nhân của thành viên', mode: 'full', key: ['id'], autoKey: 'id',
    columns: ['id', 'user_id', 'title', 'content', 'created_at', 'updated_at'],
    fields: ['user_id', 'title', 'content'],
    rows: [
      { id: 1, user_id: 2, title: 'Ghi chú Spring Boot', content: 'Controller -> Service -> Repository. Nhớ dùng @Transactional.', created_at: '2026-12-05 21:00', updated_at: '2026-12-05 21:00' },
      { id: 2, user_id: 2, title: 'Công thức cần nhớ', content: 'Phương pháp Pomodoro: 25 phút học, 5 phút nghỉ.', created_at: '2026-12-06 08:00', updated_at: '2026-12-06 08:00' },
      { id: 3, user_id: 3, title: 'Đề cương ôn thi', content: 'Chương 1-5, tập trung vào chuẩn hóa và SQL nâng cao.', created_at: '2026-12-06 19:30', updated_at: '2026-12-07 10:00' },
      { id: 4, user_id: 4, title: 'Từ vựng IELTS', content: 'ubiquitous, meticulous, ephemeral, resilient, pragmatic', created_at: '2026-12-07 20:30', updated_at: '2026-12-07 20:30' },
      { id: 5, user_id: 1, title: 'Việc cần làm admin', content: 'Kiểm tra báo cáo người dùng và dọn dẹp phòng đã đóng.', created_at: '2026-12-08 08:00', updated_at: '2026-12-08 08:00' },
    ],
  },
  {
    name: 'pomodoro_sessions', label: 'Phiên Pomodoro', description: 'Lịch sử các phiên tập trung', mode: 'readonly', key: ['id'],
    columns: ['id', 'user_id', 'room_id', 'focus_minutes', 'break_minutes', 'started_at', 'ended_at', 'completed'], fields: [],
    rows: [
      { id: 1, user_id: 2, room_id: 1, focus_minutes: 25, break_minutes: 5, started_at: '2026-12-09 06:35', ended_at: '2026-12-09 07:05', completed: true },
      { id: 2, user_id: 3, room_id: 1, focus_minutes: 50, break_minutes: 10, started_at: '2026-12-09 06:50', ended_at: '2026-12-09 07:50', completed: true },
      { id: 3, user_id: 4, room_id: 2, focus_minutes: 30, break_minutes: 5, started_at: '2026-12-09 19:10', ended_at: '2026-12-09 19:25', completed: false },
      { id: 4, user_id: 2, room_id: '—', focus_minutes: 25, break_minutes: 5, started_at: '2026-12-08 21:00', ended_at: '2026-12-08 21:30', completed: true },
      { id: 5, user_id: 5, room_id: 4, focus_minutes: 45, break_minutes: 15, started_at: '2026-12-09 09:15', ended_at: '—', completed: false },
    ],
  },
  {
    name: 'pomodoro_settings', label: 'Cài đặt Pomodoro', description: 'Thời lượng tập trung theo từng người dùng', mode: 'full', key: ['user_id'],
    columns: ['user_id', 'focus_minutes', 'break_minutes'], fields: ['user_id', 'focus_minutes', 'break_minutes'],
    rows: [
      { user_id: 1, focus_minutes: 25, break_minutes: 5 },
      { user_id: 2, focus_minutes: 25, break_minutes: 5 },
      { user_id: 3, focus_minutes: 50, break_minutes: 10 },
      { user_id: 4, focus_minutes: 30, break_minutes: 5 },
      { user_id: 5, focus_minutes: 45, break_minutes: 15 },
    ],
  },
  {
    name: 'study_stats', label: 'Thống kê học tập', description: 'Tổng thời gian tập trung theo ngày', mode: 'readonly', key: ['user_id', 'stat_date'],
    columns: ['user_id', 'stat_date', 'total_focus_minutes', 'completed_sessions'], fields: [],
    rows: [
      { user_id: 2, stat_date: '2026-12-08', total_focus_minutes: 25, completed_sessions: 1 },
      { user_id: 2, stat_date: '2026-12-09', total_focus_minutes: 25, completed_sessions: 1 },
      { user_id: 3, stat_date: '2026-12-09', total_focus_minutes: 50, completed_sessions: 1 },
      { user_id: 4, stat_date: '2026-12-08', total_focus_minutes: 90, completed_sessions: 3 },
      { user_id: 5, stat_date: '2026-12-07', total_focus_minutes: 135, completed_sessions: 3 },
    ],
  },
  {
    name: 'chat_messages', label: 'Tin nhắn', description: 'Lịch sử trò chuyện trong phòng', mode: 'moderate', key: ['id'],
    columns: ['id', 'room_id', 'sender_id', 'sender_name', 'content', 'sent_at'], fields: [],
    rows: [
      { id: 1, room_id: 1, sender_id: 2, sender_name: 'Minh An', content: 'Chào mọi người, bắt đầu pomodoro nhé!', sent_at: '2026-12-09 06:31' },
      { id: 2, room_id: 1, sender_id: 3, sender_name: 'Thanh Bình', content: 'OK, 25 phút tập trung nhé', sent_at: '2026-12-09 06:46' },
      { id: 3, room_id: 1, sender_id: 2, sender_name: 'Minh An', content: 'Hết giờ nghỉ rồi, nghỉ 5 phút thôi', sent_at: '2026-12-09 07:12' },
      { id: 4, room_id: 2, sender_id: 4, sender_name: 'Linh Chi', content: 'Có ai ôn môn Cơ sở dữ liệu không?', sent_at: '2026-12-09 19:06' },
      { id: 5, room_id: 3, sender_id: 1, sender_name: 'Admin', content: 'Phòng riêng đã sẵn sàng', sent_at: '2026-12-09 20:11' },
    ],
  },
  {
    name: 'user_preferences', label: 'Tùy chọn người dùng', description: 'Không gian và âm thanh mặc định', mode: 'full', key: ['user_id'],
    columns: ['user_id', 'scene_id', 'music_id', 'music_volume'], fields: ['user_id', 'scene_id', 'music_id', 'music_volume'],
    optional: ['scene_id', 'music_id'],
    rows: [
      { user_id: 1, scene_id: 4, music_id: 3, music_volume: 30 },
      { user_id: 2, scene_id: 1, music_id: 1, music_volume: 50 },
      { user_id: 3, scene_id: 2, music_id: 2, music_volume: 70 },
      { user_id: 4, scene_id: 5, music_id: 5, music_volume: 40 },
      { user_id: 5, scene_id: '—', music_id: '—', music_volume: 50 },
    ],
  },
];

const modeLabels = {
  full: 'Có thể chỉnh sửa',
  revoke: 'Chỉ thu hồi phiên',
  moderate: 'Kiểm duyệt nội dung',
  readonly: 'Chỉ xem',
};

function rowKey(row, keys) {
  return keys.map((key) => String(row[key])).join('|');
}

function createTimestamp() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function CellValue({ value, column }) {
  if (typeof value === 'boolean') {
    const active = column === 'revoked' ? !value : value;
    const label = column === 'revoked' ? (value ? 'Đã thu hồi' : 'Còn hiệu lực') : (value ? 'Hoàn thành' : 'Chưa hoàn thành');
    return <span className={`db-badge ${active ? 'db-badge-green' : 'db-badge-gray'}`}>{label}</span>;
  }
  if (value === 'ACTIVE' || value === 'Bật') return <span className="db-badge db-badge-green">{value === 'Bật' ? 'Đang bật' : 'Hoạt động'}</span>;
  if (value === 'LOCKED' || value === 'CLOSED' || value === 'Tắt') return <span className="db-badge db-badge-gray">{value === 'Tắt' ? 'Đang tắt' : value === 'LOCKED' ? 'Đã khóa' : 'Đã đóng'}</span>;
  if (value === 'TODO') return <span className="db-badge db-badge-amber">Cần làm</span>;
  if (value === 'DONE') return <span className="db-badge db-badge-green">Hoàn thành</span>;
  return value === '' || value === null || value === undefined ? <span className="db-empty-value">—</span> : String(value);
}

export default function DatabaseManager({ tableName = 'users', search = '' }) {
  const [tables, setTables] = useState(tablesSeed);
  const [localSearch, setLocalSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [feedback, setFeedback] = useState('');

  const activeTable = tables.find((table) => table.name === tableName) || tables[0];
  const visibleRows = useMemo(() => {
    const query = `${search} ${localSearch}`.trim().toLowerCase();
    if (!query) return activeTable.rows;
    return activeTable.rows.filter((row) => Object.values(row).some((value) => String(value).toLowerCase().includes(query)));
  }, [activeTable, localSearch, search]);

  useEffect(() => {
    setLocalSearch('');
    setEditor(null);
    setFeedback('');
  }, [tableName]);

  const openEditor = (mode, row) => {
    const fields = activeTable.fields || [];
    setEditor({
      mode,
      key: row ? rowKey(row, activeTable.key) : null,
      values: row
        ? Object.fromEntries(fields.map((field) => [field, row[field] ?? '']))
        : Object.fromEntries(fields.filter((field) => field !== activeTable.autoKey).map((field) => [field, ''])),
    });
  };

  const saveRecord = (values) => {
    const now = createTimestamp();
    if (editor.mode === 'create') {
      const newRow = { ...values };
      if (activeTable.autoKey) {
        newRow[activeTable.autoKey] = Math.max(0, ...activeTable.rows.map((row) => Number(row[activeTable.autoKey]) || 0)) + 1;
      }
      if (activeTable.columns.includes('created_at')) newRow.created_at = now;
      if (activeTable.columns.includes('updated_at')) newRow.updated_at = now;
      const hasDuplicate = activeTable.rows.some((row) =>
        activeTable.key.every((field) => String(row[field] ?? '') === String(newRow[field] ?? ''))
      ) || (activeTable.unique || []).some((field) =>
        activeTable.rows.some((row) => String(row[field] ?? '') === String(newRow[field] ?? ''))
      );
      if (hasDuplicate) {
        setFeedback(`Khóa chính hoặc giá trị duy nhất đã tồn tại trong bảng ${activeTable.name}.`);
        return;
      }
      setTables((current) => current.map((table) => table.name === activeTable.name
        ? { ...table, rows: [newRow, ...table.rows] }
        : table));
    } else {
      setTables((current) => current.map((table) => table.name === activeTable.name
        ? {
          ...table,
          rows: table.rows.map((row) => rowKey(row, table.key) === editor.key
            ? { ...row, ...values, ...(row.updated_at !== undefined ? { updated_at: now } : {}) }
            : row),
        }
        : table));
    }
    setEditor(null);
    setFeedback('Đã cập nhật bản xem trước trên trình duyệt. Chưa ghi vào MySQL vì chưa có API quản trị.');
  };

  const deleteRecord = (row) => {
    if (!window.confirm(`Xóa bản ghi ${rowKey(row, activeTable.key)} khỏi bản xem trước?`)) return;
    setTables((current) => current.map((table) => table.name === activeTable.name
      ? { ...table, rows: table.rows.filter((item) => rowKey(item, table.key) !== rowKey(row, table.key)) }
      : table));
    setFeedback('Đã xóa bản ghi khỏi bản xem trước trên trình duyệt.');
  };

  const revokeToken = (row) => {
    setTables((current) => current.map((table) => table.name === activeTable.name
      ? { ...table, rows: table.rows.map((item) => item.id === row.id ? { ...item, revoked: true } : item) }
      : table));
    setFeedback('Đã cập nhật trạng thái mẫu. Chưa thu hồi token trong backend.');
  };

  return (
    <section className="database-manager">
      <header className="database-heading">
        <div>
          <div className="eyebrow">QUẢN LÝ BẢNG · {activeTable.name.toUpperCase()}</div>
          <h1>{activeTable.label}</h1>
          <p>{activeTable.description}.</p>
        </div>
        <span className="database-count">{activeTable.rows.length} bản ghi mẫu</span>
      </header>

      <div className="database-warning">
        <span className="database-warning-icon">i</span>
        <p><strong>Chế độ xem trước.</strong> Danh sách lấy từ dữ liệu seed SQL; thao tác thêm, sửa, xóa chỉ thay đổi dữ liệu trong phiên trình duyệt hiện tại. Backend chưa có API quản trị để ghi vào MySQL.</p>
      </div>

      {feedback && <div className="database-feedback" role="status">{feedback}<button onClick={() => setFeedback('')} aria-label="Đóng thông báo">×</button></div>}

      <div className="database-workspace">
        <div className="database-content">
          <div className="database-content-heading">
            <div><h2>Bản ghi</h2><p><code>{activeTable.name}</code><span>·</span>{activeTable.description}</p></div>
            {activeTable.mode === 'full' && <button className="button button-primary" onClick={() => openEditor('create')}><span>+</span>Thêm bản ghi</button>}
          </div>
          <div className="database-table-meta">
            <span className={`database-mode mode-${activeTable.mode}`}>{modeLabels[activeTable.mode]}</span>
            <label className="database-search"><span>⌕</span><input aria-label={`Tìm trong bảng ${activeTable.name}`} placeholder="Lọc bản ghi..." value={localSearch} onChange={(event) => setLocalSearch(event.target.value)} /></label>
            <span className="database-visible-count">{visibleRows.length} / {activeTable.rows.length}</span>
          </div>
          <div className="database-records">
            <table className="database-record-table">
              <thead><tr>{activeTable.columns.map((column) => <th key={column}>{column}</th>)}{activeTable.mode !== 'readonly' && <th className="db-actions-head">Thao tác</th>}</tr></thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={rowKey(row, activeTable.key)}>
                    {activeTable.columns.map((column) => <td key={column}><CellValue value={row[column]} column={column} /></td>)}
                    {activeTable.mode !== 'readonly' && <td className="db-actions">
                      {activeTable.mode === 'full' && <button onClick={() => openEditor('edit', row)}>Sửa</button>}
                      {activeTable.mode === 'revoke' && <button disabled={row.revoked} onClick={() => revokeToken(row)}>{row.revoked ? 'Đã thu hồi' : 'Thu hồi'}</button>}
                      {activeTable.mode === 'moderate' && <button className="db-delete" onClick={() => deleteRecord(row)}>Xóa</button>}
                      {activeTable.mode === 'full' && <button className="db-delete" onClick={() => deleteRecord(row)}>Xóa</button>}
                    </td>}
                  </tr>
                ))}
                {visibleRows.length === 0 && <tr><td className="database-empty" colSpan={activeTable.columns.length + (activeTable.mode === 'readonly' ? 0 : 1)}>Không tìm thấy bản ghi phù hợp.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="database-content-footer">
            <span>Khóa chính: <strong>{activeTable.key.join(' + ')}</strong></span>
            <span>{activeTable.mode === 'readonly' ? 'Dữ liệu lịch sử · chỉ đọc' : modeLabels[activeTable.mode]}</span>
          </div>
        </div>
      </div>

      {editor && <RecordEditor table={activeTable} editor={editor} onClose={() => setEditor(null)} onSave={saveRecord} />}
    </section>
  );
}

function RecordEditor({ table, editor, onClose, onSave }) {
  const [values, setValues] = useState(editor.values);
  const fields = table.fields.filter((field) => editor.mode === 'edit' || field !== table.autoKey);

  return (
    <div className="record-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="record-modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title">
        <header><div><h2 id="record-modal-title">{editor.mode === 'create' ? 'Thêm bản ghi' : 'Chỉnh sửa bản ghi'}</h2><p>Bảng <code>{table.name}</code></p></div><button aria-label="Đóng" onClick={onClose}>×</button></header>
        <form onSubmit={(event) => { event.preventDefault(); onSave(values); }}>
          <div className="record-form-grid">
            {fields.filter((field) => editor.mode === 'create' || !table.key.includes(field)).map((field) => {
              const isOptional = (table.optional || []).includes(field);
              return <label className={`record-field ${['description', 'content', 'bio'].includes(field) ? 'record-field-wide' : ''}`} key={field}>
                <span>{field}{isOptional && <small> · tùy chọn</small>}</span>
                {table.options?.[field]
                  ? <select required={!isOptional} value={values[field] ?? ''} onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))}><option value="">Chọn giá trị</option>{table.options[field].map((option) => <option key={option} value={option}>{option}</option>)}</select>
                  : ['description', 'content', 'bio'].includes(field)
                    ? <textarea required={!isOptional} rows={3} value={values[field] ?? ''} onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))} />
                    : <input required={!isOptional} value={values[field] ?? ''} onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))} />}
              </label>;
            })}
          </div>
          <footer><button type="button" className="button button-cancel" onClick={onClose}>Hủy</button><button type="submit" className="button button-primary">{editor.mode === 'create' ? 'Tạo bản ghi' : 'Lưu thay đổi'}</button></footer>
        </form>
      </section>
    </div>
  );
}
