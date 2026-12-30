import { useState } from 'react';
import { profileApi } from '../api/profileApi';

export default function ProfileDialog({ user, onClose, onUpdate, onLogout, onNotify }) {
  const [name, setName] = useState(user.displayName || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatar, setAvatar] = useState(user.avatarUrl || '');
  const [passwordMode, setPasswordMode] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (passwordMode) {
        await profileApi.changePassword({ currentPassword: current, newPassword: next });
        onNotify('Đã đổi mật khẩu. Vui lòng đăng nhập lại.');
        await onLogout();
      } else {
        const response = await profileApi.update({ displayName: name.trim(), bio: bio.trim(), avatarUrl: avatar.trim() });
        onUpdate(response.data);
        onNotify('Đã lưu hồ sơ.');
        onClose();
      }
    } catch (err) { setError(err.response?.data?.message || 'Không lưu được thay đổi.'); }
    finally { setBusy(false); }
  }

  return <div className="modal-shade" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="room-modal" role="dialog" aria-modal="true" aria-label="Hồ sơ cá nhân">
      <button className="modal-close" onClick={onClose} aria-label="Đóng">×</button>
      <span className="modal-eyebrow">TÀI KHOẢN</span>
      <h2>{passwordMode ? 'Đổi mật khẩu' : 'Hồ sơ cá nhân'}</h2>
      <p>{user.email}</p>
      <form onSubmit={submit}>
        {passwordMode ? <>
          <label>Mật khẩu hiện tại<input type="password" autoComplete="current-password" required value={current} onChange={e => setCurrent(e.target.value)} /></label>
          <label>Mật khẩu mới<input type="password" autoComplete="new-password" required minLength={8} value={next} onChange={e => setNext(e.target.value)} /></label>
        </> : <>
          <label>Tên hiển thị<input required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>
          <label>Giới thiệu<input maxLength={500} value={bio} onChange={e => setBio(e.target.value)} /></label>
          <label>URL ảnh đại diện<input type="url" maxLength={500} value={avatar} onChange={e => setAvatar(e.target.value)} /></label>
        </>}
        {error && <div className="auth-error" role="alert">{error}</div>}
        <button className="modal-submit" disabled={busy || (!passwordMode && !name.trim())}>{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
      </form>
      <div className="room-workspace-actions">
        <button onClick={() => { setPasswordMode(!passwordMode); setError(''); setCurrent(''); setNext(''); }}>{passwordMode ? 'Về hồ sơ' : 'Đổi mật khẩu'}</button>
        <button onClick={onLogout}>Đăng xuất</button>
      </div>
    </section>
  </div>;
}
