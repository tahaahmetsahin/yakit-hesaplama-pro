/**
 * constants.js — Uygulama genelindeki tüm sabitler.
 * İş kuralı değiştirmek (çarpan, senaryo, yedek fiyat vb.) için SADECE bu dosya düzenlenir.
 */

export const APP = Object.freeze({ name: 'Yakıt Hesaplama Pro', version: '1.0.0' });

/* ---------- Depolama ---------- */
export const STORAGE_NAMESPACE = 'yakit-pro';
export const STORAGE_KEYS = Object.freeze({
  theme: 'theme',              // 'dark' | 'light'
  vehicle: 'vehicle',          // kayıtlı araç profili
  lastSelection: 'last',       // son sekme + yolculuk seçenekleri
  priceCache: 'price-cache'    // { Benzin: {price, fetchedAt, provider}, ... }
});

/* ---------- Yakıt ---------- */
/** 'Elektrik' için tüketim kWh/100km, fiyat ₺/kWh olarak yorumlanır (arayüzde birim etiketleri L'dir). */
export const FUEL_TYPES = Object.freeze(['Benzin', 'Motorin', 'LPG', 'Elektrik']);

/** Canlı veri alınamazsa kullanılan YAKLAŞIK Türkiye ortalamaları (₺/L; Elektrik ₺/kWh). Güncel değerlere göre düzenleyin. */
export const DEFAULT_FUEL_PRICES = Object.freeze({ Benzin: 62.0, Motorin: 64.0, LPG: 31.0, Elektrik: 8.0 });

/* ---------- Hesaplama kuralları ---------- */
/** Kullanım koşulu: tüketime eklenen oran (extra). */
export const USAGE_CONDITIONS = Object.freeze([
  { id: 'highway', label: 'Şehir Dışı (Standart)', extra: 0 },
  { id: 'mixed',   label: 'Karma (+%10 tüketim)',  extra: 0.10 },
  { id: 'city',    label: 'Şehir İçi (+%20 tüketim)', extra: 0.20 }
]);

/** Ek koşullar: tüketime eklenen oran. Çarpan = 1 + koşul + klima + yük (toplamsal). */
export const EXTRA_FACTORS = Object.freeze({ ac: 0.05, load: 0.08 });

/** Sürüş senaryoları (maliyet çarpanı). `barClass` Tailwind renk sınıfıdır. */
export const SCENARIOS = Object.freeze([
  { id: 'eco',        icon: 'leaf',  label: 'Ekonomik Sürüş (-%15)',        factor: 0.85, barClass: 'bg-emerald-500' },
  { id: 'normal',     icon: 'gauge', label: 'Mevcut Hesap',                 factor: 1.00, barClass: 'bg-sky-500' },
  { id: 'aggressive', icon: 'flame', label: 'Agresif / Yüksek Hız (+%20)',  factor: 1.20, barClass: 'bg-rose-500' }
]);

export const MAX_PEOPLE = 8;

/* ---------- Araç seçici ---------- */
export const MANUAL_OPTION = Object.freeze({ value: 'manual', label: 'Diğer / Manuel Giriş' });

/* ---------- Canlı fiyat API ---------- */
export const API = Object.freeze({
  timeoutMs: 2500,                       // tüm canlı fiyat denemeleri için toplam süre sınırı (sonra yedek fiyat)
  cacheTtlMs: 30 * 60 * 1000,            // önbellek ömrü: 30 dk
  priceRange: { min: 20, max: 200 },     // makul fiyat aralığı (ayıklama hatalarına karşı)
  proxy: 'https://api.allorigins.win/raw?url=',   // CORS proxy
  sources: [
    { name: 'Opet',          url: 'https://www.opet.com.tr/akaryakit-fiyatlari' },
    { name: 'Petrol Ofisi',  url: 'https://www.petrolofisi.com.tr/akaryakit-fiyatlari' }
  ],
  /** Sayfa metninden yakıt türüne göre ilk fiyatı yakalayan kalıplar */
  patterns: {
    Benzin:  /(?:Kurşunsuz|Benzin)[^0-9]{0,200}?(\d{2,3}[.,]\d{1,2})/i,
    Motorin: /Motorin[^0-9]{0,200}?(\d{2,3}[.,]\d{1,2})/i,
    LPG:     /(?:LPG|Otogaz)[^0-9]{0,200}?(\d{2,3}[.,]\d{1,2})/i
  }
});
