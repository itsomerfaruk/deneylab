# Yol haritası

Son güncelleme: 29 Aralık 2026

**Şu an:** Aşama 1 proje sahibince onaylandı (29 Aralık 2026) ve `main` dalında. Yayın adresinin açılması bekleniyor.
**Sıradaki iş:** "Yüzer mi, Batar mı?" (F5) baştan sona çalışıyor (`f5` dalı, `/f5-onizleme`). Proje sahibinin gerçek cihaz
denemesi ve fizik öğretmeninin bilimsel kontrolü bekleniyor. İkisi de tamam olunca durum "yayinda" yapılır ve `main` ile birleştirilir.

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
- [ ] Ücretsiz yayın adresi (hazırlandı; bir kez açılması gerekiyor, bkz. `docs/PROJE.md` bölüm 11)
- [x] Proje sahibinin testi ve onayı

Bu aşamada simülasyonun kendisi kodlanmaz.

## Aşama 2: Pilot, "Yüzer mi, Batar mı?" (F5)

Kazanımlar: 9.3.5 ve 9.3.6. Konu derste 15-28 Mart 2027'de işleniyor.

- [x] Öğrenme senaryosu: görevler, tahmin soruları, değişkenler, geri bildirimler
- [ ] Fizik öğretmeninin senaryo onayı
- [x] Fizik hesapları ve testleri (`src/moduller/f5/fizik.ts`, `benzetim.ts`)
- [x] Gerçekçi 3B sahne: su, cam kap, cisimler, dinamometre, taşan sıvı (görünümü proje sahibince onaylandı)
- [x] Sahnenin beş adımlı şablona bağlanması (`/f5-onizleme`)
- [ ] Proje sahibinin gerçek telefonda ve akıllı tahtada denemesi
- [ ] Fizik öğretmeninin bilimsel kontrolü
- [ ] Gerçek öğrencilerle deneme; ön test ve son test
- [ ] Şablonun öğrenilenlere göre düzeltilmesi (ilk genişletme yapıldı; sınıf denemesinden sonra yeniden bakılacak)

## Aşama 3: İlk sürüm

- [ ] "Kalbin Yolculuğu" (B17): gerçekçi insan modelinin ilk sınavı
- [ ] Kalan 13 simülasyon. Liste `veri/simulasyonlar.json` içinde, `ilkSurumSirasi` dolu olanlar

## Aşama 4: Büyüme

- [ ] İkinci dalga: "Dalgadan Işığa" (F31) ve "İki Yönlü Tepkime" (K19) ile başlar
- [ ] 12. sınıf yeni programa geçince: hücre bölünmesi ve Mendel kalıtımı simülasyonları

## Bir simülasyon ne zaman biter?

- [ ] Kazanım kodlarını karşılıyor
- [ ] Hedef yanılgıya özel geri bildirim veriyor
- [ ] Hesapları otomatik testten geçiyor
- [ ] Görüntüsü gerçeğine benziyor, model olan yerler belirtilmiş
- [ ] Telefonda, bilgisayarda ve akıllı tahtada denendi
- [ ] Klavyeyle kullanılabiliyor
- [ ] Branş öğretmeni onayladı
