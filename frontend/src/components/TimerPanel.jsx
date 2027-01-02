import { useEffect, useState } from 'react';
import { pomodoroApi } from '../api/pomodoroApi';
import { statsApi } from '../api/statsApi';
import { getApiData } from '../constants/studySpaces';

function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' }).format(new Date(value));
}

export default function TimerPanel() {
  const [data, setData] = useState({ settings: null, sessions: [], stats: null, loading: true, error: '' });
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let current = true;
    setData((previous) => ({ ...previous, loading: true, error: '' }));
    Promise.allSettled([pomodoroApi.settings(), pomodoroApi.sessions(), statsApi.summary()])
      .then((results) => {
        if (!current) return;
        const [settingsResult, sessionsResult, statsResult] = results;
        setData({
          settings: settingsResult.status === 'fulfilled' ? getApiData(settingsResult.value) : null,
          sessions: sessionsResult.status === 'fulfilled' ? getApiData(sessionsResult.value) : [],
          stats: statsResult.status === 'fulfilled' ? getApiData(statsResult.value) : null,
          loading: false,
          error: results.every((result) => result.status === 'rejected')
            ? (localStorage.getItem('vs-token') ? 'Không tải được dữ liệu timer. Kiểm tra productivity-service.' : 'Đăng nhập để xem dữ liệu timer của tài khoản.')
            : results.some((result) => result.status === 'rejected') ? 'Một phần dữ liệu chưa tải được. Hãy thử làm mới.' : '',
        });
      });
    return () => { current = false; };
  }, [refreshCount]);

  const settings = data.settings ?? { focusMinutes: 25, breakMinutes: 5 };
  const stats = data.stats ?? { totalFocusMinutes: 0, completedSessions: 0 };

  return (
    <div className="timer-panel-content">
      <div className="timer-plan-card"><span>◴</span><div><small>CÀI ĐẶT TÀI KHOẢN</small><strong>{settings.focusMinutes} phút tập trung · {settings.breakMinutes} phút nghỉ</strong><p>Thời lượng mặc định cho các phiên Pomodoro.</p></div></div>
      <div className="timer-stats-grid">
        <div><strong>{stats.completedSessions}</strong><span>phiên hoàn thành</span></div>
        <div><strong>{stats.totalFocusMinutes}<small>p</small></strong><span>tổng tập trung</span></div>
        <div><strong>{data.sessions.length}</strong><span>phiên gần đây</span></div>
      </div>
      <div className="timer-history-heading"><div><strong>Lịch sử Pomodoro</strong><span>7 NGÀY GẦN NHẤT</span></div><button onClick={() => setRefreshCount((count) => count + 1)} disabled={data.loading} aria-label="Làm mới lịch sử timer" title="Làm mới">{data.loading ? '…' : '↻'}</button></div>
      <div className="timer-history-list">
        {data.loading && <div className="calendar-empty">Đang tải lịch sử…</div>}
        {!data.loading && data.sessions.map((session) => <div className="timer-history-row" key={session.id}>
          <span className="timer-history-check">{session.completed ? '✓' : '○'}</span>
          <div><strong>Phiên tập trung</strong><small>{formatDateTime(session.startedAt)}</small></div>
          <span>{session.focusMinutes} phút</span>
        </div>)}
        {!data.loading && data.sessions.length === 0 && <div className="calendar-empty">Chưa có phiên Pomodoro hoàn thành.</div>}
      </div>
      {data.error && <p className="timer-sample-note" role="status">{data.error}</p>}
    </div>
  );
}
