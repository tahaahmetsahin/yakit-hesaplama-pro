/**
 * fuelApi.service.js — Güncel yakıt fiyatı yöneticisi.
 *
 * Akış: önbellek (TTL) -> kayıtlı sağlayıcılar sırayla -> yedek (DEFAULT_FUEL_PRICES).
 * Hiçbir koşulda hata fırlatmaz; her zaman { price, source, ... } döner.
 *
 * Yeni bir yakıt API'si eklemek için çekirdeğe dokunmadan:
 *   registerProvider({ name: 'Benim API', fetchPrice: async (fuel, signal) => 63.5 });   // başarısızsa null döndürün
 */
import { API, DEFAULT_FUEL_PRICES } from '../config/constants.js';
import { getPriceCache, setPriceCache } from './storage.service.js';

const providers = [];

/** Sağlayıcı kaydı. fetchPrice(fuel, signal) -> number | null (başarısızsa null/hata). */
export function registerProvider(provider) {
  providers.push(provider);
}

/** Bir web sayfasının metninden (CORS proxy ile) fiyat ayıklayan hazır sağlayıcı üretir. */
export function createScrapeProvider({ name, url, proxy = API.proxy, patterns = API.patterns }) {
  return {
    name,
    async fetchPrice(fuel, signal) {
      if (!patterns[fuel]) return null;   // bu yakıt için kalıp yok (örn. Elektrik) -> yedek fiyat
      const res = await fetch(proxy + encodeURIComponent(url), { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const m = (await res.text()).match(patterns[fuel]);
      return m ? parseFloat(m[1].replace(',', '.')) : null;
    }
  };
}

// Varsayılan sağlayıcılar (constants.js içindeki kaynaklardan)
API.sources.forEach(s => registerProvider(createScrapeProvider(s)));

const inRange = (v) => Number.isFinite(v) && v >= API.priceRange.min && v <= API.priceRange.max;

/**
 * Kesin zaman aşımlı sağlayıcı çağrısı.
 * AbortController isteği iptal eder; ayrıca Promise.race ile, sağlayıcı iptale yanıt vermese bile
 * `ms` sonunda mutlaka reddedilir (asılı kalma olmaz).
 */
function callProvider(provider, fuel, ms) {
  const ctrl = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => { ctrl.abort(); reject(new Error('timeout')); }, ms);
  });
  return Promise.race([provider.fetchPrice(fuel, ctrl.signal), timeout])
    .finally(() => clearTimeout(timer));
}

/** Yedek (fallback) sonuç: constants.js içindeki DEFAULT_FUEL_PRICES */
const fallbackResult = (fuel) => ({ price: DEFAULT_FUEL_PRICES[fuel] ?? 0, source: 'fallback' });

/**
 * @param {string} fuel  'Benzin' | 'Motorin' | 'LPG'
 * @param {{force?: boolean}} [opts]  force: önbelleği atla
 * @returns {Promise<{price:number, source:'live'|'cache'|'fallback', provider?:string, fetchedAt?:number}>}
 */
export async function getFuelPrice(fuel, { force = false } = {}) {
  try {
    const cache = getPriceCache() || {};
    const hit = cache[fuel];
    if (!force && hit && Date.now() - hit.fetchedAt < API.cacheTtlMs && inRange(hit.price)) {
      return { price: hit.price, source: 'cache', provider: hit.provider, fetchedAt: hit.fetchedAt };
    }

    // Tüm sağlayıcılar için TOPLAM süre sınırı: API.timeoutMs (2,5 sn). Süre dolunca yedeğe geçilir.
    const deadline = Date.now() + API.timeoutMs;
    for (const p of providers) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) break;
      try {
        const price = await callProvider(p, fuel, remaining);
        if (inRange(price)) {
          const fetchedAt = Date.now();
          setPriceCache({ ...cache, [fuel]: { price, fetchedAt, provider: p.name } });
          return { price, source: 'live', provider: p.name, fetchedAt };
        }
      } catch { /* CORS / ağ / zaman aşımı: sıradaki sağlayıcıyı dene */ }
    }
  } catch { /* beklenmeyen hata: yedeğe düş */ }

  return fallbackResult(fuel);
}
