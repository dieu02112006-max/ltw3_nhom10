import { axiosClient } from './axiosClient';
export const profileApi = {
  me: async () => (await axiosClient.get('/users/me')).data,
  update: async (data) => (await axiosClient.patch('/users/me', data)).data,
  changePassword: async (data) => (await axiosClient.patch('/users/me/password', data)).data,
};
