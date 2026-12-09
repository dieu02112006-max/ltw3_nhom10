<<<<<<< HEAD
import { productivityClient } from './productivityClient';
export const taskApi = {
  list: async () => (await productivityClient.get('/tasks')).data,
  create: async (data) => (await productivityClient.post('/tasks', data)).data,
  update: async (id, data) => (await productivityClient.patch(`/tasks/${id}`, data)).data,
  remove: async (id) => (await productivityClient.delete(`/tasks/${id}`)).data,
};
=======
import { axiosClient } from './axiosClient';
export const taskApi = { list: () => axiosClient.get('/tasks'), create: (data) => axiosClient.post('/tasks', data) };
>>>>>>> origin/main
