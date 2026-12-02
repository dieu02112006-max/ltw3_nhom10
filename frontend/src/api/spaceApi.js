import { axiosClient } from './axiosClient';
export const spaceApi = { list: () => axiosClient.get('/spaces') };
