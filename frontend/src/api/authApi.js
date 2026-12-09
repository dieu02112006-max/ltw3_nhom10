import { axiosClient } from './axiosClient';
<<<<<<< HEAD
export const authApi = {
  login: async (data) => (await axiosClient.post('/auth/login', data)).data,
  register: async (data) => (await axiosClient.post('/auth/register', data)).data,
  refresh: async (data) => (await axiosClient.post('/auth/refresh', data)).data,
  logout: async (data) => (await axiosClient.post('/auth/logout', data)).data,
};
=======
export const authApi = { login: (data) => axiosClient.post('/auth/login', data), register: (data) => axiosClient.post('/auth/register', data) };
>>>>>>> origin/main
