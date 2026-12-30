import axios from 'axios';

let refreshPromise;
const authUrl = `${import.meta.env.VITE_AUTH_API_URL ?? 'http://localhost:8081/api'}/auth/refresh`;

async function refreshAccessToken() {
  if (!refreshPromise) {
    const refreshToken = localStorage.getItem('vs-refresh');
    if (!refreshToken) throw new Error('No refresh token');
    refreshPromise = axios.post(authUrl, { refreshToken }).then(({ data }) => {
      if (!data.success) throw new Error(data.message || 'Session expired');
      localStorage.setItem('vs-token', data.data.accessToken);
      localStorage.setItem('vs-refresh', data.data.refreshToken);
      return data.data.accessToken;
    }).finally(() => { refreshPromise = undefined; });
  }
  return refreshPromise;
}

export function installSessionInterceptors(client) {
  client.interceptors.request.use(config => {
    const token = localStorage.getItem('vs-token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  client.interceptors.response.use(response => response, async error => {
    const request = error.config;
    const authRoute = request?.url?.includes('/auth/login') || request?.url?.includes('/auth/register') || request?.url?.includes('/auth/refresh') || request?.url?.includes('/users/me/password');
    if (error.response?.status !== 401 || !request || request._retried || authRoute) return Promise.reject(error);
    request._retried = true;
    try {
      const token = await refreshAccessToken();
      request.headers.Authorization = `Bearer ${token}`;
      return client(request);
    } catch (refreshError) {
      localStorage.removeItem('vs-token');
      localStorage.removeItem('vs-refresh');
      localStorage.removeItem('vs-user');
      window.dispatchEvent(new Event('vs-session-expired'));
      return Promise.reject(refreshError);
    }
  });
}
