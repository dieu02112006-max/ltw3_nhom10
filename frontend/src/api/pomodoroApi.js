import { productivityClient } from './productivityClient';
export const pomodoroApi = {
  settings: async () => (await productivityClient.get('/pomodoro/settings')).data,
  saveSettings: async (data) => (await productivityClient.put('/pomodoro/settings', data)).data,
  start: async (data) => (await productivityClient.post('/pomodoro/sessions', data)).data,
  complete: async (id) => (await productivityClient.patch(`/pomodoro/sessions/${id}/complete`)).data,
  sessions: async (params) => (await productivityClient.get('/pomodoro/sessions', { params })).data,
};
