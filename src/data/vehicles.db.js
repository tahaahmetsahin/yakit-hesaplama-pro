/**
 * vehicles.db.js — Türkiye otomobil & SUV pazarı araç veri seti (normalize edilmiş).
 *
 * Şema (her kayıt):
 *   { id, category, brand, series, variant, fuelType, avgConsumption, tankCapacity }
 *   - category: "Otomobil" | "Arazi, SUV & Pickup" | "Minivan & Panelvan" (arayüzdeki kategori sekmeleri)
 *   - fuelType: "Benzin" | "Motorin" | "LPG" | "Elektrik"
 *   - avgConsumption: karma kullanım, L/100km (Elektrik için kWh/100km). TAHMİNİ değerlerdir.
 *   - tankCapacity: yakıt deposu litre (Elektrik için batarya kWh).
 *
 * RAW biçimi:  marka -> seri -> [ [varyant, yakıt, tüketim, depo, 'L'?], ... ]
 *   Satırın 5. elemanı 'L' ise aynı araç için otomatik bir "(LPG Dönüşümlü)" kaydı da üretilir:
 *   LPG litre tüketimi = benzin tüketimi × 1.18 (LPG'nin enerji yoğunluğu düşük olduğundan +%15-20 litre).
 *   Fabrika çıkışlı LPG'li araçlar ayrıca açıkça 'LPG' yakıtıyla yazılır.
 *
 * Yeni araç eklemek için ilgili markanın/serinin altına bir satır eklemek yeterlidir; id otomatik üretilir.
 */

/* =====================================================================
   Normalizasyon: RAW -> düz kayıt listesi
   ===================================================================== */

/* =====================================================================
   KATEGORİLER
   ===================================================================== */
const CAT_CAR = 'Otomobil';
const CAT_SUV = 'Arazi, SUV & Pickup';
const CAT_VAN = 'Minivan & Panelvan';

/* =====================================================================
   OTOMOBİL — marka -> seri -> [varyant, yakıt, tüketim, depo, 'L'?]
   ===================================================================== */
const OTOMOBIL = {
  'Alfa Romeo': {
    'Giulietta': [['1.4 TB 120', 'Benzin', 6.4, 60], ['1.4 TB MultiAir 170', 'Benzin', 6.6, 60], ['1.6 JTDM', 'Motorin', 4.6, 60], ['2.0 JTDM', 'Motorin', 5.0, 60]],
    'Giulia': [['2.0 Turbo 200', 'Benzin', 7.0, 58], ['2.2 JTDM 160', 'Motorin', 5.0, 58]],
    'MiTo': [['1.4', 'Benzin', 6.0, 45, 'L'], ['1.3 JTDM', 'Motorin', 4.3, 45]],
    '159': [['1.9 JTS', 'Benzin', 8.5, 70, 'L'], ['1.9 JTDM', 'Motorin', 5.8, 70], ['2.0 JTDM', 'Motorin', 5.6, 70]],
    '156': [['1.6 TS', 'Benzin', 8.5, 63, 'L'], ['2.0 TS', 'Benzin', 9.0, 63, 'L'], ['1.9 JTD', 'Motorin', 6.0, 63]],
    '147': [['1.6 TS', 'Benzin', 8.2, 60, 'L'], ['1.9 JTD', 'Motorin', 5.9, 60]]
  },
  'Audi': {
    'A1': [['1.0 TFSI (30 TFSI)', 'Benzin', 5.5, 40], ['1.4 TFSI', 'Benzin', 5.8, 45], ['1.6 TDI', 'Motorin', 4.2, 40]],
    'A3': [
      ['1.0 TFSI (30 TFSI)', 'Benzin', 5.6, 50], ['1.5 TFSI (35 TFSI)', 'Benzin', 5.9, 50], ['1.4 TFSI', 'Benzin', 5.7, 50], ['1.6', 'Benzin', 7.0, 55, 'L'],
      ['1.6 TDI (30 TDI)', 'Motorin', 4.4, 50], ['2.0 TDI (35 TDI)', 'Motorin', 4.8, 50], ['1.9 TDI', 'Motorin', 5.5, 55]
    ],
    'A4': [
      ['1.6', 'Benzin', 8.0, 70, 'L'], ['1.4 TFSI', 'Benzin', 6.0, 54], ['1.5 TFSI (35 TFSI)', 'Benzin', 6.2, 54], ['1.8 TFSI', 'Benzin', 6.8, 55],
      ['2.0 TFSI (40 TFSI)', 'Benzin', 6.8, 54], ['1.9 TDI', 'Motorin', 6.0, 70], ['2.0 TDI (35 TDI)', 'Motorin', 5.0, 54], ['2.0 TDI (40 TDI)', 'Motorin', 5.3, 54]
    ],
    'A5': [['2.0 TFSI (40 TFSI)', 'Benzin', 7.0, 54], ['2.0 TFSI (45 TFSI)', 'Benzin', 7.4, 54], ['2.0 TDI (35 TDI)', 'Motorin', 5.2, 54], ['2.0 TDI (40 TDI)', 'Motorin', 5.4, 54]],
    'A6': [['2.0 TFSI', 'Benzin', 8.0, 70], ['2.0 TFSI (45 TFSI)', 'Benzin', 7.6, 73], ['2.0 TDI (35 TDI)', 'Motorin', 5.5, 63], ['2.0 TDI (40 TDI)', 'Motorin', 5.8, 63], ['3.0 TDI (50 TDI)', 'Motorin', 6.6, 73]],
    'A7': [['45 TFSI', 'Benzin', 8.0, 63], ['55 TFSI', 'Benzin', 8.5, 63], ['40 TDI', 'Motorin', 5.8, 63], ['50 TDI', 'Motorin', 6.6, 63]],
    'A8': [['55 TFSI', 'Benzin', 9.0, 72], ['3.0 TDI', 'Motorin', 7.2, 82], ['50 TDI', 'Motorin', 7.0, 72]],
    'e-tron GT': [['quattro 93 kWh', 'Elektrik', 20.0, 93]]
  },
  'BMW': {
    '1 Serisi': [['116i 1.6', 'Benzin', 6.4, 52, 'L'], ['116i 1.5', 'Benzin', 5.9, 52], ['118i 1.5', 'Benzin', 6.2, 52], ['120i 2.0', 'Benzin', 6.9, 52], ['116d 1.5', 'Motorin', 4.4, 52], ['118d 2.0', 'Motorin', 4.7, 52]],
    '2 Serisi': [['216i Active Tourer 1.5', 'Benzin', 6.2, 51], ['218i Gran Coupe 1.5', 'Benzin', 6.3, 51], ['220i Coupe 2.0', 'Benzin', 7.0, 52], ['216d Active Tourer 1.5', 'Motorin', 4.7, 51], ['218d Gran Coupe 2.0', 'Motorin', 4.6, 51]],
    '3 Serisi': [
      ['316i 1.6', 'Benzin', 6.5, 57, 'L'], ['318i 1.5', 'Benzin', 6.3, 59], ['320i ED 1.6', 'Benzin', 6.8, 57], ['320i 2.0', 'Benzin', 7.0, 59], ['330i 2.0', 'Benzin', 7.5, 59],
      ['318d 2.0', 'Motorin', 5.0, 57], ['320d 2.0', 'Motorin', 5.3, 59], ['320d xDrive 2.0', 'Motorin', 5.6, 59]
    ],
    '4 Serisi': [['418i Gran Coupe 1.5', 'Benzin', 6.6, 59], ['420i 2.0', 'Benzin', 7.1, 59], ['430i 2.0', 'Benzin', 7.6, 59], ['420d 2.0', 'Motorin', 5.4, 59]],
    '5 Serisi': [['520i 2.0', 'Benzin', 7.4, 68], ['530i 2.0', 'Benzin', 7.8, 68], ['520d 2.0', 'Motorin', 5.6, 68], ['525d xDrive 2.0', 'Motorin', 6.2, 70], ['530d 3.0', 'Motorin', 6.2, 68]],
    '6 Serisi': [['630i Gran Turismo 2.0', 'Benzin', 7.8, 70], ['640i Gran Turismo 3.0', 'Benzin', 9.0, 70], ['630d Gran Turismo 3.0', 'Motorin', 6.5, 70]],
    '7 Serisi': [['730Li 2.0', 'Benzin', 8.2, 78], ['740i 3.0', 'Benzin', 9.0, 78], ['730d 3.0', 'Motorin', 6.6, 78], ['740d xDrive 3.0', 'Motorin', 7.0, 78]],
    '8 Serisi': [['840i 3.0', 'Benzin', 9.5, 68], ['840d 3.0', 'Motorin', 7.0, 68]],
    'i4': [['eDrive40 83.9 kWh', 'Elektrik', 17.0, 84]],
    'i5': [['eDrive40 83.9 kWh', 'Elektrik', 17.5, 84]],
    'i7': [['xDrive60 101.7 kWh', 'Elektrik', 20.0, 102]]
  },
  'BYD': {
    'Seal': [['82 kWh', 'Elektrik', 16.5, 82]],
    'Han': [['85 kWh', 'Elektrik', 17.5, 85]],
    'Dolphin': [['60 kWh', 'Elektrik', 15.0, 60]]
  },
  'Chery': {
    'Arrizo 5': [['1.5', 'Benzin', 6.5, 51, 'L']],
    'Arrizo 6 Pro': [['1.5 Turbo', 'Benzin', 6.9, 50]]
  },
  'Chevrolet': {
    'Spark': [['1.0', 'Benzin', 5.5, 35, 'L']],
    'Matiz': [['0.8', 'Benzin', 5.8, 35, 'L']],
    'Kalos': [['1.2', 'Benzin', 6.0, 45, 'L'], ['1.4', 'Benzin', 6.4, 45, 'L']],
    'Aveo': [['1.2', 'Benzin', 6.2, 46, 'L'], ['1.4', 'Benzin', 6.6, 46, 'L'], ['1.3 D', 'Motorin', 4.8, 46]],
    'Lacetti': [['1.4', 'Benzin', 7.4, 55, 'L'], ['1.6', 'Benzin', 7.8, 55, 'L']],
    'Cruze': [['1.6', 'Benzin', 7.0, 60, 'L'], ['1.4 Turbo', 'Benzin', 6.8, 60], ['2.0 D', 'Motorin', 5.6, 60]],
    'Epica': [['2.0', 'Benzin', 9.0, 65, 'L']]
  },
  'Citroen': {
    'C1': [['1.0 VTi', 'Benzin', 4.7, 35, 'L']],
    'Saxo': [['1.4', 'Benzin', 6.5, 47, 'L']],
    'Xsara': [['1.6', 'Benzin', 7.5, 55, 'L'], ['1.4 HDi', 'Motorin', 5.0, 55]],
    'C-Elysee': [['1.2 PureTech', 'Benzin', 5.7, 50], ['1.6 VTi', 'Benzin', 6.5, 50, 'L'], ['1.6 HDi', 'Motorin', 4.4, 50], ['1.5 BlueHDi', 'Motorin', 4.2, 50]],
    'C3': [['1.2 PureTech 82', 'Benzin', 5.5, 45], ['1.2 PureTech 110', 'Benzin', 5.7, 45], ['1.4', 'Benzin', 6.2, 45, 'L'], ['1.4 HDi', 'Motorin', 4.3, 45], ['1.5 BlueHDi', 'Motorin', 4.2, 45]],
    'C4': [['1.6 VTi', 'Benzin', 7.0, 60, 'L'], ['1.2 PureTech 130', 'Benzin', 5.8, 50], ['1.6 HDi', 'Motorin', 4.5, 60], ['1.5 BlueHDi', 'Motorin', 4.5, 50]],
    'C5': [['1.8', 'Benzin', 8.5, 70, 'L'], ['1.6 THP', 'Benzin', 7.0, 72], ['1.6 HDi', 'Motorin', 5.0, 72], ['2.0 HDi', 'Motorin', 5.5, 72]]
  },
  'Cupra': {
    'Leon': [['1.5 eTSI', 'Benzin', 6.0, 50], ['2.0 TSI', 'Benzin', 8.0, 50]],
    'Born': [['58 kWh', 'Elektrik', 16.0, 58]]
  },
  'Dacia': {
    'Logan': [['1.2', 'Benzin', 6.2, 50, 'L'], ['1.4 MPI', 'Benzin', 7.0, 50, 'L'], ['1.6 MPI', 'Benzin', 7.2, 50, 'L'], ['0.9 TCe', 'Benzin', 5.4, 50, 'L'], ['1.0 TCe Eco-G (Fabrika LPG)', 'LPG', 7.3, 50], ['1.5 dCi', 'Motorin', 4.2, 50]],
    'Logan MCV': [['0.9 TCe', 'Benzin', 5.6, 50, 'L'], ['1.5 dCi', 'Motorin', 4.3, 50]],
    'Sandero': [['0.9 TCe', 'Benzin', 5.3, 50, 'L'], ['1.0 SCe', 'Benzin', 5.3, 50, 'L'], ['1.0 TCe', 'Benzin', 5.6, 50], ['1.0 TCe Eco-G (Fabrika LPG)', 'LPG', 7.2, 50], ['1.5 dCi', 'Motorin', 4.0, 50]]
  },
  'DS Automobiles': {
    'DS 3': [['1.2 PureTech 130', 'Benzin', 5.9, 44], ['1.5 BlueHDi', 'Motorin', 4.4, 44]],
    'DS 4': [['1.2 PureTech', 'Benzin', 6.0, 52], ['1.5 BlueHDi', 'Motorin', 4.7, 52]]
  },
  'Fiat': {
    'Uno': [['1.3', 'Benzin', 7.0, 42, 'L'], ['1.4', 'Benzin', 7.5, 42, 'L']],
    'Tempra': [['1.6', 'Benzin', 9.0, 60, 'L']],
    'Palio': [['1.2', 'Benzin', 6.8, 47, 'L'], ['1.4', 'Benzin', 7.0, 47, 'L'], ['1.6', 'Benzin', 7.5, 47, 'L'], ['1.3 Multijet', 'Motorin', 5.0, 47]],
    'Albea': [['1.2', 'Benzin', 6.5, 47, 'L'], ['1.4', 'Benzin', 7.0, 47, 'L'], ['1.3 Multijet', 'Motorin', 5.0, 47]],
    'Punto': [['1.2', 'Benzin', 5.9, 45, 'L'], ['1.4', 'Benzin', 6.4, 45, 'L'], ['1.3 Multijet', 'Motorin', 4.5, 45]],
    'Grande Punto': [['1.4', 'Benzin', 6.4, 45, 'L'], ['1.4 T-Jet', 'Benzin', 6.6, 45], ['1.3 Multijet', 'Motorin', 4.5, 45]],
    'Bravo': [['1.4', 'Benzin', 7.5, 58, 'L'], ['1.4 T-Jet', 'Benzin', 7.3, 58], ['1.6 Multijet', 'Motorin', 4.8, 58]],
    'Linea': [['1.4 Fire', 'Benzin', 6.9, 60, 'L'], ['1.4 T-Jet', 'Benzin', 7.2, 60], ['1.3 Multijet', 'Motorin', 4.7, 60], ['1.6 Multijet', 'Motorin', 5.0, 60]],
    'Egea': [
      ['1.4 Fire', 'Benzin', 6.4, 50, 'L'], ['1.4 Fire (Fabrika Çıkışlı LPG)', 'LPG', 7.4, 50], ['1.6 E-Torq', 'Benzin', 7.0, 50, 'L'],
      ['1.3 Multijet', 'Motorin', 4.6, 50], ['1.6 Multijet', 'Motorin', 4.9, 50], ['1.5 T4 Hybrid', 'Benzin', 5.5, 45]
    ],
    '500': [['1.2', 'Benzin', 5.2, 35, 'L']],
    'Panda': [['1.2', 'Benzin', 5.3, 37, 'L']]
  },
  'Tofaş': {
    'Şahin': [['1.6', 'Benzin', 8.8, 52, 'L']],
    'Doğan': [['1.6 SLX', 'Benzin', 8.5, 52, 'L']],
    'Kartal': [['1.6', 'Benzin', 8.6, 52, 'L']],
    'Murat 131': [['1.6', 'Benzin', 9.0, 52, 'L']]
  },
  'Ford': {
    'Ka': [['1.2', 'Benzin', 5.8, 42, 'L']],
    'Escort': [['1.6', 'Benzin', 8.5, 55, 'L'], ['1.8 D', 'Motorin', 6.5, 55]],
    'Orion': [['1.6', 'Benzin', 8.0, 55, 'L']],
    'Fiesta': [['1.25', 'Benzin', 6.0, 42, 'L'], ['1.4', 'Benzin', 6.6, 42, 'L'], ['1.0 EcoBoost', 'Benzin', 5.5, 42], ['1.4 TDCi', 'Motorin', 4.2, 42], ['1.5 TDCi', 'Motorin', 4.1, 42]],
    'Fusion': [['1.4', 'Benzin', 7.0, 45, 'L'], ['1.4 TDCi', 'Motorin', 4.6, 45], ['1.6 TDCi', 'Motorin', 4.8, 45]],
    'Focus': [
      ['1.5 Ti-VCT', 'Benzin', 6.8, 55, 'L'], ['1.6 Ti-VCT', 'Benzin', 7.0, 55, 'L'], ['1.0 EcoBoost', 'Benzin', 5.9, 52], ['1.5 EcoBoost', 'Benzin', 6.3, 52],
      ['1.5 TDCi', 'Motorin', 4.6, 55], ['1.6 TDCi', 'Motorin', 4.7, 55], ['1.5 EcoBlue', 'Motorin', 4.4, 52]
    ],
    'Mondeo': [['1.5 EcoBoost', 'Benzin', 7.2, 62], ['1.5 TDCi', 'Motorin', 5.0, 62], ['1.6 TDCi', 'Motorin', 5.2, 62], ['2.0 TDCi', 'Motorin', 5.6, 62]],
    'Mustang': [['2.3 EcoBoost', 'Benzin', 9.5, 61], ['5.0 V8 GT', 'Benzin', 13.0, 61]]
  },
  'Honda': {
    'Civic': [
      ['1.4', 'Benzin', 6.5, 50, 'L'], ['1.6 i-VTEC', 'Benzin', 6.6, 50, 'L'], ['1.6 i-VTEC Eco (Fabrika LPG)', 'LPG', 7.9, 50],
      ['1.8 i-VTEC', 'Benzin', 7.1, 50, 'L'], ['1.5 VTEC Turbo', 'Benzin', 6.4, 46], ['1.6 i-DTEC', 'Motorin', 4.2, 46]
    ],
    'City': [['1.4', 'Benzin', 6.5, 40, 'L'], ['1.5 i-VTEC', 'Benzin', 6.2, 40, 'L']],
    'Accord': [['2.0 i-VTEC', 'Benzin', 8.0, 65, 'L'], ['1.6 i-DTEC', 'Motorin', 4.5, 65], ['2.2 i-DTEC', 'Motorin', 5.5, 65]],
    'Jazz': [['1.2 i-VTEC', 'Benzin', 5.6, 40, 'L'], ['1.4', 'Benzin', 6.0, 40, 'L'], ['1.5 e:HEV', 'Benzin', 4.5, 40]]
  },
  'Hyundai': {
    'Atos': [['1.0', 'Benzin', 6.0, 35, 'L']],
    'Getz': [['1.3', 'Benzin', 6.5, 46, 'L'], ['1.4', 'Benzin', 6.8, 46, 'L'], ['1.6', 'Benzin', 7.2, 46, 'L'], ['1.5 CRDi', 'Motorin', 4.8, 46]],
    'i10': [['1.0 MPI', 'Benzin', 5.3, 40, 'L'], ['1.25 MPI', 'Benzin', 5.7, 40, 'L']],
    'i20': [['1.2 MPI', 'Benzin', 5.8, 45, 'L'], ['1.4 MPI', 'Benzin', 6.2, 45, 'L'], ['1.0 T-GDI', 'Benzin', 5.7, 40], ['1.4 CRDi', 'Motorin', 4.2, 45]],
    'i30': [['1.6 MPI', 'Benzin', 6.9, 53, 'L'], ['1.4 T-GDI', 'Benzin', 6.3, 53], ['1.6 CRDi', 'Motorin', 4.6, 53]],
    'Accent Era': [['1.5', 'Benzin', 6.8, 45, 'L'], ['1.6', 'Benzin', 7.0, 45, 'L'], ['1.5 CRDi', 'Motorin', 5.0, 45]],
    'Accent Blue': [['1.4 D-CVVT', 'Benzin', 6.5, 43, 'L'], ['1.6 GDI', 'Benzin', 6.9, 43, 'L'], ['1.6 CRDi', 'Motorin', 4.8, 43]],
    'Elantra': [['1.6 MPI', 'Benzin', 6.9, 50, 'L'], ['2.0', 'Benzin', 8.0, 53, 'L'], ['1.6 CRDi', 'Motorin', 4.9, 50]],
    'Sonata': [['2.0', 'Benzin', 8.5, 70, 'L'], ['1.7 CRDi', 'Motorin', 5.5, 70]],
    'Ioniq': [['1.6 GDI Hybrid', 'Benzin', 4.0, 45], ['38 kWh', 'Elektrik', 14.5, 38]]
  },
  'Kia': {
    'Pride': [['1.3', 'Benzin', 6.5, 43, 'L']],
    'Sephia': [['1.5', 'Benzin', 7.5, 50, 'L']],
    'Shuma': [['1.5', 'Benzin', 7.5, 50, 'L']],
    'Picanto': [['1.0 MPI', 'Benzin', 5.1, 35, 'L'], ['1.2 MPI', 'Benzin', 5.4, 35, 'L']],
    'Rio': [['1.25 MPI', 'Benzin', 5.7, 45, 'L'], ['1.4 MPI', 'Benzin', 6.0, 45, 'L'], ['1.0 T-GDI', 'Benzin', 5.5, 45], ['1.4 CRDi', 'Motorin', 4.2, 45]],
    'Ceed': [['1.4 T-GDI', 'Benzin', 6.2, 50], ['1.5 T-GDI', 'Benzin', 6.3, 50], ['1.6 GDI', 'Benzin', 6.8, 50, 'L'], ['1.6 CRDi', 'Motorin', 4.5, 50]],
    'Cerato': [['1.6 MPI', 'Benzin', 7.0, 50, 'L'], ['1.6 CRDi', 'Motorin', 5.0, 50]],
    'Optima': [['2.0', 'Benzin', 8.0, 70, 'L'], ['1.7 CRDi', 'Motorin', 5.0, 70]]
  },
  'Mazda': {
    'Mazda2': [['1.3', 'Benzin', 6.0, 44, 'L'], ['1.5 Skyactiv-G', 'Benzin', 5.5, 44, 'L'], ['1.5 Skyactiv-D', 'Motorin', 4.2, 44]],
    'Mazda3': [['1.5 Skyactiv-G', 'Benzin', 6.2, 51, 'L'], ['1.6', 'Benzin', 7.0, 51, 'L'], ['2.0 Skyactiv-G', 'Benzin', 6.5, 51, 'L'], ['1.8 Skyactiv-D', 'Motorin', 4.8, 51]],
    '323': [['1.6', 'Benzin', 8.0, 55, 'L']],
    'Mazda6': [['2.0 Skyactiv-G', 'Benzin', 7.0, 62, 'L'], ['2.2 Skyactiv-D', 'Motorin', 5.2, 62]],
    '626': [['2.0', 'Benzin', 9.0, 64, 'L']],
    'MX-5': [['1.5', 'Benzin', 6.8, 45], ['2.0', 'Benzin', 7.0, 45]]
  },
  'Mercedes-Benz': {
    'A Serisi': [['A180 1.3', 'Benzin', 6.3, 43], ['A200 1.3', 'Benzin', 6.5, 43], ['A180d 1.5', 'Motorin', 4.6, 43], ['A200d 2.0', 'Motorin', 4.8, 43]],
    'B Serisi': [['B180 1.3', 'Benzin', 6.4, 43], ['B180d 1.5', 'Motorin', 4.7, 43], ['B200d 2.0', 'Motorin', 4.9, 43]],
    'C Serisi': [['C180 1.6', 'Benzin', 6.6, 66], ['C180 1.5 EQ Boost', 'Benzin', 6.8, 66], ['C200 1.5 EQ Boost', 'Benzin', 6.9, 66], ['C180d 1.6', 'Motorin', 4.7, 66], ['C200d 2.0', 'Motorin', 5.3, 66], ['C220d 2.0', 'Motorin', 5.5, 66]],
    'CLA': [['CLA 180 1.3', 'Benzin', 6.5, 43], ['CLA 200 1.3', 'Benzin', 6.7, 43], ['CLA 200d 2.0', 'Motorin', 4.9, 43]],
    'CLS': [['CLS 450 3.0', 'Benzin', 9.0, 66], ['CLS 220d 2.0', 'Motorin', 5.5, 66], ['CLS 350d 3.0', 'Motorin', 6.5, 66]],
    'E Serisi': [['E180 1.6', 'Benzin', 7.0, 66], ['E200 2.0', 'Benzin', 7.4, 66], ['E200d 2.0', 'Motorin', 5.2, 66], ['E220d 2.0', 'Motorin', 5.5, 66], ['E250 CDI 2.1', 'Motorin', 6.0, 80]],
    'S Serisi': [['S450 3.0', 'Benzin', 9.5, 76], ['S500 3.0', 'Benzin', 10.0, 76], ['S350d 3.0', 'Motorin', 6.8, 76], ['S400d 3.0', 'Motorin', 7.0, 76]],
    'EQE': [['350+ 90 kWh', 'Elektrik', 17.5, 91]],
    'EQS': [['450+ 107.8 kWh', 'Elektrik', 18.0, 108]]
  },
  'Mini': {
    'Hatch': [['One 1.2', 'Benzin', 5.2, 40], ['Cooper 1.5', 'Benzin', 5.7, 40], ['Cooper 1.6', 'Benzin', 6.5, 40, 'L'], ['Cooper S 2.0', 'Benzin', 6.8, 40], ['Cooper D 1.5', 'Motorin', 4.0, 40], ['Cooper SE 32.6 kWh', 'Elektrik', 15.5, 33]],
    'Clubman': [['Cooper 1.5', 'Benzin', 6.2, 48]]
  },
  'Mitsubishi': {
    'Colt': [['1.3', 'Benzin', 6.2, 47, 'L']],
    'Space Star': [['1.2 MIVEC', 'Benzin', 5.0, 35, 'L']],
    'Lancer': [['1.6', 'Benzin', 7.0, 59, 'L']],
    'Galant': [['2.0', 'Benzin', 8.5, 60, 'L']]
  },
  'MG': {
    'MG3': [['1.5', 'Benzin', 6.5, 45, 'L'], ['1.5 Hybrid+', 'Benzin', 4.4, 45]],
    'MG4': [['64 kWh', 'Elektrik', 16.5, 64]],
    'MG5': [['61 kWh', 'Elektrik', 17.5, 61]]
  },
  'Nissan': {
    'Micra': [['0.9 IG-T', 'Benzin', 5.3, 41], ['1.0 IG-T', 'Benzin', 5.5, 41], ['1.2', 'Benzin', 5.8, 41, 'L'], ['1.5 dCi', 'Motorin', 3.9, 41]],
    'Note': [['1.2', 'Benzin', 5.8, 41, 'L'], ['1.5 dCi', 'Motorin', 4.0, 41]],
    'Sunny': [['1.6', 'Benzin', 7.5, 50, 'L']],
    'Almera': [['1.6', 'Benzin', 7.0, 50, 'L']],
    'Primera': [['1.6', 'Benzin', 8.0, 62, 'L'], ['2.0', 'Benzin', 9.0, 62, 'L'], ['1.9 dCi', 'Motorin', 5.8, 62]],
    'Pulsar': [['1.2 DIG-T', 'Benzin', 5.7, 46], ['1.5 dCi', 'Motorin', 4.0, 46]],
    'Leaf': [['40 kWh', 'Elektrik', 16.5, 40]]
  },
  'Opel': {
    'Corsa': [['1.2', 'Benzin', 5.9, 45, 'L'], ['1.4', 'Benzin', 6.4, 45, 'L'], ['1.2 Turbo', 'Benzin', 5.6, 44], ['1.3 CDTI', 'Motorin', 4.3, 45], ['1.5 D', 'Motorin', 4.2, 44], ['Corsa-e 50 kWh', 'Elektrik', 15.5, 50]],
    'Astra': [['1.4', 'Benzin', 6.8, 52, 'L'], ['1.6', 'Benzin', 7.0, 52, 'L'], ['1.2 Turbo', 'Benzin', 5.9, 52], ['1.4 Turbo', 'Benzin', 6.4, 52], ['1.3 CDTI', 'Motorin', 4.4, 52], ['1.6 CDTI', 'Motorin', 4.6, 52], ['1.5 D', 'Motorin', 4.4, 52]],
    'Vectra': [['1.6', 'Benzin', 8.0, 61, 'L'], ['1.8', 'Benzin', 8.5, 61, 'L'], ['1.9 CDTI', 'Motorin', 5.9, 61], ['2.0 DTI', 'Motorin', 6.0, 61]],
    'Omega': [['2.0', 'Benzin', 10.0, 70, 'L']],
    'Meriva': [['1.4', 'Benzin', 7.2, 54, 'L'], ['1.4 Turbo', 'Benzin', 6.8, 54], ['1.3 CDTI', 'Motorin', 4.7, 54], ['1.6 CDTI', 'Motorin', 4.8, 54]],
    'Insignia': [['1.6 Turbo', 'Benzin', 7.4, 62], ['1.6 CDTI', 'Motorin', 5.0, 70], ['1.5 D', 'Motorin', 5.2, 62], ['2.0 CDTI', 'Motorin', 5.5, 70]]
  },
  'Peugeot': {
    '106': [['1.1', 'Benzin', 6.0, 40, 'L']],
    '206': [['1.4', 'Benzin', 7.0, 47, 'L'], ['1.6', 'Benzin', 7.4, 47, 'L'], ['1.4 HDi', 'Motorin', 4.8, 47]],
    '207': [['1.4 VTi', 'Benzin', 6.5, 50, 'L'], ['1.6 VTi', 'Benzin', 7.0, 50, 'L'], ['1.4 HDi', 'Motorin', 4.3, 50], ['1.6 HDi', 'Motorin', 4.6, 50]],
    '208': [['1.2 VTi', 'Benzin', 5.6, 50, 'L'], ['1.2 PureTech 100', 'Benzin', 5.5, 44], ['1.2 PureTech 130', 'Benzin', 5.7, 44], ['1.6 HDi', 'Motorin', 4.0, 50], ['1.5 BlueHDi', 'Motorin', 4.0, 44], ['e-208 50 kWh', 'Elektrik', 15.5, 50]],
    '301': [['1.6 VTi', 'Benzin', 6.7, 50, 'L'], ['1.2 PureTech', 'Benzin', 5.9, 50], ['1.6 HDi', 'Motorin', 4.4, 50], ['1.5 BlueHDi', 'Motorin', 4.2, 50]],
    '307': [['1.6', 'Benzin', 8.0, 60, 'L'], ['1.4 HDi', 'Motorin', 5.0, 60], ['1.6 HDi', 'Motorin', 5.3, 60], ['2.0 HDi', 'Motorin', 5.8, 60]],
    '308': [['1.6 VTi', 'Benzin', 6.9, 53, 'L'], ['1.6 THP', 'Benzin', 6.8, 53], ['1.2 PureTech 130', 'Benzin', 5.8, 53], ['1.6 HDi', 'Motorin', 4.6, 53], ['1.5 BlueHDi', 'Motorin', 4.4, 53]],
    '405': [['1.6', 'Benzin', 9.0, 60, 'L']],
    '407': [['1.8', 'Benzin', 9.0, 66, 'L'], ['1.6 HDi', 'Motorin', 5.5, 66], ['2.0 HDi', 'Motorin', 5.9, 66]],
    '508': [['1.6 PureTech', 'Benzin', 7.0, 62], ['1.6 THP', 'Benzin', 7.4, 62], ['1.5 BlueHDi', 'Motorin', 4.8, 62]]
  },
  'Porsche': {
    'Taycan': [['79 kWh', 'Elektrik', 19.5, 79], ['4S 93 kWh', 'Elektrik', 20.0, 93]],
    'Panamera': [['2.9 V6', 'Benzin', 9.5, 80], ['3.0 D', 'Motorin', 7.5, 80]],
    '911': [['Carrera 3.0', 'Benzin', 10.0, 64]],
    '718': [['Cayman 2.0', 'Benzin', 8.5, 54], ['Boxster 2.0', 'Benzin', 8.5, 54]]
  },
  'Renault': {
    'R12 Toros': [['1.4', 'Benzin', 9.0, 50, 'L']],
    'R19 Europa': [['1.4', 'Benzin', 8.0, 55, 'L'], ['1.6', 'Benzin', 8.5, 55, 'L']],
    'R9 Broadway': [['1.4', 'Benzin', 8.0, 50, 'L']],
    'Twingo': [['1.0 SCe', 'Benzin', 5.4, 35, 'L']],
    'Clio': [['0.9 TCe', 'Benzin', 5.2, 45, 'L'], ['1.0 TCe', 'Benzin', 5.4, 42], ['1.2', 'Benzin', 6.0, 45, 'L'], ['1.5 dCi', 'Motorin', 3.9, 45], ['1.5 Blue dCi', 'Motorin', 4.2, 42]],
    'Megane': [['1.2 TCe', 'Benzin', 6.0, 50], ['1.3 TCe', 'Benzin', 6.2, 50], ['1.6', 'Benzin', 6.8, 50, 'L'], ['1.5 dCi', 'Motorin', 4.4, 50], ['1.5 Blue dCi', 'Motorin', 4.6, 50]],
    'Symbol': [['0.9 TCe', 'Benzin', 5.5, 50, 'L'], ['1.2', 'Benzin', 6.2, 50, 'L'], ['1.5 dCi', 'Motorin', 4.2, 50]],
    'Fluence': [['1.6', 'Benzin', 7.0, 60, 'L'], ['1.5 dCi', 'Motorin', 4.8, 60]],
    'Taliant': [['1.0 Turbo', 'Benzin', 5.6, 50], ['1.0 Turbo X-Tronic', 'Benzin', 5.9, 50]],
    'Laguna': [['1.6', 'Benzin', 8.0, 66, 'L'], ['2.0', 'Benzin', 9.0, 66, 'L'], ['1.5 dCi', 'Motorin', 5.0, 66], ['1.9 dCi', 'Motorin', 6.0, 66], ['2.0 dCi', 'Motorin', 5.8, 66]],
    'Latitude': [['2.0 dCi', 'Motorin', 6.0, 66]],
    'Talisman': [['1.6 TCe', 'Benzin', 7.2, 60], ['1.5 dCi', 'Motorin', 4.6, 60]],
    'Zoe': [['52 kWh', 'Elektrik', 17.0, 52]],
    'Megane E-Tech': [['60 kWh', 'Elektrik', 16.5, 60]]
  },
  'Seat': {
    'Cordoba': [['1.4', 'Benzin', 7.0, 45, 'L'], ['1.6', 'Benzin', 7.5, 45, 'L'], ['1.9 TDI', 'Motorin', 5.5, 45]],
    'Ibiza': [['1.0 MPI', 'Benzin', 5.6, 40, 'L'], ['1.0 TSI', 'Benzin', 5.5, 40], ['1.2 TSI', 'Benzin', 5.5, 45], ['1.6 TDI', 'Motorin', 4.2, 40]],
    'Leon': [['1.0 eTSI', 'Benzin', 5.6, 50], ['1.2 TSI', 'Benzin', 5.8, 50], ['1.4 TSI', 'Benzin', 6.0, 50], ['1.5 TSI', 'Benzin', 6.0, 50], ['1.6 TDI', 'Motorin', 4.4, 50], ['2.0 TDI', 'Motorin', 4.6, 50]],
    'Toledo': [['1.2 TSI', 'Benzin', 6.0, 55], ['1.6 TDI', 'Motorin', 4.5, 55]]
  },
  'Skoda': {
    'Citigo': [['1.0', 'Benzin', 4.9, 35, 'L']],
    'Felicia': [['1.3', 'Benzin', 6.8, 45, 'L']],
    'Fabia': [['1.0 MPI', 'Benzin', 5.6, 40, 'L'], ['1.0 TSI', 'Benzin', 5.4, 40], ['1.2 TSI', 'Benzin', 5.4, 45], ['1.4 TDI', 'Motorin', 4.0, 45], ['1.6 TDI', 'Motorin', 4.1, 45]],
    'Rapid': [['1.6 MPI', 'Benzin', 6.5, 55, 'L'], ['1.2 TSI', 'Benzin', 5.6, 55], ['1.6 TDI', 'Motorin', 4.4, 55]],
    'Scala': [['1.0 TSI', 'Benzin', 5.4, 50], ['1.5 TSI', 'Benzin', 5.9, 50], ['1.6 TDI', 'Motorin', 4.3, 50]],
    'Octavia': [['1.6 MPI', 'Benzin', 7.0, 50, 'L'], ['1.2 TSI', 'Benzin', 5.9, 50], ['1.4 TSI', 'Benzin', 6.0, 50], ['1.0 TSI', 'Benzin', 5.7, 45], ['1.5 TSI', 'Benzin', 6.0, 45], ['1.6 TDI', 'Motorin', 4.5, 50], ['2.0 TDI', 'Motorin', 4.9, 45]],
    'Superb': [['1.4 TSI', 'Benzin', 6.3, 66], ['1.5 TSI', 'Benzin', 6.4, 66], ['1.6 TDI', 'Motorin', 4.9, 66], ['2.0 TDI', 'Motorin', 5.3, 66]]
  },
  'Subaru': {
    'Impreza': [['1.6', 'Benzin', 7.0, 50, 'L'], ['2.0', 'Benzin', 7.6, 50, 'L']],
    'Legacy': [['2.0', 'Benzin', 8.0, 60, 'L'], ['2.0 D', 'Motorin', 6.0, 60]],
    'Levorg': [['1.6 Turbo', 'Benzin', 7.6, 60]]
  },
  'Suzuki': {
    'Alto': [['1.0', 'Benzin', 4.8, 27, 'L']],
    'Celerio': [['1.0', 'Benzin', 4.8, 35, 'L']],
    'Splash': [['1.2', 'Benzin', 5.7, 43, 'L']],
    'Liana': [['1.6', 'Benzin', 7.5, 50, 'L']],
    'Swift': [['1.2', 'Benzin', 5.2, 37, 'L'], ['1.2 Hybrid', 'Benzin', 4.9, 37], ['1.3 DDiS', 'Motorin', 4.2, 42]],
    'Baleno': [['1.2 Dualjet', 'Benzin', 5.5, 37, 'L']]
  },
  'Toyota': {
    'Aygo': [['1.0', 'Benzin', 4.5, 35, 'L']],
    'Yaris': [['1.0', 'Benzin', 5.2, 42, 'L'], ['1.33', 'Benzin', 5.7, 42, 'L'], ['1.4 D-4D', 'Motorin', 3.8, 42], ['1.5 Hybrid', 'Benzin', 4.0, 36]],
    'Auris': [['1.33', 'Benzin', 6.0, 50, 'L'], ['1.6', 'Benzin', 6.6, 50, 'L'], ['1.4 D-4D', 'Motorin', 4.2, 50], ['1.8 Hybrid', 'Benzin', 4.0, 45]],
    'Corolla': [['1.5 Dream', 'Benzin', 6.3, 50], ['1.5 Flame', 'Benzin', 6.3, 50], ['1.6', 'Benzin', 7.0, 55, 'L'], ['1.8 Hybrid', 'Benzin', 4.5, 43], ['1.4 D-4D', 'Motorin', 4.4, 55]],
    'Avensis': [['1.6', 'Benzin', 7.0, 60, 'L'], ['1.8', 'Benzin', 7.4, 60, 'L'], ['1.6 D-4D', 'Motorin', 4.6, 60]],
    'Camry': [['2.4', 'Benzin', 9.5, 70, 'L'], ['2.5 Hybrid', 'Benzin', 5.5, 50]],
    'Prius': [['1.8 Hybrid', 'Benzin', 4.2, 43]]
  },
  'Volkswagen': {
    'Lupo': [['1.4', 'Benzin', 6.5, 34, 'L']],
    'Polo': [['1.0 MPI', 'Benzin', 5.6, 40, 'L'], ['1.4 MPI', 'Benzin', 6.2, 45, 'L'], ['1.0 TSI', 'Benzin', 5.6, 40], ['1.2 TSI', 'Benzin', 5.5, 45], ['1.4 TDI', 'Motorin', 4.0, 45], ['1.6 TDI', 'Motorin', 4.2, 45]],
    'Golf': [['1.6', 'Benzin', 7.0, 55, 'L'], ['1.0 eTSI', 'Benzin', 5.6, 50], ['1.2 TSI', 'Benzin', 5.7, 50], ['1.4 TSI', 'Benzin', 6.0, 50], ['1.5 TSI', 'Benzin', 6.0, 50], ['1.9 TDI', 'Motorin', 5.0, 55], ['1.6 TDI', 'Motorin', 4.4, 50], ['2.0 TDI', 'Motorin', 4.8, 50]],
    'Vento': [['1.6', 'Benzin', 8.5, 55, 'L'], ['1.9 TDI', 'Motorin', 5.8, 55]],
    'Bora': [['1.6', 'Benzin', 8.0, 55, 'L'], ['1.9 TDI', 'Motorin', 5.8, 55]],
    'Jetta': [['1.2 TSI', 'Benzin', 6.0, 55], ['1.4 TSI', 'Benzin', 6.3, 55], ['1.6', 'Benzin', 7.2, 55, 'L'], ['1.6 TDI', 'Motorin', 4.6, 55]],
    'Passat': [['1.6', 'Benzin', 8.0, 70, 'L'], ['1.8 T', 'Benzin', 8.0, 70, 'L'], ['1.4 TSI', 'Benzin', 6.3, 66], ['1.5 TSI', 'Benzin', 6.2, 66], ['1.9 TDI', 'Motorin', 5.5, 70], ['1.6 TDI', 'Motorin', 5.0, 66], ['2.0 TDI', 'Motorin', 5.4, 66]],
    'Passat Variant': [['1.4 TSI', 'Benzin', 6.5, 66], ['1.5 TSI', 'Benzin', 6.4, 66], ['1.6 TDI', 'Motorin', 5.0, 66], ['2.0 TDI', 'Motorin', 5.4, 66]],
    'Arteon': [['1.5 TSI', 'Benzin', 6.8, 66], ['2.0 TDI', 'Motorin', 5.5, 66]],
    'Scirocco': [['1.4 TSI', 'Benzin', 6.4, 55], ['2.0 TSI', 'Benzin', 7.5, 55], ['2.0 TDI', 'Motorin', 5.0, 55]],
    'Beetle': [['1.2 TSI', 'Benzin', 6.4, 55], ['1.4 TSI', 'Benzin', 6.6, 55], ['1.6 TDI', 'Motorin', 4.6, 55]],
    'ID.3': [['58 kWh', 'Elektrik', 15.5, 58]],
    'ID.7': [['77 kWh', 'Elektrik', 16.5, 77]]
  },
  'Volvo': {
    'S40': [['1.8', 'Benzin', 8.0, 55, 'L'], ['1.6 D', 'Motorin', 4.4, 55], ['2.0 D', 'Motorin', 5.0, 55]],
    'S60': [['1.5 T3', 'Benzin', 6.5, 60], ['2.0 T4', 'Benzin', 7.2, 60], ['2.0 D3', 'Motorin', 4.8, 60], ['2.0 D4', 'Motorin', 5.2, 60]],
    'S80': [['2.0 T', 'Benzin', 9.0, 70, 'L'], ['2.0 D', 'Motorin', 5.8, 70], ['2.4 D5', 'Motorin', 6.5, 70]],
    'S90': [['2.0 T4', 'Benzin', 7.2, 60], ['2.0 D4', 'Motorin', 5.2, 60]],
    'V40': [['1.5 T3', 'Benzin', 6.0, 54], ['1.6 D2', 'Motorin', 4.0, 54], ['2.0 D3', 'Motorin', 4.8, 54]],
    'V60': [['2.0 T4', 'Benzin', 7.2, 60], ['2.0 D3', 'Motorin', 4.9, 60], ['2.0 D4', 'Motorin', 5.2, 60]],
    'V90': [['2.0 T5', 'Benzin', 7.6, 60], ['2.0 D4', 'Motorin', 5.4, 60], ['2.0 D5', 'Motorin', 6.0, 60]]
  }
};

/* =====================================================================
   ARAZİ, SUV & PICKUP (Adım 3) — marka -> seri -> [varyant, yakıt, tüketim, depo, 'L'?]
   ===================================================================== */
const ARAZI = {
  'Alfa Romeo': {
    'Stelvio': [['2.0 Turbo', 'Benzin', 8.0, 64], ['2.2 JTDM', 'Motorin', 5.8, 64]],
    'Tonale': [['1.5 Hybrid 160', 'Benzin', 5.9, 55]]
  },
  'Audi': {
    'Q2': [['1.0 TFSI (30 TFSI)', 'Benzin', 5.9, 50], ['1.5 TFSI (35 TFSI)', 'Benzin', 6.3, 50], ['1.6 TDI (30 TDI)', 'Motorin', 4.7, 50]],
    'Q3': [['1.4 TFSI (35 TFSI)', 'Benzin', 7.0, 60], ['1.5 TFSI (35 TFSI)', 'Benzin', 7.1, 60], ['2.0 TFSI (45 TFSI)', 'Benzin', 8.0, 62], ['2.0 TDI (35 TDI)', 'Motorin', 5.7, 60]],
    'Q4 e-tron': [['40 e-tron 77 kWh', 'Elektrik', 17.5, 77]],
    'Q5': [['2.0 TFSI (45 TFSI)', 'Benzin', 8.4, 70], ['2.0 TDI (35 TDI)', 'Motorin', 5.9, 70], ['2.0 TDI (40 TDI)', 'Motorin', 6.2, 70]],
    'Q7': [['2.0 TFSI (45 TFSI)', 'Benzin', 9.5, 85], ['3.0 TFSI (55 TFSI)', 'Benzin', 11.0, 85], ['3.0 TDI', 'Motorin', 8.0, 85], ['3.0 TDI (50 TDI)', 'Motorin', 7.8, 85]],
    'Q8': [['3.0 TFSI (55 TFSI)', 'Benzin', 10.5, 85], ['3.0 TDI (50 TDI)', 'Motorin', 8.0, 85]],
    'e-tron': [['55 quattro 95 kWh', 'Elektrik', 23.0, 95], ['Q8 55 e-tron 114 kWh', 'Elektrik', 22.0, 114]]
  },
  'BMW': {
    'X1': [['sDrive16d 1.5', 'Motorin', 5.0, 51], ['sDrive18d 2.0', 'Motorin', 5.4, 51], ['xDrive20d 2.0', 'Motorin', 5.8, 51], ['sDrive18i 1.5', 'Benzin', 6.9, 51]],
    'X2': [['sDrive18i 1.5', 'Benzin', 6.8, 51], ['sDrive20i 2.0', 'Benzin', 7.2, 51], ['sDrive18d 2.0', 'Motorin', 5.2, 51]],
    'X3': [['sDrive20i 2.0', 'Benzin', 8.0, 65], ['xDrive30i 2.0', 'Benzin', 8.5, 65], ['xDrive20d 2.0', 'Motorin', 6.2, 65], ['xDrive30d 3.0', 'Motorin', 7.0, 65]],
    'X4': [['xDrive30i 2.0', 'Benzin', 8.5, 60], ['xDrive20d 2.0', 'Motorin', 6.2, 60]],
    'X5': [['xDrive40i 3.0', 'Benzin', 10.0, 80], ['xDrive25d 2.0', 'Motorin', 6.8, 80], ['xDrive30d 3.0', 'Motorin', 7.4, 80], ['xDrive40d 3.0', 'Motorin', 7.8, 80]],
    'X6': [['xDrive40i 3.0', 'Benzin', 10.2, 80], ['xDrive30d 3.0', 'Motorin', 7.6, 80], ['xDrive40d 3.0', 'Motorin', 8.0, 80]],
    'X7': [['xDrive40i 3.0', 'Benzin', 10.5, 83], ['xDrive30d 3.0', 'Motorin', 8.0, 83], ['xDrive40d 3.0', 'Motorin', 8.4, 83]],
    'iX1': [['xDrive30 64.7 kWh', 'Elektrik', 17.0, 65]],
    'iX3': [['80 kWh', 'Elektrik', 18.5, 80]],
    'iX': [['xDrive40 76.6 kWh', 'Elektrik', 20.0, 77], ['xDrive50 105 kWh', 'Elektrik', 21.5, 105]]
  },
  'BYD': {
    'Atto 3': [['60 kWh', 'Elektrik', 15.6, 60]],
    'Seal U': [['DM-i Hybrid 1.5', 'Benzin', 5.3, 60]]
  },
  'Chery': {
    'Omoda 5': [['1.6 TGDI', 'Benzin', 7.6, 51]],
    'Tiggo 4 Pro': [['1.5 Turbo', 'Benzin', 7.4, 51]],
    'Tiggo 7 Pro': [['1.6 TGDI', 'Benzin', 8.0, 55]],
    'Tiggo 8 Pro': [['1.6 TGDI', 'Benzin', 8.5, 55], ['2.0 TGDI', 'Benzin', 9.2, 55]]
  },
  'Chevrolet': {
    'Captiva': [['2.4', 'Benzin', 9.5, 65, 'L'], ['2.2 D', 'Motorin', 7.0, 65]]
  },
  'Citroen': {
    'C3 Aircross': [['1.2 PureTech 110', 'Benzin', 6.0, 45], ['1.5 BlueHDi', 'Motorin', 4.7, 45]],
    'C4 Cactus': [['1.2 PureTech', 'Benzin', 5.6, 50], ['1.6 BlueHDi', 'Motorin', 4.1, 50]],
    'C4 X': [['1.2 PureTech 130', 'Benzin', 5.9, 50], ['1.5 BlueHDi', 'Motorin', 4.5, 50]],
    'C5 Aircross': [['1.2 PureTech 130', 'Benzin', 6.8, 52], ['1.5 BlueHDi', 'Motorin', 5.2, 52]]
  },
  'Cupra': {
    'Formentor': [['1.5 TSI 150', 'Benzin', 6.5, 55], ['2.0 TSI 310', 'Benzin', 8.4, 55]],
    'Ateca': [['2.0 TSI 300', 'Benzin', 8.6, 55]]
  },
  'Dacia': {
    'Duster': [['1.5 dCi', 'Motorin', 5.0, 50], ['1.5 Blue dCi', 'Motorin', 4.8, 50], ['1.3 TCe', 'Benzin', 6.3, 50], ['1.0 TCe', 'Benzin', 6.2, 50], ['1.6 SCe', 'Benzin', 7.4, 50, 'L'], ['1.0 Eco-G (Fabrika LPG)', 'LPG', 7.9, 50]],
    'Sandero Stepway': [['0.9 TCe', 'Benzin', 5.5, 50, 'L'], ['1.0 TCe', 'Benzin', 5.7, 50], ['1.0 Eco-G (Fabrika LPG)', 'LPG', 7.4, 50], ['1.5 dCi', 'Motorin', 4.3, 50], ['1.5 Blue dCi', 'Motorin', 4.4, 50]],
    'Jogger': [['1.0 TCe', 'Benzin', 6.3, 50], ['1.0 Eco-G (Fabrika LPG)', 'LPG', 8.2, 50]],
    'Spring': [['26.8 kWh', 'Elektrik', 14.0, 27]]
  },
  'DS Automobiles': {
    'DS 3 Crossback': [['1.2 PureTech 130', 'Benzin', 5.9, 44], ['1.5 BlueHDi', 'Motorin', 4.4, 44]],
    'DS 7 Crossback': [['1.6 THP', 'Benzin', 7.2, 62], ['1.5 BlueHDi', 'Motorin', 5.2, 62]]
  },
  'Fiat': {
    'Egea Cross': [['1.4 Fire', 'Benzin', 6.7, 50, 'L'], ['1.3 Multijet', 'Motorin', 4.8, 50], ['1.5 Hybrid', 'Benzin', 5.7, 45]],
    '500X': [['1.4 MultiAir', 'Benzin', 7.2, 48], ['1.6 Multijet', 'Motorin', 5.0, 48]],
    'Fullback': [['2.4 D', 'Motorin', 8.5, 75]],
    'Freemont': [['2.4', 'Benzin', 10.0, 77], ['2.0 MultiJet', 'Motorin', 7.0, 77]]
  },
  'Ford': {
    'Puma': [['1.0 EcoBoost', 'Benzin', 5.8, 42], ['1.0 EcoBoost Hybrid', 'Benzin', 5.5, 42]],
    'EcoSport': [['1.0 EcoBoost', 'Benzin', 6.5, 52], ['1.5 TDCi', 'Motorin', 4.6, 52]],
    'Kuga': [['1.5 EcoBoost', 'Benzin', 7.2, 54], ['1.5 EcoBlue', 'Motorin', 5.6, 54], ['2.0 TDCi', 'Motorin', 6.1, 60]],
    'Edge': [['2.0 TDCi', 'Motorin', 6.6, 69]],
    'Ranger': [['2.0 EcoBlue', 'Motorin', 8.5, 80], ['2.2 TDCi', 'Motorin', 8.8, 80], ['3.2 TDCi', 'Motorin', 9.5, 80]],
    'Mustang Mach-E': [['91 kWh', 'Elektrik', 19.0, 88]]
  },
  'Honda': {
    'HR-V': [['1.5 i-VTEC', 'Benzin', 6.6, 50, 'L'], ['1.5 e:HEV', 'Benzin', 5.3, 40], ['1.6 i-DTEC', 'Motorin', 4.7, 50]],
    'ZR-V': [['1.5 VTEC Turbo', 'Benzin', 7.0, 57], ['2.0 e:HEV', 'Benzin', 5.6, 57]],
    'CR-V': [['1.5 VTEC Turbo', 'Benzin', 7.6, 57], ['1.6 i-DTEC', 'Motorin', 5.0, 57]]
  },
  'Hyundai': {
    'Bayon': [['1.4 MPI', 'Benzin', 6.3, 40, 'L'], ['1.0 T-GDI', 'Benzin', 5.9, 40]],
    'Creta': [['1.5 MPI', 'Benzin', 7.2, 50, 'L'], ['1.6 CRDi', 'Motorin', 5.6, 50]],
    'Kona': [['1.0 T-GDI', 'Benzin', 6.2, 50], ['1.6 T-GDI Hybrid', 'Benzin', 5.0, 38], ['Electric 64 kWh', 'Elektrik', 15.5, 64]],
    'ix35': [['1.6 GDI', 'Benzin', 8.0, 58, 'L'], ['1.7 CRDi', 'Motorin', 5.9, 58]],
    'Tucson': [['1.6 GDI', 'Benzin', 7.9, 54], ['1.6 T-GDI', 'Benzin', 7.5, 54], ['1.6 T-GDI Hybrid', 'Benzin', 6.0, 54], ['1.6 CRDi', 'Motorin', 5.6, 54]],
    'Santa Fe': [['2.2 CRDi', 'Motorin', 6.5, 71]],
    'Ioniq 5': [['72.6 kWh', 'Elektrik', 17.5, 73]]
  },
  'Isuzu': {
    'D-Max': [['1.9 D', 'Motorin', 8.0, 76], ['3.0 D', 'Motorin', 9.0, 76]]
  },
  'Jeep': {
    'Avenger': [['1.2 Turbo', 'Benzin', 5.9, 44], ['Electric 54 kWh', 'Elektrik', 16.0, 54]],
    'Renegade': [['1.0 T3', 'Benzin', 6.8, 48], ['1.3 T4', 'Benzin', 7.0, 48], ['1.4 MultiAir', 'Benzin', 7.2, 48], ['1.6 MultiJet', 'Motorin', 5.0, 48]],
    'Compass': [['1.3 T4', 'Benzin', 7.4, 55], ['1.4 MultiAir', 'Benzin', 7.6, 55], ['1.6 MultiJet', 'Motorin', 5.3, 55]],
    'Cherokee': [['2.4', 'Benzin', 9.5, 60], ['2.0 MultiJet', 'Motorin', 6.5, 60], ['2.2 MultiJet', 'Motorin', 6.8, 60]],
    'Grand Cherokee': [['3.6 V6', 'Benzin', 12.0, 93], ['3.0 CRD', 'Motorin', 8.5, 93]],
    'Wrangler': [['2.0 Turbo', 'Benzin', 11.0, 81], ['3.6 V6', 'Benzin', 13.0, 81], ['2.2 CRD', 'Motorin', 9.0, 81]]
  },
  'Kia': {
    'Stonic': [['1.0 T-GDI', 'Benzin', 5.9, 45], ['1.4 MPI', 'Benzin', 6.2, 45, 'L']],
    'XCeed': [['1.5 T-GDI', 'Benzin', 6.6, 50], ['1.6 CRDi', 'Motorin', 4.8, 50]],
    'Niro': [['1.6 GDI Hybrid', 'Benzin', 4.6, 45], ['EV 64.8 kWh', 'Elektrik', 16.5, 65]],
    'Soul': [['1.6 CRDi', 'Motorin', 5.5, 54]],
    'Sportage': [['1.6 GDI', 'Benzin', 8.0, 54, 'L'], ['1.6 T-GDI', 'Benzin', 7.4, 54], ['1.6 T-GDI Hybrid', 'Benzin', 6.0, 54], ['1.6 CRDi', 'Motorin', 5.6, 54], ['1.7 CRDi', 'Motorin', 5.6, 62]],
    'Sorento': [['1.6 T-GDI Hybrid', 'Benzin', 6.8, 67], ['2.2 CRDi', 'Motorin', 6.5, 71]],
    'EV6': [['77 kWh', 'Elektrik', 18.0, 77]]
  },
  'Land Rover': {
    'Freelander': [['2.0 Si4', 'Benzin', 10.0, 70], ['2.2 TD4', 'Motorin', 7.0, 60], ['2.2 SD4', 'Motorin', 7.2, 60]],
    'Range Rover Evoque': [['2.0 P200', 'Benzin', 8.5, 58], ['2.0 D150', 'Motorin', 6.2, 58]],
    'Range Rover Velar': [['2.0 P250', 'Benzin', 9.0, 65], ['2.0 D180', 'Motorin', 6.8, 65]],
    'Discovery Sport': [['2.0 P200', 'Benzin', 9.0, 65], ['2.0 D150', 'Motorin', 6.8, 65], ['2.0 D180', 'Motorin', 7.0, 65]],
    'Discovery': [['2.0 SD4', 'Motorin', 7.5, 82], ['3.0 TDV6', 'Motorin', 9.0, 82], ['3.0 SDV6', 'Motorin', 8.5, 82]],
    'Defender': [['3.0 P400', 'Benzin', 12.0, 90], ['2.0 D200', 'Motorin', 9.0, 90], ['3.0 D250', 'Motorin', 9.0, 90]],
    'Range Rover Sport': [['3.0 P400', 'Benzin', 12.0, 80], ['3.0 D', 'Motorin', 8.5, 82]],
    'Range Rover': [['3.0 P400', 'Benzin', 12.0, 104], ['3.0 D', 'Motorin', 9.0, 104], ['4.4 SDV8', 'Motorin', 9.5, 104]]
  },
  'Mazda': {
    'CX-3': [['2.0 Skyactiv-G', 'Benzin', 6.8, 48], ['1.5 D', 'Motorin', 4.8, 48]],
    'CX-30': [['2.0 Skyactiv-X', 'Benzin', 6.5, 51]],
    'CX-5': [['2.0 Skyactiv-G', 'Benzin', 7.6, 58], ['2.2 Skyactiv-D', 'Motorin', 5.8, 58]],
    'MX-30': [['35.5 kWh', 'Elektrik', 18.0, 36]]
  },
  'Mercedes-Benz': {
    'GLA': [['GLA 180 1.3', 'Benzin', 6.9, 51], ['GLA 200 1.3', 'Benzin', 7.0, 51], ['GLA 200d 2.0', 'Motorin', 5.2, 51]],
    'GLB': [['GLB 180 1.3', 'Benzin', 7.4, 50], ['GLB 200d 2.0', 'Motorin', 5.6, 50]],
    'GLC': [['GLC 200 2.0', 'Benzin', 8.0, 62], ['GLC 300 2.0', 'Benzin', 8.5, 62], ['GLC 220d 2.0', 'Motorin', 6.0, 62]],
    'GLE': [['GLE 450 3.0', 'Benzin', 10.0, 85], ['GLE 300d 2.0', 'Motorin', 7.2, 85], ['GLE 350d 3.0', 'Motorin', 7.8, 85], ['GLE 400d 3.0', 'Motorin', 8.0, 85]],
    'GLS': [['GLS 450 3.0', 'Benzin', 11.0, 90], ['GLS 580 4.0', 'Benzin', 12.5, 90], ['GLS 350d 3.0', 'Motorin', 9.0, 90]],
    'G Serisi': [['G 500 4.0', 'Benzin', 14.0, 100], ['G 63 AMG 4.0', 'Benzin', 15.0, 100], ['G 350d 3.0', 'Motorin', 10.0, 100], ['G 400d 3.0', 'Motorin', 10.0, 100]],
    'EQA': [['250 66.5 kWh', 'Elektrik', 17.5, 66]],
    'EQB': [['250+ 66.5 kWh', 'Elektrik', 19.0, 66]],
    'EQC': [['400 80 kWh', 'Elektrik', 22.0, 80]]
  },
  'MG': {
    'ZS': [['1.5', 'Benzin', 7.4, 48, 'L'], ['1.0 Turbo', 'Benzin', 7.0, 48], ['1.5 Hybrid+', 'Benzin', 5.0, 48], ['EV 51 kWh', 'Elektrik', 17.5, 51]],
    'HS': [['1.5 Turbo', 'Benzin', 7.8, 55], ['2.0 Turbo', 'Benzin', 9.0, 55]],
    'Marvel R': [['70 kWh', 'Elektrik', 19.5, 70]]
  },
  'Mini': {
    'Countryman': [['Cooper 1.5', 'Benzin', 6.5, 51], ['Cooper D 2.0', 'Motorin', 5.0, 51]]
  },
  'Mitsubishi': {
    'ASX': [['1.5', 'Benzin', 7.3, 63], ['1.6 MIVEC', 'Benzin', 7.0, 63, 'L'], ['1.6 DI-D', 'Motorin', 5.0, 63]],
    'Eclipse Cross': [['1.5 Turbo', 'Benzin', 7.5, 63]],
    'Outlander': [['2.0', 'Benzin', 8.0, 63, 'L'], ['2.2 DI-D', 'Motorin', 6.5, 63]],
    'Pajero': [['3.0 V6', 'Benzin', 13.0, 88], ['3.2 DI-D', 'Motorin', 9.5, 88]],
    'Pajero Sport': [['2.4 D', 'Motorin', 8.5, 68]],
    'L200': [['2.4 DI-D', 'Motorin', 8.5, 75]]
  },
  'Nissan': {
    'Juke': [['1.6', 'Benzin', 7.0, 46, 'L'], ['1.0 DIG-T', 'Benzin', 6.2, 46], ['1.5 dCi', 'Motorin', 4.4, 46]],
    'Qashqai': [['1.2 DIG-T', 'Benzin', 6.8, 55], ['1.3 DIG-T', 'Benzin', 6.6, 55], ['1.6 DIG-T', 'Benzin', 7.2, 65], ['1.5 dCi', 'Motorin', 4.8, 55], ['1.6 dCi', 'Motorin', 5.0, 65]],
    'X-Trail': [['1.3 DIG-T', 'Benzin', 7.6, 55], ['1.5 e-Power', 'Benzin', 6.5, 55], ['1.6 dCi', 'Motorin', 5.3, 60]],
    'Terrano': [['1.5 dCi', 'Motorin', 5.5, 50]],
    'Navara': [['2.3 dCi', 'Motorin', 8.0, 80]],
    'Ariya': [['63 kWh', 'Elektrik', 17.0, 63]]
  },
  'Opel': {
    'Mokka': [['1.2 Turbo', 'Benzin', 6.0, 44], ['1.4 Turbo', 'Benzin', 7.0, 52], ['1.6 CDTI', 'Motorin', 4.4, 52], ['Mokka-e 50 kWh', 'Elektrik', 17.5, 50]],
    'Crossland': [['1.2', 'Benzin', 6.2, 45, 'L'], ['1.2 Turbo', 'Benzin', 6.0, 45], ['1.5 Dizel', 'Motorin', 4.5, 45]],
    'Grandland': [['1.2 Turbo', 'Benzin', 6.6, 53], ['1.5 Dizel', 'Motorin', 5.2, 53]],
    'Antara': [['2.4', 'Benzin', 10.0, 65, 'L'], ['2.0 CDTI', 'Motorin', 7.5, 65]]
  },
  'Peugeot': {
    '2008': [['1.2 PureTech', 'Benzin', 6.0, 50], ['1.5 BlueHDi', 'Motorin', 4.5, 50], ['1.6 BlueHDi', 'Motorin', 4.3, 50], ['e-2008 50 kWh', 'Elektrik', 17.0, 50]],
    '3008': [['1.2 PureTech 130', 'Benzin', 6.5, 53], ['1.6 THP', 'Benzin', 7.2, 53], ['1.5 BlueHDi', 'Motorin', 5.0, 53], ['1.6 BlueHDi', 'Motorin', 5.0, 53]],
    '5008': [['1.2 PureTech', 'Benzin', 6.8, 56], ['1.6 THP', 'Benzin', 7.5, 56], ['1.5 BlueHDi', 'Motorin', 5.3, 56]]
  },
  'Porsche': {
    'Macan': [['2.0', 'Benzin', 9.0, 65], ['S 3.0', 'Benzin', 10.0, 65], ['Electric 100 kWh', 'Elektrik', 20.0, 100]],
    'Cayenne': [['3.0', 'Benzin', 11.0, 75], ['S 2.9', 'Benzin', 12.0, 75], ['3.0 Diesel', 'Motorin', 8.0, 75]]
  },
  'Renault': {
    'Captur': [['0.9 TCe', 'Benzin', 5.7, 48, 'L'], ['1.0 TCe', 'Benzin', 6.0, 48], ['1.3 TCe', 'Benzin', 6.4, 48], ['1.5 Blue dCi', 'Motorin', 4.6, 48]],
    'Kadjar': [['1.2 TCe', 'Benzin', 6.9, 55], ['1.3 TCe', 'Benzin', 6.8, 55], ['1.5 Blue dCi', 'Motorin', 5.0, 55]],
    'Arkana': [['1.3 TCe', 'Benzin', 6.5, 50], ['1.6 E-Tech Hybrid', 'Benzin', 4.9, 50]],
    'Austral': [['1.3 Mild Hybrid 140', 'Benzin', 6.0, 50], ['1.2 E-Tech Full Hybrid 200', 'Benzin', 4.8, 50]],
    'Rafale': [['1.2 E-Tech Full Hybrid 200', 'Benzin', 4.8, 50]],
    'Koleos': [['2.5', 'Benzin', 9.0, 60, 'L'], ['1.6 dCi', 'Motorin', 6.0, 60], ['2.0 dCi', 'Motorin', 6.5, 60]]
  },
  'Seat': {
    'Arona': [['1.0 TSI', 'Benzin', 5.9, 40]],
    'Ateca': [['1.5 TSI', 'Benzin', 6.8, 55], ['1.6 TDI', 'Motorin', 5.0, 55], ['2.0 TDI', 'Motorin', 5.5, 55]],
    'Tarraco': [['1.5 TSI', 'Benzin', 7.4, 58], ['2.0 TDI', 'Motorin', 5.8, 58]]
  },
  'Skoda': {
    'Kamiq': [['1.0 TSI', 'Benzin', 5.9, 50], ['1.5 TSI', 'Benzin', 6.2, 50], ['1.6 TDI', 'Motorin', 4.6, 50]],
    'Yeti': [['1.2 TSI', 'Benzin', 6.8, 60], ['2.0 TDI', 'Motorin', 5.5, 60]],
    'Karoq': [['1.5 TSI', 'Benzin', 6.8, 50], ['1.6 TDI', 'Motorin', 5.0, 50], ['2.0 TDI', 'Motorin', 5.4, 50]],
    'Kodiaq': [['1.4 TSI', 'Benzin', 7.2, 60], ['1.5 TSI', 'Benzin', 7.0, 60], ['2.0 TSI', 'Benzin', 8.5, 60], ['2.0 TDI', 'Motorin', 5.8, 60]],
    'Enyaq': [['iV 60 58 kWh', 'Elektrik', 17.0, 58], ['iV 80 77 kWh', 'Elektrik', 18.0, 77]]
  },
  'SsangYong (KGM)': {
    'Tivoli': [['1.6', 'Benzin', 7.5, 47, 'L'], ['1.5 Turbo', 'Benzin', 7.4, 47], ['1.6 Dizel', 'Motorin', 5.6, 47]],
    'Korando': [['1.5 Turbo', 'Benzin', 7.5, 47], ['1.6 Dizel', 'Motorin', 5.8, 47], ['2.0 Dizel', 'Motorin', 6.0, 47]],
    'Torres': [['1.5 Turbo', 'Benzin', 8.0, 60], ['EVX 73.4 kWh', 'Elektrik', 18.0, 73]],
    'Actyon': [['1.6 Dizel', 'Motorin', 5.8, 57]],
    'Actyon Sports': [['2.0 Xdi', 'Motorin', 8.5, 75]],
    'Kyron': [['2.0 Xdi', 'Motorin', 8.0, 65], ['2.7 Xdi', 'Motorin', 9.0, 65]],
    'Rexton': [['2.2 Dizel', 'Motorin', 7.6, 70]],
    'Musso': [['2.2 Dizel', 'Motorin', 8.0, 75]],
    'Musso Grand': [['2.2 Dizel', 'Motorin', 8.0, 75]]
  },
  'Subaru': {
    'XV': [['1.6', 'Benzin', 7.4, 63, 'L'], ['2.0i e-Boxer Hybrid', 'Benzin', 6.7, 48]],
    'Forester': [['2.0', 'Benzin', 8.0, 60, 'L'], ['2.0i e-Boxer Hybrid', 'Benzin', 7.3, 48], ['2.0 D', 'Motorin', 6.5, 60]],
    'Outback': [['2.5', 'Benzin', 8.5, 60], ['2.0 D', 'Motorin', 6.5, 60]]
  },
  'Suzuki': {
    'Ignis': [['1.2', 'Benzin', 5.2, 32, 'L']],
    'SX4': [['1.6', 'Benzin', 6.8, 47, 'L'], ['1.6 DDiS', 'Motorin', 5.0, 47]],
    'S-Cross': [['1.6', 'Benzin', 6.8, 47, 'L'], ['1.4 Boosterjet Hybrid', 'Benzin', 6.0, 47], ['1.6 DDiS', 'Motorin', 5.0, 47]],
    'Vitara': [['1.6', 'Benzin', 6.6, 47, 'L'], ['1.4 Boosterjet', 'Benzin', 6.3, 47], ['1.4 Hybrid', 'Benzin', 5.6, 47], ['1.6 DDiS', 'Motorin', 4.6, 47]],
    'Grand Vitara': [['2.0', 'Benzin', 9.0, 66, 'L'], ['1.9 DDiS', 'Motorin', 6.5, 66]],
    'Jimny': [['1.5', 'Benzin', 7.3, 40, 'L']]
  },
  'Togg': {
    // Elektrikli: tüketim kWh/100km, kapasite batarya kWh (yaklaşık değerler)
    'T10X': [['V1 Standart Menzil (52 kWh)', 'Elektrik', 17.5, 52], ['V1 Uzun Menzil (88 kWh)', 'Elektrik', 18.5, 88], ['V2 Uzun Menzil (88 kWh)', 'Elektrik', 18.0, 88]]
  },
  'Toyota': {
    'Yaris Cross': [['1.5 Hybrid', 'Benzin', 4.5, 36]],
    'Corolla Cross': [['1.8 Hybrid', 'Benzin', 5.2, 36], ['2.0 Hybrid', 'Benzin', 5.5, 36]],
    'C-HR': [['1.2 Turbo', 'Benzin', 6.5, 43], ['1.8 Hybrid', 'Benzin', 4.9, 43], ['2.0 Hybrid', 'Benzin', 5.2, 43]],
    'RAV4': [['2.0', 'Benzin', 8.0, 55, 'L'], ['2.5 Hybrid', 'Benzin', 5.8, 55], ['2.0 D-4D', 'Motorin', 6.0, 60]],
    'Hilux': [['2.4 D-4D', 'Motorin', 8.0, 80], ['2.8 D-4D', 'Motorin', 8.5, 80]],
    'Land Cruiser': [['3.3 D', 'Motorin', 10.0, 110]],
    'Land Cruiser Prado': [['4.0 V6', 'Benzin', 13.0, 87], ['2.8 D-4D', 'Motorin', 9.5, 87]]
  },
  'Volkswagen': {
    'T-Cross': [['1.0 TSI', 'Benzin', 5.8, 40]],
    'Taigo': [['1.0 TSI', 'Benzin', 5.7, 40]],
    'T-Roc': [['1.0 TSI', 'Benzin', 6.2, 55], ['1.5 TSI', 'Benzin', 6.7, 55], ['2.0 TDI', 'Motorin', 5.4, 55]],
    'Tiguan': [['1.4 TSI', 'Benzin', 7.4, 58], ['1.5 TSI', 'Benzin', 7.0, 58], ['1.6 TDI', 'Motorin', 5.4, 58], ['2.0 TDI', 'Motorin', 5.8, 58]],
    'Touareg': [['3.0 V6 TSI', 'Benzin', 10.5, 90], ['3.0 TDI', 'Motorin', 8.0, 90]],
    'Amarok': [['2.0 TDI', 'Motorin', 8.5, 80], ['3.0 TDI', 'Motorin', 9.5, 80]],
    'ID.4': [['77 kWh', 'Elektrik', 17.5, 77]]
  },
  'Volvo': {
    'XC40': [['1.5 T2', 'Benzin', 6.9, 54], ['1.5 T3', 'Benzin', 7.0, 54], ['2.0 B4', 'Benzin', 7.6, 54], ['2.0 D3', 'Motorin', 5.5, 54], ['Recharge 78 kWh', 'Elektrik', 20.0, 78]],
    'XC60': [['2.0 B5', 'Benzin', 8.0, 71], ['2.0 T5', 'Benzin', 8.5, 71], ['2.0 D4', 'Motorin', 5.8, 71], ['2.0 D5', 'Motorin', 6.2, 71]],
    'XC90': [['2.0 B5', 'Benzin', 8.8, 71], ['2.0 T6', 'Benzin', 9.5, 71], ['2.0 D4', 'Motorin', 6.5, 71], ['2.0 D5', 'Motorin', 6.8, 71]],
    'C40': [['Recharge 78 kWh', 'Elektrik', 19.0, 78]]
  }
};

/* =====================================================================
   MİNİVAN & PANELVAN (Adım 4) — marka -> seri -> [varyant, yakıt, tüketim, depo, 'L'?]
   Hafif ticari araçlarda tüketim yüke göre belirgin değişir; değerler boş/hafif yüklü karma kullanım tahminidir.
   ===================================================================== */
const MINIVAN = {
  'Citroen': {
    'Nemo': [['1.3 HDi', 'Motorin', 4.6, 45], ['1.4 HDi', 'Motorin', 4.8, 45], ['1.4', 'Benzin', 6.5, 45, 'L']],
    'Berlingo': [['1.2 PureTech', 'Benzin', 7.0, 50], ['1.6', 'Benzin', 8.0, 60, 'L'], ['1.6 HDi', 'Motorin', 5.5, 60], ['1.6 BlueHDi', 'Motorin', 5.2, 60], ['1.5 BlueHDi', 'Motorin', 5.2, 50]],
    'Jumpy': [['1.6 HDi', 'Motorin', 6.5, 69], ['2.0 HDi', 'Motorin', 7.0, 69], ['1.5 BlueHDi', 'Motorin', 6.2, 70], ['2.0 BlueHDi', 'Motorin', 7.0, 69]],
    'SpaceTourer': [['2.0 BlueHDi', 'Motorin', 7.2, 70]],
    'Jumper': [['2.2 HDi', 'Motorin', 8.5, 90], ['2.3 JTD', 'Motorin', 9.0, 90], ['2.0 BlueHDi', 'Motorin', 8.5, 90]]
  },
  'Dacia': {
    'Dokker': [['1.2 TCe', 'Benzin', 7.0, 50, 'L'], ['1.6', 'Benzin', 7.5, 50, 'L'], ['1.5 dCi', 'Motorin', 5.0, 50]],
    'Dokker Van': [['1.5 dCi', 'Motorin', 5.0, 50]],
    'Lodgy': [['1.2 TCe', 'Benzin', 7.0, 50, 'L'], ['1.6', 'Benzin', 7.5, 50, 'L'], ['1.5 dCi', 'Motorin', 5.0, 50]]
  },
  'Fiat': {
    'Qubo': [['1.4', 'Benzin', 7.0, 45, 'L'], ['1.3 Multijet', 'Motorin', 5.0, 45]],
    'Fiorino Cargo': [['1.4 Eko', 'Benzin', 6.6, 45, 'L'], ['1.4 Eko (Fabrika Çıkışlı LPG)', 'LPG', 8.0, 45], ['1.3 Multijet', 'Motorin', 5.0, 45], ['1.5 BlueHDi', 'Motorin', 5.0, 45]],
    'Fiorino Combi': [['1.4 Eko', 'Benzin', 6.6, 45, 'L'], ['1.4 Eko (Fabrika Çıkışlı LPG)', 'LPG', 8.0, 45], ['1.3 Multijet', 'Motorin', 5.0, 45], ['1.5 BlueHDi', 'Motorin', 5.0, 45]],
    'Doblo Cargo': [['1.4', 'Benzin', 7.8, 60, 'L'], ['1.3 Multijet', 'Motorin', 5.2, 60], ['1.6 Multijet', 'Motorin', 5.6, 60], ['1.5 BlueHDi', 'Motorin', 5.4, 50]],
    'Doblo Combi': [['1.4', 'Benzin', 7.8, 60, 'L'], ['1.3 Multijet', 'Motorin', 5.2, 60], ['1.6 Multijet', 'Motorin', 5.6, 60], ['1.5 BlueHDi', 'Motorin', 5.4, 50]],
    '500L': [['1.3 Multijet', 'Motorin', 4.8, 50]],
    'Scudo': [['1.6 Multijet', 'Motorin', 6.5, 69], ['2.0 Multijet', 'Motorin', 7.0, 69], ['2.0 BlueHDi', 'Motorin', 7.0, 69]],
    'Pratico': [['2.0 Multijet', 'Motorin', 7.0, 70]],
    'Ducato': [['2.2 Multijet', 'Motorin', 8.0, 90], ['2.3 Multijet', 'Motorin', 8.5, 90], ['3.0 Multijet', 'Motorin', 9.5, 90]]
  },
  'Ford': {
    'Tourneo Courier': [['1.0 EcoBoost', 'Benzin', 6.2, 45], ['1.5 TDCi', 'Motorin', 4.9, 45], ['1.6 TDCi', 'Motorin', 5.2, 45]],
    'Transit Courier': [['1.0 EcoBoost', 'Benzin', 6.2, 45], ['1.5 TDCi', 'Motorin', 4.9, 45], ['1.6 TDCi', 'Motorin', 5.2, 45]],
    'Tourneo Connect': [['1.5 EcoBoost', 'Benzin', 7.5, 60], ['1.5 TDCi', 'Motorin', 5.2, 60], ['1.6 TDCi', 'Motorin', 5.4, 60], ['1.5 EcoBlue', 'Motorin', 5.0, 60]],
    'Transit Connect': [['1.5 TDCi', 'Motorin', 5.2, 60], ['1.6 TDCi', 'Motorin', 5.4, 60], ['1.5 EcoBlue', 'Motorin', 5.0, 60]],
    'Tourneo Custom': [['2.2 TDCi', 'Motorin', 8.0, 80], ['2.0 TDCi', 'Motorin', 7.8, 70], ['2.0 EcoBlue', 'Motorin', 8.0, 70]],
    'Transit Van': [['2.2 TDCi', 'Motorin', 8.5, 80], ['2.4 TDCi', 'Motorin', 9.5, 80], ['2.0 EcoBlue', 'Motorin', 8.5, 80]],
    'Transit Minibüs': [['2.2 TDCi', 'Motorin', 9.0, 80], ['2.0 EcoBlue', 'Motorin', 9.0, 80]]
  },
  'Hyundai': {
    'ix20': [['1.4', 'Benzin', 6.5, 48, 'L'], ['1.6 CRDi', 'Motorin', 4.8, 48]],
    'H-100': [['2.5 TCi', 'Motorin', 8.5, 65]],
    'Starex': [['2.5 CRDi', 'Motorin', 9.5, 75], ['2.5 TCi', 'Motorin', 9.5, 75]],
    'Staria': [['2.2 CRDi', 'Motorin', 8.5, 75]]
  },
  'Iveco': {
    'Daily': [['2.3 JTD 35S14', 'Motorin', 9.0, 80], ['3.0 JTD 35C', 'Motorin', 10.0, 80], ['2.3 D 35S', 'Motorin', 9.5, 80], ['3.0 D 50C', 'Motorin', 10.5, 80]]
  },
  'Karsan': {
    // Yaklaşık değerler; araç/motor konfigürasyonuna göre belirgin değişir
    'Jest': [['2.3 Dizel', 'Motorin', 9.0, 80], ['Electric 44 kWh', 'Elektrik', 28.0, 44]],
    'J9': [['Premium Dizel', 'Motorin', 13.0, 100]]
  },
  'Kia': {
    'Venga': [['1.4', 'Benzin', 6.5, 48, 'L'], ['1.6 CRDi', 'Motorin', 4.8, 48]],
    'Carens': [['1.6 GDI', 'Benzin', 7.5, 58, 'L'], ['1.6 CRDi', 'Motorin', 5.0, 58], ['2.0 CRDi', 'Motorin', 6.0, 58]],
    'Sedona': [['2.2 CRDi', 'Motorin', 8.0, 80]],
    'Bongo': [['2.5 CRDi', 'Motorin', 9.0, 65], ['2.7 D', 'Motorin', 9.5, 65]]
  },
  'Mercedes-Benz': {
    'Citan': [['108 CDI 1.5', 'Motorin', 5.5, 52], ['109 CDI 1.5', 'Motorin', 5.6, 52], ['110 CDI 1.5', 'Motorin', 5.8, 52], ['112 1.3', 'Benzin', 7.0, 52]],
    'Vito': [['111 CDI 1.6', 'Motorin', 7.0, 70], ['114 CDI 2.1', 'Motorin', 7.5, 70], ['116 CDI 2.1', 'Motorin', 7.5, 70], ['119 CDI 2.1', 'Motorin', 7.8, 70]],
    'V Serisi': [['V 220 d 2.0', 'Motorin', 7.0, 70], ['V 250 d 2.0', 'Motorin', 7.2, 70]],
    'EQV': [['300 90 kWh', 'Elektrik', 26.0, 90]],
    'Sprinter': [['211 CDI 2.1', 'Motorin', 8.5, 71], ['314 CDI 2.1', 'Motorin', 9.0, 71], ['316 CDI 2.1', 'Motorin', 9.0, 71]]
  },
  'Mitsubishi': {
    'L300': [['2.5 D', 'Motorin', 9.5, 70], ['2.5 TD', 'Motorin', 9.5, 70]],
    'Canter': [['3.0 D', 'Motorin', 12.0, 100], ['3.9 D', 'Motorin', 14.0, 100]]
  },
  'Opel': {
    'Zafira': [['1.8', 'Benzin', 8.5, 58, 'L'], ['1.6 Turbo', 'Benzin', 7.5, 58], ['1.6 CDTI', 'Motorin', 5.3, 58]],
    'Combo': [['1.2 Turbo', 'Benzin', 7.0, 50], ['1.4', 'Benzin', 7.0, 60, 'L'], ['1.3 CDTI', 'Motorin', 5.0, 45], ['1.6 CDTI', 'Motorin', 5.4, 60], ['1.5 D', 'Motorin', 5.2, 50]],
    'Vivaro': [['1.6 CDTI', 'Motorin', 6.5, 80], ['2.0 CDTI', 'Motorin', 7.0, 80], ['1.5 D', 'Motorin', 6.2, 70], ['2.0 D', 'Motorin', 7.0, 70]],
    'Movano': [['2.3 CDTI', 'Motorin', 8.5, 80], ['2.5 CDTI', 'Motorin', 9.0, 90]]
  },
  'Peugeot': {
    'Bipper': [['1.4', 'Benzin', 7.0, 45, 'L'], ['1.4 HDi', 'Motorin', 4.8, 45]],
    'Partner': [['1.6', 'Benzin', 8.0, 60, 'L'], ['1.6 HDi', 'Motorin', 5.5, 60], ['1.6 BlueHDi', 'Motorin', 5.2, 60], ['1.5 BlueHDi', 'Motorin', 5.2, 50]],
    'Rifter': [['1.2 PureTech', 'Benzin', 7.0, 50], ['1.5 BlueHDi', 'Motorin', 5.2, 50]],
    'Expert': [['1.6 HDi', 'Motorin', 6.5, 69], ['2.0 HDi', 'Motorin', 7.0, 69], ['1.5 BlueHDi', 'Motorin', 6.2, 70], ['2.0 BlueHDi', 'Motorin', 7.0, 69]],
    'Traveller': [['2.0 BlueHDi', 'Motorin', 7.2, 70]],
    'Boxer': [['2.2 HDi', 'Motorin', 8.5, 90], ['2.0 BlueHDi', 'Motorin', 8.5, 90], ['2.2 BlueHDi', 'Motorin', 8.8, 90]]
  },
  'Renault': {
    'Kangoo': [['1.6', 'Benzin', 8.0, 60, 'L'], ['1.5 dCi', 'Motorin', 5.0, 60], ['1.5 Blue dCi', 'Motorin', 5.2, 49], ['E-Tech Electric 45 kWh', 'Elektrik', 19.0, 45]],
    'Express Van': [['1.3 TCe', 'Benzin', 6.8, 50], ['1.5 Blue dCi', 'Motorin', 5.0, 50]],
    'Express Combi': [['1.3 TCe', 'Benzin', 6.8, 50], ['1.5 Blue dCi', 'Motorin', 5.0, 50]],
    'Scenic': [['1.6', 'Benzin', 8.0, 60, 'L'], ['1.3 TCe', 'Benzin', 6.8, 52], ['1.5 dCi', 'Motorin', 4.8, 60]],
    'Trafic': [['1.6 dCi', 'Motorin', 6.5, 80], ['2.0 dCi', 'Motorin', 7.0, 80], ['2.0 Blue dCi', 'Motorin', 7.2, 80]],
    'Master': [['2.3 dCi', 'Motorin', 8.0, 80], ['2.3 Blue dCi', 'Motorin', 8.2, 80], ['2.5 dCi', 'Motorin', 9.0, 80]]
  },
  'Toyota': {
    'Verso': [['1.8', 'Benzin', 8.0, 55, 'L'], ['1.6 D-4D', 'Motorin', 5.0, 55], ['2.0 D-4D', 'Motorin', 5.8, 55]],
    'Proace': [['2.0 D-4D', 'Motorin', 7.0, 70]],
    'Hiace': [['2.8 D-4D', 'Motorin', 9.0, 70]]
  },
  'Volkswagen': {
    'Touran': [['1.4 TSI', 'Benzin', 6.8, 58], ['1.5 TSI', 'Benzin', 7.0, 58], ['1.6 TDI', 'Motorin', 5.0, 58], ['2.0 TDI', 'Motorin', 5.4, 58]],
    'Sharan': [['1.4 TSI', 'Benzin', 7.5, 70], ['2.0 TDI', 'Motorin', 6.0, 70]],
    'Caddy': [['1.2 TSI', 'Benzin', 6.8, 55], ['1.4 TSI', 'Benzin', 7.2, 55], ['1.5 TSI', 'Benzin', 7.0, 50], ['1.6 TDI', 'Motorin', 5.4, 55], ['2.0 TDI', 'Motorin', 5.8, 55]],
    'Transporter': [['2.0 TSI', 'Benzin', 11.0, 80], ['1.9 TDI', 'Motorin', 9.0, 80], ['2.0 TDI', 'Motorin', 8.0, 80], ['2.5 TDI', 'Motorin', 9.5, 80]],
    'Caravelle': [['2.0 TDI', 'Motorin', 8.2, 80], ['2.0 BiTDI', 'Motorin', 8.6, 80], ['2.5 TDI', 'Motorin', 9.5, 80]],
    'Multivan': [['2.0 TSI', 'Benzin', 10.5, 70], ['2.0 TDI', 'Motorin', 8.0, 70]],
    'Crafter': [['2.0 TDI', 'Motorin', 9.0, 75], ['2.5 TDI', 'Motorin', 10.0, 75]]
  }
};

/* =====================================================================
   BİRLEŞTİRME: tek RAW (marka -> seri -> satırlar) + seri -> kategori haritası
   ===================================================================== */
const RAW = {};
const SERIES_CATEGORY = new Map();

function addSeries(category, brand, series, rows) {
  (RAW[brand] ||= {})[series] = rows;
  SERIES_CATEGORY.set(`${brand}|${series}`, category);
}

Object.entries(OTOMOBIL).forEach(([brand, seriesMap]) =>
  Object.entries(seriesMap).forEach(([series, rows]) => addSeries(CAT_CAR, brand, series, rows)));

Object.entries(ARAZI).forEach(([brand, seriesMap]) =>
  Object.entries(seriesMap).forEach(([series, rows]) => addSeries(CAT_SUV, brand, series, rows)));

Object.entries(MINIVAN).forEach(([brand, seriesMap]) =>
  Object.entries(seriesMap).forEach(([series, rows]) => addSeries(CAT_VAN, brand, series, rows)));

/** Türkçe karakterleri sadeleştirip URL-dostu kimlik üretir. */
const slug = (s) => s.replace(/ı/g, 'i').replace(/İ/g, 'i').toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const make = (brand, series, variant, fuelType, avgConsumption, tankCapacity) =>
  Object.freeze({
    id: slug(`${brand} ${series} ${variant} ${fuelType}`), category: SERIES_CATEGORY.get(`${brand}|${series}`) || CAT_CAR,
    brand, series, variant, fuelType, avgConsumption, tankCapacity
  });

const LPG_FACTOR = 1.18;   // benzine göre LPG litre tüketim artışı

export const VEHICLES = Object.freeze(
  Object.entries(RAW).flatMap(([brand, seriesMap]) =>
    Object.entries(seriesMap).flatMap(([series, rows]) =>
      rows.flatMap(([variant, fuel, cons, tank, lpg]) => {
        const list = [make(brand, series, variant, fuel, cons, tank)];
        if (lpg === 'L') {
          list.push(make(brand, series, `${variant} (LPG Dönüşümlü)`, 'LPG', Math.round(cons * LPG_FACTOR * 10) / 10, tank));
        }
        return list;
      })
    )
  )
);

/* =====================================================================
   Sorgu yardımcıları
   ===================================================================== */
const byId = new Map(VEHICLES.map(v => [v.id, v]));

const brandCounts = new Map();
VEHICLES.forEach(v => brandCounts.set(v.brand, (brandCounts.get(v.brand) || 0) + 1));

/** Alfabetik (Türkçe) marka listesi */
export const getBrands = () => [...brandCounts.keys()].sort((a, b) => a.localeCompare(b, 'tr'));

/** Markadaki toplam model/motor kaydı sayısı */
export const getBrandCount = (brand) => brandCounts.get(brand) || 0;

/** Markanın serileri (veri dosyasındaki sıra korunur) */
export const getSeriesByBrand = (brand) => [...new Set(VEHICLES.filter(v => v.brand === brand).map(v => v.series))];

/** Bir serinin motor/yakıt varyantları */
export const getVariants = (brand, series) => VEHICLES.filter(v => v.brand === brand && v.series === series);

/** id ile tek araç (yoksa undefined) */
export const findVehicleById = (id) => byId.get(id);

/** Arama için metni sadeleştirir: küçük harf, aksansız, ı->i */
export const normalizeText = (s) => String(s).replace(/İ/g, 'i').replace(/ı/g, 'i').toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9.+ ]+/g, ' ');

// Arama metni: marka + seri + varyant + yakıt (+ eş anlamlılar)
const FUEL_ALIASES = { Benzin: 'benzin benzinli', Motorin: 'motorin dizel', LPG: 'lpg otogaz', Elektrik: 'elektrik ev' };
const haystacks = VEHICLES.map(v =>
  normalizeText(`${v.brand} ${v.series} ${v.variant} ${v.fuelType} ${FUEL_ALIASES[v.fuelType] || ''}`));

/**
 * Çok sözcüklü arama: her sözcük kayıt metninde geçmelidir ("egea 1.3", "passat tdi", "civic lpg").
 * Markanın/serinin başında eşleşenler öne alınır.
 */
export function searchVehicles(query, limit = 10) {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const hits = [];
  haystacks.forEach((h, i) => {
    if (tokens.every(t => h.includes(t))) hits.push({ v: VEHICLES[i], score: h.indexOf(tokens[0]) });
  });
  return hits.sort((a, b) => a.score - b.score).slice(0, limit).map(x => x.v);
}
