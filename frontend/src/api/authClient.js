import axios from 'axios';
import { installSessionInterceptors } from './sessionInterceptors.js';
import { authBase } from './apiConfig';

export const authClient = axios.create({
  baseURL: authBase,
});

installSessionInterceptors(authClient);
