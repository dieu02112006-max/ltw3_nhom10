import { axiosClient } from './axiosClient';

export const roomApi = {
  list: (params) => axiosClient.get('/rooms', { params }),
  mine: () => axiosClient.get('/rooms/mine'),
  admin: () => axiosClient.get('/rooms/admin'),
  adminClose: (id) => axiosClient.post(`/rooms/admin/${id}/close`),
  get: (id) => axiosClient.get(`/rooms/${id}`),
  create: (data) => axiosClient.post('/rooms', data),
  join: (code) => axiosClient.post('/rooms/join', { code }),
  joinPublic: (id) => axiosClient.post(`/rooms/${id}/join`),
  update: (id, data) => axiosClient.patch(`/rooms/${id}`, data),
  rotateInvite: (id) => axiosClient.post(`/rooms/${id}/invite`),
  leave: (id) => axiosClient.post(`/rooms/${id}/leave`),
  close: (id) => axiosClient.post(`/rooms/${id}/close`),
  history: (id) => axiosClient.get(`/rooms/${id}/chat`, { params: { limit: 50 } }),
};
