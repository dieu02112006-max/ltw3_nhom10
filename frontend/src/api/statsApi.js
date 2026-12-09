import { productivityClient } from './productivityClient';
export const statsApi = { summary: async (params) => (await productivityClient.get('/stats', { params })).data };
