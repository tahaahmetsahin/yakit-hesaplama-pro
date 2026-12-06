# CLAUDE.md — Yakıt Hesaplama Pro

Bu dosya, projede çalışan herkes (insan ya da yapay zeka) için bağlayıcı mühendislik kurallarını içerir.
Teknik ayrıntılar, veri şemaları ve değişiklik günlüğü için bkz. [ANALIZ.md](ANALIZ.md).

## 1. Ürün özeti

Türkiye pazarına yönelik araç yakıt hesaplayıcı: yolculuk maliyeti, depo bazlı gerçek tüketim, bütçeye göre menzil.
Vanilla JavaScript (ES2021 modülleri) + HTML5 + Tailwind CSS (CDN). Derleme adımı, paket yöneticisi ve framework YOKTUR.
Bu üç şey bilinçli bir kısıttır; gerekçesiz eklenmez.

## 2. Altın kurallar

1. **Çalıştırmadan "bitti" deme.** Bu depoda otomatik test yoktur. Bir değişikliği tarayıcıda (statik sunucu üzerinden) denemeden doğrulanmış sayma; denenmediyse bunu açıkça yaz.
2. **Her değişiklik ANALIZ.md günlüğüne yazılır.** Kod değişikliği, veri ekleme/çıkarma, kural değişikliği, karar. Girdi, aynı işin teslimiyle birlikte yapılır (bkz. Bölüm 9).
3. **Çekirdek koda dokunmadan genişletilebilirlik korunur.** Yeni hesap, yeni fiyat kaynağı, yeni biçimleyici, yeni ikon: kayıt (register) mekanizmalarıyla eklenir (bkz. Bölüm 6).
4. **Sıfır `NaN` / `Infinity` toleransı.** Kullanıcıya hiçbir koşulda bu değerler gösterilmez (bkz. Bölüm 5).
5. **Emoji yok.** Arayüzde, kodda, belgede emoji kullanılmaz. Görsel işaret gerekiyorsa `icons.js` SVG seti kullanılır.
6. **Veri uydurma.** Doğrulanamayan araç/motor/tüketim bilgisi veri tabanına girmez; belirsizse kayıt eklenmez ya da "yaklaşık" diye işaretlenir ve günlüğe not düşülür.

## 3. Mimari ilkeler

Katmanlar ve bağımlılık yönü (yalnızca aşağı doğru):

```
app.js  (orkestrasyon, iş mantığı YOK)
  ├── ui/*        görünüm: state.manager, dom.renderer, vehicle.selector, icons
  ├── services/*  dış dünya: fuelApi.service, storage.service
  ├── core/*      saf hesaplama: calculator.engine
  ├── data/*      statik veri: vehicles.db
  └── config/*    sabitler: constants
```

- `config/` ve `core/` hiçbir katmana bağımlı değildir. `core/` DOM, `localStorage`, `fetch` kullanmaz; aynı girdi, aynı çıktı.
- `ui/` katmanı hesap yapmaz; yalnızca durumu/sonucu gösterir ve kullanıcı girdisini iletir.
- `services/` yan etkiyi (ağ, depolama) kapsüller. UI doğrudan `fetch` veya `localStorage` çağırmaz.
- `app.js` yalnızca bağlar: girdi -> `store.update()` -> abone `render()` -> `runAll()` -> `view.*`.
- Döngüsel import yasaktır. Bir katman yukarı yönlü import yapıyorsa tasarım hatasıdır.

### Durum yönetimi
- Tek doğruluk kaynağı `createStore` durumudur. Girdiler `data-field` ile noktalı yollara bağlanır (`trip.distance`).
- Durum yalnızca `store.set/update` ile değişir; render sırasında durum yazılmaz (sonsuz döngü riski).
- Birden çok alan aynı anda değişiyorsa tek `update({...})` çağrısı kullanılır (tek bildirim).
- Türetilmiş veri (hesap sonuçları) durumda saklanmaz; `render()` içinde yeniden üretilir.

### Sorumluluk ayrımı: kural nereye yazılır?
| Değişecek şey | Tek yer |
|---|---|
| Çarpan, senaryo oranı, yedek fiyat, zaman aşımı, API kaynakları | `config/constants.js` |
| Hesap formülü | `core/calculator.engine.js` |
| Araç/motor kaydı | `data/vehicles.db.js` |
| Fiyat sağlayıcısı | `services/fuelApi.service.js` (`registerProvider`) |
| Metin biçimi / birim / özet cümlesi | `ui/dom.renderer.js` |
| Menü/arama/filtre davranışı | `ui/vehicle.selector.js` |

Aynı kural iki yerde yaşamaz. Sihirli sayı/metin sabiti koda gömülmez, `constants.js`'e taşınır.

## 4. Kod standartları

- ES2021 modülleri; `var` yok, `let` yalnızca yeniden atama gerektiğinde, aksi halde `const`.
- Dosya adları: `ad.rol.js` (örn. `fuelApi.service.js`, `calculator.engine.js`). Mevcut adlandırmaya uyulur.
- Yorumlar Türkçe, "ne" değil "neden" açıklar. Her dışa aktarılan fonksiyonun kısa bir JSDoc/özet yorumu olur.
- Fonksiyonlar küçük ve tek amaçlıdır. Bir fonksiyon hem hesaplayıp hem DOM'a yazıyorsa bölünür.
- Hata yutma yalnızca bilinçli ve yorumlu olur (`catch { /* neden yutuldu */ }`). Sessiz başarısızlık kullanıcıya yedek davranışla yansıtılır.
- Kullanıcıdan gelen veya veri tabanından gelen metin `innerHTML`'e yazılacaksa `esc()` ile kaçırılır. Yeni `innerHTML` kullanımı gözden geçirmeye takılır.
- Erişilebilirlik: etkileşimli her öğe gerçek `button`/`select`/`input` olur; `aria-*` öznitelikleri (`aria-selected`, `aria-pressed`, `aria-live`) durumla senkron tutulur; ikonlar `aria-hidden`.
- Stil: önce Tailwind sınıfı; tekrar eden bileşen kalıpları `assets/styles/main.css` içinde, `.dark` varyantıyla birlikte tanımlanır. Her yeni bileşen hem açık hem koyu temada kontrol edilir.

## 5. Sayısal güvenlik ve biçim

- Tüm sayısal girdi `toNum()`/`readField()` ile okunur: boş, negatif, geçersiz -> `0`. Virgüllü ondalık (`6,5`) kabul edilir.
- Bölme yalnızca `safeDiv()` ile yapılır. Doğrudan `a / b` yazılmaz.
- Para birimi: Türk Lirası, her zaman iki kuruş hanesi, `tr-TR` biçimi (`1.485,00 ₺`).
- Birim: Elektrikte hacim birimi kWh'tir (`setFuelType`); `formatters.l/l100` bu birimi kullanır. Yeni çıktılar `data-fmt` ile biçimleyiciden geçer, elle birleştirilmez.
- Yakıt türü boşken (`''`) fiyat `0`, hesap sonuçları `0`'dır; ağ isteği yapılmaz.

## 6. Genişletme sözleşmeleri

- **Yeni hesaplama modülü:** `registerCalculator(id, state => ...)` + `initialState` anahtarı + HTML'de `data-panel`, `data-field`, `data-out`, `data-tab` + gerekirse `registerSummary`/`registerFormatter`.
- **Yeni fiyat kaynağı:** `registerProvider({ name, fetchPrice(fuel, signal) })`; sayı ya da `null` döner. Süre bütçesi paylaşımlıdır (`API.timeoutMs`).
- **Yeni araç:** `vehicles.db.js` içinde ilgili kategori nesnesine `[varyant, yakıt, tüketim, depo]` satırı. Atmosferik benzinliye 5. eleman `'L'` eklenerek LPG dönüşümlü kayıt üretilir. `id` elle yazılmaz.
- **Yeni ikon:** `icons.js` `PATHS` nesnesine 24x24, çizgi stili (stroke) yol eklenir; HTML'de `data-icon`.
- **Yeni yakıt türü:** `FUEL_TYPES`, `DEFAULT_FUEL_PRICES`, `API.patterns` (varsa), veri şeması ve birim mantığı birlikte güncellenir.

## 7. Veri kuralları (araç veri tabanı)

- Şema: `{ id, category, brand, series, variant, fuelType, avgConsumption, tankCapacity }`. `fuelType` yalnızca `Benzin | Motorin | LPG | Elektrik`.
- `avgConsumption` karma kullanım L/100km (Elektrik: kWh/100km); `tankCapacity` litre (Elektrik: batarya kWh). Değerler TAHMİNİDİR ve kullanıcıya kesin veri gibi sunulmaz.
- LPG dönüşümlü kayıtlar benzin tüketiminin ×1,18 katıdır (`LPG_FACTOR`); bu oran tek yerde tutulur.
- Kategori yalnızca `OTOMOBIL`, `ARAZI`, `MINIVAN` nesnelerinden gelir. Bir `marka|seri` ikisinde birden bulunamaz (sonraki kayıt öncekini ezer).
- Veri eklendikten sonra kayıt kimliklerinin benzersizliği ve satır biçimi taranmalıdır (bkz. ANALIZ.md "Doğrulama").
- Büyük veri değişiklikleri kademeli yapılır; dosya her aşamada geçerli ve çalışır kalır (yarım nesne/işaretsiz kesinti bırakılmaz).

## 8. Ağ, depolama ve dayanıklılık

- Canlı fiyat isteği toplamda `API.timeoutMs` (2,5 sn) ile sınırlıdır; `AbortController` + `Promise.race`. Süre dolarsa, hata olursa, kaynak yanıt vermezse `DEFAULT_FUEL_PRICES` yedek fiyatı kullanılır ve rozet "Güncel Ortalama" olur. "Yükleniyor" durumu hiçbir yolda açık kalmamalıdır.
- Yarışan istekler `priceToken` ile elenir; eski yanıt yeni durumu ezmez.
- Fiyat kaynağı sayfa kazıma (CORS proxy) olduğundan kırılgan kabul edilir. Canlı veriye güvenilerek iş mantığı kurulmaz; yedek her zaman çalışır olmalıdır.
- `localStorage` her zaman `storage.service.js` üzerinden, `yakit-pro:` ön ekiyle kullanılır; erişim hatası uygulamayı bozmaz. Kayıt biçimi değişirse eski kayıtlar tolere edilir (geri uyumluluk).
- Hassas veri saklanmaz/gönderilmez. Dış isteklere kullanıcıya ait hiçbir bilgi eklenmez.

## 9. Değişiklik disiplini (ZORUNLU)

Her gelişme sonrası [ANALIZ.md](ANALIZ.md) içindeki **Değişiklik Günlüğü**'ne girdi eklenir:

```
### #N [YYYY-AA-GG] Kısa başlık
- Tür: Özellik | Düzeltme | Veri | Refactor | Belge | Karar
- Değişen dosyalar: ...
- Ne ve neden: ...
- Doğrulama: yapıldı (nasıl) | YAPILMADI (neden)
- Bilinen sınırlar / riskler: ...
```

Kurallar:
- Girdiler en yeni en üstte olacak şekilde eklenir ve **sıra numarası (#N) taşır** (numara büyüdükçe girdi yenidir; yeni girdi mevcut en büyük numaranın bir fazlasıdır). Eski girdi silinmez, düzeltme gerekiyorsa yeni girdi yazılır.
- ANALIZ.md, projeyi hiç bilmeyen birinin baştan sona okuyarak hâkim olabileceği şekilde tutulur: yapısı (okuma rehberi, sözlük, ekran şeması, örnek hesaplar, dosya referansı, senaryolar, `data-*` haritası, hata tablosu) korunur; ilgili kod değişince ilgili bölüm de güncellenir, yalnızca günlüğe satır eklemek yetmez.
- Mimariyi, veri şemasını veya genişletme sözleşmesini etkileyen değişiklikte ANALIZ.md'nin ilgili teknik bölümü ve gerekiyorsa bu dosya da güncellenir.
- "Doğrulama" alanı dürüst doldurulur. Çalıştırılmadıysa "YAPILMADI" yazılır; varsayım doğrulanmış gibi sunulmaz.
- Geri alınan ya da vazgeçilen kararlar da günlüğe yazılır (neden vazgeçildiğiyle).

## 10. Çalıştırma ve doğrulama

- ES modülleri `file://` ile çalışmaz. Proje kökünde: `python -m http.server 8080` -> `http://localhost:8080`.
- Elle doğrulama kontrol listesi (her anlamlı değişiklikte ilgili maddeler): ilk açılış (yakıt türü boş, fiyat boş), araç seçimi (3 kademeli + arama), kategori sekmeleri ve rozet sayıları, yakıt butonları (filtre + tür + fiyat), fiyat zaman aşımı/yedek, tema kalıcılığı, kopyalama + toast, sıfır/boş girdide `NaN` yok, elektrikte kWh birimleri, koyu tema görünümü, mobil genişlik.
- Veri taramaları: satır biçimi, kimlik benzersizliği, kategori çakışması (ANALIZ.md "Doğrulama" bölümündeki yöntem).
- Konsol hatası sıfır olmalıdır.

## 11. Kapsam dışı / yapılmayacaklar

- Backend, kullanıcı hesabı, analitik/izleme, üçüncü taraf çerez eklenmez.
- Framework/derleme zinciri eklenmez; Tailwind CDN dışında harici bağımlılık getirilmez (ikonlar yerel SVG).
- Resmi veri iddiası yapılmaz: tüketimler tahmini, fiyatlar yaklaşıktır; arayüz metinleri bunu yansıtır.
- Marka/kuruluş adı taklit edilmez; üçüncü taraf sitelerden (örn. ilan siteleri) veri kopyalanmaz, kategori yapısı yalnızca ilham olarak kullanılır.
