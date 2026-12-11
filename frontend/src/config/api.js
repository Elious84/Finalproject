// Configuration centralisée pour l'API
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8001";

// Configuration axios par défaut
export const API_CONFIG = {
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000, // 10 secondes
};

// Endpoints de l'API
export const API_ENDPOINTS = {
  // Authentication
  LOGIN: '/api/login',
  REGISTER: '/api/register',
  LOGOUT: '/api/logout',

  // Password reset
  FORGOT_PASSWORD: '/api/forgot-password',
  RESET_PASSWORD: '/api/reset-password',
  VALIDATE_RESET_TOKEN: '/api/validate-reset-token',

  // User
  USER: '/api/user',

  // Projects
  PROJECT_SHOW: (id) => `/api/projects/${id}`,
};