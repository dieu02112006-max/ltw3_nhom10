import { formatClock } from '../hooks/usePomodoroTimer';

const TIMER_MODES = ['Pomodoro', 'Short Break', 'Long Break'];

export default function TimerWidget({
  mode,
  seconds,
  isRunning,
  onReset,
  onSelectMode,
  onStartOrPause,
}) {
  const totalSeconds = {
    Pomodoro: 25 * 60,
    'Short Break': 5 * 60,
    'Long Break': 15 * 60,
  }[mode];
  const progress = Math.max(0, 100 - (seconds / totalSeconds) * 100);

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

        <button className="timer-settings" title="Timer settings">
          ⚙
        </button>
      </div>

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
