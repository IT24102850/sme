import { BUSINESS_PRESETS, getBusinessTypes as listBusinessTypes, getBusinessPreset } from './business.js';

// Temporary local fallback for demo mode.
const KEYS = {
  settings: 'kadey.settings',
  customers: 'kadey.customers',
  bookings: 'kadey.bookings',
  items: 'kadey.items',
  payments: 'kadey.payments',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const DEFAULT_SETTINGS = {
  businessName: 'My Business',
  businessType: 'generic',
  currency: 'LKR',
  ownerName: '',
  onboardingComplete: false,
  inventoryEnabled: BUSINESS_PRESETS.generic.inventoryEnabled,
};

function seedIfEmpty() {
  if (!localStorage.getItem(KEYS.settings)) {
    write(KEYS.settings, DEFAULT_SETTINGS);
  }

  Object.values(KEYS).forEach((key) => {
    if (!localStorage.getItem(key)) {
      write(key, []);
    }
  });
}

seedIfEmpty();

function getPreset(type) {
  return getBusinessPreset(type);
}

function normalizeSettings(settings) {
  const preset = getPreset(settings.businessType || DEFAULT_SETTINGS.businessType);
  return {
    ...DEFAULT_SETTINGS,
    ...settings,
    inventoryEnabled: typeof settings.inventoryEnabled === 'boolean' ? settings.inventoryEnabled : preset.inventoryEnabled,
  };
}

export function getSettings() {
  return normalizeSettings(read(KEYS.settings, DEFAULT_SETTINGS));
}

export function saveSettings(next) {
  write(KEYS.settings, normalizeSettings(next));
}

export function getLabels() {
  const s = getSettings();
  return getBusinessPreset(s.businessType);
}

export function getBusinessTypes() {
  return listBusinessTypes();
}

export function isInventoryEnabled(settings = getSettings()) {
  return Boolean(settings.inventoryEnabled);
}

export function getCustomers() { return read(KEYS.customers, []); }
export function saveCustomers(v) { write(KEYS.customers, v); }

export function getBookings() { return read(KEYS.bookings, []); }
export function saveBookings(v) { write(KEYS.bookings, v); }

export function getItems() { return read(KEYS.items, []); }
export function saveItems(v) { write(KEYS.items, v); }

export function getPayments() { return read(KEYS.payments, []); }
export function savePayments(v) { write(KEYS.payments, v); }

export function resetAllData() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  seedIfEmpty();
}

export function formatMoney(n, currency = 'LKR') {
  const num = Number(n) || 0;
  return `${currency} ${num.toLocaleString('en-LK', { maximumFractionDigits: 0 })}`;
}
