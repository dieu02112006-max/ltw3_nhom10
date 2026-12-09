import axios from 'axios';
import { installSessionInterceptors } from './sessionInterceptors.js';

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
});

installSessionInterceptors(axiosClient);
