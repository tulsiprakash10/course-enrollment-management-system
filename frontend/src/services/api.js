import axios from 'axios';

const PRODUCTION_API_URL = 'https://course-enrollment-management-system-it5m.onrender.com/api';
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

// Vite embeds VITE_* values at build time. Ignore a stale local override in
// production so a misconfigured Vercel variable cannot send users to localhost.
const isLocalApiUrl = (value) => {
  if (!value) return false;
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return hostname === 'localhost' || hostname.endsWith('.localhost') ||
      /^127(?:\.\d{1,3}){3}$/.test(hostname) || hostname === '::1' || hostname === '[::1]';
  } catch {
    return true;
  }
};

const API_BASE_URL = import.meta.env.PROD && isLocalApiUrl(configuredApiUrl)
  ? PRODUCTION_API_URL
  : (configuredApiUrl || PRODUCTION_API_URL).replace(/\/+$/, '');
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token to every outgoing request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired/invalid tokens globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
