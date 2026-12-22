import { axiosClient } from './axiosClient';

export const musicApi = {
  list: async () => (await axiosClient.get('/music')).data,
};
