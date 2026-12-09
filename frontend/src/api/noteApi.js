import { productivityClient } from './productivityClient.js';

export const noteApi = {
  list: async () => (await productivityClient.get('/notes')).data,
  create: async (data) => (await productivityClient.post('/notes', data)).data,
  update: async (id, data) => (await productivityClient.patch(`/notes/${id}`, data)).data,
  remove: async (id) => (await productivityClient.delete(`/notes/${id}`)).data,
};
