# Yol haritası

Son güncelleme: 30 Aralık 2026

**Şu an:** Pilot tamam. "Yüzer mi, Batar mı?" (F5) fizik öğretmenince onaylandı ve `main` dalında açık (29 Aralık 2026).
Dört fizik senaryosunun (F13, F24, F35, F16) hepsi onaylandı; senaryo aşaması bitti.
Devre Laboratuvarı (F13) da fizik öğretmenince onaylandı ve `main` dalında açık (29 Aralık 2026).
Elektriği Üret (F24) de fizik öğretmenince onaylandı ve `main` dalında açık (29 Aralık 2026).
Işık Elektron Söker mi? (F35) de fizik öğretmenince onaylandı ve `main` dalında açık (29 Aralık 2026).
Deprem ve Rezonans (F16) da fizik öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026). İlk sürümün beş fizik simülasyonu tamamlandı.
Beş kimya senaryosunun (K4, K14, K6, K21, K23) hepsi kimya öğretmenince onaylandı ve `main` dalında (30 Aralık 2026).
Titrasyon Ustası (K21) kimya öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
Dağda Çay Demlemek (K6) kimya öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
Kristal Bahçesi (K14) kimya öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
Molekül Atölyesi (K4) kimya öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
Çinko-Bakır Pili (K23) kimya öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
İlk sürümün beş kimya simülasyonu tamamlandı.
Beş biyoloji senaryosunun (B17, B4, B8, B26, B13) hepsi biyoloji öğretmenince onaylandı ve `main` dalında (30 Aralık 2026).
Kalbin Yolculuğu (B17) biyoloji öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
Zardan Geçiş (B4) biyoloji öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
Yaşayan Orman (B8) biyoloji öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
Dirençli Bakteriler (B26) biyoloji öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
Kol Nasıl Bükülür? (B13) biyoloji öğretmenince onaylandı ve `main` dalında açık (30 Aralık 2026).
İlk sürümün beş biyoloji simülasyonu da tamamlandı. **15 simülasyonun hepsi onaylandı ve sitede açık.**
**Sıradaki iş:** İkinci dalganın ilk iki senaryosu: Dalgadan Işığa (F31) ve İki Yönlü Tepkime (K19). Kodlama, öğretmen onayından sonradır.

## Aşama 0: Planlama

- [x] Fizik, kimya ve biyoloji yıllık planlarının incelenmesi
- [x] 89 simülasyonun seçilmesi ve puanlanması
- [x] İlk sürüm için 15 simülasyonun önerilmesi
- [x] Pilotun seçilmesi: "Yüzer mi, Batar mı?" (F5)
- [ ] Haritaların branş öğretmenlerince onaylanması
- [ ] Lisans kararı

## Aşama 1: Site iskeleti

- [x] React, TypeScript, Vite, Tailwind CSS ve shadcn/ui kurulumu
- [x] Karşılama sayfasının yeniden kurulması (`arsiv/eski-karsilama/NOTLAR.md`)
- [x] Sınıf > ders > simülasyon listesi > simülasyon sayfası yolu
- [x] İlk 15 simülasyonun listede görünmesi; hazır olmayanlar "Yakında"
- [x] Beş adımlı ortak simülasyon sayfası şablonu
- [x] Ücretsiz yayın adresi: https://itsomerfaruk.github.io/deneylab/
- [x] Proje sahibinin testi ve onayı

Bu aşamada simülasyonun kendisi kodlanmaz.

## Aşama 2: Pilot, "Yüzer mi, Batar mı?" (F5)

Kazanımlar: 9.3.5 ve 9.3.6. Konu derste 15-28 Mart 2027'de işleniyor.

- [x] Öğrenme senaryosu: görevler, tahmin soruları, değişkenler, geri bildirimler
- [x] Fizik öğretmeninin senaryo onayı
- [x] Fizik hesapları ve testleri (`src/moduller/f5/fizik.ts`, `benzetim.ts`)
- [x] Gerçekçi 3B sahne: su, cam kap, cisimler, dinamometre, taşan sıvı (görünümü proje sahibince onaylandı)
- [x] Sahnenin beş adımlı şablona bağlanması
- [x] Proje sahibinin denemesi
- [x] Fizik öğretmeninin bilimsel kontrolü (onay, proje sahibince iletildi)
- [ ] Gerçek öğrencilerle deneme; ön test ve son test
- [ ] Şablonun öğrenilenlere göre düzeltilmesi (ilk genişletme yapıldı; sınıf denemesinden sonra yeniden bakılacak)

## Aşama 3: İlk sürüm

- [x] "Kalbin Yolculuğu" (B17): gerçekçi insan modelinin ilk sınavı (yayında, onaylandı)
- [x] Fizik senaryoları: F13, F24, F35, F16
  - [x] F13 senaryosu ve öğretmen onayı
  - [x] F24, F35 ve F16 senaryoları ve öğretmen onayı
- [x] Devre Laboratuvarı (F13)
  - [x] Hesaplar ve testleri (`src/moduller/f13/fizik.ts`, `devre.ts`)
  - [x] Sahne ve proje sahibinin görünüm onayı (29 Aralık 2026)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] Proje sahibinin denemesi (29 Aralık 2026)
  - [x] Fizik öğretmeninin son kontrolü (onay, proje sahibince iletildi)
  - [x] `main` ile birleştirme
- [x] Elektriği Üret (F24)
  - [x] Hesaplar ve testleri (`src/moduller/f24/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: alan kutusu, mıknatıs ve bobin, elle çevrilen üreteç, transformatör (`src/moduller/f24/sahne/`)
  - [x] Proje sahibinin görünüm onayı (29 Aralık 2026)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] Proje sahibinin onayı (29 Aralık 2026)
  - [x] Fizik öğretmeninin son kontrolü (onay, proje sahibince iletildi)
  - [x] `main` ile birleştirme
- [x] Işık Elektron Söker mi? (F35)
  - [x] Hesaplar ve testleri (`src/moduller/f35/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: fotosel, ışık kaynağı, gerilim kaynağı, nanoampermetre, voltmetre (`src/moduller/f35/sahne/`)
  - [x] Proje sahibinin görünüm onayı (29 Aralık 2026)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] Proje sahibinin onayı (29 Aralık 2026)
  - [x] Fizik öğretmeninin son kontrolü (onay, proje sahibince iletildi)
  - [x] `main` ile birleştirme
- [x] Deprem ve Rezonans (F16)
  - [x] Hesaplar ve testleri (`src/moduller/f16/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: sarsma tablası, üç bina modeli, izolatör, sönümleyici, konum algılayıcı, yer kesiti, kurgu harita (`src/moduller/f16/sahne/`)
  - [x] Proje sahibinin görünüm onayı (30 Aralık 2026)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Fizik öğretmeninin son kontrolü (onay, proje sahibince iletildi)
  - [x] `main` ile birleştirme
- [x] Kimya senaryoları: K4, K14, K6, K21, K23
  - [x] K4 senaryosu yazıldı
  - [x] K4'ün biçim ve düzeyine proje sahibinin onayı
  - [x] K14, K6, K21 ve K23 senaryoları
  - [x] Öğretmen için Word dosyaları
  - [x] Kimya öğretmeninin onayı (30 Aralık 2026, proje sahibince iletildi)
- [x] Kimya senaryolarının `main` ile birleştirilmesi (30 Aralık 2026, proje sahibinin onayıyla)
- [x] Titrasyon Ustası (K21): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/k21/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: büret, erlenmayer, manyetik karıştırıcı, pH metre, iletkenlik ölçer (`src/moduller/k21/sahne/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 22'deki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Kimya öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Dağda Çay Demlemek (K6): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/k6/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: cam çaydanlık ve ocak, basınçölçerli kapalı şişe, vakum fanusu, düdüklü tencere, çay bardakları, kıyı-yayla-dağ kampı manzarası (`src/moduller/k6/sahne/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 22'deki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Kimya öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Kristal Bahçesi (K14): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/k14/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: 400 mL beher, ısıtıcılı karıştırıcı, terazi, süzme takımı, iletkenlik lambası, kristaller, basınçölçerli 1 L PET şişe (`src/moduller/k14/sahne/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 22'deki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Kimya öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Molekül Atölyesi (K4): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/k4/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: döndürülen molekül modelleri, ortaklanmamış çiftler ve açı yayı, orbitaller, altın kaplı levhalı cam gaz hücresi, sığaölçer, gaz tüpleri (`src/moduller/k4/sahne/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 22'deki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Kimya öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Çinko-Bakır Pili (K23): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/k23/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: dört beherde tepkimeler, iki yarı hücreli pil, U tuz köprüsü, maşalı kablolar, voltmetre, ampermetre ve direnç, aşınan çinko ile kalınlaşan bakır levha (`src/moduller/k23/sahne/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 22'deki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Kimya öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Biyoloji senaryoları: B17, B4, B8, B26, B13
  - [x] B17 senaryosu ve onay dosyası
  - [x] B4 senaryosu ve onay dosyası
  - [x] B8 senaryosu ve onay dosyası
  - [x] B26 senaryosu ve onay dosyası
  - [x] B13 senaryosu ve onay dosyası
  - [x] Biyoloji öğretmeninin onayı (30 Aralık 2026, proje sahibince iletildi); istenen düzeltmeler işlendi
  - [x] `main` ile birleştirme (30 Aralık 2026)
- [x] Kalbin Yolculuğu (B17): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/b17/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: yarı saydam gövde, atan kalp ve kesiti, akciğerler, damarlar, kılcal damar ve lenf (`src/moduller/b17/sahne/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 30'daki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Biyoloji öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Zardan Geçiş (B4): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/b4/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: zarlı cam kap, hücre zarının yakını, mikroskopta alyuvar ve soğan zarı, patates deneyi (`src/moduller/b4/sahne/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 30'daki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Biyoloji öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Yaşayan Orman (B8): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/b8/fizik.ts`, `benzetim.ts`)
  - [x] 3B sahne: karma orman yamacı, kızılgeyikler, kurtlar, bitki örtüsü (`src/moduller/b8/sahne/`); ilişki ve fotokapan görüntüleri (`src/moduller/b8/kareler/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 30'daki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Biyoloji öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Dirençli Bakteriler (B26): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/b26/fizik.ts`, `benzetim.ts`, `bakteriler.ts`)
  - [x] 3B sahne: kapaklı kaplar, koloniler, kadife damgayla kopyalama (`src/moduller/b26/sahne/`); mikroskop alanı (`MikroskopTuvali.tsx`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 30'daki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Biyoloji öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] Kol Nasıl Bükülür? (B13): yayında, onaylandı
  - [x] Hesaplar ve testleri (`src/moduller/b13/fizik.ts`, `benzetim.ts`, `egri.ts`)
  - [x] 3B sahne: anatomi modelinden kol, masada ve dik duruşta; kastan sarkomere beş düzey (`src/moduller/b13/sahne/`)
  - [x] Görünümün üç ekran boyutunda denetlenmesi (yapay zekâ; `docs/PROJE.md` bölüm 30'daki istisna)
  - [x] Görevlerin şablona bağlanması; üç ekran boyutunda baştan sona otomatik deneme
  - [x] `main` ile birleştirme (30 Aralık 2026)
  - [x] Proje sahibinin onayı (30 Aralık 2026)
  - [x] Biyoloji öğretmeninin son kontrolü (onay, proje sahibince iletildi)
- [x] İlk sürümün 15 simülasyonu (`ilkSurumSirasi` dolu olanlar) bitti (30 Aralık 2026)

## Aşama 4: Büyüme

- [ ] İkinci dalga: "Dalgadan Işığa" (F31) ve "İki Yönlü Tepkime" (K19) ile başlar
  - [ ] F31 senaryosu ve onay dosyası
  - [ ] K19 senaryosu ve onay dosyası
  - [ ] Fizik ve kimya öğretmenlerinin senaryo onayı
- [ ] 12. sınıf yeni programa geçince: hücre bölünmesi ve Mendel kalıtımı simülasyonları

## Bir simülasyon ne zaman biter?

- [ ] Kazanım kodlarını karşılıyor
- [ ] Hedef yanılgıya özel geri bildirim veriyor
- [ ] Hesapları otomatik testten geçiyor
- [ ] Görüntüsü gerçeğine benziyor, model olan yerler belirtilmiş
- [ ] Telefonda, bilgisayarda ve akıllı tahtada denendi
- [ ] Klavyeyle kullanılabiliyor
- [ ] Branş öğretmeni onayladı
