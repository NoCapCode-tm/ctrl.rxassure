export const USE_MOCK_API = true;

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://api.rxassure.store';

export const PUBLIC_PORTAL_DOMAIN = 'rxassure.store';

export const STORAGE_KEYS = {
  TOKEN: 'rxassure_ctrl_token',
  ADMIN: 'rxassure_ctrl_admin',
  MOCK_STORES: 'rxassure_ctrl_mock_stores_v1',
};

export const API_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  STORES: '/api/stores',
  UPLOAD_IMAGE: '/api/uploads/image',
};
