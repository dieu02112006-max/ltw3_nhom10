import axios from 'axios';
import { installSessionInterceptors } from './sessionInterceptors.js';

export const authClient = axios.create({
  baseURL: import.meta.env.VITE_AUTH_API_URL ?? 'http://localhost:8081/api',
});

installSessionInterceptors(authClient);
