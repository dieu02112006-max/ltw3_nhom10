import axios from 'axios';
import { installSessionInterceptors } from './sessionInterceptors.js';
import { productivityBase } from './apiConfig';

export const productivityClient = axios.create({ baseURL: productivityBase });
installSessionInterceptors(productivityClient);
