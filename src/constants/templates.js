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
    id: 'clinical-emerald',
    name: 'Clinical Emerald',
    hex: '#059669',
    softBg: '#ECFDF5',
    border: '#A7F3D0',
  },
  {
    id: 'trust-navy',
    name: 'Trust Navy',
    hex: '#1D4ED8',
    softBg: '#EFF6FF',
    border: '#BFDBFE',
  },
  {
    id: 'sterile-teal',
    name: 'Sterile Teal',
    hex: '#0D9488',
    softBg: '#F0FDFA',
    border: '#99F6E4',
  },
  {
    id: 'apothecary-indigo',
    name: 'Apothecary Indigo',
    hex: '#4338CA',
    softBg: '#EEF2FF',
    border: '#C7D2FE',
  },
  {
    id: 'warm-slate',
    name: 'Warm Slate',
    hex: '#334155',
    softBg: '#F1F5F9',
    border: '#CBD5E1',
  },
  {
    id: 'sapphire-pharmacy',
    name: 'Sapphire Flagship',
    hex: '#0066FF',
    softBg: '#EFF6FF',
    border: '#BFDBFE',
  },
];

const COLOR_THEME_ALIASES = {
  emerald: 'clinical-emerald',
  'royal-blue': 'trust-navy',
  'clinical-teal': 'sterile-teal',
  'deep-indigo': 'apothecary-indigo',
  'slate-charcoal': 'warm-slate',
  'trust-maroon': 'warm-slate',
};

export const STATE_OPTIONS = [{ code: 'up', name: 'Uttar Pradesh' }];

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
  const canonicalId = COLOR_THEME_ALIASES[id] || id;
  return COLOR_THEMES.find((c) => c.id === canonicalId) || COLOR_THEMES[0];
}
