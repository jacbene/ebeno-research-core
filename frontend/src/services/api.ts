import axios from 'axios';
import * as Sentry from '@sentry/react';

const configuredApiUrl =
  import.meta.env.VITE_API_URL || 'https://ebeno-backend.onrender.com/api';
const normalizedApiUrl = configuredApiUrl.replace(/\/+$/, '');
const API_BASE_URL = normalizedApiUrl.endsWith('/api')
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`;

export const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      const isAuthPage = window.location.pathname.includes('/login') || window.location.pathname.includes('/register');
      if (!isAuthPage) {
        console.warn('Session expirée. Redirection...');
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }

    if (status && status >= 500) {
      Sentry.captureException(error, {
        tags: { type: 'api-error', status: String(status) },
        contexts: { response: { url: error.config?.url, status } }
      });
    }
    return Promise.reject(error);
  }
);

export default api;
