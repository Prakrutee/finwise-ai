// ── Centralized Axios instance ───────────────────────────────────────────────
import axios from 'axios';

// In dev, Vite proxies /api → localhost:8000 (no rewrite).
// In production, VITE_API_BASE_URL should be the backend origin.
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,   // Include HttpOnly refresh token cookie on /auth/* calls
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach bearer token from memory (set by authStore)
apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('finwise_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error responses
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth and redirect to login
      sessionStorage.removeItem('finwise_token');
      window.location.href = '/login';
    }
    // Never surface raw backend errors to the UI — callers handle friendly messages
    return Promise.reject(error);
  }
);

export default apiClient;
