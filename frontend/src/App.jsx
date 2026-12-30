import { useEffect, useState } from 'react';
import AdminApp from './AdminApp.jsx';
import UserApp from './UserApp.jsx';
import { authApi } from './api/authApi.js';
import { profileApi } from './api/profileApi.js';

function readSession() {
  try {
    const user = JSON.parse(localStorage.getItem('vs-user') || 'null');
    const accessToken = localStorage.getItem('vs-token');
    const refreshToken = localStorage.getItem('vs-refresh');
    return accessToken && user ? { accessToken, refreshToken, user } : null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  localStorage.setItem('vs-token', session.accessToken);
  localStorage.setItem('vs-refresh', session.refreshToken);
  localStorage.setItem('vs-user', JSON.stringify(session.user));
}

function clearSession() {
  localStorage.removeItem('vs-token');
  localStorage.removeItem('vs-refresh');
  localStorage.removeItem('vs-user');
}

export default function App() {
  const [session, setSession] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [adminRoute, setAdminRoute] = useState(window.location.pathname === '/admin');
  const [authMode, setAuthMode] = useState('');

  useEffect(() => {
    const saved = readSession();
    if (!saved) {
      clearSession();
      setSessionReady(true);
      return;
    }

    profileApi.me()
      .then((response) => {
        const user = response.data;
        if (!user?.role) throw new Error('Không xác minh được tài khoản.');
        const latest = readSession();
        if (!latest) throw new Error('Phiên đăng nhập đã hết hạn.');
        const verified = { ...latest, user };
        saveSession(verified);
        setSession(verified);
      })
      .catch((error) => {
        if (error.response?.status === 401 || error.response?.status === 403 || error.response?.status === 404) {
          clearSession();
          setSession(null);
        } else {
          setSession(saved);
        }
      })
      .finally(() => setSessionReady(true));
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const nextAdminRoute = window.location.pathname === '/admin';
      setAdminRoute(nextAdminRoute);
      if (!nextAdminRoute) setAuthMode('');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onSessionExpired = () => {
      setSession(null);
      setAuthMode('login');
      if (window.location.pathname === '/admin') {
        setAdminRoute(true);
        setAuthMode('login');
      } else {
        setAdminRoute(false);
        window.history.replaceState({}, '', '/');
      }
    };
    window.addEventListener('vs-session-expired', onSessionExpired);
    return () => window.removeEventListener('vs-session-expired', onSessionExpired);
  }, []);

  function handleLogin(data) {
    const next = { accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user };
    saveSession(next);
    setSession(next);
    setAuthMode('');
  }

  function updateUser(user) {
    setSession(current => {
      if (!current) return current;
      const next = { ...current, user };
      localStorage.setItem('vs-user', JSON.stringify(user));
      return next;
    });
  }

  async function handleLogout() {
    try {
      const refreshToken = localStorage.getItem('vs-refresh');
      if (refreshToken) await authApi.logout({ refreshToken });
    } catch {
      // Clear the browser session even if the auth service is offline.
    }
    clearSession();
    setSession(null);
    setAdminRoute(false);
    setAuthMode('');
    window.history.replaceState({}, '', '/');
  }

  function openAdmin() {
    window.history.pushState({}, '', '/admin');
    setAdminRoute(true);
  }

  function goHome() {
    window.history.pushState({}, '', '/');
    setAdminRoute(false);
    setAuthMode('');
  }

  if (!sessionReady) return <div className="session-loading">Đang mở không gian học…</div>;
  if (adminRoute && session?.user?.role === 'ADMIN') {
    return <AdminApp user={session.user} onHome={goHome} onLogout={handleLogout} />;
  }

  const effectiveAuthMode = adminRoute && !session ? (authMode || 'login') : authMode;
  const adminAccessDialog = adminRoute && session
    ? <AdminAccessDialog onHome={goHome} onLogout={handleLogout} />
    : null;

  return <UserApp
    session={session}
    onOpenAuth={setAuthMode}
    onOpenAdmin={openAdmin}
    onLogout={handleLogout}
    onUpdateUser={updateUser}
    authDialog={adminAccessDialog || (effectiveAuthMode ? <AuthDialog mode={effectiveAuthMode} adminLogin={adminRoute} onModeChange={setAuthMode} onClose={goHome} onLogin={handleLogin} /> : null)}
  />;
}

function AdminAccessDialog({ onHome, onLogout }) {
  return <div className="modal-shade"><section className="room-modal auth-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-access-title"><span className="modal-eyebrow">TRANG QUẢN TRỊ</span><h2 id="admin-access-title">Tài khoản chưa có quyền ADMIN</h2><p>Bạn đã đăng nhập, nhưng tài khoản hiện tại chưa được cấp quyền quản trị. Hãy dùng tài khoản ADMIN hoặc quay lại không gian học.</p><button className="modal-submit" onClick={onHome}>Về trang học tập <span>→</span></button><div className="auth-switch"><button onClick={onLogout}>Đăng xuất</button></div></section></div>;
}

function AuthDialog({ mode, adminLogin = false, onModeChange, onClose, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const registering = mode === 'register';

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = registering
        ? await authApi.register({ email, password, displayName })
        : await authApi.login({ email, password });
      if (!response.success || !response.data?.accessToken) throw new Error(response.message || 'Không đăng nhập được.');
      onLogin(response.data);
    } catch (requestError) {
      const responseMessage = requestError.response?.data?.message;
      setError(responseMessage || (requestError.request
        ? 'Không kết nối được auth-service ở cổng 8081. Hãy khởi động auth-service và kiểm tra kết nối MySQL.'
        : requestError.message || 'Đã có lỗi. Hãy thử lại.'));
    } finally {
      setBusy(false);
    }
  }

  return <div className="modal-shade" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="room-modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close" onClick={onClose} aria-label="Đóng">×</button><span className="modal-eyebrow">{registering ? 'BẮT ĐẦU HÀNH TRÌNH' : adminLogin ? 'TRANG QUẢN TRỊ' : 'CHÀO MỪNG BẠN TRỞ LẠI'}</span><h2 id="auth-title">{registering ? 'Tạo tài khoản' : adminLogin ? 'Đăng nhập quản trị' : 'Đăng nhập'}</h2><p>{registering ? 'Tạo một góc nhỏ dành riêng cho việc học của bạn.' : adminLogin ? 'Đăng nhập bằng tài khoản có quyền ADMIN để tiếp tục.' : 'Đăng nhập để tiếp tục phiên học tập.'}</p><form onSubmit={submit}>{registering && <label>Tên hiển thị<input autoComplete="name" required maxLength={100} value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Tên của bạn" /></label>}<label>Email<input type="email" autoComplete="email" required maxLength={190} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ban@email.com" /></label><label>Mật khẩu<input type="password" autoComplete={registering ? 'new-password' : 'current-password'} required minLength={registering ? 8 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={registering ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'} /></label>{error && <div className="auth-error" role="alert">{error}</div>}<button className="modal-submit" disabled={busy}>{busy ? 'Đang xử lý…' : registering ? 'Tạo tài khoản' : 'Đăng nhập'} <span>→</span></button></form><div className="auth-switch">{registering ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'} <button onClick={() => { setError(''); onModeChange(registering ? 'login' : 'register'); }}>{registering ? 'Đăng nhập' : 'Đăng ký'}</button></div></section></div>;
}
