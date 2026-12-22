import { useMemo, useState } from 'react';
import { adminApi } from './api/adminApi';

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date(value));
}

export default function DatabaseManager({ users = [], search = '', loading = false, onUsersChange }) {
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const visibleUsers = useMemo(() => users.filter((user) => `${user.email} ${user.role} ${user.status}`.toLowerCase().includes(search.toLowerCase())), [search, users]);

  async function toggleStatus(user) {
    const nextStatus = user.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setBusyId(user.id);
    setError('');
    try {
      await adminApi.setUserStatus(user.id, nextStatus);
      onUsersChange();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không cập nhật được tài khoản.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="database-manager">
      <header className="database-heading"><div><div className="eyebrow">QUẢN LÝ TÀI KHOẢN</div><h1>Người dùng</h1><p>Danh sách được lấy trực tiếp từ auth-service và MySQL.</p></div><span className="database-count">{users.length} tài khoản</span></header>
      {error && <div className="database-feedback" role="alert">{error}</div>}
      <div className="database-workspace"><div className="database-content">
        <div className="database-content-heading"><div><h2>Tài khoản</h2><p><code>users</code><span>·</span>Trạng thái và quyền truy cập hiện tại</p></div></div>
        <div className="database-table-meta"><span className="database-mode mode-readonly">DỮ LIỆU TRỰC TIẾP</span><span className="database-visible-count">{visibleUsers.length} / {users.length}</span></div>
        <div className="database-records"><table className="database-record-table"><thead><tr><th>ID</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
          <tbody>
            {loading && <tr><td className="database-empty" colSpan={6}>Đang tải tài khoản…</td></tr>}
            {!loading && visibleUsers.map((user) => <tr key={user.id}><td>{user.id}</td><td>{user.email}</td><td>{user.role}</td><td>{user.status}</td><td>{formatDate(user.createdAt)}</td><td><button disabled={busyId === user.id} onClick={() => toggleStatus(user)}>{busyId === user.id ? 'Đang lưu…' : user.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}</button></td></tr>)}
            {!loading && visibleUsers.length === 0 && <tr><td className="database-empty" colSpan={6}>Không có tài khoản phù hợp trong database.</td></tr>}
          </tbody>
        </table></div>
        <div className="database-content-footer"><span>Nguồn dữ liệu: <strong>auth-service / MySQL</strong></span><span>Không có dữ liệu minh họa</span></div>
      </div></div>
    </section>
  );
}
