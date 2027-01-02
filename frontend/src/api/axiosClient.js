import { installSessionInterceptors } from './sessionInterceptors.js';
import axios from 'axios';
import { apiBase } from './apiConfig';

export const axiosClient = axios.create({
  baseURL: apiBase,
});

installSessionInterceptors(axiosClient);
