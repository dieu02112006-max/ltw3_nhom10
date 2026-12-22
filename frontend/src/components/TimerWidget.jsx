import { useEffect, useState } from 'react';
import { formatClock } from '../hooks/usePomodoroTimer';

const TIMER_MODES = ['Pomodoro', 'Short Break', 'Long Break'];

export default function TimerWidget({
  mode,
  seconds,
  isRunning,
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
    <section className="timer-widget" aria-label="Pomodoro timer">
      <div className="timer-widget-top">
        <button className="timer-profile">
          ◉ <span>Personal</span>⌄
        </button>

        <div className="timer-dots">
          <i />
          <i />
          <i />
          <i />
        </div>

        <button className="timer-settings" title="Timer settings" aria-expanded={settingsOpen} onClick={() => { setSettingsOpen((open) => !open); setSettingsMessage(''); }}>
          ⚙
        </button>
      </div>

      {settingsOpen && <form className="timer-settings-form" onSubmit={save}><label>Tập trung (1–120 phút)<input type="number" min="1" max="120" required value={focusMinutes} onChange={(event) => setFocusMinutes(event.target.value)} /></label><label>Nghỉ ngắn (1–60 phút)<input type="number" min="1" max="60" required value={breakMinutes} onChange={(event) => setBreakMinutes(event.target.value)} /></label><button type="submit">Lưu</button>{!authenticated && <small>Cài đặt chỉ lưu trên phiên này khi chưa đăng nhập.</small>}{settingsMessage && <small role="status">{settingsMessage}</small>}</form>}

      <div className="timer-main">
        <div className="timer-value">{formatClock(seconds)}</div>
        <button className="timer-start" onClick={onStartOrPause}>
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button className="timer-reset" onClick={onReset} aria-label="Reset timer">
          ↻
        </button>
      </div>

      <div className="timer-modes">
        {TIMER_MODES.map((timerMode) => (
          <button
            className={mode === timerMode ? 'mode-current' : ''}
            key={timerMode}
            onClick={() => onSelectMode(timerMode)}
          >
            {timerMode}
          </button>
        ))}
      </div>

      <div className="timer-progress">
        <span style={{ width: `${progress}%` }} />
      </div>
    </section>
  );
}
