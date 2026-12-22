import { productivityClient } from './productivityClient.js';

export const statsApi = {
  summary: async (params) => (await productivityClient.get('/stats', { params })).data,
};
