import { PUBLIC_PORTAL_DOMAIN } from '../config/api';

export function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function buildPublicPath({ city = '', storeSlug = '' }) {
  const cleanCity = slugify(city) || '(city_name)';
  const cleanSlug = slugify(storeSlug) || 'store_name';
  return `${cleanCity}/${cleanSlug}`;
}

export function buildPublicUrl({
  stateCode = 'up',
  city = '',
  storeSlug = '',
  withProtocol = true,
}) {
  const cleanState = slugify(stateCode) || 'up';
  const path = buildPublicPath({ city, storeSlug });
  const host = `${cleanState}.${PUBLIC_PORTAL_DOMAIN}/${path}`;
  return withProtocol ? `https://${host}` : host;
}

export function formatSubmittedDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatHeaderDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  })
    .format(date)
    .toUpperCase();
}

export function isSameCalendarDay(isoString, refDate = new Date()) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth() &&
    d.getDate() === refDate.getDate()
  );
}

export function isWithinLastNDays(isoString, days = 7, refDate = new Date()) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return false;
  const diffMs = refDate.getTime() - d.getTime();
  return diffMs >= 0 && diffMs <= days * 24 * 60 * 60 * 1000;
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning.';
  if (hour < 17) return 'Good afternoon.';
  return 'Good evening.';
}
