const isLocalhost =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const RENDER_API_URL = 'https://rxassure-ss.onrender.com';

export const USE_MOCK_API =
  import.meta.env.VITE_USE_MOCK_API === 'true';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (isLocalhost ? 'http://localhost:5000' : RENDER_API_URL)
).replace(/\/+$/, '');

export const PUBLIC_PORTAL_DOMAIN = 'rxassure.store';

export const STORAGE_KEYS = {
  TOKEN: 'rxassure_ctrl_token',
  ADMIN: 'rxassure_ctrl_admin',
  MOCK_STORES: 'rxassure_ctrl_mock_stores_v1',
  MOCK_STOCK_PREFIX: 'rxassure_ctrl_mock_stock_v1_',
};

export const API_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  ME: '/api/auth/me',
  DASHBOARD: '/api/admin/dashboard',
  STORES: '/api/admin/stores',
  DRAFT_REQUESTS: '/api/admin/draft-requests',
  ENQUIRIES: '/api/admin/enquiries',
  UPLOAD_IMAGE: '/api/uploads/image',
};
