import { productivityClient } from './productivityClient';
export const statsApi = { summary: async (params) => (await productivityClient.get('/stats', { params })).data };

export const statsApi = {
  summary: (params) => axiosClient.get('/stats', { params }),
};

