# Yakıt Hesaplama Pro

Vanilla JavaScript (ES6 modülleri), HTML5 ve Tailwind CSS (CDN) ile yazılmış; yolculuk maliyeti, depo bazlı gerçek tüketim ve bütçeye göre menzil hesaplayan, modüler bir web uygulaması.

![Yakıt Hesaplama Pro ekran görüntüsü](docs/ekran.png)

## Kurulum / Çalıştırma

ES modülleri `file://` üzerinden çoğu tarayıcıda **yüklenmez** (CORS). Klasörü basit bir statik sunucudan açın:

```bash
cd yakit-hesaplama-pro
python -m http.server 8080      # ya da: npx serve .
# tarayıcı: http://localhost:8080
```

Derleme adımı yoktur. Tailwind CDN'den yüklendiği için ilk açılışta internet gerekir.

## Klasör yapısı

```text
yakit-hesaplama-pro/
├── index.html                    Semantik HTML5 iskeleti, data-* ile bağlanan alanlar
├── assets/styles/main.css        Bileşen sınıfları, animasyon, scrollbar, tema geçişi
└── src/
    ├── app.js                    Bootstrap + orkestrasyon (modülleri bağlar, iş mantığı içermez)
    ├── config/constants.js       Tüm sabitler: çarpanlar, senaryolar, yedek fiyat, API ayarları
    ├── data/vehicles.db.js       Araç veri seti (normalize) + sorgu yardımcıları
    ├── services/
    │   ├── fuelApi.service.js    Canlı fiyat: önbellek -> sağlayıcılar -> yedek
    │   └── storage.service.js    localStorage soyutlaması (ad alanlı, hata-güvenli)
    ├── core/calculator.engine.js Saf hesaplama fonksiyonları + hesaplayıcı kayıt defteri
    └── ui/
        ├── state.manager.js      Merkezi durum (Pub/Sub)
        ├── icons.js              SVG ikon seti (emoji yerine; data-icon + hydrateIcons)
        ├── dom.renderer.js       Sonuç/toast/tema/sekme çizimi, biçimleyiciler, özetler
        └── vehicle.selector.js   Marka -> model bağımlı menü ve otomatik doldurma
```

## Veri akışı

```
girdi (DOM) ──► store.update(path, değer) ──► abone: render(state)
                                                 ├─ runAll(state)   (core, saf hesap)
                                                 └─ view.*          (ui, yalnızca çizim)
```

Bağımlılık yönü tek taraflıdır: `core` ve `config` hiçbir şeye bağımlı değildir; `ui` `core`'u kullanabilir; `app.js` hepsini birleştirir.

## HTML sözleşmesi

| Öznitelik | Anlamı |
|---|---|
| `data-field="trip.distance"` | Girdi, durumdaki yola çift yönlü bağlanır. `type=number` ve `data-type="number"` sayıya çevrilir; checkbox boolean olur. |
| `data-out="trip.cost" data-fmt="tl"` | Hesap sonucundan okunan değer, belirtilen biçimleyiciyle yazılır (`tl`, `tlkm`, `l`, `l100`, `km`). |
| `data-tab` / `data-panel` | Sekme düğmesi / paneli. |
| `data-copy` | Aktif sekmenin özetini panoya kopyalar. |
| `data-options="usage"` / `"people"` | Select, sabitlerden doldurulur. |

## Veri şeması (`vehicles.db.js`)

3 kategori (Otomobil, Arazi/SUV & Pickup, Minivan & Panelvan), 1.382 kayıt (atmosferik benzinlilerin "LPG Dönüşümlü" varyantları dahil).

```js
{ id: 'fiat-egea-1-3-multijet-motorin', category: 'Otomobil', brand: 'Fiat', series: 'Egea', variant: '1.3 Multijet',
  fuelType: 'Motorin', avgConsumption: 4.6, tankCapacity: 50 }
```

`fuelType`: `Benzin | Motorin | LPG | Elektrik`. `avgConsumption`: karma L/100km (Elektrik için kWh/100km), **tahminidir**. `tankCapacity`: depo litresi (Elektrik için batarya kWh). `category`: `Otomobil | Arazi, SUV & Pickup | Minivan & Panelvan` (arayüzdeki sekmeler). Yeni araç için ilgili kategori nesnesinde (`OTOMOBIL`, `ARAZI`, `MINIVAN`) `marka -> seri` altına `['Varyant', 'Yakıt', tüketim, depo]` satırı ekleyin; satırın sonuna `'L'` eklenirse otomatik `(LPG Dönüşümlü)` kaydı üretilir (litre tüketimi ×1,18). `id` otomatik oluşturulur.
Tarayıcıda saklanan veriler (`yakit-pro:` öneki): `theme`, `vehicle` (`{brand, model, name, fuel, cons}`), `last` (sekme + yolculuk seçenekleri), `price-cache` (`{Benzin: {price, fetchedAt, provider}}`).

## Genişletme

**Yeni hesaplama modülü** (örn. "yakıt tasarrufu"):
1. `calculator.engine.js`: saf fonksiyonu yazın ve `registerCalculator('saving', s => calcSaving(s.saving))` ile kaydedin.
2. `app.js` `initialState`: `saving: { ... }` ekleyin.
3. `index.html`: `data-panel="saving"` bölümü, `data-field="saving.x"` girdileri, `data-out="saving.y"` çıktıları ve bir `data-tab="saving"` düğmesi ekleyin.
4. (İsteğe bağlı) `dom.renderer.js`: `registerSummary('saving', ...)` ile kopyalama metni, `registerFormatter` ile yeni biçim.

**Yeni yakıt fiyat API'si:** `fuelApi.service.js` içindeki `registerProvider({ name, fetchPrice(fuel, signal) })` ile ekleyin; `number` ya da `null` döndürmesi yeterlidir. Sağlayıcılar kayıt sırasıyla denenir. Sayfa kazıma için kaynak URL'yi `config/constants.js` → `API.sources` listesine ekleyebilirsiniz.

**İş kuralı değişikliği** (çarpan, senaryo oranı, yedek fiyat): yalnızca `config/constants.js`.

## Bilinen sınırlar

- Canlı fiyat, CORS proxy üzerinden web sayfası metnini ayıklar; site yapısı değişirse ya da proxy erişilemezse uygulama `DEFAULT_FUEL_PRICES` yedek değerlerine düşer ("Güncel Ortalama" etiketi). Bu yedek değerleri düzenli güncelleyin.
- Araç tüketimleri katalog tahminidir; kullanıcı elle düzeltebilir.




