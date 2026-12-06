/**
 * app.js — Uygulama başlatıcı (bootstrap) ve orkestrasyon.
 * Akış:  kullanıcı girdisi -> store.update() -> abone render() -> motor hesaplar -> renderer basar.
 * İş mantığı burada YOKTUR; yalnızca modülleri birbirine bağlar.
 */
import { createStore } from './ui/state.manager.js';
import { runAll } from './core/calculator.engine.js';
import { getFuelPrice } from './services/fuelApi.service.js';
import * as storage from './services/storage.service.js';
import { createVehicleSelector } from './ui/vehicle.selector.js';
import * as view from './ui/dom.renderer.js';
import { hydrateIcons } from './ui/icons.js';
import { USAGE_CONDITIONS, DEFAULT_FUEL_PRICES } from './config/constants.js';

const $ = (sel) => document.querySelector(sel);

/* ---------- Başlangıç durumu ---------- */
const initialState = {
  tab: 'trip',
  theme: 'light',
  price: 0,
  priceMeta: { source: 'idle' },                 // yakıt türü seçilene kadar fiyat boş
  vehicle: { brand: '', series: '', model: '', name: '', fuel: '', cons: 0, tankCapacity: 0 },
  trip:   { distance: 0, cons: 0, usage: USAGE_CONDITIONS[0].id, ac: false, load: false, roundTrip: false, people: 1 },
  tank:   { distance: 0, liters: 0 },
  budget: { budget: 0, cons: 0 }
};

const store = createStore(initialState);
let results = runAll(store.state);

/* ---------- Render (her durum değişiminde) ---------- */
function render(state) {
  view.renderPriceStatus(state.priceMeta);       // önce çizilir: sonraki adımlarda hata olsa bile rozet takılı kalmaz
  results = runAll(state);                       // saf hesaplama
  view.setFuelType(state.vehicle.fuel);          // L ↔ kWh birimleri (sonuçlardan önce)
  view.syncFields(state);
  view.renderResults(results);
  view.renderScenarios($('#scenarioBars'), results.trip.scenarios);
  view.showTab(state.tab);
  view.applyTheme(state.theme);
  // Son seçimleri hatırla
  const { usage, ac, load, roundTrip, people } = state.trip;
  storage.saveLastSelection({ tab: state.tab, trip: { usage, ac, load, roundTrip, people } });
}

/* ---------- Yakıt fiyatı ---------- */
let priceToken = 0;   // eski/yarışan istekleri yok saymak için
async function refreshPrice({ force = false } = {}) {
  const token = ++priceToken;
  const fuel = store.get('vehicle.fuel');
  if (!fuel) {                                   // yakıt türü seçilmedi: fiyat boş bekler
    store.update({ price: 0, priceMeta: { source: 'idle' } });
    if (force) view.toast('Önce yakıt türü seçin');
    return;
  }
  store.set('priceMeta', { source: 'loading' });
  let r;
  try {
    r = await getFuelPrice(fuel, { force });     // en geç 2,5 sn sonra yedek fiyatla döner
  } catch {
    r = { price: DEFAULT_FUEL_PRICES[fuel] ?? 0, source: 'fallback' };   // beklenmedik hatada da yükleniyor durumu biter
  }
  if (token !== priceToken) return;
  store.update({ price: r.price, priceMeta: { source: r.source, provider: r.provider || null } });
}

/* ---------- Araç seçici ---------- */
const selector = createVehicleSelector({
  tabsEl: $('#categoryTabs'), searchEl: $('#vehicleSearch'), resultsEl: $('#vehicleResults'),
  brandEl: $('#brandSelect'), seriesEl: $('#seriesSelect'), modelEl: $('#modelSelect'),
  nameEl: $('#vehicleName'), fuelEl: $('#fuelSelect'), consEl: $('#consInput'), hintEl: $('#vehicleHint')
}, onVehicleChange);

function onVehicleChange(vehicle) {
  const fuelChanged = vehicle.fuel !== store.get('vehicle.fuel');
  // Tüketim tüm ilgili modüllere yayılır
  store.update({ vehicle, 'trip.cons': vehicle.cons, 'budget.cons': vehicle.cons });
  if (fuelChanged) refreshPrice();
}

/* ---------- Olay bağlama ---------- */
function bindEvents() {
  // data-field olan her girdi doğrudan durum yoluna bağlanır
  document.querySelectorAll('[data-field]').forEach(el => {
    const handler = () => {
      const path = el.dataset.field;
      const changes = { [path]: view.readField(el) };
      if (path === 'price') changes.priceMeta = { source: 'manual' };   // elle düzenlenen fiyat
      store.update(changes);
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  document.querySelectorAll('[data-tab]').forEach(b =>
    b.addEventListener('click', () => store.set('tab', b.dataset.tab)));

  $('#themeBtn').addEventListener('click', () => {
    const next = store.get('theme') === 'dark' ? 'light' : 'dark';
    storage.setTheme(next);
    store.set('theme', next);
  });

  // Yakıt türü: listeyi süzer + Yakıt Türü alanını ayarlar; tür değişince fiyat onVehicleChange ile yenilenir
  document.querySelectorAll('#fuelPills [data-fuel]').forEach(b =>
    b.addEventListener('click', () => view.renderFuelPills(selector.setFuelFilter(b.dataset.fuel))));

  $('#priceRefresh').addEventListener('click', () => refreshPrice({ force: true }));

  $('#saveVehicleBtn').addEventListener('click', () => {
    const v = selector.getValue();
    storage.saveVehicle(v);
    view.renderProfileInfo(v.name ? `Kayıtlı: ${v.name} · ${v.fuel}` : '');
    view.toast('Araç kaydedildi!');
  });

  document.querySelectorAll('[data-copy]').forEach(btn =>
    btn.addEventListener('click', () => view.copyText(view.buildSummary(store.get('tab'), store.state, results))));
}

/* ---------- Açılış ---------- */
function boot() {
  hydrateIcons();                // data-icon işaretli yerlere SVG ikonlar
  view.populateSelects();
  view.initScenarioBars($('#scenarioBars'));

  // Tema: kayıtlı tercih, yoksa sistem teması
  const savedTheme = storage.getTheme();
  const theme = savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  // Kayıtlı araç + son seçimler
  const last = storage.getLastSelection();
  const car = storage.getVehicle();
  const changes = { theme };
  if (last) {
    if (last.tab) changes.tab = last.tab;
    Object.entries(last.trip || {}).forEach(([k, v]) => { changes[`trip.${k}`] = v; });
  }
  if (car) {
    selector.restore(car);
    const v = selector.getValue();
    Object.assign(changes, { vehicle: v, 'trip.cons': v.cons, 'budget.cons': v.cons });
    view.renderProfileInfo(v.name ? `Kayıtlı: ${v.name} · ${v.fuel}` : '');
  } else {
    selector.restore({});
  }

  bindEvents();
  store.subscribe(render);
  store.update(changes);
  render(store.state);          // ilk çizim (değişiklik olmasa da)
  refreshPrice();
}

boot();
