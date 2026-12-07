# ANALIZ.md — Teknik Analiz ve Değişiklik Günlüğü

**Proje:** Yakıt Hesaplama Pro · **Konum:** `yakit-hesaplama-pro/` · **Kurallar:** [CLAUDE.md](CLAUDE.md) · **Kısa kurulum:** [README.md](README.md)
**Son güncelleme:** 2026-12-06

> **Durum uyarısı:** Proje bugüne kadar **tarayıcıda ya da Node ile çalıştırılıp test edilmemiştir** (geliştirme ortamında Node yok). Yalnızca veri dosyası betikle taranmıştır. Bölüm 14'e bakın.

---

## 0. Bu belge nasıl okunur

Bu belge, projeyi hiç bilmeyen birinin baştan sona okuyarak tüm projeye hâkim olabilmesi için yazılmıştır.

| Amacınız | Okuyun |
|---|---|
| Proje ne, nasıl çalıştırılır? | Bölüm 1 |
| Terimler anlaşılmıyor | Bölüm 2 (Sözlük) |
| Ekranda ne var, hangi düğme ne yapar? | Bölüm 3 |
| Hesaplar nasıl yapılıyor? | Bölüm 4 ve 9 |
| Kod nasıl organize, nereden başlamalıyım? | Bölüm 5, 6 |
| Bir tıklamada arka planda ne oluyor? | Bölüm 7 |
| Bir şeyi değiştireceğim / genişleteceğim | Bölüm 11, 12 ve CLAUDE.md |
| Hata/yedek davranışları | Bölüm 13 |
| Neler doğrulanmadı, riskler | Bölüm 14 |
| Geçmişte ne yapıldı? | Değişiklik Günlüğü (en alt) |

**İçindekiler**
1. 5 dakikada proje · 2. Sözlük · 3. Kullanıcı gözüyle uygulama · 4. Örnek hesaplar · 5. Mimari ve dosyalar · 6. Dosya referansı · 7. Uçtan uca senaryolar · 8. Durum şeması ve depolama · 9. Hesaplama kuralları · 10. Veri tabanı · 11. HTML, CSS ve `data-*` haritası · 12. Genişletme rehberi · 13. Hata ve yedek davranış tablosu · 14. Doğrulanmamış noktalar, riskler, yol haritası · 15. Doğrulama yöntemleri · Değişiklik Günlüğü

---

## 1. 5 dakikada proje

**Ne yapar?** Türkiye'deki bir sürücünün yakıt masrafını hesaplar. Üç hesap vardır:
1. **Yolculuk maliyeti:** Mesafe, tüketim ve yakıt fiyatından toplam yakıt, toplam maliyet, km başı ve kişi başı maliyet.
2. **Depo bazlı gerçek tüketim:** Depoyu doldurup bir süre kullandıktan sonra, tekrar doldurunca aracın gerçek L/100km değeri.
3. **Bütçeye göre menzil:** Elindeki parayla kaç litre yakıt alınır, kaç km gidilir.

Araç, katalogdan (1.382 kayıt) seçilir; yakıt türü ve ortalama tüketim otomatik dolar. Yakıt fiyatı canlı kaynaktan çekilmeye çalışılır, olmazsa yedek ortalama fiyat kullanılır. Sonuç tek tuşla panoya kopyalanır.

**Teknoloji:** HTML5 + Vanilla JavaScript (ES2021 modülleri) + Tailwind CSS (CDN). Derleme, paket yöneticisi ve framework yok. Arayüz ve yorumlar Türkçe. Para birimi TL (`1.485,00 ₺`).

**Nasıl çalıştırılır?** ES modülleri `file://` ile çalışmaz; bir statik sunucu gerekir:
```bash
cd yakit-hesaplama-pro
python -m http.server 8080
# tarayıcı: http://localhost:8080
```
İlk açılışta internet gerekir (Tailwind CDN). Canlı fiyat için ayrıca bir CORS proxy'ye erişim denenir; olmazsa uygulama yine çalışır.

**Nereden başlamalı?**
1. Bu belgenin Bölüm 3 ve 7'si (ne yapar, nasıl akar).
2. `index.html` (iskelet) ve `src/app.js` (her şeyi bağlayan 150 satırlık dosya).
3. `src/core/calculator.engine.js` (hesaplar, en küçük ve en saf dosya).
4. Gerisi ihtiyaca göre (Bölüm 6).

**Önemli not:** Projenin öncesinde tek dosyalık bir sürüm vardır (`c:\Users\PC\yakıt-hesaplama\index.html`). Bu proje onun modüler halefidir; eski dosya güncel değildir ve bu belgede anlatılmaz.

---

## 2. Sözlük

| Terim | Anlamı |
|---|---|
| **Motorin / Dizel** | Aynı yakıt. Veri tabanında ve kodda `Motorin`, arayüzde butonda `Dizel` yazar. |
| **Yakıt türü** | `Benzin`, `Motorin`, `LPG`, `Elektrik`. Boş (`''`) olabilir ("Yakıt türü seç..."). |
| **LPG dönüşümlü** | Benzinli bir aracın sonradan LPG sistemi takılmış hâli. Benzin tüketiminin x1,18 katı litre LPG tükettiği varsayılır. |
| **Fabrika çıkışlı LPG** | Üreticinin LPG'li sattığı model (örn. Egea 1.4 Fire, Dacia Eco-G). Veri tabanında ayrı kayıttır. |
| **L/100km** | 100 km'de harcanan litre. Elektrikte **kWh/100km**. |
| **Tüketim / avgConsumption** | Karma kullanım ortalama tüketimi (tahmini). |
| **tankCapacity** | Yakıt deposu litre (elektrikte batarya kWh). |
| **Karma kullanım** | Şehir içi + şehir dışı karışımı (hem veri tabanı değeri hem "Kullanım Koşulu" seçeneği olarak geçer; ikisi farklı kavramlar). |
| **Kategori** | `Otomobil`, `Arazi, SUV & Pickup`, `Minivan & Panelvan`. |
| **Seri / Varyant** | Seri: model ailesi (Egea, Golf). Varyant: motor/donanım (1.3 Multijet). |
| **Pill** | Yuvarlak köşeli seçim düğmesi (kategori ve yakıt butonları). |
| **Rozet (badge)** | Pill üzerindeki araç sayısı. Fiyat bölümündeki durum etiketi de "rozet" diye anılır (`#priceStatus`). |
| **Yedek (fallback) fiyat** | Canlı fiyat alınamayınca kullanılan sabit ortalama (`DEFAULT_FUEL_PRICES`). Rozette "Güncel Ortalama". |
| **Sağlayıcı (provider)** | Fiyat çeken kaynak (şu an Opet ve Petrol Ofisi sayfaları, CORS proxy ile). |
| **CORS proxy** | Tarayıcının doğrudan alamadığı sayfayı üçüncü bir sunucu üzerinden çekmeye yarar (`api.allorigins.win`). |
| **Store (durum yöneticisi)** | Uygulamanın tüm durumunu tek yerde tutan nesne; değişince abonelere haber verir (Pub/Sub). |
| **Render** | Durumu ve sonuçları ekrana yansıtan fonksiyon (`app.js` -> `render`). |
| **Hydrate (ikon)** | HTML'deki `data-icon` işaretli boş elemanların içine SVG yerleştirme. |
| **`data-field`** | Bir girdiyi durumdaki yola (örn. `trip.distance`) bağlayan HTML özniteliği. |
| **`data-out` / `data-fmt`** | Hesap sonucunun yazılacağı eleman ve biçimi. |
| **Toast** | Ekranda kısa süre görünen bildirim ("Kopyalandı!"). |
| **Tek doğruluk kaynağı** | Bir bilginin yalnızca bir yerde yaşaması (örn. oranlar `constants.js`'te). |

---

## 3. Kullanıcı gözüyle uygulama

### 3.1 Ekran düzeni (tek sütun, en çok ~768 px, mobilde uyumlu)

```
+------------------------------------------------------------------+
| [yakıt ikonu] Yakıt Hesaplama Pro                     (tema düğmesi) |
| Yolculuk, depo ve menzil hesapları                                |
+------------------------------------------------------------------+
| KART: Hızlı Araç Seçimi                                           |
|  [Tümü 1382] [Otomobil 762] [Arazi, SUV & Pickup 416] [Minivan 204]|
|  Hızlı Araç Ara: [ Egea 1.3, Passat TDI, Civic LPG ........... ]  |
|     +- açılır sonuç listesi (en çok 10 öneri) -+                  |
|  Marka (n) [v]   Seri / Model [v]   Motor & Yakıt Paketi [v]      |
|  Araç Adı [..]   Yakıt Türü [Yakıt türü seç... v]  Ort. Tüketim [..]|
|  (ipucu: Depo: 50 L · Dolu depoyla tahmini menzil ≈ 1087 km)      |
|  [Aracımı Kaydet]  Kayıtlı: ...                                   |
|  ------------------------------------------------------------    |
|  Yakıt türü: [Tümü] [Benzin] [Dizel] [LPG] [Elektrik]             |
|  Yakıt Fiyatı (₺/L) [ 62.00 ] (Güncel Ortalama) [yenile]          |
+------------------------------------------------------------------+
| [Yolculuk Maliyeti] [Depo Tüketimi] [Bütçe Menzili]    (sekmeler) |
+------------------------------------------------------------------+
| Aktif sekmenin KARTLARI: girdiler / sonuçlar / [Sonucu Kopyala]   |
| (yalnızca Yolculuk: "Sürüş Tarzı Karşılaştırması" çubukları)      |
+------------------------------------------------------------------+
| Sonuçlar tahminidir ... (alt bilgi)           (toast: Kopyalandı!)|
+------------------------------------------------------------------+
```
Rozetlerdeki sayılar gerçek veri tabanı sayılarıdır; aktif yakıt filtresine göre değişir.

### 3.2 Kontrol envanteri

| Kontrol | Ne yapar |
|---|---|
| Tema düğmesi (sağ üst) | Açık/koyu tema; tercih kaydedilir. |
| Kategori pill'leri | Marka/Seri/Motor menülerini ve aramayı o kategoriye süzer; rozet sayıları kategoriyi gösterir. |
| Hızlı Araç Ara | Yazdıkça (aktif kategori ve yakıt filtresi içinde) en çok 10 araç önerir. Ok tuşları, Enter ve Esc çalışır. Seçince tüm alanları doldurur. |
| Marka / Seri / Motor menüleri | 3 kademeli seçim. Marka yanında model sayısı yazar. Her kademede "Diğer / Manuel Giriş" vardır. Motor satırı: `1.5 Blue dCi (Motorin - 4,4 L/100km)`. |
| Araç Adı | Serbest metin; kopyalanan özet cümlesinin başına eklenir. |
| Yakıt Türü menüsü | İlk seçenek "Yakıt türü seç..." (boş). Seçilen tür fiyatı ve birimleri belirler. |
| Ort. Tüketim | L/100km (Elektrikte kWh/100km). Yolculuk ve Bütçe sekmelerindeki tüketim kutularına otomatik yayılır. |
| Aracımı Kaydet | Marka/seri/model/ad/yakıt/tüketim/depo bilgisini tarayıcıya kaydeder; sayfa açılınca otomatik gelir. |
| Yakıt butonları | **Tümü:** yakıt filtresini kaldırır (Yakıt Türü alanı değişmez). **Benzin/Dizel/LPG/Elektrik:** listeyi o yakıta süzer, Yakıt Türü alanını o türe ayarlar, fiyatı yeniler. Başlangıçta "Tümü" aktiftir. |
| Yakıt Fiyatı kutusu (+ durum etiketi + yenile) | Fiyat otomatik dolar; elle düzenlenirse etiket "Manuel" olur. Yenile düğmesi önbelleği atlayıp yeniden dener. Fiyat kutusu araç kartında ve her sekmede tekrar eder; hepsi birbirine eşitlenir. |
| Sekmeler | Üç hesap panelinden birini gösterir; seçim hatırlanır. |
| Yolculuk girdileri | Mesafe, Tüketim, Fiyat; Kullanım Koşulu (Şehir Dışı / Karma +%10 / Şehir İçi +%20); Kişi Sayısı (1-8); Klima Açık (+%5); Araç Tam Yüklü (+%8); Gidiş-Dönüş anahtarı (mesafeyi 2 ile çarpar). |
| Yolculuk sonuçları | Toplam Yakıt, Toplam Maliyet, Km Başı Maliyet, Kişi Başı Maliyet + 3 çubuklu sürüş tarzı karşılaştırması (Ekonomik -%15, Mevcut, Agresif +%20). |
| Depo girdileri/sonuçları | Gidilen Mesafe, Alınan Yakıt, Fiyat -> Gerçek Ortalama, Km Başı Maliyet, Toplam Ödenen. |
| Bütçe girdileri/sonuçları | Bütçe, Tüketim, Fiyat -> Alınabilecek Yakıt, Tahmini Menzil. |
| Sonucu Kopyala | Aktif sekmenin özetini panoya kopyalar ve "Kopyalandı!" gösterir. |

### 3.3 İlk açılış davranışı (kayıtlı araç yoksa)
Hiçbir yakıt filtresi aktif değildir ("Tümü"); "Yakıt Türü" menüsünde "Yakıt türü seç..." yazar; fiyat boş ve rozet "Yakıt türü seçin"dir; tüm sonuçlar `0`'dır (`NaN`/`Infinity` yok). Kullanıcı bir araç seçtiğinde, menüden tür seçtiğinde ya da yakıt butonuna bastığında yakıt türü dolar ve fiyat gelir.

---

## 4. Örnek hesaplar (elle doğrulanabilir)

Ortak girdi: yakıt fiyatı **60 ₺/L**.

**Yolculuk:** Mesafe 500 km, tüketim 6 L/100km, Karma (+%10), Klima açık (+%5), tek yön, 3 kişi.
- Çarpan = 1 + 0,10 + 0,05 = **1,15**
- Toplam yakıt = 500 x 6 / 100 x 1,15 = **34,50 L**
- Toplam maliyet = 34,5 x 60 = **2.070,00 ₺**
- Km başı = 2070 / 500 = **4,14 ₺/km**; kişi başı = 2070 / 3 = **690,00 ₺**
- Ekonomik (-%15) = 1.759,50 ₺ (fark -310,50 ₺); Agresif (+%20) = 2.484,00 ₺ (fark +414,00 ₺)
- Gidiş-dönüş açılırsa mesafe 1000 km olur; her sonuç iki katına çıkar.
- Kopyalanan özet (araç adı "Fiat Egea 1.3 Multijet" ise): `Fiat Egea 1.3 Multijet ile 500 km yolculuk maliyeti: 2.070,00 ₺ (Kişi başı: 690,00 ₺) — 34,50 L yakıt, km başı 4,14 ₺`

**Depo bazlı:** Gidilen 520 km, alınan 34,2 L.
- Gerçek ortalama = 34,2 / 520 x 100 = **6,58 L/100km**; toplam ödenen = 34,2 x 60 = **2.052,00 ₺**; km başı = 2052 / 520 = **3,95 ₺/km**

**Bütçe:** Bütçe 1000 ₺, tüketim 6,5 L/100km.
- Litre = 1000 / 60 = **16,67 L**; menzil = 16,67 / 6,5 x 100 = **256,41 km**

**Boş girdi:** Mesafe boşsa km başı maliyet `0,00 ₺/km` görünür (sıfıra bölme yok).
**Elektrik:** Aynı formüller kullanılır; birimler kWh, kWh/100km ve ₺/kWh olarak gösterilir.

---

## 5. Mimari ve dosyalar

### 5.1 Katmanlar ve bağımlılık yönü
```
index.html -> src/app.js  (orkestrasyon, iş mantığı YOK)
                ├── ui/        görünüm: state.manager, dom.renderer, vehicle.selector, icons
                ├── services/  dış dünya: fuelApi.service, storage.service
                ├── core/      saf hesaplama: calculator.engine
                ├── data/      statik veri: vehicles.db
                └── config/    sabitler: constants
```
Kural: `config/` ve `core/` hiçbir şeye bağımlı değildir (`core` yalnızca `config`'i okur). `core` DOM, `localStorage`, `fetch` kullanmaz. Döngüsel import yoktur.

### 5.2 Klasör ağacı
```
yakit-hesaplama-pro/
├── index.html                    Semantik iskelet; data-* sözleşmesi; tema ön-uygulama betiği
├── CLAUDE.md                     Mühendislik kuralları
├── ANALIZ.md                     Bu dosya
├── README.md                     Kısa kurulum ve genişletme özeti
├── assets/styles/main.css        Bileşen sınıfları, tema geçişi, animasyon, scrollbar
└── src/
    ├── app.js                    Bootstrap + orkestrasyon
    ├── config/constants.js       Sabitler
    ├── core/calculator.engine.js Saf hesaplama + hesaplayıcı kayıt defteri
    ├── data/vehicles.db.js       Araç veri seti + sorgu yardımcıları
    ├── services/
    │   ├── fuelApi.service.js    Canlı fiyat / önbellek / yedek
    │   └── storage.service.js    localStorage soyutlaması
    └── ui/
        ├── state.manager.js      Pub/Sub durum yöneticisi
        ├── dom.renderer.js       Çizim, biçimleyiciler, özetler, toast
        ├── vehicle.selector.js   Kategori, arama, 3 kademeli menü, yakıt filtresi
        └── icons.js              SVG ikon seti
```
Dosya boyutları (kabaca): `vehicles.db.js` ~770 satır (veri ağırlıklı), `vehicle.selector.js` ~270, `dom.renderer.js` ~190, `app.js` ~155, diğerleri 40-90 satır.

---

## 6. Dosya referansı

### 6.1 `src/config/constants.js`
Yalnızca sabitler; hiçbir import yok. İş kuralı değişikliği (çarpan, oran, yedek fiyat, süre) **yalnızca burada** yapılır.

| Sabit | Anlamı |
|---|---|
| `APP` | Ad ve sürüm. |
| `STORAGE_NAMESPACE`, `STORAGE_KEYS` | localStorage ön eki (`yakit-pro`) ve anahtarlar: `theme`, `vehicle`, `last`, `price-cache`. |
| `FUEL_TYPES` | `['Benzin','Motorin','LPG','Elektrik']`. |
| `DEFAULT_FUEL_PRICES` | Yedek fiyatlar (tahmini): Benzin 62, Motorin 64, LPG 31 (₺/L), Elektrik 8 (₺/kWh). |
| `USAGE_CONDITIONS` | `{id,label,extra}`: highway 0, mixed 0,10, city 0,20. |
| `EXTRA_FACTORS` | `{ac:0.05, load:0.08}`. |
| `SCENARIOS` | `{id,icon,label,factor,barClass}`: eco 0,85, normal 1,00, aggressive 1,20. |
| `MAX_PEOPLE` | 8. |
| `MANUAL_OPTION` | `{value:'manual', label:'Diğer / Manuel Giriş'}`. |
| `API` | `timeoutMs 2500` (tüm denemeler için toplam), `cacheTtlMs` 30 dk, `priceRange` 20-200, `proxy`, `sources` (Opet, Petrol Ofisi), `patterns` (yakıt başına düzenli ifade; Elektrik için yok). |

### 6.2 `src/core/calculator.engine.js` (saf)
| Fonksiyon | Açıklama |
|---|---|
| `toNum(v)` | Değeri güvenli sayıya çevirir; boş/negatif/geçersiz/sonsuz -> `0`; virgüllü ondalığı (`6,5`) kabul eder. |
| `safeDiv(a,b)` | `b` 0 ise ya da sonuç sonlu değilse `0`. Bölme yalnızca bununla yapılır. |
| `calcTrip({distance,cons,price,usage,ac,load,roundTrip,people})` | -> `{distance (toplam), multiplier, people, fuel, cost, costPerKm, costPerPerson, scenarios:[{id,cost,diff,ratio}]}` |
| `calcTank({distance,liters,price})` | -> `{consumption, costPerKm, total, distance, liters}` |
| `calcBudget({budget,cons,price})` | -> `{liters, range, budget}` |
| `registerCalculator(id, fn)` | Yeni modül kaydı: `fn(state)` -> sonuç nesnesi. |
| `runAll(state)` | Kayıtlı tüm hesaplayıcıları çalıştırır: `{trip, tank, budget}`. Varsayılan üçü dosyanın sonunda kayıtlıdır. |

### 6.3 `src/data/vehicles.db.js`
Ayrıntı için Bölüm 10. Dışa aktarılanlar: `VEHICLES`, `getBrands()`, `getBrandCount(brand)`, `getSeriesByBrand(brand)`, `getVariants(brand, series)`, `findVehicleById(id)`, `normalizeText(s)`, `searchVehicles(query, limit=10)`.

### 6.4 `src/services/storage.service.js`
`localStorage` soyutlaması. Anahtarlar `yakit-pro:<ad>`; değerler JSON; her erişim `try/catch` içindedir (gizli mod/kota hatası uygulamayı bozmaz). `read/write/remove` + alan odaklı yardımcılar: `getTheme/setTheme`, `getVehicle/saveVehicle`, `getLastSelection/saveLastSelection`, `getPriceCache/setPriceCache`.

### 6.5 `src/services/fuelApi.service.js`
| Fonksiyon | Açıklama |
|---|---|
| `registerProvider({name, fetchPrice(fuel, signal)})` | Yeni fiyat kaynağı; `fetchPrice` sayı veya `null` döndürür. |
| `createScrapeProvider({name,url,proxy,patterns})` | Sayfa metninden düzenli ifadeyle fiyat ayıklayan hazır sağlayıcı. Yakıt için kalıp yoksa `null` döner. Varsayılan sağlayıcılar `API.sources`'tan kurulur. |
| `getFuelPrice(fuel, {force})` | Hiç hata fırlatmaz. Sıra: önbellek (TTL, aralık içinde) -> sağlayıcılar (toplam 2,5 sn) -> yedek. Döner: `{price, source:'cache'|'live'|'fallback', provider?, fetchedAt?}`. |

İç: `callProvider` (AbortController + `Promise.race` ile kesin zaman aşımı), `fallbackResult`, `inRange`.

### 6.6 `src/ui/state.manager.js`
`createStore(initial)` -> `{ state, get(path), set(path,value), update({yol:değer}), subscribe(fn | prefix, fn) }`. Yollar noktalıdır (`trip.distance`). Değer değişmediyse (primitif eşitlik ya da JSON eşitliği) bildirim gitmez. `update` birden çok yolu tek bildirimle uygular. Yardımcılar: `getPath`, `setPath`.

### 6.7 `src/ui/dom.renderer.js`
Hesap yapmaz; yalnızca gösterir.

| Fonksiyon | Açıklama |
|---|---|
| `setFuelType(fuel)` | Hacim birimini ayarlar (`Elektrik` -> kWh, diğerleri/boş -> L) ve `data-unit` etiketlerini (`vol`, `cons`, `price`) günceller. **Sonuçlardan önce** çağrılmalıdır. |
| `formatters`, `registerFormatter` | `tl`, `tlkm`, `l`, `l100`, `km`. `l`/`l100` aktif hacim birimini kullanır. |
| `readField(el)` | Girdiyi türüne göre okur (checkbox boolean; number veya `data-type="number"` -> güvenli sayı). |
| `syncFields(state)` | Durumu `data-field` girdilerine yazar; odaktaki elemana dokunmaz. |
| `populateSelects()` | `data-options="usage"` ve `"people"` select'lerini sabitlerden doldurur. |
| `renderResults(results)` | `data-out` elemanlarına biçimlenmiş sonucu yazar. |
| `initScenarioBars`, `renderScenarios` | Senaryo çubuklarını kurar/günceller (genişlik, tutar, fark). |
| `showTab(tab)`, `applyTheme(theme)` | Sekme/tema görünümü. Tema ikonu güneş/ay. |
| `renderPriceStatus(meta)` | Durum etiketi: `idle` "Yakıt türü seçin", `loading` "Yükleniyor…", `live` "Canlı Fiyat", `cache` "Canlı Fiyat (önbellek)", `fallback` "Güncel Ortalama", `manual` "Manuel". Yükleniyorken yalnızca yenile ikonu döner. |
| `renderFuelPills(filter)` | Yakıt butonlarında aktif olanı (`aria-pressed`) işaretler; filtre yoksa "Tümü". |
| `renderProfileInfo(text)` | "Kayıtlı: ..." satırı. |
| `toast(msg)`, `copyText(text)` | Bildirim; `navigator.clipboard`, olmazsa `execCommand` yedeği. |
| `registerSummary`, `buildSummary(tab,state,results)` | Panoya kopyalanan cümleyi üretir; araç adı varsa `<ad> ile ...` öneki. |

### 6.8 `src/ui/vehicle.selector.js`
`createVehicleSelector(elements, onChange)` -> `{ restore(profile), setFuelFilter(fuel), getValue(), getCategory() }`. Ayrıca `CATEGORIES` dışa aktarır.

İç durum: `tank` (seçili aracın depo/batarya kapasitesi; manuel girişte 0), `category` (`'all'` veya kategori adı), `fuelFilter` (`null` veya yakıt türü).
Havuz: `inCategory(v)` = kategori eşleşmesi **ve** yakıt filtresi eşleşmesi; `pool()` = `VEHICLES.filter(inCategory)`. `catOf(v)` kategori alanı yoksa `Otomobil` sayar.

| İç fonksiyon | Görev |
|---|---|
| `fillBrands`, `fillSeries(brand)`, `fillVariants(brand,series)` | Menüleri havuzdan kurar; marka yanına model sayısı, motor satırına yakıt ve tüketim yazar. Manuel markada seri/motor tek seçenek ve pasif. |
| `read()` | Elemanlardan `{brand, series, model, name, fuel, cons, tankCapacity}` üretir (`model`: araç id, `'manual'` veya `''`). |
| `updateHint()`, `emit()` | Depo ipucu; `onChange(read())`. |
| `applyVehicle(v)` | Bir katalog kaydını tüm menü ve alanlara uygular. |
| `renderBadges()` | Kategori rozetlerine, aktif yakıt filtresine göre sayıları yazar. |
| `setCategory(id)` | Kategoriyi değiştirir, pill durumunu günceller, `rebuildMenus()` çağırır. |
| `rebuildMenus()` | Rozetleri günceller, menüleri yeni havuza göre yeniden kurar, hâlâ geçerliyse seçimi korur, açık aramayı tazeler ve `emit()` eder. |
| `runSearch`, `renderResults`, `pick`, `hideResults` | Arama kutusu: `searchVehicles` sonuçları havuzla süzülür, en çok 10 öneri; klavye ve fare seçimi. |

Dışa açık:
- `restore(profile)`: kayıtlı profili yükler, `onChange` **tetiklemez**. Eski kayıt biçimlerine toleranslıdır (id bulunamazsa yalnızca ad/yakıt/tüketim).
- `setFuelFilter(fuel)`: `fuel` geçerli bir türse filtreyi o tür yapar **ve** Yakıt Türü alanını aynı türe ayarlar; `'all'`/geçersizse filtreyi kaldırır (alan değişmez). Ardından `rebuildMenus()` (içinde `emit`). Aktif filtreyi (veya `null`) döndürür.

### 6.9 `src/ui/icons.js`
`icon(ad, sınıf)` -> SVG dizesi; `hydrateIcons(root)` -> `data-icon` elemanlarına yerleştirir. 16 ikon: fuel, moon, sun, car, grid, truck, bus, refresh, route, wallet, copy, leaf, droplet, zap, gauge, flame. 24x24, çizgi stili, `currentColor`, `aria-hidden`.

### 6.10 `src/app.js`
Akışı bağlar. Parçalar: `initialState`, `render(state)`, `refreshPrice({force})`, `onVehicleChange(vehicle)`, `bindEvents()`, `boot()`.

---

## 7. Uçtan uca senaryolar

### 7.0 Genel render sırası
```
girdi -> store.update({yol: değer}) -> (değişiklik varsa) render(state):
  1) renderPriceStatus   (ilk: sonraki adımda hata olsa bile etiket takılı kalmasın)
  2) runAll(state)       (core: saf hesap)
  3) setFuelType         (birimler)
  4) syncFields          (odaktaki alana dokunmaz)
  5) renderResults, renderScenarios, showTab, applyTheme
  6) saveLastSelection   (sekme + yolculuk seçenekleri)
```

### 7.1 İlk açılış (kayıt yok)
`boot`: ikonlar yerleşir, select'ler doldurulur, tema belirlenir (kayıt ya da sistem teması; ek olarak `index.html` içindeki satır içi betik çizimden önce `dark` sınıfını uygular), `selector.restore({})` yakıt türünü boş bırakır, olaylar bağlanır, `render`, sonra `refreshPrice()` -> yakıt türü boş olduğundan fiyat 0 ve durum `idle` (ağ isteği yok).

### 7.2 "Egea 1.3" aramak ve seçmek
1. Kullanıcı "egea 1.3" yazar -> `runSearch`: `searchVehicles` sözcükleri sadeleştirir (küçük harf, aksansız), her sözcüğü kayıt metninde arar, havuzla süzer, ilk 10'u gösterir.
2. Enter/tıklama -> `pick` -> `applyVehicle`: marka, seri, motor menüleri, ad, **yakıt türü (Motorin)**, tüketim, depo dolar -> `emit` -> `onChange`.
3. `onVehicleChange`: yakıt türü boştan Motorin'e değiştiği için `store.update({vehicle, trip.cons, budget.cons})` ve **`refreshPrice()`**.
4. `refreshPrice`: durum `loading` -> `getFuelPrice('Motorin')` -> canlı ya da yedek -> `store.update({price, priceMeta})`.
5. `render`: fiyat tüm kutulara yazılır, sonuçlar yeniden hesaplanır, rozet güncellenir, depo ipucu görünür.

### 7.3 "Benzin" butonuna basmak
`click` -> `selector.setFuelFilter('Benzin')`: filtre = Benzin, Yakıt Türü alanı = Benzin, `rebuildMenus` (menüler yalnızca benzinli araçlar, rozet sayıları güncellenir, geçersiz seçim temizlenir, form alanları silinmez) -> `emit` -> `onVehicleChange` (tür değiştiyse `refreshPrice`). Ardından `renderFuelPills('Benzin')` butonu aktif yapar. "Tümü": filtre kalkar, alan değişmez, fiyat yenilenmez.

### 7.4 Fiyatı elle düzenlemek
Girdi `data-field="price"` -> `store.update({price, priceMeta:{source:'manual'}})` -> diğer üç fiyat kutusu `syncFields` ile eşitlenir; etiket "Manuel". Fiyat yenile düğmesi (`force:true`) elle girilen değeri canlı/yedek fiyatla ezer.

### 7.5 Aracı kaydetmek ve tekrar açmak
"Aracımı Kaydet" -> `selector.getValue()` -> `localStorage('vehicle')`, toast. Sonraki açılışta `boot`: `storage.getVehicle()` -> `selector.restore(car)` -> durum güncellenir -> `refreshPrice()` kayıtlı yakıt türü için fiyatı getirir. Son sekme ve yolculuk seçenekleri de (`last`) geri gelir.

### 7.6 Sonucu kopyalamak
`data-copy` düğmesi -> `buildSummary(aktifSekme, state, results)` -> `copyText` -> panoya yazar, toast "Kopyalandı!".

### 7.7 Kategori değiştirmek
`setCategory('Arazi, SUV & Pickup')` -> pill aktif, `rebuildMenus` (mevcut marka/seri o kategoride varsa korunur) -> arama açıksa tazelenir. Yakıt filtresi aynı anda geçerlidir (kesişim gösterilir).

### 7.8 Tema
Düğme -> `storage.setTheme` + `store.set('theme')` -> `applyTheme` `dark` sınıfını açar/kapatır, ikon güneş/ay olur.

---

## 8. Durum şeması ve depolama

### 8.1 Store
```js
{
  tab: 'trip' | 'tank' | 'budget',
  theme: 'light' | 'dark',
  price: number,                  // ₺/L (Elektrik ₺/kWh); 0 = yok
  priceMeta: { source: 'idle'|'loading'|'live'|'cache'|'fallback'|'manual', provider?: string|null },
  vehicle: { brand, series, model /* id | 'manual' | '' */, name, fuel /* '' | FUEL_TYPES */, cons, tankCapacity },
  trip:   { distance, cons, usage /* USAGE_CONDITIONS id */, ac, load, roundTrip, people },
  tank:   { distance, liters },
  budget: { budget, cons }
}
```
Notlar: `vehicle.cons` değişince `trip.cons` ve `budget.cons` otomatik eşitlenir, ancak bu iki alan sonradan elle de düzenlenebilir. `price` yoluna 4 girdi bağlıdır (araç kartı + 3 sekme). Hesap sonuçları durumda **saklanmaz**, her `render`'da üretilir.

### 8.2 localStorage (`yakit-pro:` + ...)
| Anahtar | İçerik |
|---|---|
| `theme` | `"dark"` / `"light"` |
| `vehicle` | `{brand, series, model, name, fuel, cons, tankCapacity}` |
| `last` | `{tab, trip:{usage, ac, load, roundTrip, people}}` |
| `price-cache` | `{<yakıt>:{price, fetchedAt, provider}}` |

---

## 9. Hesaplama kuralları

**Yolculuk**
- `dist = distance x (roundTrip ? 2 : 1)`
- `çarpan = 1 + usage.extra + (ac ? 0,05 : 0) + (load ? 0,08 : 0)` (toplamsal)
- `fuel = dist x cons / 100 x çarpan`; `cost = fuel x price`; `costPerKm = cost / dist`; `costPerPerson = cost / people` (1-8)
- Senaryo maliyeti = `cost x {0,85 | 1,00 | 1,20}`; çubuk genişliği = senaryo / en pahalı senaryo; fark = senaryo - mevcut.

**Depo:** `consumption = liters / distance x 100`; `total = liters x price`; `costPerKm = total / distance`.
**Bütçe:** `liters = budget / price`; `range = liters / cons x 100`.

**Güvenlik:** `toNum` + `safeDiv`. **Biçim:** `tr-TR`, iki kuruş hanesi (`1.485,00 ₺`). **Birim:** elektrikte L yerine kWh (yalnızca gösterim; formül aynı).

---

## 10. Araç veri tabanı (`vehicles.db.js`)

### 10.1 Şema
`{ id, category, brand, series, variant, fuelType, avgConsumption, tankCapacity }`
- `id`: `slug(marka seri varyant yakıt)`; Türkçe karakterler sadeleştirilir; benzersizdir.
- `category`: `Otomobil | Arazi, SUV & Pickup | Minivan & Panelvan`.
- `avgConsumption`: karma, L/100km (Elektrik kWh/100km), **tahmini**. `tankCapacity`: L (Elektrik batarya kWh).

### 10.2 Üretim hattı
Üç nesne: `OTOMOBIL`, `ARAZI`, `MINIVAN`; biçim `marka -> seri -> [ [varyant, yakıt, tüketim, depo, 'L'?] ]`. `addSeries(category, brand, series, rows)` hepsini tek `RAW` yapısına ve `SERIES_CATEGORY` haritasına (`"marka|seri"` -> kategori) birleştirir. `VEHICLES` bu yapıdan düz listeye çevrilir. Satırın 5. elemanı `'L'` ise `"<varyant> (LPG Dönüşümlü)"`, yakıt `LPG`, tüketim `round1(cons x 1,18)` olan ek kayıt otomatik üretilir (`LPG_FACTOR`).
Kural: bir `marka|seri` yalnızca **tek** kategoride bulunmalıdır; yoksa sonraki kayıt öncekini ezer.

### 10.3 Boyut
| Kategori | Marka | Seri | Kayıt (LPG dönüşümlü dahil) |
|---|---|---|---|
| Otomobil | 33 | 208 | 762 |
| Arazi, SUV & Pickup | 37 | 169 | 416 |
| Minivan & Panelvan | 15 | 68 | 204 |
| **Toplam** | | | **1.382** |

Kapsam elle derlenmiştir; hiçbir siteden veri alınmamış, resmi kaynaklarla karşılaştırılmamıştır.

### 10.4 Arama
`searchVehicles(query, limit)`: sorgu `normalizeText` ile sadeleştirilir (küçük harf, aksansız, `ı`->`i`); sözcükler **VE** ile aranır. Arama metni = marka + seri + varyant + yakıt + eş anlamlılar (benzinli, dizel, otogaz, ev). Sonuçlar, ilk sözcüğün metindeki konumuna göre sıralanır.

### 10.5 Bilinen veri eksikleri
- "Nissan Skystar": güvenilir bilgi bulunamadı, eklenmedi.
- Karsan J9/Jest, eski modeller (Şahin, R12, Tempra, 405...), büyük SUV'lar ve elektrikliler için değerler yaklaşıktır.
- "Fabia 2.0 TDI": Fabia'da bu motor olmadığı için eklenmedi.
- Pickup'lar (Hilux, Ranger, L200, Navara, D-Max, Amarok, Fullback, Musso) `Arazi, SUV & Pickup` altındadır; Dacia Jogger istek üzerine aynı kategoridedir.
- Ticari araç tüketimi yüke göre çok değişir; değerler boş/hafif yüklü karma kullanım tahminidir.

---

## 11. HTML, CSS ve `data-*` haritası

### 11.1 `index.html` bölümleri
| Bölüm | Önemli kimlikler |
|---|---|
| `<head>` | Satır içi tema ön-uygulama betiği (`yakit-pro:theme`), Tailwind CDN + `tailwind.config = {darkMode:'class'}`, `main.css` |
| Başlık | `#themeBtn`, `#themeIcon` |
| Araç kartı | `#categoryTabs` (pill'ler `data-category`), `#vehicleSearchBox`, `#vehicleSearch`, `#vehicleResults`, `#brandSelect`, `#seriesSelect`, `#modelSelect`, `#vehicleName`, `#fuelSelect`, `#consInput`, `#vehicleHint`, `#saveVehicleBtn`, `#profileInfo`, `#fuelPills` (butonlar `data-fuel`), `#mainPrice`, `#priceStatus`, `#priceRefresh` |
| Sekme çubuğu | `[data-tab="trip|tank|budget"]` |
| Paneller | `[data-panel="trip|tank|budget"]`, `#scenarioBars` |
| Alt | `#toast`; `<script type="module" src="src/app.js">` |

### 11.2 `data-*` sözleşmesi
| Öznitelik | Anlamı |
|---|---|
| `data-field="yol"` | Girdiyi durum yoluna bağlar (`trip.distance`, `price`, `budget.cons`...). |
| `data-type="number"` | Select/metin değerini sayıya çevir. |
| `data-out="yol"` + `data-fmt="tl|tlkm|l|l100|km"` | Sonuç yazılacak eleman ve biçim. |
| `data-tab` / `data-panel` | Sekme düğmesi / paneli. |
| `data-copy` | Aktif sekmenin özetini kopyalar. |
| `data-options="usage|people"` | Select sabitlerden doldurulur. |
| `data-unit="vol|cons|price"` | Etiketteki birim (L, kWh vb.) yakıta göre değişir. |
| `data-category`, `data-fuel` | Kategori ve yakıt pill'leri (`data-fuel="all"` = Tümü; Dizel butonunun değeri `Motorin`). |
| `data-icon`, `data-icon-class` | İkon adı ve boyut/renk sınıfı. |
| `data-count` | Rozet sayısı yeri. |

### 11.3 `main.css` sınıfları
`.card`, `.field-label`, `.field-input` (+ `:focus`, `:disabled`), `.result-card` (+ `.highlight`), `.result-label`, `.result-value`, `.copy-btn`, `.tab-btn` (+ `.active`), `.cat-pill` (+ `.active`), `.cat-badge`, `.ac-list`, `.ac-item` (+ `.active`), `.ac-meta`, `.ac-empty`, `.bar` (çubuk animasyonu), `.switch` (anahtar), `#toast` (+ `.toast-hidden`). Hepsinin `.dark` karşılığı vardır. Ayrıca tema geçişi, scrollbar, sayı oklarını gizleme, panel giriş animasyonu ve `prefers-reduced-motion` desteği.

---

## 12. Genişletme rehberi

| İhtiyaç | Adımlar |
|---|---|
| **Yeni hesaplama modülü** | (1) `calculator.engine.js`: saf fonksiyon + `registerCalculator('id', s => ...)`. (2) `app.js` `initialState`: `id: {...}`. (3) `index.html`: `data-tab`/`data-panel`, `data-field="id.x"`, `data-out="id.y"`. (4) İsteğe bağlı: `registerSummary`, `registerFormatter`. |
| **Yeni fiyat kaynağı** | `registerProvider({name, fetchPrice})` veya `createScrapeProvider`; ya da `API.sources`'a URL ekleyin. |
| **Yeni araç** | İlgili kategori nesnesine (`OTOMOBIL`/`ARAZI`/`MINIVAN`) `[varyant, yakıt, tüketim, depo]`; atmosferik benzinliye `'L'`. `id` otomatik. Sonra Bölüm 15'teki taramayı çalıştırın. |
| **Yeni yakıt türü** | `FUEL_TYPES`, `DEFAULT_FUEL_PRICES`, gerekirse `API.patterns`, `setFuelType` birim mantığı, `index.html` yakıt butonu ve veri şeması. |
| **Yeni ikon** | `icons.js` `PATHS`'e 24x24 çizgi yolu; HTML'de `data-icon`. |
| **Oran/çarpan/yedek fiyat/süre** | Yalnızca `constants.js`. |

Genişletme kuralları ve zorunlu kontroller için [CLAUDE.md](CLAUDE.md).

---

## 13. Hata ve yedek davranış tablosu

| Durum | Davranış |
|---|---|
| Boş/negatif/geçersiz sayısal girdi | `0` sayılır; sonuçlar `0` (NaN/Infinity yok). |
| Payda 0 (mesafe, fiyat, tüketim) | `safeDiv` -> `0`. |
| Yakıt türü boş | Fiyat 0, durum `idle`, ağ isteği yok; yenile düğmesi "Önce yakıt türü seçin" bildirimi verir. |
| Canlı fiyat alınamadı (CORS, ağ, hatalı sayfa, makul aralık dışı) | Sıradaki sağlayıcı; hepsi başarısız veya toplam 2,5 sn dolarsa `DEFAULT_FUEL_PRICES`; etiket "Güncel Ortalama". "Yükleniyor" açık kalmaz. |
| Beklenmeyen hata `getFuelPrice` içinde | İçeride `catch` ile yedek; `app.js`'te ayrıca `try/catch`. |
| Eski/yarışan fiyat isteği | `priceToken` ile yok sayılır. |
| Elektrik için canlı fiyat | Kalıp yok -> doğrudan yedek (8 ₺/kWh tahmini). |
| `localStorage` erişilemez/bozuk | `storage.service` varsayılan döner; uygulama çalışır, tercihler kaydedilmez. |
| Eski biçimli kayıtlı araç | `restore` ad/yakıt/tüketimi yükler; menü seçimi sıfırlanabilir. |
| Panoya yazma izni yok | `execCommand('copy')` yedeği; yine de "Kopyalandı!" gösterilir. |
| Arama/filtre sonucu yok | Arama listesinde "Bu kategoride sonuç yok..." satırı; menüler boşalır, form alanları silinmez. |
| Filtre/kategori değişince seçili araç havuzda yok | Marka/seri/motor menüleri temizlenir; Ad, Yakıt Türü, Tüketim korunur. |
| Eski tarayıcı (`||=` yok) | Uygulama yüklenmez (ES2021 gerekir). |

---

## 14. Doğrulanmamış noktalar, riskler, yol haritası

### 14.1 Doğrulanmamış / riskli
1. **Hiçbir bölüm tarayıcıda çalıştırılmadı.** Modül yükleme, menü/arama etkileşimi, stil kayması gibi hatalar olasıdır.
2. **Canlı fiyat ayıklama doğrulanmadı.** Site yapıları, düzenli ifadeler ve proxy davranışı bilinmiyor; pratikte çoğu zaman yedek fiyat beklenir. CORS proxy üçüncü taraf bağımlılıktır (güvenilirlik/gizlilik).
3. **Veri tahmini.** Tüketim ve depo değerleri doğrulanmış resmi veri değildir; yedek fiyatlar da tahminidir ve güncellenmelidir.
4. **"Yükleniyor" takılmasının kesin nedeni** doğrulanmadı; olası neden uzun sıralı zaman aşımıydı. Düzeltmeler uygulandı ama denenmedi.
5. **Küçük kusur:** yakıt türü boşken "Aracımı Kaydet" `Kayıtlı: <ad> · ` (boş yakıt) gösterebilir.
6. **Test altyapısı yok.** Otomatik test, lint ya da CI bulunmuyor.
7. **Erişilebilirlik** kodda gözetildi (aria öznitelikleri, gerçek `button/select`) ama ekran okuyucu/klavye ile denenmedi.
8. **Eski tek dosya sürümü** dizin dışında duruyor ve güncel değil.

### 14.2 Yol haritası (öneri, taahhüt değildir)
- `core/` için birim testler (Node `--test` ya da küçük tarayıcı koşucusu).
- Kararlı, anahtarsız bir fiyat API'si bulunursa `registerProvider` ile eklemek; yedek fiyatların tarihli ayrı bir veri dosyasında tutulması.
- Veri doğrulama betiğinin depoya eklenmesi.
- Elektrik için şarj kaybı gibi parametreler ve ayrı fiyat birimi gösterimi.
- Erişilebilirlik denetimi (klavye, odak, ekran okuyucu).

---

## 15. Doğrulama yöntemleri

- **Veri taraması (PowerShell/regex):** `OTOMOBIL`, `ARAZI`, `MINIVAN` bloklarında satır deseni `\['…', '(Benzin|Motorin|LPG|Elektrik)', sayı, sayı(, 'L')?\]` ile sayılır; `marka|seri|varyant|yakıt` anahtarlarının benzersizliği ve bozuk satırlar (yakıt alanı eksik gibi) taranır. Son sonuç: bozuk 0, çakışan 0. (Betik depoda kayıtlı değil; yol haritasında.)
- **Elle kontrol listesi:** CLAUDE.md Bölüm 10 (ilk açılış, araç seçimi, kategori/rozet, yakıt butonları, fiyat zaman aşımı/yedek, tema, kopyalama, sıfır girdi, kWh birimleri, koyu tema, mobil genişlik, konsol hatası sıfır).
- **Sunucu:** `python -m http.server 8080`.

---

# DEĞİŞİKLİK GÜNLÜĞÜ

Kurallar CLAUDE.md Bölüm 9'dadır. **En yeni girdi en üstte; her girdi sıra numarası taşır (#N), numara büyüdükçe girdi yenidir.** Biçim: Tür / Değişen dosyalar / Ne ve neden / Doğrulama / Sınırlar. Eski girdiler silinmez; düzeltme gerekiyorsa yeni girdi yazılır.

### #15 [2026-12-07] README'ye ekran görüntüsü
- Tür: Belge
- Değişen dosyalar: `README.md`, `docs/ekran.png`, `ANALIZ.md`
- Ne ve neden: Depoyu açan kişi uygulamayı çalıştırmadan görebilsin.
- Doğrulama: yapıldı (yerel geçici sunucu + başsız Edge ile ilk açılış görüntüsü alındı ve incelendi). Hesaplama ve etkileşimler denenmedi.
- Bilinen sınırlar / riskler: Görüntü koyu temadandır; arayüz değişirse elle yenilenmelidir.

### #14 [2026-12-06] ANALIZ.md yeniden yapılandırıldı (onboarding odaklı)
- Tür: Belge
- Değişen dosyalar: `ANALIZ.md`, `CLAUDE.md`
- Ne ve neden: Belgenin projeyi hiç bilmeyen biri için yeterliliği gözden geçirildi; eksikler giderildi: okuma rehberi ve içindekiler, 5 dakikada proje, sözlük, ekran şeması ve kontrol envanteri, sayılı örnek hesaplar, dosya/fonksiyon referansı, uçtan uca senaryolar, HTML/CSS/`data-*` haritası, genişletme rehberi, hata/yedek tablosu. Değişen satır sayıları "kabaca" yazıldı. Günlük girdilerine sıra numarası eklendi (CLAUDE.md Bölüm 9 güncellendi).
- Doğrulama: Belge. Örnek hesap sayıları elle hesaplandı (Bölüm 4); HTML kimlikleri `index.html` ve `app.js` okunarak derlendi. Kod çalıştırılmadı.
- Sınırlar: Bölüm 14'teki doğrulanmamış noktalar geçerlidir.

### #13 [2026-12-06] CLAUDE.md ve ANALIZ.md oluşturuldu
- Tür: Belge
- Değişen dosyalar: `CLAUDE.md` (yeni), `ANALIZ.md` (yeni)
- Ne ve neden: Mühendislik kuralları ve teknik ayrıntılar belgelendi; her gelişmenin bu günlüğe yazılması kural olarak kaydedildi.
- Doğrulama: Belge; kaynak dosyalardan derlendi.

### #12 [2026-12-06] Yakıt türü yer tutucusu
- Tür: Özellik
- Değişen dosyalar: `src/ui/vehicle.selector.js`, `src/app.js`, `src/ui/dom.renderer.js`
- Ne ve neden: "Yakıt Türü" menüsüne ilk seçenek `value=""` "Yakıt türü seç..." eklendi. Kayıtlı araç yoksa tür boş açılır, fiyat boş/0 bekler, ağ isteği yapılmaz; rozet "Yakıt türü seçin". Araç seçimi, menüden tür seçimi veya yakıt butonu türü ayarlar ve fiyatı doldurur. `refreshPrice` boş türü ele alır (force ile toast).
- Doğrulama: YAPILMADI (tarayıcı/Node yok).
- Sınırlar: Türü yeniden boşa almak fiyatı sıfırlar.

### #11 [2026-12-06] Yakıt butonları: filtre + tür + fiyat; fiyat zaman aşımı ve yedek akışı
- Tür: Düzeltme / Özellik
- Değişen dosyalar: `index.html`, `src/ui/vehicle.selector.js`, `src/ui/dom.renderer.js`, `src/app.js`, `src/services/fuelApi.service.js`, `src/config/constants.js`
- Ne ve neden: (1) Benzin/Dizel/LPG/Elektrik butonları hem listeyi süzer hem "Yakıt Türü" alanını ve fiyatı günceller; "Tümü" butonu eklendi ve başlangıçta aktif (filtre yok); "yakıt türünü değiştirmez" uyarısı kaldırıldı. (2) `timeoutMs` 6000 -> 2500 ve tüm sağlayıcılar için toplam süre sınırı; `AbortController` + `Promise.race`; hatada/süre dolunca yedek fiyat ve "Güncel Ortalama"; `refreshPrice` içinde `try/catch`; rozet çizimi `render` başına alındı.
- Doğrulama: YAPILMADI.
- Sınırlar: Takılmanın kesin nedeni doğrulanmadı.

### #10 [2026-12-06] Yakıt türü butonları: ilk sürüm ve geri bildirimle yeniden tasarım
- Tür: Özellik / Karar
- Değişen dosyalar: `index.html`, `src/ui/vehicle.selector.js`, `src/ui/dom.renderer.js`, `src/app.js`, `src/ui/icons.js`
- Ne ve neden: Fiyat bölümüne yakıt seçenekleri eklendi. İlk sürümde araç yakıt türünü değiştiriyordu; kullanıcı geri bildirimiyle yalnızca liste filtresi yapıldı (`setFuelFilter`, `aria-pressed`). #11'de davranış yeniden "filtre + tür + fiyat"a çevrildi (karar: kullanıcı talebi).
- Doğrulama: YAPILMADI.
- Sınırlar: Davranış #11 ile geçersiz kılındı.

### #9 [2026-12-06] Emoji yerine SVG ikonlar
- Tür: Refactor
- Değişen dosyalar: `src/ui/icons.js` (yeni), `index.html`, `src/config/constants.js`, `src/ui/dom.renderer.js`, `src/app.js`, `assets/styles/main.css`, `README.md`
- Ne ve neden: Tüm emojiler kaldırıldı; 14 çizgi stili SVG ikon (sonra droplet ve zap eklendi, toplam 16) (`data-icon` + `hydrateIcons`). Tema düğmesi güneş/ay; senaryolar yaprak/gösterge/alev; yenile ikonunda yalnızca ikon döner. Gerekçe: yapay zeka izlenimini azaltmak ve tutarlı görünüm (kullanıcı talebi).
- Doğrulama: Kaynakta emoji taraması yapıldı (kalan yok). Görsel olarak YAPILMADI.
- Sınırlar: Eski tek dosya sürümü hâlâ emoji içerir.

### #8 [2026-12-06] Adım 4: Minivan & Panelvan kategorisi; geçici eski blok kaldırıldı
- Tür: Veri
- Değişen dosyalar: `src/data/vehicles.db.js`, `README.md`
- Ne ve neden: `MINIVAN` (15 marka, 68 seri, 204 kayıt) eklendi; `LEGACY_RAW` ve `LEGACY_CATEGORY` silindi. Toplam 1.382 kayıt.
- Doğrulama: Betikle satır biçimi ve kimlik benzersizliği tarandı (bozuk 0, çakışan 0). Çalıştırılmadı.
- Sınırlar: Karsan J9/Jest değerleri kaba tahmin; ticari tüketimler yüke göre değişir.

### #7 [2026-12-06] Adım 3: Arazi, SUV & Pickup kategorisi
- Tür: Veri
- Değişen dosyalar: `src/data/vehicles.db.js`
- Ne ve neden: `ARAZI` (37 marka, 169 seri, 416 kayıt) eklendi; geçici SUV eşlemesi kaldırıldı. Q7/X5/GLE/Land Rover/Cayenne vb. dahil.
- Doğrulama: Betik taraması (bozuk 0, çakışan 0). Çalıştırılmadı.
- Sınırlar: "Nissan Skystar" eklenmedi (bilgi bulunamadı); pickup'ların sahibinden benzeri kategoride nasıl ayrıldığı doğrulanmadı.

### #6 [2026-12-06] Adım 2: Otomobil kategorisi ve `category` alanı
- Tür: Veri / Refactor
- Değişen dosyalar: `src/data/vehicles.db.js`, `README.md`
- Ne ve neden: Kayıtlara `category` alanı; `OTOMOBIL` (33 marka, 208 seri, 762 kayıt) yazıldı; birleştirme için `addSeries` + `SERIES_CATEGORY`. Tofaş markası eklendi. SUV/Minivan o aşamada eski listeden geçici seçildi.
- Doğrulama: Betik taraması (bozuk 0, çakışan 0). Çalıştırılmadı.

### #5 [2026-12-06] Adım 1: Kategori sekmeleri ve kWh birimi
- Tür: Özellik
- Değişen dosyalar: `index.html`, `src/ui/vehicle.selector.js`, `src/ui/dom.renderer.js`, `src/app.js`, `assets/styles/main.css`
- Ne ve neden: Tümü / Otomobil / Arazi, SUV & Pickup / Minivan & Panelvan pill sekmeleri ve rozet sayıları; menüler ve arama aktif kategoriye göre süzülür. `setFuelType()` ile Elektrikte L -> kWh birimleri (`data-unit`).
- Doğrulama: YAPILMADI.
- Sınırlar: `category` alanı olmayan kayıtlar `Otomobil` sayılır (geri uyumluluk).

### #4 [2026-12-06] Veri tabanı genişletme (ilk iki yarı) ve yeni şema
- Tür: Veri
- Değişen dosyalar: `src/data/vehicles.db.js`, `src/ui/vehicle.selector.js`, `index.html`, `src/config/constants.js`, `src/services/fuelApi.service.js`, `src/app.js`, `assets/styles/main.css`
- Ne ve neden: Şema `{ id, brand, series, variant, fuelType, avgConsumption, tankCapacity }` oldu; 35 marka, 736 kayıt (Alfa Romeo ... Volvo); `'L'` bayrağıyla otomatik "(LPG Dönüşümlü)" kayıtlar (x1,18). Hızlı Araç Ara (autocomplete) ve 3 kademeli menü eklendi. `Elektrik` yakıt türü, `DEFAULT_FUEL_PRICES.Elektrik` ve fiyat kalıbı olmayan türler için sağlayıcıda erken çıkış eklendi.
- Doğrulama: Betik taraması; Opel Astra 1.4 satırındaki eksik yakıt alanı bu taramada bulunup düzeltildi. Çalıştırılmadı.

### #3 [2026-12-06] Modüler mimariye geçiş (`yakit-hesaplama-pro/`)
- Tür: Refactor
- Değişen dosyalar: tüm proje (yeni iskelet: `index.html`, `README.md`, `assets/styles/main.css`, `src/app.js`, `src/config/constants.js`, `src/data/vehicles.db.js`, `src/services/*`, `src/core/calculator.engine.js`, `src/ui/*`)
- Ne ve neden: Tek dosyalık uygulama; config / data / services / core / ui katmanlarına ayrıldı. Pub/Sub durum yöneticisi, `data-field`/`data-out` sözleşmesi, hesaplayıcı ve sağlayıcı kayıt mekanizmaları getirildi.
- Doğrulama: Node ortamda yok, çalıştırılamadı. Yalnızca kod gözden geçirmesi.
- Sınırlar: ES modülleri için statik sunucu gerekir (`file://` çalışmaz).

### #2 [2026-12-06] Hızlı araç seçimi ve otomatik yakıt fiyatı (tek dosya sürümü)
- Tür: Özellik
- Değişen dosyalar: `yakıt-hesaplama/index.html` (eski tek dosya)
- Ne ve neden: Marka/model seçimi, otomatik doldurma, canlı fiyat denemesi + yedek fiyat, durum rozeti ve yenile düğmesi.
- Doğrulama: YAPILMADI.

### #1 [2026-12-06] İlk sürüm (tek dosya)
- Tür: Özellik
- Değişen dosyalar: `yakıt-hesaplama/index.html` (eski tek dosya)
- Ne ve neden: Yolculuk maliyeti, depo bazlı tüketim, bütçe menzili; tema, canlı hesaplama, TL biçimi, araç profili kaydı, senaryo karşılaştırması, sonucu kopyala + toast; `NaN`/`Infinity` koruması.
- Doğrulama: YAPILMADI.
