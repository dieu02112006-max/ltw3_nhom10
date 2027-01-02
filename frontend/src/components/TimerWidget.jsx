import { useEffect, useState } from 'react';
import { formatClock } from '../hooks/usePomodoroTimer';

const TIMER_MODES = ['Pomodoro', 'Short Break', 'Long Break'];

export default function TimerWidget({
  mode,
  seconds,
  isRunning,
  isStarting = false,
  syncError = '',
  onRetrySync,
  autoCycle = false,
  focusRounds = 0,
  onToggleAutoCycle,
  focusTask,
  onClearFocusTask,
  onReset,
  onSelectMode,
  onStartOrPause,
  lengths = { Pomodoro: 25 * 60, 'Short Break': 5 * 60, 'Long Break': 15 * 60 },
  onSaveSettings,
  authenticated = false,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState(Math.round(lengths.Pomodoro / 60));
  const [breakMinutes, setBreakMinutes] = useState(Math.round(lengths['Short Break'] / 60));
  const [settingsMessage, setSettingsMessage] = useState('');
  useEffect(() => { setFocusMinutes(Math.round(lengths.Pomodoro / 60)); setBreakMinutes(Math.round(lengths['Short Break'] / 60)); }, [lengths]);
  const totalSeconds = lengths[mode];
  const progress = Math.max(0, 100 - (seconds / totalSeconds) * 100);

  async function save(event) {
    event.preventDefault();
    try { await onSaveSettings(Number(focusMinutes), Number(breakMinutes)); setSettingsMessage('Đã lưu cài đặt timer.'); }
    catch { setSettingsMessage('Không lưu được. Hãy kiểm tra đăng nhập và backend.'); }
  }

  return (
    <section className="timer-widget" data-mode={mode} aria-label="Pomodoro timer">
      <div className="timer-widget-top">
        <button className="timer-profile">
          <span className="timer-profile-dot" />
          <span>
            <small>{mode === 'Pomodoro' ? (focusTask ? 'ĐANG TẬP TRUNG VÀO' : 'PHIÊN TẬP TRUNG') : 'THỜI GIAN NGHỈ'}</small>
            <strong>{mode === 'Pomodoro' ? focusTask?.title ?? (isRunning ? 'Đang chạy' : 'Sẵn sàng') : mode === 'Short Break' ? 'Nghỉ ngắn' : 'Nghỉ dài'}</strong>
          </span>
        </button>

        {focusTask && <button className="timer-clear-task" onClick={onClearFocusTask} aria-label="Bỏ công việc khỏi phiên tập trung" title="Bỏ công việc">×</button>}
        <button className="timer-settings" title="Timer settings" aria-expanded={settingsOpen} onClick={() => { setSettingsOpen((open) => !open); setSettingsMessage(''); }}>
          ⚙
        </button>
      </div>

      {settingsOpen && <form className="timer-settings-form" onSubmit={save}><label>Tập trung (1–120 phút)<input type="number" min="1" max="120" required value={focusMinutes} onChange={(event) => setFocusMinutes(event.target.value)} /></label><label>Nghỉ ngắn (1–60 phút)<input type="number" min="1" max="60" required value={breakMinutes} onChange={(event) => setBreakMinutes(event.target.value)} /></label><button type="submit">Lưu</button>{!authenticated && <small>Cài đặt chỉ lưu trên phiên này khi chưa đăng nhập.</small>}{settingsMessage && <small role="status">{settingsMessage}</small>}</form>}

      <div className="timer-main">
        <div
          className={`timer-dial ${isRunning ? 'timer-dial-running' : ''}`}
          style={{ '--timer-progress': `${progress * 3.6}deg` }}
        >
          <span className="timer-dial-mode">{mode === 'Pomodoro' ? 'Tập trung' : mode === 'Short Break' ? 'Nghỉ ngắn' : 'Nghỉ dài'}</span>
          <div className="timer-value">{formatClock(seconds)}</div>
          <span className="timer-dial-subtitle">{isRunning ? 'Giữ nhịp • giữ bình tĩnh' : 'Khởi động khi đã sẵn sàng'}</span>
        </div>
        <div className="timer-actions">
          <button className="timer-start" onClick={onStartOrPause} disabled={isStarting}>
            <span>{isRunning ? 'Ⅱ' : '▶'}</span>
            {isStarting ? 'Đang đồng bộ…' : isRunning ? 'Tạm dừng' : 'Bắt đầu'}
          </button>
          <button className="timer-reset" onClick={onReset} aria-label="Đặt lại đồng hồ" disabled={isStarting}>
            ↻
          </button>
        </div>
      </div>

      <div className="timer-modes">
        {TIMER_MODES.map((timerMode) => (
          <button
            className={mode === timerMode ? 'mode-current' : ''}
            key={timerMode}
            onClick={() => onSelectMode(timerMode)}
            disabled={isStarting}
          >
            {timerMode === 'Pomodoro' ? 'Tập trung' : timerMode === 'Short Break' ? 'Nghỉ ngắn' : 'Nghỉ dài'}
          </button>
        ))}
      </div>

      <div className="timer-cycle-controls">
        <button className={autoCycle ? 'timer-auto-active' : ''} onClick={onToggleAutoCycle} aria-pressed={autoCycle} title="Tự chuyển giữa 4 phiên tập trung, nghỉ ngắn và nghỉ dài">
          <span>↻</span> Tự động {autoCycle ? 'bật' : 'tắt'}
        </button>
        <small>{focusRounds}/4 phiên tập trung</small>
      </div>

      <div className="timer-progress">
        <span style={{ width: `${progress}%` }} />
      </div>
      {syncError && <div className="timer-sync-note" role="status">{syncError}{seconds === 0 && mode === 'Pomodoro' && onRetrySync && <button onClick={onRetrySync}>Thử lưu lại</button>}</div>}
    </section>
  );
}
