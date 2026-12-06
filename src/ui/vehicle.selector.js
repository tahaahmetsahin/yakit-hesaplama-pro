/**
 * vehicle.selector.js — Araç seçimi:
 *   Kategori sekmeleri  ->  Hızlı arama (autocomplete)  +  Marka -> Seri -> Motor menüleri
 *
 * Kategori sekmesi seçilince hem açılır menüler hem de arama yalnızca o kategorideki araçlarla çalışır.
 * Kategoriler: "Tümü", "Otomobil", "Arazi, SUV & Pickup", "Minivan & Panelvan".
 * Kayıtta `category` alanı yoksa kayıt "Otomobil" sayılır (eski veri uyumluluğu).
 *
 * createVehicleSelector(elements, onChange) bir denetleyici döndürür.
 * onChange(vehicle) her kullanıcı değişikliğinde çağrılır:
 *   vehicle = { brand, series, model (araç id | 'manual' | ''), name, fuel, cons, tankCapacity }
 */
import { VEHICLES, findVehicleById, searchVehicles } from '../data/vehicles.db.js';
import { FUEL_TYPES, MANUAL_OPTION } from '../config/constants.js';
import { toNum } from '../core/calculator.engine.js';

/** Sekme kimlikleri; 'all' dışındakiler veri tabanındaki `category` değerleriyle birebir aynıdır. */
export const CATEGORIES = Object.freeze([
  { id: 'all',                  label: 'Tümü' },
  { id: 'Otomobil',             label: 'Otomobil' },
  { id: 'Arazi, SUV & Pickup',  label: 'Arazi, SUV & Pickup' },
  { id: 'Minivan & Panelvan',   label: 'Minivan & Panelvan' }
]);

const catOf = (v) => v.category || 'Otomobil';
const manualOpt = `<option value="${MANUAL_OPTION.value}">${MANUAL_OPTION.label}</option>`;
const unitOf = (fuel) => (fuel === 'Elektrik' ? 'kWh/100km' : 'L/100km');
const trNum = (n) => String(n).replace('.', ',');
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createVehicleSelector(els, onChange) {
  const { tabsEl, searchEl, resultsEl, brandEl, seriesEl, modelEl, nameEl, fuelEl, consEl, hintEl } = els;
  let tank = 0;            // seçili aracın depo (L) / batarya (kWh) kapasitesi; manuel girişte 0
  let category = 'all';    // aktif kategori sekmesi
  let fuelFilter = null;   // yakıt türü filtresi (null = hepsi); yalnızca listeyi süzer, formdaki yakıt türünü DEĞİŞTİRMEZ

  /* ---------------- Kategori + yakıt filtresine göre havuz ---------------- */
  const inCategory = (v) => (category === 'all' || catOf(v) === category) && (!fuelFilter || v.fuelType === fuelFilter);
  const pool = () => VEHICLES.filter(inCategory);

  const brandsOf = (list) => {
    const m = new Map();
    list.forEach(v => m.set(v.brand, (m.get(v.brand) || 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'tr'));
  };

  /* ---------------- Menü doldurma ---------------- */
  // İlk seçenek yer tutucu: yakıt türü seçilene kadar fiyat boş bekler
  fuelEl.innerHTML = '<option value="" selected>Yakıt türü seç...</option>' +
    FUEL_TYPES.map(f => `<option value="${f}">${f}</option>`).join('');

  function fillBrands() {
    brandEl.innerHTML = '<option value="">Marka seçin…</option>' +
      brandsOf(pool()).map(([b, n]) => `<option value="${esc(b)}">${esc(b)} (${n})</option>`).join('') + manualOpt;
  }

  function fillSeries(brand) {
    if (!brand) { seriesEl.innerHTML = '<option value="">Önce marka seçin</option>'; seriesEl.disabled = true; }
    else if (brand === MANUAL_OPTION.value) { seriesEl.innerHTML = manualOpt; seriesEl.disabled = true; }
    else {
      const series = [...new Set(pool().filter(v => v.brand === brand).map(v => v.series))];
      seriesEl.innerHTML = '<option value="">Seri / model seçin…</option>' +
        series.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
      seriesEl.disabled = false;
    }
    fillVariants(brand, '');
  }

  /** Motor menüsü: "1.5 Blue dCi (Motorin - 4,4 L/100km)" */
  function fillVariants(brand, series) {
    if (brand === MANUAL_OPTION.value) { modelEl.innerHTML = manualOpt; modelEl.disabled = true; return; }
    if (!brand || !series) {
      modelEl.innerHTML = `<option value="">${brand ? 'Önce seri seçin' : '—'}</option>`;
      modelEl.disabled = true; return;
    }
    const list = pool().filter(v => v.brand === brand && v.series === series);
    modelEl.innerHTML = '<option value="">Motor & yakıt paketi seçin…</option>' +
      list.map(v => `<option value="${v.id}">${esc(v.variant)} (${v.fuelType} - ${trNum(v.avgConsumption)} ${unitOf(v.fuelType)})</option>`).join('') +
      manualOpt;
    modelEl.disabled = false;
  }

  /* ---------------- Durum okuma / yayma ---------------- */
  const read = () => ({
    brand: brandEl.value, series: seriesEl.value, model: modelEl.value,
    name: nameEl.value.trim(), fuel: fuelEl.value, cons: toNum(consEl.value), tankCapacity: tank
  });

  function updateHint() {
    const cons = toNum(consEl.value);
    if (!tank || !cons) { hintEl.textContent = ''; return; }
    const range = Math.round(tank / cons * 100);
    hintEl.textContent = fuelEl.value === 'Elektrik'
      ? `Batarya: ${tank} kWh · Tam şarjla tahmini menzil ≈ ${range} km`
      : `Depo: ${tank} L · Dolu depoyla tahmini menzil ≈ ${range} km`;
  }
  function emit() { updateHint(); onChange(read()); }

  /** Katalogdan bir aracı tüm menülere ve alanlara uygular */
  function applyVehicle(v) {
    brandEl.value = v.brand;
    fillSeries(v.brand);
    seriesEl.value = v.series;
    fillVariants(v.brand, v.series);
    modelEl.value = v.id;
    nameEl.value = `${v.brand} ${v.series} ${v.variant}`;
    fuelEl.value = v.fuelType;
    consEl.value = v.avgConsumption;
    tank = v.tankCapacity || 0;
  }

  /* ---------------- Kategori sekmeleri ---------------- */
  const pills = [...tabsEl.querySelectorAll('[data-category]')];

  /** Rozetlere kategori başına araç sayısını yazar */
  function renderBadges() {
    pills.forEach(p => {
      const id = p.dataset.category;
      const n = VEHICLES.filter(v => (id === 'all' || catOf(v) === id) && (!fuelFilter || v.fuelType === fuelFilter)).length;
      const badge = p.querySelector('[data-count]');
      if (badge) badge.textContent = n;
    });
  }

  function setCategory(id) {
    category = id;
    pills.forEach(p => {
      const on = p.dataset.category === id;
      p.classList.toggle('active', on);
      p.setAttribute('aria-selected', on);
    });

    rebuildMenus();
  }

  /** Menüleri güncel havuza (kategori + yakıt filtresi) göre yeniden kurar; hâlâ geçerliyse mevcut seçimi korur. */
  function rebuildMenus() {
    renderBadges();
    const prev = { brand: brandEl.value, series: seriesEl.value, model: modelEl.value };
    fillBrands();
    const hasOpt = (el, val) => [...el.options].some(o => o.value === val);
    brandEl.value = hasOpt(brandEl, prev.brand) ? prev.brand : '';
    fillSeries(brandEl.value);
    const seriesOk = hasOpt(seriesEl, prev.series) && prev.series !== '';
    if (seriesOk) seriesEl.value = prev.series;
    fillVariants(brandEl.value, seriesOk ? prev.series : '');
    if (hasOpt(modelEl, prev.model)) modelEl.value = prev.model;

    runSearch();     // açık arama varsa yeni havuza göre tazele
    emit();
  }

  pills.forEach(p => p.addEventListener('click', () => setCategory(p.dataset.category)));

  /* ---------------- 3 kademeli menü olayları ---------------- */
  brandEl.addEventListener('change', () => {
    tank = 0;
    fillSeries(brandEl.value);
    if (brandEl.value === MANUAL_OPTION.value) nameEl.focus();
    emit();
  });

  seriesEl.addEventListener('change', () => {
    tank = 0;
    fillVariants(brandEl.value, seriesEl.value);
    emit();
  });

  modelEl.addEventListener('change', () => {
    const v = findVehicleById(modelEl.value);
    if (v) applyVehicle(v); else tank = 0;
    emit();
  });

  [nameEl, consEl].forEach(el => el.addEventListener('input', emit));
  fuelEl.addEventListener('change', emit);

  /* ---------------- Hızlı arama (aktif kategori içinde) ---------------- */
  let results = [], active = -1;

  function hideResults() { resultsEl.classList.add('hidden'); searchEl.setAttribute('aria-expanded', 'false'); active = -1; }

  function renderResults(query) {
    if (!query) { hideResults(); return; }
    resultsEl.innerHTML = results.length
      ? results.map((v, i) => `
          <li role="option" data-i="${i}" class="ac-item${i === active ? ' active' : ''}" aria-selected="${i === active}">
            <span class="font-medium">${esc(v.brand)} ${esc(v.series)} ${esc(v.variant)}</span>
            <span class="ac-meta">${v.fuelType} · ${trNum(v.avgConsumption)} ${unitOf(v.fuelType)}</span>
          </li>`).join('')
      : '<li class="ac-empty">Bu kategoride sonuç yok — başka sekmeyi deneyin ya da "Diğer / Manuel Giriş"i kullanın.</li>';
    resultsEl.classList.remove('hidden');
    searchEl.setAttribute('aria-expanded', 'true');
  }

  function runSearch() {
    const q = searchEl.value.trim();
    // Kategori filtresi arama sonrası uygulanır; bu yüzden geniş bir üst sınırla aranır
    results = q ? searchVehicles(q, 1000).filter(inCategory).slice(0, 10) : [];
    active = results.length ? 0 : -1;
    renderResults(q);
  }

  function pick(i) {
    const v = results[i];
    if (!v) return;
    applyVehicle(v);
    searchEl.value = '';
    hideResults();
    emit();
  }

  searchEl.addEventListener('input', runSearch);

  searchEl.addEventListener('keydown', (e) => {
    if (resultsEl.classList.contains('hidden') || !results.length) { if (e.key === 'Escape') hideResults(); return; }
    if (e.key === 'ArrowDown') { active = (active + 1) % results.length; e.preventDefault(); }
    else if (e.key === 'ArrowUp') { active = (active - 1 + results.length) % results.length; e.preventDefault(); }
    else if (e.key === 'Enter') { pick(Math.max(active, 0)); e.preventDefault(); return; }
    else if (e.key === 'Escape') { hideResults(); return; }
    else return;
    renderResults(searchEl.value.trim());
    resultsEl.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
  });

  resultsEl.addEventListener('mousedown', (e) => {
    const li = e.target.closest('[data-i]');
    if (li) { e.preventDefault(); pick(Number(li.dataset.i)); }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#vehicleSearchBox')) hideResults();
  });

  /* ---------------- Başlangıç ---------------- */
  renderBadges();
  fillBrands();
  fillSeries('');

  return {
    /** Kayıtlı profili yükler (onChange tetiklemez). Eski kayıt biçimlerine toleranslıdır. */
    restore(p = {}) {
      const v = findVehicleById(p.model);
      if (v) applyVehicle(v);
      else {
        const brandOk = p.brand === MANUAL_OPTION.value || pool().some(x => x.brand === p.brand);
        brandEl.value = brandOk ? p.brand : '';
        fillSeries(brandEl.value);
        tank = toNum(p.tankCapacity);
      }
      nameEl.value = p.name || (v ? nameEl.value : '');
      fuelEl.value = FUEL_TYPES.includes(p.fuel) ? p.fuel : (v ? v.fuelType : '');   // kayıt yoksa yer tutucu
      consEl.value = p.cons || (v ? v.avgConsumption : '');
      updateHint();
    },
    /**
     * Yakıt türü seçimi: araç listesini süzer (menüler + arama + rozet sayıları) ve formdaki
     * "Yakıt Türü" alanını aynı türe ayarlar. Tür değiştiyse onChange fiyatı yeniler.
     * 'all' / geçersiz değer: filtre kalkar, Yakıt Türü alanı olduğu gibi kalır.
     * Dönüş: aktif filtre (veya null).
     */
    setFuelFilter(fuel) {
      fuelFilter = FUEL_TYPES.includes(fuel) ? fuel : null;
      if (fuelFilter) fuelEl.value = fuelFilter;
      rebuildMenus();   // içinde emit() de çağrılır
      return fuelFilter;
    },
    getValue: read,
    getCategory: () => category
  };
}
