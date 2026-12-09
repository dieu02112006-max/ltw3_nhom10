import { installSessionInterceptors } from './sessionInterceptors.js';
import axios from 'axios';

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
});

installSessionInterceptors(axiosClient);

