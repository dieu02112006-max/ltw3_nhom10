import { axiosClient } from './axiosClient';

export const taskApi = {
  list: () => axiosClient.get('/tasks'),
  create: (data) => axiosClient.post('/tasks', data),
};
