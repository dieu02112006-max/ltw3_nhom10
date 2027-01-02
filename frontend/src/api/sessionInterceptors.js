import axios from 'axios';
import { authBase, useFrontendProxy } from './apiConfig';

let refreshPromise;
const authUrl = `${authBase}/auth/refresh`;

async function refreshAccessToken(failedToken) {
  if (!refreshPromise) {
    const refresh = async () => {
      const currentToken = localStorage.getItem('vs-token');
      if (currentToken && currentToken !== failedToken) return currentToken;
      const refreshToken = localStorage.getItem('vs-refresh');
      if (!refreshToken) throw new Error('No refresh token');
      const { data } = await axios.post(authUrl, { refreshToken });
      if (!data.success) throw new Error(data.message || 'Session expired');
      localStorage.setItem('vs-token', data.data.accessToken);
      localStorage.setItem('vs-refresh', data.data.refreshToken);
      return data.data.accessToken;
    };
    refreshPromise = (navigator.locks ? navigator.locks.request('vs-token-refresh', refresh) : refresh())
      .finally(() => { refreshPromise = undefined; });
  }
  return refreshPromise;
}

export function installSessionInterceptors(client) {
  const setAccessToken = (headers, token) => {
    if (useFrontendProxy) {
      headers.delete('Authorization');
      headers.set('X-Study-Access-Token', token, true);
    } else {
      headers.set('Authorization', `Bearer ${token}`, true);
    }
  };
  client.interceptors.request.use(config => {
    const token = localStorage.getItem('vs-token');
    if (token) setAccessToken(config.headers, token);
    config._accessToken = token;
    return config;
  });
  client.interceptors.response.use(response => response, async error => {
    const request = error.config;
    const authRoute = request?.url?.includes('/auth/login') || request?.url?.includes('/auth/register') || request?.url?.includes('/auth/refresh') || request?.url?.includes('/users/me/password');
    if (error.response?.status !== 401 || !request || request._retried || authRoute || !request._accessToken) return Promise.reject(error);
    request._retried = true;
    try {
      const token = await refreshAccessToken(request._accessToken);
      setAccessToken(request.headers, token);
      return client(request);
    } catch (refreshError) {
      if (refreshError.response?.status === 401 || refreshError.message === 'No refresh token') {
        localStorage.removeItem('vs-token');
        localStorage.removeItem('vs-refresh');
        localStorage.removeItem('vs-user');
        window.dispatchEvent(new Event('vs-session-expired'));
      }
      return Promise.reject(refreshError);
    }
  });
}
