/**
 * storage.service.js — localStorage soyutlama katmanı.
 * - Tüm anahtarlar ad alanı (namespace) ile öneklenir.
 * - Değerler JSON olarak saklanır; erişim hatası (gizli mod, kota) uygulamayı bozmaz.
 */
import { STORAGE_NAMESPACE, STORAGE_KEYS } from '../config/constants.js';

const fullKey = (key) => `${STORAGE_NAMESPACE}:${STORAGE_KEYS[key] ?? key}`;

export function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(fullKey(key));
    return raw === null ? fallback : JSON.parse(raw);
  } catch { return fallback; }
}

export function write(key, value) {
  try { localStorage.setItem(fullKey(key), JSON.stringify(value)); return true; }
  catch { return false; }
}

export function remove(key) {
  try { localStorage.removeItem(fullKey(key)); } catch { /* yok say */ }
}

/* ---- Alan odaklı yardımcılar ---- */
export const getTheme = () => read('theme', null);
export const setTheme = (t) => write('theme', t);

export const getVehicle = () => read('vehicle', null);
export const saveVehicle = (v) => write('vehicle', v);

export const getLastSelection = () => read('lastSelection', null);
export const saveLastSelection = (s) => write('lastSelection', s);

export const getPriceCache = () => read('priceCache', {});
export const setPriceCache = (c) => write('priceCache', c);
