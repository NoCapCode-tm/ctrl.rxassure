import {
  API_BASE_URL,
  API_ENDPOINTS,
  RENDER_API_URL,
  STORAGE_KEYS,
  USE_MOCK_API,
} from '../config/api';
import {
  isSameCalendarDay,
  isWithinLastNDays,
  slugify,
} from '../utils/formatters';

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

const INITIAL_MOCK_STORES = [
  {
    id: 'store-101',
    storeType: 'retail',
    storeName: 'Sharma Medical & Surgical Store',
    stateCode: 'up',
    city: 'agra',
    locality: 'Sanjay Place',
    storeSlug: 'demo-sharma-medical',
    slugLocked: true,
    address: 'Shop 12, Ground Floor, Sanjay Place, Agra, UP 282002',
    registeredMobile: '9876543210',
    gstNumber: '09ABCDE1234F1Z5',
    drugLicenseNumber: 'UP-AG-20-123456 / 21-123457',
    licenseHolderName: 'Rajesh Sharma',
    licenseValidTill: '2029-12-31',
    pharmacistName: 'Amit Verma',
    pharmacistRegNumber: 'UPPC-45678',
    storeImageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1200&q=85',
    ownerImageUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=500&q=85',
    pharmacistPhotoUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=500&q=85',
    templateId: 'classic-medical',
    colorTheme: 'clinical-emerald',
    isActive: true,
    createdAt: hoursAgo(2),
  },
  {
    id: 'store-102',
    storeType: 'hospital',
    storeName: 'Agra Multi-Specialty Hospital Pharmacy',
    stateCode: 'up',
    city: 'agra',
    locality: 'Delhi Gate',
    storeSlug: 'demo-agra-hospital',
    slugLocked: true,
    address: 'Ground Wing, Clinical Block-A, Delhi Gate, Agra 282002',
    registeredMobile: '9837011223',
    gstNumber: '09AAACP4512K1Z2',
    drugLicenseNumber: 'UP-AG-20F-889120 / 21F-889121',
    licenseHolderName: 'Dr. S. K. Agarwal',
    licenseValidTill: '2030-03-31',
    pharmacistName: 'Priya Kulshrestha',
    pharmacistRegNumber: 'UPPC-61204',
    storeImageUrl: 'https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=1200&q=85',
    ownerImageUrl: 'https://images.unsplash.com/photo-1659353888906-adb3e0041693?auto=format&fit=crop&w=500&q=85',
    pharmacistPhotoUrl: 'https://images.unsplash.com/photo-1659353888906-adb3e0041693?auto=format&fit=crop&w=500&q=85',
    templateId: 'hospital-clinical',
    colorTheme: 'trust-navy',
    isActive: true,
    createdAt: daysAgo(1),
  },
];

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getAuthHeaders() {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function notifyUnauthorized() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.ADMIN);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('rxassure:unauthorized'));
  }
}

async function fetchWithRenderFallback(path, options) {
  const headers = {
    ...(options.headers || {}),
    ...getAuthHeaders(),
  };

  try {
    return await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch (networkErr) {
    if (API_BASE_URL === 'https://api.rxassure.store') {
      try {
        return await fetch(`${RENDER_API_URL}${path}`, { ...options, headers });
      } catch {
        // Fall through to unified network error message
      }
    }
    throw new Error(
      `Unable to reach RxAssure API server (${API_BASE_URL}). Please verify the backend service is running.`,
      { cause: networkErr },
    );
  }
}

async function requestJson(path, options = {}, { skipAuthRedirect = false } = {}) {
  const response = await fetchWithRenderFallback(path, options);

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && !skipAuthRedirect) {
    notifyUnauthorized();
  }

  if (!response.ok) {
    const error = new Error(
      data.message || `Request failed (${response.status}).`,
    );
    error.status = response.status;
    error.details = data.details;
    throw error;
  }

  return data;
}

function readMockStores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_STORES);
    if (!raw) {
      localStorage.setItem(
        STORAGE_KEYS.MOCK_STORES,
        JSON.stringify(INITIAL_MOCK_STORES),
      );
      return INITIAL_MOCK_STORES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_MOCK_STORES;
  } catch {
    return INITIAL_MOCK_STORES;
  }
}

function writeMockStores(stores) {
  localStorage.setItem(STORAGE_KEYS.MOCK_STORES, JSON.stringify(stores));
}

export async function loginAdmin({ email, password }) {
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '');

  if (!cleanEmail || !cleanPassword) {
    throw new Error('Please enter both your admin email and password.');
  }

  if (USE_MOCK_API) {
    await delay(350);
    if (cleanPassword.length < 4) {
      throw new Error('Password must be at least 4 characters.');
    }

    const displayName = cleanEmail.includes('@')
      ? cleanEmail.split('@')[0]
      : cleanEmail;

    return {
      token: `mock_rx_ctrl_${Date.now()}`,
      user: {
        id: 'admin-up-01',
        name:
          displayName
            .split(/[._-]/)
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ') || 'Field Admin',
        email: cleanEmail,
        role: 'superadmin',
        initials: displayName.slice(0, 2).toUpperCase() || 'RX',
      },
    };
  }

  const data = await requestJson(
    API_ENDPOINTS.LOGIN,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
    },
    { skipAuthRedirect: true },
  );

  return {
    token: data.token,
    user: data.user || data.admin,
  };
}

export async function getCurrentAdmin() {
  if (USE_MOCK_API) {
    const raw = localStorage.getItem(STORAGE_KEYS.ADMIN);
    return raw ? JSON.parse(raw) : null;
  }

  const data = await requestJson(API_ENDPOINTS.ME);
  return data.user || data.admin;
}

export async function getDashboard({
  search = '',
  storeType = 'all',
  limit = 100,
  page = 1,
} = {}) {
  if (USE_MOCK_API) {
    await delay(250);
    const now = new Date();
    const allStores = [...readMockStores()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const stats = {
      totalSubmissions: allStores.length,
      retailCount: allStores.filter((s) => s.storeType === 'retail').length,
      hospitalCount: allStores.filter((s) => s.storeType === 'hospital').length,
      submittedToday: allStores.filter((s) => isSameCalendarDay(s.createdAt, now))
        .length,
      submittedThisWeek: allStores.filter((s) =>
        isWithinLastNDays(s.createdAt, 7, now),
      ).length,
    };

    const q = search.trim().toLowerCase();
    const filtered = allStores.filter((s) => {
      if (storeType !== 'all' && s.storeType !== storeType) return false;
      if (!q) return true;
      return (
        s.storeName?.toLowerCase().includes(q) ||
        s.city?.toLowerCase().includes(q) ||
        s.locality?.toLowerCase().includes(q) ||
        s.drugLicenseNumber?.toLowerCase().includes(q) ||
        s.storeSlug?.toLowerCase().includes(q)
      );
    });

    return {
      stats,
      recentSubmissions: filtered,
      pagination: {
        total: filtered.length,
        page: 1,
        limit: filtered.length || 20,
        totalPages: 1,
      },
    };
  }

  const params = new URLSearchParams({
    limit: String(limit),
    page: String(page),
  });
  if (search.trim()) params.set('search', search.trim());
  if (storeType && storeType !== 'all') params.set('storeType', storeType);

  return requestJson(`${API_ENDPOINTS.DASHBOARD}?${params.toString()}`);
}

export async function getStores() {
  if (USE_MOCK_API) {
    const data = await getDashboard();
    return data.recentSubmissions;
  }

  const data = await requestJson(API_ENDPOINTS.STORES);
  return Array.isArray(data) ? data : data.stores || [];
}

export async function uploadImage(file, category = 'stores') {
  if (!file) {
    throw new Error('Please choose an image file to upload.');
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (file.type && !allowedTypes.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP photograph.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Photograph must be smaller than 5 MB.');
  }

  if (USE_MOCK_API) {
    await delay(300);
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const safeName = slugify(file.name.replace(/\.[^/.]+$/, '')) || 'upload';
    const cleanCategory = slugify(category) || 'stores';
    return {
      url: `https://cdn.rxassure.store/${cleanCategory}/${safeName}-${Date.now()}.${ext}`,
    };
  }

  const formData = new FormData();
  formData.append('photo', file);
  formData.append('category', category);

  const data = await requestJson(API_ENDPOINTS.UPLOAD_IMAGE, {
    method: 'POST',
    body: formData,
  });

  if (!data.url) {
    throw new Error('Upload succeeded without returning an image URL.');
  }
  return { url: data.url };
}

export async function createStore(payload) {
  if (!payload?.storeImageUrl || payload.storeImageUrl.startsWith('data:')) {
    throw new Error(
      'Invalid store image URL. Store images must be uploaded to Cloudinary rather than saved as Base64.',
    );
  }
  const portraitUrl = payload?.pharmacistPhotoUrl || payload?.ownerImageUrl;
  if (!portraitUrl || portraitUrl.startsWith('data:')) {
    throw new Error(
      'Invalid pharmacist/owner image URL. Images must be uploaded to Cloudinary rather than saved as Base64.',
    );
  }

  const normalizedCity = slugify(payload.city);
  const normalizedSlug = slugify(payload.storeSlug);
  if (!normalizedCity || !normalizedSlug) {
    throw new Error('Valid city name and URL slug are required.');
  }

  if (USE_MOCK_API) {
    await delay(400);
    const existing = readMockStores();
    const slugConflict = existing.some(
      (s) =>
        slugify(s.city) === normalizedCity &&
        slugify(s.storeSlug) === normalizedSlug &&
        (s.stateCode || 'up') === (payload.stateCode || 'up'),
    );

    if (slugConflict) {
      throw new Error(
        `A store with slug "${normalizedSlug}" already exists in city "${normalizedCity}".`,
      );
    }

    const newStore = {
      ...payload,
      city: normalizedCity,
      storeSlug: normalizedSlug,
      pharmacistPhotoUrl: portraitUrl,
      slugLocked: true,
      isActive: true,
      id: `store-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    writeMockStores([newStore, ...existing]);
    return newStore;
  }

  const data = await requestJson(API_ENDPOINTS.STORES, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      city: normalizedCity,
      storeSlug: normalizedSlug,
      pharmacistPhotoUrl: portraitUrl,
    }),
  });

  return data.store || data;
}

export async function updateStore(id, payload) {
  if (!id) throw new Error('Store ID is required.');

  if (USE_MOCK_API) {
    await delay(250);
    const stores = readMockStores();
    const index = stores.findIndex((s) => (s.id || s._id) === id);
    if (index === -1) throw new Error('Store not found.');
    const updated = { ...stores[index], ...payload };
    stores[index] = updated;
    writeMockStores(stores);
    return updated;
  }

  const data = await requestJson(
    `${API_ENDPOINTS.STORES}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );
  return data.store || data;
}

export async function getStoreStock(id) {
  if (!id) throw new Error('Store ID is required.');

  if (USE_MOCK_API) {
    await delay(200);
    const raw = localStorage.getItem(`${STORAGE_KEYS.MOCK_STOCK_PREFIX}${id}`);
    return {
      storeId: id,
      stock: raw ? JSON.parse(raw) : [],
    };
  }

  return requestJson(
    `${API_ENDPOINTS.STORES}/${encodeURIComponent(id)}/stock`,
  );
}

export async function saveStoreStock(id, items, mode = 'replace') {
  if (!id) throw new Error('Store ID is required.');

  if (USE_MOCK_API) {
    await delay(250);
    localStorage.setItem(
      `${STORAGE_KEYS.MOCK_STOCK_PREFIX}${id}`,
      JSON.stringify(items),
    );
    return {
      storeId: id,
      count: items.length,
      stock: items,
      lastStockUpdatedAt: new Date().toISOString(),
    };
  }

  return requestJson(
    `${API_ENDPOINTS.STORES}/${encodeURIComponent(id)}/stock`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, mode }),
    },
  );
}

export async function getDraftRequests({
  search = '',
  status = 'all',
  pharmacyType = 'all',
  page = 1,
  limit = 50,
} = {}) {
  if (USE_MOCK_API) {
    await delay(200);
    return {
      stats: { total: 0, newCount: 0, inProgressCount: 0, draftSentCount: 0, convertedCount: 0 },
      draftRequests: [],
      pagination: { total: 0, page: 1, limit: 50, totalPages: 1 },
    };
  }

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search.trim()) params.set('search', search.trim());
  if (status && status !== 'all') params.set('status', status);
  if (pharmacyType && pharmacyType !== 'all') params.set('pharmacyType', pharmacyType);

  return requestJson(`${API_ENDPOINTS.DRAFT_REQUESTS}?${params.toString()}`);
}

export async function updateDraftRequest(id, payload) {
  if (!id) throw new Error('Draft request ID is required.');
  if (USE_MOCK_API) {
    await delay(200);
    return { draftRequest: { id, ...payload } };
  }
  return requestJson(
    `${API_ENDPOINTS.DRAFT_REQUESTS}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );
}

export async function getEnquiries({
  search = '',
  status = 'all',
  page = 1,
  limit = 50,
} = {}) {
  if (USE_MOCK_API) {
    await delay(200);
    return {
      stats: { total: 0, newCount: 0, contactedCount: 0, resolvedCount: 0 },
      enquiries: [],
      pagination: { total: 0, page: 1, limit: 50, totalPages: 1 },
    };
  }

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search.trim()) params.set('search', search.trim());
  if (status && status !== 'all') params.set('status', status);

  return requestJson(`${API_ENDPOINTS.ENQUIRIES}?${params.toString()}`);
}

export async function updateEnquiry(id, payload) {
  if (!id) throw new Error('Enquiry ID is required.');
  if (USE_MOCK_API) {
    await delay(200);
    return { enquiry: { id, ...payload } };
  }
  return requestJson(
    `${API_ENDPOINTS.ENQUIRIES}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );
}
