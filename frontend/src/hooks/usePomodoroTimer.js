import { useEffect, useRef, useState } from 'react';
import { pomodoroApi } from '../api/pomodoroApi';
import { getApiData } from '../constants/studySpaces';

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

export function usePomodoroTimer(onComplete, authenticated = false) {
  const [mode, setMode] = useState('Pomodoro');
  const [lengths, setLengths] = useState(TIMER_LENGTHS);
  const [seconds, setSeconds] = useState(TIMER_LENGTHS.Pomodoro);
  const [isRunning, setIsRunning] = useState(false);
  const activeSession = useRef(null);
  const completedSession = useRef(null);

  useEffect(() => {
    if (!authenticated) return undefined;
    let current = true;
    pomodoroApi.settings().then((response) => {
      if (!current) return;
      const settings = getApiData(response);
      const next = { Pomodoro: (settings.focusMinutes || 25) * 60, 'Short Break': (settings.breakMinutes || 5) * 60, 'Long Break': 15 * 60 };
      setLengths(next);
      setSeconds((remaining) => remaining === TIMER_LENGTHS.Pomodoro ? next.Pomodoro : remaining);
    }).catch(() => {});
    return () => { current = false; };
  }, [authenticated]);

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
    if (mode === 'Pomodoro' && activeSession.current && completedSession.current !== activeSession.current) {
      completedSession.current = activeSession.current;
      pomodoroApi.complete(activeSession.current).catch(() => {});
    }
    activeSession.current = null;
    onComplete();
  }, [isRunning, mode, onComplete, seconds]);

  const selectMode = (nextMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSeconds(lengths[nextMode]);
    activeSession.current = null;
  };

  const startOrPause = async () => {
    if (isRunning) { setIsRunning(false); return; }
    if (seconds === 0) setSeconds(lengths[mode]);
    if (mode === 'Pomodoro' && authenticated && !activeSession.current) {
      try {
        const response = await pomodoroApi.start();
        activeSession.current = getApiData(response).id;
      } catch { /* Keep the local timer usable if the service is offline. */ }
    }
    setIsRunning(true);
  };

  const reset = () => {
    setIsRunning(false);
    setSeconds(lengths[mode]);
    activeSession.current = null;
  };

  const saveSettings = async (focusMinutes, breakMinutes) => {
    const next = { Pomodoro: focusMinutes * 60, 'Short Break': breakMinutes * 60, 'Long Break': 15 * 60 };
    if (authenticated) await pomodoroApi.saveSettings({ focusMinutes, breakMinutes });
    setLengths(next);
    setSeconds((remaining) => remaining === lengths[mode] ? next[mode] : remaining);
  };

  return {
    mode,
    seconds,
    isRunning,
    selectMode,
    startOrPause,
    reset,
    lengths,
    saveSettings,
  };
}
