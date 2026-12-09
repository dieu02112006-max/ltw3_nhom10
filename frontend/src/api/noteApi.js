<<<<<<< HEAD
import { productivityClient } from './productivityClient';
export const noteApi = {
  list: async () => (await productivityClient.get('/notes')).data,
  create: async (data) => (await productivityClient.post('/notes', data)).data,
  update: async (id, data) => (await productivityClient.patch(`/notes/${id}`, data)).data,
  remove: async (id) => (await productivityClient.delete(`/notes/${id}`)).data,
};
=======
import { axiosClient } from './axiosClient';
export const noteApi = { list: () => axiosClient.get('/notes'), create: (data) => axiosClient.post('/notes', data) };
>>>>>>> origin/main
