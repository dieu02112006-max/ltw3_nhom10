import { authClient } from './authClient';
export const profileApi = {
  me: async () => (await authClient.get('/users/me')).data,
  update: async (data) => (await authClient.patch('/users/me', data)).data,
  changePassword: async (data) => (await authClient.patch('/users/me/password', data)).data,
};
