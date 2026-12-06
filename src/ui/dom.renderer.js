/**
 * dom.renderer.js — Durum ve sonuçları ekrana basan katman.
 * Hesap yapmaz; yalnızca gösterir. Etiketler (data-*) ile çalıştığı için yeni bir modül
 * eklemek HTML'e `data-field` / `data-out` işaretli alanlar eklemekten ibarettir:
 *   data-field="trip.distance"         -> durumla çift yönlü bağlanan girdi
 *   data-out="trip.cost" data-fmt="tl" -> hesap sonucunun yazıldığı eleman
 */
import { getPath } from './state.manager.js';
import { SCENARIOS, USAGE_CONDITIONS, MAX_PEOPLE } from '../config/constants.js';
import { icon } from './icons.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* =====================  Birimler (L ↔ kWh)  ===================== */
/** Aktif yakıt türüne göre hacim birimi. Elektrikli araçlarda tüketim kWh/100km, fiyat ₺/kWh'tir. */
const units = { vol: 'L' };

/**
 * Yakıt türüne göre birimleri ayarlar ve data-unit işaretli etiketleri günceller:
 *   data-unit="vol" -> L | kWh,  "cons" -> L/100km | kWh/100km,  "price" -> ₺/L | ₺/kWh
 * Sonuçlar çizilmeden ÖNCE çağrılmalıdır (biçimleyiciler bu birimi kullanır).
 */
export function setFuelType(fuel) {
  units.vol = fuel === 'Elektrik' ? 'kWh' : 'L';
  const text = { vol: units.vol, cons: `${units.vol}/100km`, price: `₺/${units.vol}` };
  $$('[data-unit]').forEach(el => { el.textContent = text[el.dataset.unit] ?? el.textContent; });
}

/* =====================  Biçimlendirme  ===================== */
const nf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fin = (n) => (Number.isFinite(n) ? n : 0);

/** Biçimleyiciler: data-fmt değeriyle eşleşir. registerFormatter ile genişletilebilir. */
export const formatters = {
  tl:   (n) => `${nf.format(fin(n))} ₺`,
  tlkm: (n) => `${nf.format(fin(n))} ₺/km`,
  l:    (n) => `${nf.format(fin(n))} ${units.vol}`,          // L veya kWh
  l100: (n) => `${nf.format(fin(n))} ${units.vol}/100km`,    // L/100km veya kWh/100km
  km:   (n) => `${nf.format(fin(n))} km`
};
export const registerFormatter = (name, fn) => { formatters[name] = fn; };
const tl = formatters.tl;

/* =====================  Form alanları  ===================== */
/** Bir girdinin değerini türüne göre okur (state'e yazılacak biçimde). */
export function readField(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.type === 'number' || el.dataset.type === 'number') {
    const n = parseFloat(String(el.value).replace(',', '.'));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }
  return el.value;
}

/** Durumu data-field girdilerine yazar (kullanıcının yazdığı aktif alana dokunmaz). */
export function syncFields(state) {
  $$('[data-field]').forEach(el => {
    if (el === document.activeElement) return;
    const v = getPath(state, el.dataset.field);
    if (el.type === 'checkbox') el.checked = !!v;
    else if (el.type === 'number') el.value = v ? String(v) : '';
    else el.value = v ?? '';
  });
}

/** Select kutularını sabitlerden doldurur (kullanım koşulu, kişi sayısı). */
export function populateSelects() {
  $$('select[data-options="usage"]').forEach(s => {
    s.innerHTML = USAGE_CONDITIONS.map(u => `<option value="${u.id}">${u.label}</option>`).join('');
  });
  $$('select[data-options="people"]').forEach(s => {
    s.innerHTML = Array.from({ length: MAX_PEOPLE }, (_, i) => `<option value="${i + 1}">${i + 1} kişi</option>`).join('');
  });
}

/* =====================  Sonuçlar  ===================== */
export function renderResults(results) {
  $$('[data-out]').forEach(el => {
    const val = getPath(results, el.dataset.out);
    const fmt = formatters[el.dataset.fmt] || ((n) => nf.format(fin(n)));
    el.textContent = fmt(typeof val === 'number' ? val : 0);
  });
}

/* ---- Senaryo çubukları ---- */
export function initScenarioBars(container) {
  container.innerHTML = SCENARIOS.map(s => `
    <div data-scenario="${s.id}">
      <div class="flex justify-between gap-2 mb-1 text-sm">
        <span class="inline-flex items-center gap-1.5">${icon(s.icon)}${s.label}</span><span class="font-medium text-right" data-sc-text></span>
      </div>
      <div class="h-4 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
        <div class="bar h-full rounded-full ${s.barClass}" data-sc-bar style="width:0%"></div>
      </div>
    </div>`).join('');
}

export function renderScenarios(container, scenarios = []) {
  scenarios.forEach(s => {
    const row = $(`[data-scenario="${s.id}"]`, container);
    if (!row) return;
    $('[data-sc-bar]', row).style.width = `${fin(s.ratio) * 100}%`;
    const sign = s.diff > 0 ? '+' : s.diff < 0 ? '-' : '';
    $('[data-sc-text]', row).textContent = tl(s.cost) + (s.id === 'normal' ? '' : ` (${sign}${tl(Math.abs(s.diff))})`);
  });
}

/* =====================  Sekmeler, tema, fiyat durumu  ===================== */
export function showTab(tab) {
  $$('[data-panel]').forEach(p => p.classList.toggle('hidden', p.dataset.panel !== tab));
  $$('[data-tab]').forEach(b => {
    const on = b.dataset.tab === tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on);
  });
}

export function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  const themeEl = $('#themeIcon');
  if (themeEl) themeEl.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 'w-5 h-5');
}

const PRICE_LABELS = {
  idle: 'Yakıt türü seçin', loading: 'Yükleniyor…', live: 'Canlı Fiyat', cache: 'Canlı Fiyat (önbellek)',
  fallback: 'Güncel Ortalama', manual: 'Manuel'
};
export function renderPriceStatus(meta = {}) {
  const el = $('#priceStatus');
  if (el) el.textContent = PRICE_LABELS[meta.source] || '';
  const btn = $('#priceRefresh');
  btn?.querySelector('svg')?.classList.toggle('animate-spin', meta.source === 'loading');   // yalnızca ikon döner
}

/** Yakıt türü seçeneklerinde aktif olanı işaretler (filtre yoksa "Tümü"). */
export function renderFuelPills(filter) {
  const key = filter || 'all';
  $$('#fuelPills [data-fuel]').forEach(b => {
    const on = b.dataset.fuel === key;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on);
  });
}

export function renderProfileInfo(text) {
  const el = $('#profileInfo');
  if (el) el.textContent = text || '';
}

/* =====================  Toast + Panoya kopyalama  ===================== */
let toastTimer;
export function toast(message) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = message;
  t.classList.remove('toast-hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('toast-hidden'), 1800);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Yedek yöntem: güvenli olmayan bağlam / izin reddi
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch { /* yok say */ }
    ta.remove();
  }
  toast('Kopyalandı!');
}

/* =====================  Paylaşım özeti  ===================== */
/** Sekmeye göre kopyalanacak metni üretir. Yeni modül için buraya satır eklenir. */
const summaries = {
  trip: (r, p) => `${p}${formatters.km(r.distance)} yolculuk maliyeti: ${tl(r.cost)}` +
    (r.people > 1 ? ` (Kişi başı: ${tl(r.costPerPerson)})` : '') +
    ` — ${formatters.l(r.fuel)} yakıt, km başı ${tl(r.costPerKm)}`,
  tank: (r, p) => `${p}${formatters.km(r.distance)} yolda gerçek ortalama tüketim: ${formatters.l100(r.consumption)}, ` +
    `km başı maliyet: ${tl(r.costPerKm)}, toplam ödenen: ${tl(r.total)}`,
  budget: (r, p) => `${p}${tl(r.budget)} yakıt bütçesiyle yaklaşık ${formatters.l(r.liters)} yakıt alınır ` +
    `ve tahminen ${formatters.km(r.range)} yol gidilir.`
};
export const registerSummary = (tab, fn) => { summaries[tab] = fn; };

export function buildSummary(tab, state, results) {
  const name = (state.vehicle.name || '').trim();
  const fn = summaries[tab];
  return fn && results[tab] ? fn(results[tab], name ? `${name} ile ` : '') : '';
}
