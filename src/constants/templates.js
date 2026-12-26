export const WEBSITE_TEMPLATES = [
  {
    id: 'classic-medical',
    name: 'Classic Medical',
    description: 'Clean traditional pharmacy layout',
    badge: 'Balanced',
  },
  {
    id: 'hospital-clinical',
    name: 'Hospital Clinical',
    description: 'Structured table-first layout for PTR/PTC',
    badge: 'In-Patient',
  },
  {
    id: 'modern-trust',
    name: 'Modern Trust',
    description: 'Card-based mobile-first layout',
    badge: 'Mobile-First',
  },
  {
    id: 'compact-ledger',
    name: 'Compact Ledger',
    description: 'High-density fast-loading stock list',
    badge: 'Fast Load',
  },
  {
    id: 'hindi-bilingual',
    name: 'Hindi-First Bilingual',
    description: 'Prominent Hindi + English labels',
    badge: 'हिन्दी + EN',
  },
];

export const COLOR_THEMES = [
  {
    id: 'emerald',
    name: 'Emerald Green',
    hex: '#059669',
    softBg: '#ECFDF5',
    border: '#A7F3D0',
  },
  {
    id: 'royal-blue',
    name: 'Royal Blue',
    hex: '#2563EB',
    softBg: '#EFF6FF',
    border: '#BFDBFE',
  },
  {
    id: 'clinical-teal',
    name: 'Clinical Teal',
    hex: '#0D9488',
    softBg: '#F0FDFA',
    border: '#99F6E4',
  },
  {
    id: 'deep-indigo',
    name: 'Deep Indigo',
    hex: '#4F46E5',
    softBg: '#EEF2FF',
    border: '#C7D2FE',
  },
  {
    id: 'slate-charcoal',
    name: 'Slate Charcoal',
    hex: '#334155',
    softBg: '#F1F5F9',
    border: '#CBD5E1',
  },
  {
    id: 'trust-maroon',
    name: 'Trust Maroon',
    hex: '#9F1239',
    softBg: '#FFF1F2',
    border: '#FECDD3',
  },
];

export const STATE_OPTIONS = [
  { code: 'up', name: 'Uttar Pradesh' },
];

export const UP_CITY_SUGGESTIONS = [
  'Agra',
  'Lucknow',
  'Kanpur',
  'Mathura',
  'Varanasi',
  'Prayagraj',
  'Meerut',
  'Aligarh',
  'Ghaziabad',
  'Noida',
];

export function getTemplateById(id) {
  return WEBSITE_TEMPLATES.find((t) => t.id === id) || WEBSITE_TEMPLATES[0];
}

export function getColorThemeById(id) {
  return COLOR_THEMES.find((c) => c.id === id) || COLOR_THEMES[0];
}
