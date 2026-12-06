/**
 * calculator.engine.js — Saf (pure) hesaplama fonksiyonları.
 * DOM, localStorage, fetch KULLANMAZ; aynı girdi her zaman aynı çıktıyı verir.
 * Tüm fonksiyonlar boş/negatif/geçersiz girdide güvenle 0 döner (NaN/Infinity üretmez).
 *
 * Yeni modül eklemek: bir hesap fonksiyonu yazın ve registerCalculator('id', state => ...) ile kaydedin.
 */
import { USAGE_CONDITIONS, EXTRA_FACTORS, SCENARIOS } from '../config/constants.js';

/** Herhangi bir değeri güvenli, sonlu ve negatif olmayan sayıya çevirir (aksi halde 0). */
export function toNum(v) {
  const n = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Güvenli bölme: payda 0 veya sonuç sonlu değilse 0. */
export function safeDiv(a, b) {
  if (!b) return 0;
  const r = a / b;
  return Number.isFinite(r) ? r : 0;
}

/** 1) Yolculuk maliyeti */
export function calcTrip({ distance, cons, price, usage, ac, load, roundTrip, people }) {
  const dist = toNum(distance) * (roundTrip ? 2 : 1);
  const usageExtra = (USAGE_CONDITIONS.find(u => u.id === usage) || { extra: 0 }).extra;
  const multiplier = 1 + usageExtra + (ac ? EXTRA_FACTORS.ac : 0) + (load ? EXTRA_FACTORS.load : 0);
  const persons = Math.max(1, Math.floor(toNum(people)) || 1);

  const fuel = dist * toNum(cons) / 100 * multiplier;
  const cost = fuel * toNum(price);

  // Senaryo karşılaştırması (maliyet × çarpan); ratio = en pahalıya göre oran (çubuk genişliği)
  const raw = SCENARIOS.map(s => ({ id: s.id, cost: cost * s.factor, diff: cost * s.factor - cost }));
  const maxCost = Math.max(...raw.map(s => s.cost), 0);
  const scenarios = raw.map(s => ({ ...s, ratio: safeDiv(s.cost, maxCost) }));

  return { distance: dist, multiplier, people: persons, fuel, cost,
           costPerKm: safeDiv(cost, dist), costPerPerson: safeDiv(cost, persons), scenarios };
}

/** 2) Depo bazlı gerçek tüketim */
export function calcTank({ distance, liters, price }) {
  const dist = toNum(distance), lit = toNum(liters);
  const total = lit * toNum(price);
  return { consumption: safeDiv(lit, dist) * 100, costPerKm: safeDiv(total, dist), total, distance: dist, liters: lit };
}

/** 3) Bütçeye göre menzil */
export function calcBudget({ budget, cons, price }) {
  const liters = safeDiv(toNum(budget), toNum(price));
  return { liters, range: safeDiv(liters, toNum(cons)) * 100, budget: toNum(budget) };
}

/* ---------- Modül kayıt defteri ---------- */
const registry = new Map();

/** @param {string} id  @param {(state:object)=>object} fn  Durumdan sonuç üreten saf fonksiyon */
export function registerCalculator(id, fn) { registry.set(id, fn); }

/** Kayıtlı tüm hesaplayıcıları çalıştırır: { trip: {...}, tank: {...}, ... } */
export function runAll(state) {
  const out = {};
  for (const [id, fn] of registry) out[id] = fn(state);
  return out;
}

// Varsayılan modüller
registerCalculator('trip',   s => calcTrip({ ...s.trip, price: s.price }));
registerCalculator('tank',   s => calcTank({ ...s.tank, price: s.price }));
registerCalculator('budget', s => calcBudget({ ...s.budget, price: s.price }));
