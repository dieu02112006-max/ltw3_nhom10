export const apiBase = import.meta.env.VITE_API_URL
  ?? (import.meta.env.PROD ? '/api' : 'http://localhost:8080/api');

export const authBase = import.meta.env.VITE_AUTH_API_URL
  ?? (import.meta.env.PROD ? '/auth-api' : 'http://localhost:8081/api');

export const productivityBase = import.meta.env.VITE_PRODUCTIVITY_API_URL ?? apiBase;

export const useFrontendProxy = import.meta.env.PROD
  && !import.meta.env.VITE_API_URL
  && !import.meta.env.VITE_AUTH_API_URL
  && !import.meta.env.VITE_PRODUCTIVITY_API_URL;
