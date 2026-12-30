# Kimya simülasyonları için prompt

**Durum:** Kullanıldı; beş simülasyon da bitti ve onaylandı (30 Aralık 2026). Aşağısı kayıt olarak durur.

Beşi tek sohbette, sırayla yapılır. Aynı anda beş sohbet açılmaz: ortak parçalar ve aynı dosyalar değiştiği için birbirini bozar.
Ortak kurallar `docs/PROJE.md` bölüm 22'dedir.

## Prompt

```text
DEPO: https://github.com/itsomerfaruk/deneylab
Yazma izniyle ekle, ana daldan başla. CLAUDE.md'yi baştan sona oku ve okuma sırasını izle. docs/PROJE.md bölüm 5, 6, 12, 14, 21 ve 22'ye uy. Her simülasyonun sahne ve dikkat notları docs/promptlar/kimya.md içinde.

GÖREV: Beş kimya simülasyonunu bu sırayla, teker teker bitir: K21, K6, K14, K4, K23. Senaryoları onaylı: docs/senaryolar/. Metinleri ve sayıları oradan aynen al. Her biri F13, F24, F35 ve F16 gibi tam bitmiş olsun: 3B sahne, beş adım, bütün görevler, tablolar ve grafikler, testler, belgeler; sitede açık.

BEN UYUYORUM: Bana soru sorma, hiçbir aşamada onay için durma. Görünüm onayını da sana bırakıyorum: Sahneyi 390, 1440 ve 1920 pikselde aç, ekran görüntüsüne bakıp kendin eleştir; gerçeğine benzemiyorsa yeniden yap. Kararları kendin ver, sonunda bildir.

HER SİMÜLASYONDA:
1) Kendi dalında çalış (k21, k6, k14, k4, k23), sık sık depoya gönder. Buna izin veriyorum.
2) npm test, npm run build, test:modul ve test:site geçsin. Ortak kod değiştiyse açık fizik simülasyonlarını da dene.
3) Hepsi geçerse belgeleri güncelle, ana dalla birleştir ve sonrakine geç. Birleştirmeye ve sitede yayımlamaya izin veriyorum.
4) Bir deneme geçmiyorsa o simülasyonu birleştirme. Dalında bırak, nedenini yol haritasına yaz, sonrakine geç.
5) Sonraki simülasyonu bitirince önceki birleştirmenin GitHub denetimine bak; sorun varsa düzelt.

KAYIT: Kimya öğretmeni bitmiş simülasyonları henüz görmedi. Belgelere "öğretmenin son kontrolü bekleniyor" yaz, onaylandı yazma.

SONUNDA: Kısa bir rapor ver: bitenler, kalanlar, verdiğin kararlar, her simülasyon için en fazla 5 maddelik test listesi. Yarıda kalırsan "devam et" dediğimde yol haritasına bakıp kaldığın yerden sürdür. Kod yazmıyorum, sade Türkçeyle anlat.
```

## Simülasyon notları

### K21: Titrasyon Ustası (11. sınıf)

- **Sahne:** 50 mL'lik büret (statif ve kıskaçla), 250 mL erlenmayer, manyetik karıştırıcı, pH metre ve iletkenlik ölçer. Damla düşerken görünsün; pembe renk önce damlanın düştüğü yerde belirip kaybolsun, dönüm noktasında kalsın. Büret çizgileri gerçek hacmi göstersin.
- **Ortak parçalar:** Kimyanın ilk simülasyonu bu. "Kapta / Taneciklerde / Denklemde" görünümü, tanım kartı ve kart sıralama burada ortak parça olarak yapılsın; öteki kimya simülasyonları da kullanacak.
- **Dikkat:** İyon sayaçları, pH, iletkenlik ve renk aynı hesaptan gelsin. Eş değerlik noktası (25,00 mL) ile rengin döndüğü damla (25,05 mL) karışmasın. Hızlı akıtıp noktayı kaçıran öğrenci yeniden başlayabilsin.

### K6: Dağda Çay Demlemek (9. sınıf)

- **Sahne:** Cam çaydanlık ve ocak, basınçölçerli kapalı şişe, vakum fanusu, düdüklü tencere, termometre ve barometre. Arka plan yüksekliğe göre değişsin (kıyı, yayla, dağ kampı); yer adı olmasın. Isınan suda önce küçük kabarcıklar, kaynarken suyun her yerinde büyük kabarcıklar görünsün.
- **Ortak parçalar:** K21'de yapılan üç görünümü ve kart sıralamayı kullan.
- **Dikkat:** Kaynama, buhar basıncı dış basınca eşit olunca başlasın. Ocak gücü iki katına çıkınca sıcaklık değil, buharlaşma artsın. Kabarcığın içi hava değil su buharı; tanecik görünümünde H₂O molekülleri parçalanmasın. Vakumda ısıtma olmasın.

### K14: Kristal Bahçesi (10. sınıf)

- **Sahne:** 400 mL beher, ısıtıcılı karıştırıcı, terazi, süzme takımı, iletkenlik ölçer, basınçölçerli 1 L PET şişe. Kristaller gerçeğine benzesin: KNO₃ iğne ve çubuk, sodyum asetat atılan kristalden yayılan iğne demetleri. Kapak açılınca kabarcıklar şişenin içinden yükselsin.
- **Ortak parçalar:** K21'de yapılan üç görünümü ve tanım kartını kullan. Çözeltileri kutulara ayırma ortak parça olsun; K4 de kullanacak.
- **Dikkat:** Denklemdeki ok kapta olana göre değişsin: çözünürken ve kristalleşirken tek yönlü, doymuşken çift yönlü (⇌). Doymuş çözeltide iyon ayrılması ve katılması sürsün, kristalin kütlesi değişmesin. Karıştırmak ve ezmek yalnızca hızı değiştirsin.

### K4: Molekül Atölyesi (9 ve 12. sınıf)

- **Sahne:** Döndürülebilen üç boyutlu molekül modelleri, Lewis yapısı kurma tezgâhı, iki metal levhalı cam gaz hücresi ve sığaölçer. 12. sınıfta orbitaller, hibritleşme, σ ve π bağları. Bağ açıları gerçek değerde olsun; bağ dipolü oklarının uçlarında δ⁺ ve δ⁻ yazsın.
- **Ortak parçalar:** K21'deki tanım kartını ve K14'teki kutulara ayırmayı kullan. Bu simülasyonda denklem yerine "Simgede" görünümü var.
- **Dikkat:** Önce şablona sınıfa göre görev ve ayrı ilerleme kaydı ekle; açık simülasyonlar bozulmasın. 12. sınıfta aktarma soruları isteğe bağlı olsun. Polar moleküller alanda yönelsin, apolar olanlar yönelmesin; yönelmenin büyütüldüğü ekranda yazsın. Üç boyutlu görüntü açılmasa da yapı kurulabilsin.

### K23: Çinko-Bakır Pili (12. sınıf)

- **Sahne:** İki beher, metal levhalar, U biçimli tuz köprüsü, kablolar, voltmetre ve miliampermetre. CuSO₄ mavi, FeSO₄ açık yeşil, ötekiler renksiz. Pil çalıştıkça çinko levha aşınsın, bakır levhada kızıl kaplama kalınlaşsın, mavi renk açılsın.
- **Ortak parçalar:** K21'deki üç görünümü ve kart sıralamayı, F13'teki kablo ve ölçü aletlerini kullan.
- **Dikkat:** Elektronlar yalnızca telde, iyonlar yalnızca çözeltide ve tuz köprüsünde ilerlesin; anyon anoda, katyon katoda gitsin. Köprü çıkınca akım sıfır olsun. Zn/Cu dışındaki pillerde anot ile katot levhanın yerine göre değil, potansiyele göre belirlensin. Hızlandırılmış zamanda kütle, derişim ve gerilim birlikte değişsin.
