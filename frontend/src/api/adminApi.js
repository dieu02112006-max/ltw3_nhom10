import { authClient } from './authClient';

export const adminApi = {
  users: async () => (await authClient.get('/admin/users')).data.data,
  setUserStatus: async (id, status) => (await authClient.patch(`/admin/users/${id}/status`, { status })).data.data,
};
