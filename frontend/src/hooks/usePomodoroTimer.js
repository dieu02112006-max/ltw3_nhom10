import { useEffect, useState } from 'react';

const TIMER_LENGTHS = {
  Pomodoro: 25 * 60,
  'Short Break': 5 * 60,
  'Long Break': 15 * 60,
};

export function formatClock(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

export function usePomodoroTimer(onComplete) {
  const [mode, setMode] = useState('Pomodoro');
  const [seconds, setSeconds] = useState(TIMER_LENGTHS.Pomodoro);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = window.setInterval(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || seconds !== 0) return;

    setIsRunning(false);
    onComplete();
  }, [isRunning, onComplete, seconds]);

  const selectMode = (nextMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSeconds(TIMER_LENGTHS[nextMode]);
  };

  const startOrPause = () => {
    if (seconds === 0) setSeconds(TIMER_LENGTHS[mode]);
    setIsRunning((running) => !running);
  };

  const reset = () => {
    setIsRunning(false);
    setSeconds(TIMER_LENGTHS[mode]);
  };

  return {
    mode,
    seconds,
    isRunning,
    selectMode,
    startOrPause,
    reset,
  };
}
