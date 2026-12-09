import axios from 'axios';
<<<<<<< HEAD
import { installSessionInterceptors } from './sessionInterceptors.js';
export const axiosClient = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8081/api' });
installSessionInterceptors(axiosClient);
=======
export const axiosClient = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api' });
>>>>>>> origin/main
