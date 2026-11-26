import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }
    if (error.response?.data) {
      return Promise.reject({ ...error.response.data, status: error.response.status });
    }
    if (error.request || error.code === 'ERR_NETWORK') {
      return Promise.reject({
        message: 'Cannot reach the API. Check that the backend is running and MongoDB Atlas is reachable.',
      });
    }
    return Promise.reject(error);
  }
);

export default api;
