import { axiosClient } from './axiosClient';

export const noteApi = {
  list: () => axiosClient.get('/notes'),
  create: (data) => axiosClient.post('/notes', data),
};
