import axios from 'axios';
import { API_BASE_URL } from './api';
import { store } from '../store';

/**
 * Global Axios Client Instance
 */
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// Request Interceptor: Automatically inject Sanctum token if available in Redux state
api.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.token;
    const locale = state.language.locale;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (locale) {
      config.headers['Accept-Language'] = locale;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
