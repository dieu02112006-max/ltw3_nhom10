import { axiosClient } from './axiosClient';

export const roomApi = {
  list: (params) => axiosClient.get('/rooms', { params }),
  create: (data) => axiosClient.post('/rooms', data),
  join: (code) => axiosClient.post('/rooms/join', { code }),
};
