import { axiosClient } from './axiosClient';

export const statsApi = {
  summary: (params) => axiosClient.get('/stats', { params }),
};
