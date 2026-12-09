import { useState } from 'react';
import { authApi } from '../api/authApi.js';

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const registering = mode === 'register';

  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const response = registering
        ? await authApi.register({ email, password, displayName })
        : await authApi.login({ email, password });
      if (!response.success) throw new Error(response.message || 'Không thể xác thực tài khoản.');
      onLogin(response.data);
    } catch (e) {
      const message = e.response?.data?.message || e.message;
      setError(message?.includes('Network Error') ? 'Không kết nối được auth-service. Hãy kiểm tra service ở cổng 8081.' : message || 'Đã có lỗi, vui lòng thử lại.');
    } finally { setLoading(false); }
  }

  return <main className="auth-screen"><div className="auth-photo"><div className="auth-photo-shade"/><a className="brand auth-brand" href="#"><span className="brand-mark">s</span><span>still<span className="brand-light">space</span><small>YOUR STUDY SANCTUARY</small></span></a><div className="auth-quote"><span>✳ &nbsp;A LITTLE SPACE FOR BIG IDEAS</span><h1>Find your<br/>quiet place.</h1><p>Không gian nhỏ cho những mục tiêu lớn.<br/>Bắt đầu nhịp học của bạn, theo cách riêng.</p><div className="auth-photo-credit">A slower morning, a clearer mind.</div></div></div><section className="auth-form-side"><div className="auth-form-wrap"><div className="auth-mobile-brand"><span className="brand-mark">s</span> stillspace</div><div className="section-kicker">{registering ? 'BẮT ĐẦU HÀNH TRÌNH' : 'CHÀO MỪNG BẠN TRỞ LẠI'}</div><h2>{registering ? 'Tạo tài khoản' : 'Đăng nhập'}</h2><p className="auth-subtitle">{registering ? 'Tạo một góc nhỏ dành riêng cho việc học của bạn.' : 'Đăng nhập để tiếp tục phiên học của bạn.'}</p><form onSubmit={submit} className="auth-form">{registering && <label>Tên hiển thị<input autoComplete="name" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Ví dụ: An Nguyễn" required maxLength={100}/></label>}<label>Email<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="ban@email.com" required maxLength={190}/></label><label>Mật khẩu<input type="password" autoComplete={registering ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder={registering ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'} required minLength={registering ? 8 : undefined}/></label>{error && <div className="auth-error" role="alert">{error}</div>}<button className="auth-submit" disabled={loading}>{loading ? 'Đang xử lý…' : registering ? 'Tạo tài khoản' : 'Đăng nhập'}<span>→</span></button></form><div className="auth-switch">{registering ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'} <button onClick={() => { setMode(registering ? 'login' : 'register'); setError(''); }}>{registering ? 'Đăng nhập' : 'Đăng ký'}</button></div><div className="auth-terms">Bằng việc tiếp tục, bạn đồng ý sử dụng Stillspace với sự tử tế và tôn trọng.</div></div></section></main>;
}
