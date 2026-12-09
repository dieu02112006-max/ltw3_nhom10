import { authClient } from './authClient';

export const authApi = {
  login: async (data) => (await authClient.post('/auth/login', data)).data,
  register: async (data) => (await authClient.post('/auth/register', data)).data,
  refresh: async (data) => (await authClient.post('/auth/refresh', data)).data,
  logout: async (data) => (await authClient.post('/auth/logout', data)).data,
};

