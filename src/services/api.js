import {
  API_BASE_URL,
  API_ENDPOINTS,
  STORAGE_KEYS,
  USE_MOCK_API,
} from '../config/api';
import { slugify } from '../utils/formatters';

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
    storeName: 'Sharma Medical Store',
    stateCode: 'up',
    city: 'agra',
    locality: 'Sanjay Place',
    storeSlug: 'demo-sharma-medical',
    address: 'Shop 12, Ground Floor, Sanjay Place, Agra, UP 282002',
    registeredMobile: '9876543210',
    gstNumber: '09ABCDE1234F1Z5',
    drugLicenseNumber: 'UP-AG-20-123456 / 21-123457',
    licenseHolderName: 'Rajesh Sharma',
    licenseValidTill: '2029-12-31',
    pharmacistName: 'Amit Verma',
    pharmacistRegNumber: 'UPPC-45678',
    storeImageUrl: 'https://cdn.rxassure.store/stores/sharma-medical-front.jpg',
    ownerImageUrl: 'https://cdn.rxassure.store/owners/rajesh-sharma.jpg',
    templateId: 'classic-medical',
    colorTheme: 'emerald',
    createdAt: hoursAgo(2),
  },
  {
    id: 'store-102',
    storeType: 'hospital',
    storeName: 'Pushpanjali In-Patient Pharmacy',
    stateCode: 'up',
    city: 'agra',
    locality: 'Delhi Gate',
    storeSlug: 'pushpanjali-inpatient-delhi-gate',
    address: 'Ground Wing, Pushpanjali Hospital Campus, Delhi Gate, Agra 282002',
    registeredMobile: '9837011223',
    gstNumber: '09AAACP4512K1Z2',
    drugLicenseNumber: 'UP-AG-20F-889120 / 21F-889121',
    licenseHolderName: 'Dr. S. K. Agarwal',
    licenseValidTill: '2030-03-31',
    pharmacistName: 'Priya Kulshrestha',
    pharmacistRegNumber: 'UPPC-61204',
    storeImageUrl: 'https://cdn.rxassure.store/stores/pushpanjali-wing.jpg',
    ownerImageUrl: 'https://cdn.rxassure.store/owners/dr-agarwal.jpg',
    templateId: 'hospital-clinical',
    colorTheme: 'royal-blue',
    createdAt: hoursAgo(5),
  },
  {
    id: 'store-103',
    storeType: 'retail',
    storeName: 'Khandelwal Chemist & Druggist',
    stateCode: 'up',
    city: 'agra',
    locality: 'Kamla Nagar',
    storeSlug: 'khandelwal-chemist-kamla-nagar',
    address: 'B-44 Main Market Road, Kamla Nagar, Agra, UP 282005',
    registeredMobile: '9719234509',
    gstNumber: '09BBBPK9012M1Z8',
    drugLicenseNumber: 'UP-AG-20-441209 / 21-441210',
    licenseHolderName: 'Mukesh Khandelwal',
    licenseValidTill: '2028-11-15',
    pharmacistName: 'Rohan Dixit',
    pharmacistRegNumber: 'UPPC-53019',
    storeImageUrl: 'https://cdn.rxassure.store/stores/khandelwal-front.jpg',
    ownerImageUrl: 'https://cdn.rxassure.store/owners/mukesh-khandelwal.jpg',
    templateId: 'hindi-bilingual',
    colorTheme: 'clinical-teal',
    createdAt: daysAgo(2),
  },
  {
    id: 'store-104',
    storeType: 'hospital',
    storeName: 'SN Medical Wing Pharmacy',
    stateCode: 'up',
    city: 'agra',
    locality: 'Hospital Road',
    storeSlug: 'sn-medical-wing-hospital-road',
    address: 'Block C Counter 2, Hospital Road, Mantola, Agra, UP 282003',
    registeredMobile: '9412267890',
    gstNumber: '09CCCSN7788P1Z1',
    drugLicenseNumber: 'UP-AG-20-662100 / 21-662101',
    licenseHolderName: 'Suresh Chandra',
    licenseValidTill: '2029-06-30',
    pharmacistName: 'Neha Chaturvedi',
    pharmacistRegNumber: 'UPPC-59842',
    storeImageUrl: 'https://cdn.rxassure.store/stores/sn-medical-counter.jpg',
    ownerImageUrl: 'https://cdn.rxassure.store/owners/suresh-chandra.jpg',
    templateId: 'hospital-clinical',
    colorTheme: 'deep-indigo',
    createdAt: daysAgo(4),
  },
  {
    id: 'store-105',
    storeType: 'retail',
    storeName: 'Gupta Medicos & Surgicals',
    stateCode: 'up',
    city: 'agra',
    locality: 'Tajganj',
    storeSlug: 'gupta-medicos-tajganj',
    address: 'Fatehabad Road Crossing, Tajganj, Agra, UP 282001',
    registeredMobile: '9927088441',
    gstNumber: '',
    drugLicenseNumber: 'UP-AG-20-310984 / 21-310985',
    licenseHolderName: 'Anil Kumar Gupta',
    licenseValidTill: '2028-08-20',
    pharmacistName: 'Vikram Singh',
    pharmacistRegNumber: 'UPPC-49210',
    storeImageUrl: 'https://cdn.rxassure.store/stores/gupta-medicos.jpg',
    ownerImageUrl: 'https://cdn.rxassure.store/owners/anil-gupta.jpg',
    templateId: 'modern-trust',
    colorTheme: 'slate-charcoal',
    createdAt: daysAgo(9),
  },
  {
    id: 'store-106',
    storeType: 'retail',
    storeName: 'Bansal Pharmacy & Healthcare',
    stateCode: 'up',
    city: 'agra',
    locality: 'Dayalbagh',
    storeSlug: 'bansal-pharmacy-dayalbagh',
    address: '100 Feet Road, Near Pushpanjali Enclave, Dayalbagh, Agra 282005',
    registeredMobile: '9634512098',
    gstNumber: '09DDDPB1122N1Z9',
    drugLicenseNumber: 'UP-AG-20-774512 / 21-774513',
    licenseHolderName: 'Deepak Bansal',
    licenseValidTill: '2030-01-15',
    pharmacistName: 'Kavita Gautam',
    pharmacistRegNumber: 'UPPC-64122',
    storeImageUrl: 'https://cdn.rxassure.store/stores/bansal-pharmacy.jpg',
    ownerImageUrl: 'https://cdn.rxassure.store/owners/deepak-bansal.jpg',
    templateId: 'compact-ledger',
    colorTheme: 'trust-maroon',
    createdAt: daysAgo(12),
  },
];

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getAuthHeaders() {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  return token ? { Authorization: `Bearer ${token}` } : {};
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
    throw new Error('Please enter both your admin email/username and password.');
  }

  if (USE_MOCK_API) {
    await delay(550);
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
        role: 'Superadmin • UP Ops',
        initials: displayName.slice(0, 2).toUpperCase() || 'RX',
      },
    };
  }

  const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.LOGIN}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Invalid credentials. Please try again.');
  }
  return data;
}

export async function getStores() {
  if (USE_MOCK_API) {
    await delay(320);
    const stores = readMockStores();
    return [...stores].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.STORES}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Unable to load pharmacy submissions.');
  }
  return Array.isArray(data) ? data : data.stores || [];
}

export async function uploadImage(file, category = 'stores') {
  if (!file) {
    throw new Error('Please choose an image file to upload.');
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
  if (file.type && !allowedTypes.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP photograph.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Photograph must be smaller than 5 MB.');
  }

  if (USE_MOCK_API) {
    await delay(380);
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

  const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.UPLOAD_IMAGE}`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.message || 'Failed to upload photograph.');
  }
  return { url: data.url };
}

export async function createStore(payload) {
  if (!payload?.storeImageUrl || payload.storeImageUrl.startsWith('data:')) {
    throw new Error(
      'Invalid store image URL. Store images must be uploaded to R2/Cloudinary rather than saved as Base64.',
    );
  }
  if (!payload?.ownerImageUrl || payload.ownerImageUrl.startsWith('data:')) {
    throw new Error(
      'Invalid owner/representative image URL. Images must be uploaded to R2/Cloudinary rather than saved as Base64.',
    );
  }

  const normalizedCity = slugify(payload.city);
  const normalizedSlug = slugify(payload.storeSlug);
  if (!normalizedCity || !normalizedSlug) {
    throw new Error('Valid city name and URL slug are required.');
  }

  if (USE_MOCK_API) {
    await delay(500);
    const existing = readMockStores();

    const slugConflict = existing.some(
      (s) =>
        slugify(s.city) === normalizedCity &&
        slugify(s.storeSlug) === normalizedSlug &&
        (s.stateCode || 'up') === (payload.stateCode || 'up'),
    );

    const finalSlug = slugConflict
      ? `${normalizedSlug}-${String(Date.now()).slice(-4)}`
      : normalizedSlug;

    const newStore = {
      ...payload,
      city: normalizedCity,
      storeSlug: finalSlug,
      id: `store-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const updated = [newStore, ...existing];
    writeMockStores(updated);
    return newStore;
  }

  const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.STORES}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      ...payload,
      city: normalizedCity,
      storeSlug: normalizedSlug,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Failed to create pharmacy record.');
  }
  return data.store || data;
}
