import axios from 'axios';
import { installSessionInterceptors } from './sessionInterceptors.js';

export const productivityClient = axios.create({ baseURL: import.meta.env.VITE_PRODUCTIVITY_API_URL ?? 'http://localhost:8080/api' });
installSessionInterceptors(productivityClient);
