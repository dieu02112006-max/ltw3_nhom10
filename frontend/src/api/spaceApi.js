import { axiosClient } from './axiosClient';
export const spaceApi = {
  list: (params) => axiosClient.get('/spaces', { params }),
  categories: () => axiosClient.get('/spaces/categories'),
  favorites: () => axiosClient.get('/spaces/favorites'),
  addFavorite: (spaceId) => axiosClient.post(`/spaces/${spaceId}/favorite`),
  removeFavorite: (spaceId) => axiosClient.delete(`/spaces/${spaceId}/favorite`),
};
