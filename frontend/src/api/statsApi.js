<<<<<<< HEAD
import { productivityClient } from './productivityClient';
export const statsApi = { summary: async (params) => (await productivityClient.get('/stats', { params })).data };
=======
import { axiosClient } from './axiosClient';
export const statsApi = { summary: (params) => axiosClient.get('/stats', { params }) };
>>>>>>> origin/main
