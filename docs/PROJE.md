# DeneyLab: kararlar ve kurallar

Son güncelleme: 30 Aralık 2026

Projenin bütün kararları buradadır; her karar değiştiğinde güncellenir. Yapılacak işler ve ilerleme
için `docs/YOL-HARITASI.md` dosyasına bakın.

## 1. Amaç

Lise (9-12. sınıf) Fizik, Kimya ve Biyoloji için ücretsiz, açık kaynak, web tabanlı bir öğrenme sitesi.
Hedef kitle, laboratuvara erişemeyen veya soyut konularda zorlanan öğrenciler. Öğretmenler aynı sayfayı
akıllı tahtada kullanabilir.

Yarışma veya ticari ürün değildir; bireysel bir iyilik projesidir. Proje sahibi bilişim teknolojileri
öğretmenidir, branş öğretmenleri projeyi destekler.

## 2. Roller

- **Claude:** konu analizi, senaryo, tasarım, kodun tamamı, hata düzeltme
- **Proje sahibi:** kararlar ve test. Kod yazmaz.
- **Branş öğretmenleri:** her modülün bilimsel doğruluğunu yayından önce onaylar

## 3. Proje sahibinin kesin istekleri

1. Simülasyonlar olabildiğince **gerçekçi ve görsel olarak mükemmel** olacak. Kas, kalp, insan, cam, su
   gerçeğine benzemeli. Bu kural bütün derslerde geçerlidir.
2. Simülasyonlar **kazanımlara göre** yapılacak.
3. Tailwind CSS ve shadcn/ui kullanılacak.
4. Site internet tabanlı olacak. Çevrimdışı çalışma şartı yok.
5. Açık kaynak ve herkese ücretsiz olacak.

## 4. Teknik kararlar (öneri, itiraz gelmedi)

- React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- 3B için React Three Fiber (three.js); gerektiğinde SVG veya Canvas
- Telefon, bilgisayar ve akıllı tahta; cihaza göre görüntü kalitesi ayarı
- İlk sürümde üyelik yok, kişisel veri toplanmaz; ilerleme öğrencinin tarayıcısında kalır
- Yazı tipleri ve kütüphaneler sitenin içinden sunulur, dış adresten çağrılmaz
- Kod GitHub'da, yayın ücretsiz barındırmada
- Lisans önerisi: kod MIT, ders içeriği CC BY-SA
- Fizik ve kimya hesapları arayüzden ayrı dosyalarda durur ve otomatik testle denetlenir

Açık lisanslı görsel kaynaklar:

- İnsan anatomisi: Z-Anatomy (CC BY-SA 4.0)
- Organ modelleri: HuBMAP 3D Reference Object Library (CC BY 4.0)
- Doku ve ışık: Poly Haven (CC0)

Hazır modeller hareketsizdir; kasılma, atış ve akış gibi hareketler kodla eklenir.

## 5. Her modülün öğrenme akışı

1. Yanılgıyı ortaya çıkaran soru
2. Tahmin
3. Adım adım rehberli deney
4. Neden-sonuç açıklaması; yanlış yanıtta o yanılgıya özel geri bildirim
5. Bilgiyi yeni bir duruma aktarma

Konu anlatımı deneyden **sonra**, öğrencinin gözlemine dayanarak verilir. Önce kısa bir ön bilgi
hatırlatması olabilir, ama deneyin sonucu baştan söylenmez.

## 6. İçerik kuralları

- Model olan her görüntüde "Bu bir modeldir; renkler ve boyutlar temsilîdir" yazar.
- **Kimya:** kapta görünen, taneciklerde olan ve denklemde yazan birlikte gösterilir. Tehlikeli maddede
  gözlük, eldiven ve "Bunu evde denemeyin" uyarısı bulunur.
- **Biyoloji:** kanlı veya ameliyat görüntüsü yok. Teşhis veya tedavi önerisi yok.
- **Deprem:** yıkım veya yaralanma sahnesi yok. Sonuç gerçek bir binanın güvenliği hakkında bilgi vermez.
- Uydurma kullanıcı sayısı, puan veya yorum kullanılmaz.
- Yayın ölçütü: "Öğrenci bunu görünce gerçeğini tanır mı?"

## 7. Simülasyon haritaları

Toplam 89 simülasyon, 328 kazanımın 246'sı. Seçimler taslaktır, zümre onayı bekler.

- Fizik (35): `docs/haritalar/fizik.md`
- Kimya (28): `docs/haritalar/kimya.md`
- Biyoloji (26): `docs/haritalar/biyoloji.md`
- Hepsi tek veri dosyasında: `veri/simulasyonlar.json`

Numaraların başındaki harf dersi gösterir: F fizik, K kimya, B biyoloji. Fizik haritasında harf yazmaz;
oradaki 5 numara, burada F5'tir.

### İlk sürüm için önerilen 15 simülasyon

| Ders | No | Simülasyon | Sınıf | Kod | Derste işlendiği tarih |
|---|---|---|---|---|---|
| Fizik | F5 | Yüzer mi, Batar mı? | 9 | 9.3.5, 9.3.6 | 15-28 Mart |
| Fizik | F13 | Devre Laboratuvarı | 10 | 10.3.3-10.3.5 | 15 Şubat-4 Nisan |
| Fizik | F24 | Elektriği Üret | 11 | 11.2.10-11.2.13 | 22 Mart-18 Nisan |
| Fizik | F35 | Işık Elektron Söker mi? | 12 | 12.5.3.1-12.5.3.6 | 3-16 Mayıs |
| Fizik | F16 | Deprem ve Rezonans | 10 | 10.4.6, 10.4.7 | 31 Mayıs-13 Haziran |
| Kimya | K21 | Titrasyon Ustası | 11 | 11.2.10, 11.2.11 | 22 Mart-18 Nisan |
| Kimya | K6 | Dağda Çay Demlemek | 9 | 9.2.9, 9.2.10 | 22 Mart-18 Nisan |
| Kimya | K14 | Kristal Bahçesi | 10 | 10.2.4-10.2.6 | 1 Mart-11 Nisan |
| Kimya | K4 | Molekül Atölyesi | 9, 12 | 9.2.4, 9.2.5; 12.2.4.1, 12.2.5.1, 12.2.5.2 | 14 Şubat'ta bitiyor |
| Kimya | K23 | Çinko-Bakır Pili | 12 | 12.1.1.1, 12.1.1.2, 12.1.2.1, 12.1.3.1, 12.1.4.1 | Bu yıl işlendi |
| Biyoloji | B17 | Kalbin Yolculuğu | 11 | 11.2.6 | 19 Nisan-2 Mayıs |
| Biyoloji | B4 | Zardan Geçiş | 9 | 9.2.2, 9.2.3 | 5 Nisan-2 Mayıs |
| Biyoloji | B8 | Yaşayan Orman | 10 | 10.2.1-10.2.3 | 8 Şubat-11 Nisan |
| Biyoloji | B26 | Dirençli Bakteriler | 12 | 12.4.1.1 | 31 Mayıs-13 Haziran |
| Biyoloji | B13 | Kol Nasıl Bükülür? | 11 | 11.1.9, 11.1.10 | 3 Ocak'ta bitiyor |

**Pilot (karar verildi, 29 Aralık 2026):** "Yüzer mi, Batar mı?" (F5, 9. sınıf). Sırada: "Devre Laboratuvarı" (F13); konusu 15 Şubat'ta başlıyor.

### Müfredat uyarısı

2026-2027'de 9, 10 ve 11. sınıflar Türkiye Yüzyılı Maarif Modeli'ni, 12. sınıflar önceki programı izliyor.
12. sınıf içeriği yeni programa geçince büyük ölçüde değişecek; haritalarda her 12. sınıf simülasyonunun
yeni karşılığı yazılıdır.

## 8. Karşılama sayfası

Yeni sayfa React ile sıfırdan kurulur. Eski sayfanın düzeni, renkleri ve yazı tipleri korunur; içeriği
yenilenir.

- Eski sayfa: `arsiv/eski-karsilama/index.html` (yalnızca tasarım örneği, değiştirilmez, yayımlanmaz)
- Korunacaklar, kaldırılacaklar, düzeltmeler ve doğru konular: `arsiv/eski-karsilama/NOTLAR.md`

## 9. Açık sorular


- "DeneyLab" adı ve deneylab.com alan adı proje sahibine mi ait?
- Lisans önerisi (kod MIT, içerik CC BY-SA) onaylanıyor mu? Onaylanınca LICENSE dosyası eklenir.

## 10. Sıradaki adımlar

`docs/YOL-HARITASI.md` dosyasında.

## 11. Aşama 1'de alınan kararlar (29 Aralık 2026)

- **Adresler:** `/sinif/9`, `/sinif/9/fizik`, `/sinif/9/fizik/f5`. İki sınıfta işlenen simülasyon iki listede de görünür.
- **Hazır olmayan simülasyon:** "Yakında" rozetiyle listelenir. Tıklanınca boş sayfa değil tanıtım sayfası açılır:
  yanılgısı soru olarak sorulur. Üç yanıt (Doğru, Yanlış, Emin değilim) üç ayrı karşılık verir: öğrenciye yanılıp
  yanılmadığı söylenir, **nedeni söylenmez**; neden deneyin işidir. Metinler `src/veri/dusunceler.ts` içindedir ve
  öğretmen onayı bekler. Yanıt kaydedilmez.
- **"Açık" olma koşulu:** `durum` alanı `yayinda` olmalı ve `src/moduller/index.ts` içinde modülü bulunmalıdır.
  İkisi uyuşmazsa testler hata verir.
- **Tahmin kilidi:** Öğrenci deneye geçince sorudaki yanıtı ve tahmini değişmez. 4. adımda tahminine özel geri bildirim alır.
- **Adım sırası:** Bir adım bitmeden sonraki açılmaz. İlerleme yalnızca öğrencinin tarayıcısında kalır.
- **Akıllı tahta:** 1800 pikselden geniş ekranda yazı, düğme ve boşluklar birlikte büyür.
- **Giriş görseli:** Kap, gerçek 600 mL'lik beher oranlarındadır (9 × 12 cm); ölçek çizgileri hacimden hesaplanır, su
  400 mL'dir. Cisimler suyun üstünde asılıdır; sonuç gösterilmez. Görseller kodla üretilir (`docs/KAYNAKLAR.md`).
- **Şablon önizlemesi:** `/sablon` adresindedir, örnek metin içerir, menülerde yer almaz ve arama motorlarına kapalıdır.
- **Sayfalar önceden HTML olarak yazılır:** JavaScript kapalıyken de okunur; her sayfa kendi adresiyle doğrudan açılır.
- **Yayın:** GitHub Pages, https://itsomerfaruk.github.io/deneylab/ (29 Aralık 2026'da açıldı). Depo ayarlarında bir kez `Settings > Pages > Source: GitHub Actions` seçilir. Sonrasında
  `main` dalına giren her değişiklik önce denenir, sonra yayımlanır.

## 12. Simülasyon yaparken uyulacak çalışma biçimi (29 Aralık 2026)

- **Her simülasyon ayrı sohbette ve ayrı dalda** (örneğin `f5`) yapılır. Proje sahibi onaylayınca `main` ile birleştirilir.
- **Sıra:** Önce yalnızca pilot (F5) baştan sona bitirilir: senaryo, öğretmen onayı, simülasyon, proje sahibinin testi,
  öğretmenin bilimsel kontrolü, yayın. Pilotun senaryosu ve simülasyonu aynı sohbette yapılır.
- **Pilottan sonra:** İlk sürümdeki simülasyonların senaryoları ders ders toplu hazırlanır (ders başına bir sohbet) ve
  öğretmene birlikte sunulur. Simülasyonlar yine teker teker, her biri kendi sohbetinde yapılır ve onaylanır.
- **Senaryo dosyası:** `docs/senaryolar/<numara>.md`. İçinde beş adımın metinleri, seçenekler, her yanlışa özel geri
  bildirim, görevler, değiştirilebilen değerler ve aralıkları, kullanılan formüller ve sabitler (kaynağıyla), modelin
  sadeleştirdiği noktalar ve öğretmen kontrol listesi bulunur.
- **Gerçek ölçüler:** Kap, alet ve cisimler gerçek boyutlarından modellenir; ölçü çizgileri hacimden hesaplanır.
  İlk giriş görselindeki geniş kap doğru çizildiği halde "esnetilmiş" gibi göründü; tanınan bir laboratuvar kabı seçilir.
- **Her yanıtın kendi bildirimi olur.** Renkle birlikte simge ve başlık da değişir. Bildirim, dokunulan yerin yanında ve
  ekranda görünür olmalıdır.
- **Cam ve su:** Yüzey yönleri ters olursa kenarlar kararır. Cam ile su arasındaki yüzeyde kırılma indislerinin oranı kullanılır.
- **Deneme bağlantısı:** `npm run build:deneme` çıktısı, proje sahibinin aynı özel bağlantısında güncellenir.

## 13. F5 senaryosunda alınan kararlar (29 Aralık 2026)

Fizik öğretmeni 29 Aralık 2026'da onayladı; F5 yayında. Ayrıntı: `docs/senaryolar/f5.md`.

- **Kap:** 1000 mL uzun biçim beher (9,5 × 18 cm), 900 mL düzeyinde taşma borusu. Derinlik deneyi için kısa beher yetmiyor.
- **Cisimler:** Kütle veya hacim sırası sonucu ele vermeyecek biçimde seçildi. Tahminde aynı malzemeden iki kapalı kutu var.
- **Hesap düzeyi:** Program orantısal ilişkiyle sınırlı. Bağıntı sözle verilir, isteyen öğrenci matematiksel modeli açar.
- **Seçime anında karşılık:** 1. ve 2. adımda sonuç söylenmez; doğru veya yanlış bilgisi 4. adımda, deneyin sayılarıyla verilir.
- **Şablona eklenenler:** soru yanıtına karşılık ve geri bildirim, birden fazla tahmin ve aktarma sorusu, görev paneli, hipotez,
  görev sonunda denetlenen soru, modülün kendi verisi, isteğe bağlı matematiksel model. Beş adım değişmedi. Görevler sırayla
  açılır; biten görev yeniden açılabilir. Telefonda sahne, görev okunurken ekranda kalır.
- **Öğretmen incelemesi (29 Aralık 2026):** Su düzeyleri göreve göre ayrıldı (700 / 900 mL), kütle-ağırlık dili düzeltildi, gemi
  sorusuna "hava kaldırır" yanılgısı eklendi. İki öneri kaynakla uyuşmadığı için uygulanmadı: MEB 2024 ve 2026 programları bu
  ünitede "özkütle" değil "yoğunluk" der; 1000 mL uzun beherin gerçek çapı 8,5 değil 9,5 cm'dir.
- **3B sahne:** Hesap (`fizik.ts`), hareket (`benzetim.ts`) ve çizim (`sahne/`) ayrıdır. Cam ve sıvıda ışığın kırılması gerçek
  indislerle hesaplanır; bu yüzden sıvının içindeki cisim, gerçekte olduğu gibi yatayda geniş görünür. Sahne yalnızca hareket
  varken çizilir. Üç kalite düzeyi vardır; akıcılık düşerse kalite kendiliğinden iner.
- **Toplama kabı:** 150 mL beher (6 × 8 cm). 250 mL'lik kap terazinin üstünde taşma borusuna sığmıyor.
- **Karşılama sayfası:** Öne çıkan kartta önce açık simülasyon gösterilir ve tek düğmeyle açılır. "Sıradaki" satırı, durumu
  "planlandı" ile "yayında" arasındaki ilk kaydı yazar. Listelerde açık simülasyonlar en üsttedir.
- **Metinler tek kaynaktan:** `icerik.test.ts`, ekrandaki her metni `docs/senaryolar/f5.md` ile karşılaştırır. Senaryo değişirse
  ikisi birlikte değiştirilir.
- **Baştan sona deneme:** `araclar/yuruyus/f5.mjs` simülasyonu üç ekran boyutunda bir öğrenci gibi yürür.
- **Yanlış sırada ölçüm:** Cisim daha az batırılacaksa önce havaya çıkar, kap yeniden dolar, terazi sıfırlanır; böylece tablo
  her zaman doğru kalır.

## 14. Pilottan öğrenilenler: sonraki simülasyonlarda uy

- **Öğretmenden gelen düzeltme de kaynağından denetlenir.** Doğru olan uygulanır; uygulanmayan, nedeniyle birlikte bildirilir.
- **Terimler programdaki gibi yazılır.** Kazanım metni, yılı ve sayfası MEB'in güncel program dosyasından alınır.
- **Cisim ve değer seçimi yanlış bir kurala kapı açmamalı.** Örnek: F5'te ne "ağır batar" ne "ağır yüzer" ne "büyük yüzer" tutar.
- **Senaryoda her görevin başlangıç durumu yazılır** (örneğin kaptaki su düzeyi). Kütle ile ağırlık gibi yakın kavramlar ayrılır.
- **Word dosyasında bütün soru kökleri ve doğru yanıtlar görünür;** birleştirilmiş tablo hücresi kullanılmaz.
- **Kod düzeni:** `fizik.ts` (hesap), `benzetim.ts` (zaman içindeki hareket), `sahne/` (çizim), `icerik.ts` (metin), `veri.ts`
  (toplanan veri ve bitiş koşulları), `lab.tsx` (denetim), `paneller.tsx` (görev düğmeleri ve tablolar).
- **Önce sahne, sonra ders akışı.** Görünüm onayı alınmadan görevler bağlanmaz.
- **3B görüntü açılmasa da ders yürür:** ölçümler düğme ve tabloyla yapılabilir.
- **Baştan sona yürüyen test** her simülasyon için yazılır; telefonda yana taşma en çok tablolarda çıkar.
  Dosyası `araclar/yuruyus/<numara>.mjs`; `yol`, `yuru`, `sahneyeGit` ve isteğe bağlı `ucBoyut` dışa aktarır.
- **Deneme süresi simülasyon sayısıyla büyümez.** Ekran kartı olmayan makinede 3B çok yavaştır. Bu yüzden ders akışı 3B'siz ve
  hızlandırılmış yürünür, 3B sahne kısa bir denemeyle ayrıca bakılır (F5: 9 dakika yerine 1 dakika). GitHub'da site ve
  simülasyonlar aynı anda denenir; yalnızca değişen simülasyon, ortak kod değiştiyse hepsi denenir.
- **Öğrencinin sırayı bozması beklenir.** Düzenek kendini yeniden hazırlar; tabloya yanlış ölçüm girmez.

## 15. F13 senaryosunda alınan kararlar (29 Aralık 2026)

Fizik öğretmeni 29 Aralık 2026'da onayladı. Ayrıntı: `docs/senaryolar/f13.md`.

- **Ampul yerine direnç:** Ampulün direnci ısındıkça değişir, Ohm Yasası'nı bulduran deneyi bozar. Program da direnç kullanıyor.
- **Üreteç:** Görev 1-4'te ayarlı güç kaynağı (en çok 6 V), Görev 5'te özdeş AA piller. İç direnç ve elektromotor kuvvet yok (program sınırı).
- **Terim:** "Potansiyel fark (gerilim)" ile başlanır, "potansiyel fark" ile sürdürülür.
- **Serbest kablolama yok:** Öğrenci parçanın yerini seçer, kablo kendiliğinden bağlanır; telefonda da kurulabilsin diye.
- **Süre:** İlk öğretimde üç ders saati önerilir; 40 dakikalık akış tekrar dersi içindir.
- **Şablonda eksik:** ortak grafik parçası, devre şeması, hipotez sorusunun kökünün ölçümden önce görünmesi, öğretmenin istediği
  görevi doğrudan açabileceği bir yol.

## 16. F24, F35 ve F16 senaryolarında alınan kararlar (29 Aralık 2026)

Üçü de 29 Aralık 2026'da onaylandı (onay proje sahibince iletildi). Onaylı metinler depodadır. Ayrıntı: `docs/senaryolar/f24.md`, `f35.md`, `f16.md`.

- **Ders süreleri öneridir (proje sahibinin kararı):** Senaryolardaki dakikalar ve ders sayıları öğretmene yol gösterir; simülasyonu
  bağlamaz. Ekranda süre veya sayaç yoktur, öğretmen istediği hızda geçer. Süre, kodlamayı veya onayı bekletmez.
- **Sıra:** Simülasyonlar teker teker yapılır: F13, F24, F35, F16. Biri yayına girmeden ötekine başlanmaz.
- **F24:** Ekranda "indüksiyon gerilimi" denir; elektromotor kuvvet, Faraday ve Lenz adları geçmez (program sınırı). Çerçevenin duruşu,
  dönen çerçeve için Görev 1'e bizim eklememizdir. İşaret kuralı her görevde aynıdır: akı artarken gerilim artı, azalırken eksi.
- **F35:** 12. sınıf önceki programı izlediği için kazanımlar 2018 programındandır. "Parlaklık", saniyede gelen foton sayısı olarak tanımlanır.
  Işıkların adı "Morötesi 1" ve "Morötesi 2"dir; gözlüklerdeki UVA ve UVB ile karışmasın diye.
- **F16:** Yıkım, ses ve gerçek deprem görüntüsü yok; harita kurgu, kamera sallanmaz. Büyüklük 5,0 ve 6,0 ile sınırlı. İzolatör
  bilyeli altlıktır; yüksek modelin boyu 31 cm'dir. Şiddetler
  yayımlanmış bir bağıntıyla hesaplandı. Ekranda formül yok.
- **Şablonda eksik kalan yok.** F24, F35 ve F16 için gerekenler eklendi (bölüm 18, 19 ve 20).

## 17. F13 kodlanırken alınan kararlar (29 Aralık 2026)

Fizik öğretmeni bitmiş simülasyonu 29 Aralık 2026'da onayladı (onay proje sahibince iletildi).

- **Tek kaynak:** Sahnedeki kablolar ile hesaptaki devre aynı listeden çıkar (`devre.ts`). Hesap, eşdeğer direnç formülüyle değil,
  devredeki noktaların potansiyelleri çözülerek yapılır; yanlış bağlanan alet de gerçekteki gibi davranır.
- **Kablo boyu:** Uzun kablolar gerçek boya yakındır. Yan yana duran iki parça kısa ara kabloyla bağlanır; 50 cm'lik kablo masayı karıştırıyordu.
- **Metinler elle yazılmadı:** Senaryo dosyasından çıkarıldı; `icerik.test.ts` ikisinin aynı kaldığını denetler. Senaryoda olmayan kısa
  düğme adları ("Çıkışı aç", "Birleşik 1" gibi) `paneller.tsx` içindedir.
- **Tablolar:** Dar alanda satır başına bir karta dönüşür; telefonda yana taşma olmaz.
- **Şablona eklenenler:** ortak grafik (`src/bilesenler/Grafik.tsx`, birden fazla doğru çizer; F24 ve F35'te de kullanılabilir),
  hipotezden önce görünen soru (`hipotezMetni`), öğretmen görünümü. Ortak 3B oda ve dokular `src/sahne3b/` klasörüne taşındı.
- **Öğretmen görünümü:** Simülasyon sayfasının altındaki "Bir görevi doğrudan aç" bağlantıları (adres eki `?gorev=3`) bütün adımları kilitsiz
  açar. Yanıtlar kaydedilmez, öğrencinin ilerlemesine dokunulmaz. Bütün simülasyonlarda çalışır.

## 18. F24 kodlanırken alınan kararlar (29 Aralık 2026)

Fizik öğretmeni bitmiş simülasyonu 29 Aralık 2026'da onayladı (onay proje sahibince iletildi).

- **Hareket ve gerilim:** Mıknatısın yolu ve akı eğrisi `fizik.ts` içindedir; grafikteki eğrinin ortalamasının tablodaki değeri verdiği
  testle denetlenir. Mıknatıs ve bobin cetvelli ray üzerinde kayar; 0,1 saniyelik hareket böylece inandırıcı olur.
- **Sürükleme:** Elle sürüklerken ibre kıpırdar, tabloya değer girmez. Yol tamamlanınca hareket, seçilen sürede baştan yapılır ve o ölçülür.
- **Karşılaştırma:** Yeni ölçüm, bir öncekiyle birlikte kendiliğinden işaretlenir; öğrenci tablodan başka iki satır da seçebilir.
  Geçerli çift saklanır, Görev 3'ün geri bildirimleri o çiftin sayılarıyla yazılır.
- **Görev 4:** Öğrenci işaretli konumu seçer, çerçeve yavaş çekimde oraya kadar döner ve görüntü durur; değerler o anındır. Gerçek hızda LED'ler ve
  grafik durağandır, yanıp sönen görüntü yoktur.
- **Metinler:** Senaryodan betikle çıkarıldı, `icerik.test.ts` her metni ve her tablo satırını senaryoyla karşılaştırır. Senaryoda olmayan kısa
  düğme adları ve "Adil karşılaştırma" onayı (F5'ten) `paneller.tsx` içindedir.
- **Ortak parçalara eklenenler:** görev tabloları ve düğmeleri (`src/bilesenler/deney.tsx`), zaman grafiği (`src/bilesenler/ZamanGrafigi.tsx`),
  3B kablo fişi, masa ve kamera (`src/sahne3b/`), şablonda kalın yazı. Sonuncusu, F13'te "Ohm Yasası"nın yıldızlı görünmesini de düzeltir.

## 19. F35 kodlanırken alınan kararlar (29 Aralık 2026)

Proje sahibi ve fizik öğretmeni bitmiş simülasyonu 29 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi).

- **Tanecikler hesapla aynı şeyi söyler:** Elektronların kinetik enerjileri 0 ile en büyük değer arasında eşit dağılır; eksi gerilimde akımın düzgün
  azalması buradan çıkar. Ekranda karşı uca ulaşan elektron sayısının ampermetreyle uyuştuğu testle denetlenir.
- **Modelin seçimi:** Enerjisi yeten her iki fotondan biri elektron söker. Metal yüzey ve toplayıcı halka, görünsünler
  diye birbirine paralel ve 30° öne dönüktür.
- **Tüpün arkasındaki siyah ışık siperi** demeti ve tanecikleri görünür kılar. Morötesinde demet çizilmez; kesikli çizgi ve "gözle görülmez" yazar.
- **Hareket durdurulabilir.** Az hareket isteyen cihazda durağan başlar; durağanken ayar değişirse görüntü yeni duruma geçer.
- **Kayıt:** Görev 1 ve 2'de okunan akım tabloya kendiliğinden girer; durdurma gerilimini öğrenci kendisi kaydeder. Görev 2'de −0,90 V satırı,
  öğrenci değeri bulunca görünür. "Akım yok" düğmesi yalnızca 0 V'ta veya artı gerilimde, akım sıfırken çalışır.
- **Metinler:** Senaryodan betikle çıkarıldı. Tablolar `fizik.test.ts` içinde senaryo dosyasından satır satır okunup hesapla karşılaştırılır.
- **Ortak parçalara eklenenler:** 3B sahne döngüsü (`src/sahne3b/SahneTuvali.tsx`), kablo (`tel.ts`), ince cam (`cam.ts`), sahnenin altındaki
  göstergeler (`src/bilesenler/sahne.tsx`), sayı kutusu (`src/bilesenler/SayiKutusu.tsx`), grafikte üçgen işaret, eksen altı değer ve eğik ad,
  şablonda ön bilgi ve tahminlerde kalın yazı, sayı ile birimi ayırmayan `src/kutuphane/birim.ts`.

## 20. F16 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve fizik öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi).

- **Hareket gerçek hesaptır:** Tepeler hareket denklemiyle adım adım yürütülür (`benzetim.ts`). Tablodaki genlik bağıntıdan gelir; ikisinin uyuştuğu
  testle denetlenir. Ölçüm, hareket yerleşince kendiliğinden yazılır; bekleme en çok 9 saniyedir.
- **"Hareketi azalt" ayarı:** Hareket yerine tepenin gidip geldiği aralık çizgiyle ve şeridin iki uçtaki duruşuyla görünür. "Hareketi durdur" düğmesi
  herkese aynı görünümü verir. Ölçüm ve sayaç bundan etkilenmez.
- **Konum grafiği akmaz:** Hareket yerleşince 1 saniye, çekip bırakınca 2 saniye çizer ve durur.
- **İzolatör:** Kaymanın 15/16'sı altlıkta, 1/16'sı şerittedir; bu pay 1 Hz ve 4 Hz'lik doğal frekanslardan çıkar.
- **Sönümleyicili model çekilince sayılmaz:** Yağ, hareketi hemen durdurur. Doğal frekansı, ilk ölçümüyle birlikte tabloya yazılır.
- **Öneri kartı** yalnızca 1 Hz ve 4 Hz arasından seçtirir. Sönümleyici 6 Hz'te de işe yaramıyor (1,7 mm); bu seçenek sunulsaydı doğru yanıt yanlış sayılırdı.
- **Yer kesiti:** Düşey ve yatay ölçek aynıdır (1 km = 1,2 cm). Etiket üç noktadan (A, B, C) birine konur.
- **Harita:** İlçelerin uzaklığı ölçeklidir (1 km = 0,4 cm); arazi kodla üretilir ve kurgudur.
- **Metinler** senaryodan betikle çıkarıldı; `icerik.test.ts` aynı kaldıklarını, `fizik.test.ts` tabloları denetler.
- **Senaryoda düzeltme bekleyen satır (bölüm 9, ekranda görünmez):** 5,0 büyüklüğü ve 0 km için yuvarlanmamış şiddet 6,0 yazıyor, bağıntı 5,9 veriyor. Sayılar,
  kaynağın "kırılan faya uzaklık" katsayılarıyla bulunmuş; metin "odağa uzaklık" diyor. İki katsayı takımı da aynı sekiz dereceyi verir.
- **Şablona eklenenler (ikisi de isteğe bağlı):** sahnenin altında duran modüle özel uyarı (`uyari`), 4. adımda özetten sonra not kutusu (`aciklama.not`).

## 21. K4, K14, K6, K21 ve K23 senaryolarında alınan kararlar (30 Aralık 2026)

Kimya öğretmeni beşini de 30 Aralık 2026'da onayladı (onay proje sahibince iletildi). Ayrıntı: `docs/senaryolar/k4.md`, `k14.md`, `k6.md`, `k21.md`, `k23.md`.

- **Üç görünüm:** Beş simülasyonda da sahnede "Kapta", "Taneciklerde" ve "Denklemde" birlikte durur (K4'te tepkime olmadığı için "Simgede"). Ortak parça olarak
  yapılacak; önce hangi kimya simülasyonu kodlanırsa onunla eklenir.
- **Programlar:** 9, 10 ve 11. sınıf 2026, 12. sınıf 2018 programından. K4'te 9 ve 12. sınıfın görevleri ayrılıyor; şablon bugün bunu yapamıyor.
- **K4:** Polarlık, gazla dolu iki metal levha arasında ölçülür. Suyun akışını yüklü çubukla bükme gösterisi kullanılmaz; bükülmenin nedeni molekül dipolü değil.
- **K14:** Sıcaklıkla azalan katı örneği seryum(III) sülfat, aşırı doymuş çözelti örneği sodyum asetattır.
- **K6:** Ekranda "kaynama sıcaklığı" ve kilopaskal kullanılır. Yer adı yok, yalnızca yükseklik var.
- **K21:** Yalnızca HCl ve NaOH (program sınırı). Eş değerlik noktası ile indikatörün renk değiştirdiği an ayrılır; aralarında bir damla (0,05 mL) vardır.
- **K23:** Tuz köprüsü denemesinde gerilim değil akım ölçülür. Ekranda "gerilim (voltaj)" denir. 12.1.1.1'in denkleştirme bölümü simülasyonda yok.
- **Araştırma kaynağı bulunamayan yanılgılar** senaryoların 2. bölümünde açıkça yazılıdır.
- **Word dosyaları** senaryolardan betikle üretildi; metinler aynıdır (3. sürüm). Senaryo değişirse Word dosyası da yeniden üretilir.
- **Açık kalan kararlar** proje sahibinin isteğiyle verildi; hepsi, gerekçesiyle her senaryonun 13. bölümündedir. Başlıcaları:
  - K14: Çözünürken ve kristalleşirken tek yönlü ok, doymuş çözeltide çift yönlü ok (⇌). "Denge" sözü ekranda geçmez.
  - K21: Ekranda H⁺ yazılır, ön bilgide H₃O⁺ açıklanır. Görev 4 deney planıyla başlar.
  - K6: H₂O, HF ve NH₃'ü karşılaştıran isteğe bağlı üçüncü kart eklendi.
  - K4: Polarlığın ölçütü moleküllerin yönelmesidir. 12. sınıfta iki aktarma sorusu isteğe bağlıdır.
  - K23: Nikel için −0,26 V. Kuru pili kesme, açma veya ısıtma uyarısı eklendi.

## 22. Kimya simülasyonları kodlanırken uyulacak kurallar (30 Aralık 2026)

- **Sıra:** K21, K6, K14, K4, K23. Prompt ve sahne notları `docs/promptlar/kimya.md` içindedir. Teker teker yapılır; biri bitmeden ötekine başlanmaz.
- **Bu beş simülasyona özel istisna (proje sahibinin kararı, 30 Aralık 2026):** Beşi tek sohbette, ara onay beklenmeden yapılır. Görünümü çalışan yapay zekâ üç ekran
  boyutunda kendisi denetler. Denemeleri geçen simülasyon ana dalla birleştirilir ve yayımlanır; öğretmen bitmiş hâline yayından sonra bakar. O zamana kadar belgelere
  "öğretmenin son kontrolü bekleniyor" yazılır. (Beşi de 30 Aralık 2026'da onaylandı.) Bölüm 12 ve 14'teki "ayrı sohbet" ve "önce görünüm onayı" kuralları öteki simülasyonlarda sürer.
- **Denemesi geçmeyen simülasyon birleştirilmez;** dalında kalır, nedeni yol haritasına yazılır.
- **Üç görünüm aynı hesaptan beslenir.** Kapta görünen renk ve miktar, tanecik sayıları ve denklem aynı anda değişir; uyuştukları testle denetlenir.
- **Tanecik görünümü:** Az sayıda tanecik oranları doğru gösterir. Yanında "Bu bir modeldir; renkler ve boyutlar temsilîdir" yazar. Tanecikler türüne göre yalnızca
  renkle değil, simgeyle de ayrılır. Hareket durdurulabilir.
- **Gerçekçilik:** Cam kaplar bilinen laboratuvar ölçülerindedir, ölçü çizgileri hacimden hesaplanır. Çözelti renkleri gerçektir; renksiz çözelti renkli çizilmez.
  Marka ve logo yoktur.
- **Güvenlik:** Gözlük, eldiven ve "Bunu evde denemeyin" uyarısı deneyden önce görünür.
- **Testler:** Senaryonun 6. bölümündeki tablolar satır satır okunup hesapla karşılaştırılır; ekran metinleri senaryoyla aynı tutulur.
- **Ortak parçalar:** Bir kez yapılır, sonrakiler kullanır.

| Parça | İlk yapıldığı yer | Sonra kullananlar |
|---|---|---|
| Üç görünüm | K21 | K6, K14, K4, K23 |
| Tanım kartı | K21 | K14, K4 |
| Kart sıralama | K21 | K6, K23 |
| Kutulara ayırma | K14 | K4 |
| Sınıfa göre görev ve ayrı ilerleme | K4 | İki sınıfta kullanılan öteki simülasyonlar |

## 23. K21 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve kimya öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır.

- **Tek hesap:** pH, iletkenlik, iyon sayaçları, renk ve tanecik sayıları `durum()` işlevinden çıkar (`src/moduller/k21/fizik.ts`). Tanecikler testte sayaçlarla karşılaştırılır.
- **Musluk çizgide durur:** "Yavaş" bir sonraki 0,5 mL, "Hızlı" bir sonraki 5 mL çizgisinde kapanır. Böylece öğrenci 25,05 mL'den sonra 26,00 ve 30,00 mL'yi okuyabilir.
- **Noktanın bulunması:** Renk bir damlayla döndüyse nokta bulunmuş sayılır. 0,5 mL'lik adımda yalnızca Görev 4'ün kaba denemesi geçerlidir; daha büyük adımda "kaçtı" yazar ve "Yeni örnek al" ile baştan başlanır.
- **Görev 1 tablosu** yalnızca öğrencinin geldiği satırları gösterir; 24,95-25,05 mL satırları baştan görünüp yanıtı ele vermez. Bütün okumalar grafiktedir.
- **Bilinmeyen örnekte (Görev 4 ve 5)** iyon sayaçları derişim bulunana kadar "?" yazar.
- **Sahne:** Varsayılan görüntü erlenmayere yakındır; büretin okunan yeri ayrıca büyütülür. "Bütün düzenek" 84 cm'lik düzeneğin tamamını gösterir. 25 mL asit, 250 mL'lik
  erlenmayerde gerçekte olduğu gibi yaklaşık yarım santimetre yüksekliktedir. Arkadaki beyaz kart, renk değişimi seçilsin diyedir.
- **Kimyanın ortak parçaları:** üç görünüm (`src/bilesenler/KimyaSahnesi.tsx`), tanecik modeli (`src/kutuphane/tanecik.ts`, `src/bilesenler/TanecikTuvali.tsx`), tanım kartı
  (`TanimKarti.tsx`), kart sıralama (`KartSiralama.tsx`), canlı düzenek (`src/kutuphane/tezgah.ts`), cam kap, sıvı ve hacim ölçeği (`src/sahne3b/kap.ts`,
  `src/kutuphane/kapHacmi.ts`), karıştırıcı, statif, kıskaç, elektrot ve masa ölçeri (`src/sahne3b/labAletleri.ts`), senaryo karşılaştırma (`src/kutuphane/senaryo.ts`),
  tarayıcı denemesi araçları (`araclar/yuruyus-araclari.mjs`). Ortak grafiğe eğri, düşey ve yatay işaret çizgisi eklendi.
- **Telefonda** yalnızca "Kapta" görünümü ekranda kalır; "Taneciklerde" ve "Denklemde" altında akar.

## 24. K6 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve kimya öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır.

- **Kaynama kuralı tektir:** Her kapta kaynama, suyun buhar basıncı üstündeki basınca eşit olunca başlar (`benzetim.ts`). Ocak gücü yalnızca ısınma hızını ve buharlaşmayı değiştirir.
- **Zaman:** Isınırken ekrandaki 1 saniye 40 saniyeye, kaynarken 3 saniyeye karşılıktır; yoksa su hemen biterdi. Tablodaki süreler bağıntıdan gelir.
- **2000 W'ın "20 °C'tan kaynamaya kadar" süresi**, öğrenci ocağı kaynarken açtığı için ölçülmez; iki güç okununca yazılır ve altında bunun baştan ısıtma süresi olduğu
  belirtilir. "Yeni su koy" ile öğrenci kendisi de ölçebilir.
- **Görev 1:** Basınç, gösterge sabitlenince "Basınçölçeri oku" düğmesiyle tabloya girer. Başlangıçtan iki şeyi farklı olan deneme "Adil karşılaştırma değil" uyarısı verir;
  yalnızca senaryodaki isteğe bağlı satır (etanol, 50 °C) yine de okunabilir. Değişken kartındaki seçeneklerin kısa adları `paneller.tsx` içindedir.
- **Görev 5:** İki karttaki altı madde birlikte, düşükten yükseğe sıralanır. Yanında kıyıda kaynayan çaydanlık durur; tanecik görünümünde hidrojen bağları kesikli çizgidir.
- **Tanecikler:** Gaz taneciklerinin sayısı basınçla orantılıdır (açık kapta 5 kPa, kapalı şişede 0,8 kPa başına bir tanecik). Kabarcığın içinde yalnızca bütün H₂O molekülleri vardır.
- **Manzaralar** (kıyı, yayla, dağ kampı) kodla boyanır, odak dışıdır ve gerçek bir yer değildir.
- **Ortak parçalara eklenenler:** kaynama kabarcıkları ve buhar (`src/sahne3b/kaynama.ts`), iki satırlı masa ölçeri, grafikte adıyla işaretlenen nokta.

## 25. K14 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve kimya öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır.

- **Ok, kapta olandan çıkar:** Benzetim her an "çözünüyor", "kristal oluşuyor", "doymuş" veya "katı yok" der; denklemin yönü ve oku bundan yazılır. Çift yönlü okun açıklaması,
  ok ilk göründüğünde çıkar ve kalır.
- **Doymuş çözeltide** tanecik görünümünde bir iyon kristalden ayrılırken aynı türden biri katılır; kristalin büyüklüğü değişmez. Su molekülleri çizilmez, bu ekranda yazar.
- **Görev 1:** Önce dökülür, karıştırılır, sonra iletkenlik ölçülür ve kalan katı süzülüp tartılır. "Daha uzun karıştır" ve "Katıyı ez" sonrasında "Dipteki katı yine azalmadı" yazar.
- **Görev 2'deki toplam kütleler** (130 g KNO₃, 50 g NaCl, 15 g seryum sülfat) bizim seçimimizdir: 60 °C'ta da dipte katı kalsın diye.
- **Görev 4:** 34 °C'lik tepe sıcaklığı ve 80 g'lık sulu kristal, senaryodaki ısı ve kütle bağıntılarından hesaplanır (`fizik.ts`). "Yeniden hazırla" ile deney yinelenebilir.
- **Görev 5:** Kapak, zorunlu beş ölçüm bitince ve 20 °C ile 4 atm'de açılır. Açıkken kamera kabarcıklara yaklaşır.
- **Isıtıcının üstü siyah seramiktir;** beyaz ve renksiz kristaller ancak böyle seçiliyor.
- **Ortak parçalara eklenenler:** kutulara ayırma (`src/bilesenler/KutulaAyirma.tsx`), su banyosu, yuvarlak basınçölçer ve kap etiketi (`src/sahne3b/labAletleri.ts`).

## 26. K4 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve kimya öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon iki sınıfta da yayındadır.

- **Sınıfa göre içerik (ortak şablon):** Bir modül artık `(sinif) => Modul` biçiminde de verilebilir (`src/sablon/tipler.ts`). K4'te Görev 4 ve 5, neden-sonuç zinciri ve özet sınıfa göre
  değişir. İlerleme `k4-9` ve `k4-12` adlarıyla ayrı saklanır. Öteki simülasyonlar eskisi gibi çalışır.
- **İsteğe bağlı aktarma:** 12. sınıfta 5. adımın sorularında "Bu adımdaki sorular isteğe bağlıdır" yazar; yanıtlanmadan da simülasyon biter.
- **Görünümlerin yeri:** Kapta ölçüm yapılmayan görevlerde büyük alan "Taneciklerde" olur, döndürülen model oradadır; "Kapta" yanında kısa bir madde kartıdır. Hücreli görevlerde düzen ötekilerle aynıdır.
- **Lewis tezgâhı** görev bölümündedir. Yerleştirilmemiş elektronlar mavi noktalarla atomların çevresinde durur. Seçili yere yeniden dokunmak da çift koyar.
- **Kodlarken eklenen metin (onaydan sonra senaryoya da yazıldı):** CO₂'yi bir üçlü ve bir tek bağla kuran öğrencinin yapısı da oktet kuralına uyar. Bu durumda şu yazar: "Kural tutuyor, ama iki bağ
  farklı. CO₂'de iki bağın birbirinin aynısı olduğu ölçülmüştür. Bağlayıcı çiftleri iki yana eşit dağıt."
- **Sığaölçer**, alan kapalıyken boş hücrenin değerini (100,00 pF) gösterir; artış alan açılınca görünür. Sayılar senaryodaki bağıntıdan hesaplanır (`fizik.ts`).
- **Moleküllerin yönelmesi:** Alan açılınca polar moleküllerin δ⁻ ucu artı levhaya döner, ama ısıl hareket yüzünden tam hizalanmazlar. Apolar olanlar her yöne bakmayı sürdürür. Yönelmenin büyütüldüğü ekranda yazar.
- **Bağ oklarının uzunluğu** elektronegatiflik farkıyla orantılıdır. Toplama çiziminin ölçeği moleküle göre büyür; bu yüzden iki farklı molekülün toplam oku birbiriyle karşılaştırılmaz.
- **Orbital renkleri:** hibrit ve σ sarı, p ve π pembe (ikincisi yeşil); adları ve renkleri sahnede yazar. Boyları temsilîdir.
- **Ortak parçalara eklenenler:** `KimyaSahnesi` bölüm adları, `KutulaAyirma` için yanlış kartın geri dönmesi. Lewis tezgâhı şimdilik modülün içindedir (`src/moduller/k4/LewisTezgahi.tsx`);
  K26 ve K27'de gerekince ortak yere taşınır.

## 27. K23 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve kimya öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır. Beş kimya simülasyonunun sonuncusudur.

- **Geniş düzen:** İki kap ve ölçü aleti yan yana sığsın diye "Kapta" görünümü üstte boydan boya durur, öteki ikisi altındadır (`KimyaSahnesi`, `yatay`).
- **Sayaçlar ile hareket aynı hesaptandır:** Bir olayda telden 2 elektron geçer; köprüden bakır kabına 2 K⁺, çinko kabına 2 NO₃⁻ çıkar. Çizilen iyonların yük toplamı her kapta sıfırdır
  (`benzetim.test.ts`).
- **Görev 2 ve 4'te voltmetre bağlıyken** elektronlar yavaş ilerler. Gerçek bir voltmetreden neredeyse hiç elektron geçmez; yön görünsün diye böyle çizildi.
- **Görev 4:** Anodu öğrenci söyler; bulana kadar elektronların yönü, yarı tepkimeler ve "A −", "K +" yazıları gizlidir. Yanlış seçimde görevin ipucu çıkar.
- **Görev 5'te gerilim, dirence bağlıyken değil, durakta voltmetreyle okunur.** Pil 100 Ω'a akım verirken uçlarındaki gerilim, iç direnç yüzünden 1,10 V değil yaklaşık 0,50 V olurdu.
  Duraklar pilin ömrünün yarısı, onda dokuzu ve tamamıdır; ekranda 536, 965 ve 1072 saat yazar.
- **Hızlandırılmış zaman** kütleleri, derişimleri, gerilimi, mavi rengi, levhaların kalınlığını ve çizilen iyon sayılarını birlikte değiştirir.
- **Bilinen ayrıntı:** 250 mL'lik beherdeki 100 mL çözeltiye çinko levhanın yalnızca yaklaşık 2,8 cm'si batar; bu bölüm yaklaşık 5,9 g'dır. Senaryoda 1072 saatte 6,54 g
  azalıyor; bu, batan bölümün tamamından fazladır. Sahnede batan bölüm iyice incelir ama yok olmaz. Onayda değişiklik istenmedi; sayılar senaryodaki gibidir.
- **Derişim karşılaştırması** isteğe bağlı, kapalı bir bölümdedir; açılınca yeni pil kurulur, kapatılınca ömür deneyi baştan başlar.

## 28. Biyoloji senaryoları yazılırken uyulacak kurallar (30 Aralık 2026)

- **Sıra:** B17, B4, B8, B26, B13. Prompt ve notlar `docs/promptlar/biyoloji.md` içindedir.
- **Proje sahibinin kararı:** Beş senaryo ve beş öğretmen onay dosyası tek sohbette, ara onay beklenmeden hazırlanır. Biçim, onaylı kimya senaryolarının biçimidir.
- **Onay sırası değişmez:** Senaryolar `biyoloji-senaryolar` dalında bekler. Biyoloji öğretmeni onaylayınca ana dalla birleştirilir; kodlama ondan sonra başlar.
- **Sağlık:** Teşhis, tedavi, ilaç adı, doz veya kişisel sağlık yorumu yok. Hastalığı olan öğrenciyi rahatsız edecek dil kullanılmaz.
- **Görüntü:** Kan yalnızca damarın ve organın içinde görünür. Ameliyat, yara ve kanlı avlanma görüntüsü yok.
- **B26:** "Tedaviyi yarıda bırakmak direnci artırır" cümlesi bilimsel olarak tartışmalıdır; haritadaki "tedaviyi yarıda keser" fikri senaryoda yeniden değerlendirilir.

## 29. B17, B4, B8, B26 ve B13 senaryolarında alınan kararlar (30 Aralık 2026)

Biyoloji öğretmeni beşini de 30 Aralık 2026'da onayladı (onay proje sahibince iletildi). Ayrıntı: `docs/senaryolar/b17.md`, `b4.md`, `b8.md`, `b26.md`, `b13.md` (13. bölümlerinde gerekçeleriyle).

- **Betikler:** Word dosyaları `araclar/onay_dosyasi.py` ile senaryodan üretilir, elle değiştirilmez. Ölçüm tabloları `araclar/biyoloji_hesaplari.py` ile
  yeniden hesaplanıp senaryoyla karşılaştırılır.
- **B17:** MEB 2026 programı kalbin çalışma mekanizmasını, pıhtılaşmayı ve gazların taşınma mekanizmasını kapsam dışı bırakıyor (s. 65). Bu yüzden kapakçık-basınç karşılaştırması
  isteğe bağlı bir karttır; yerine Starling hipotezi (kılcal damar alışverişi) ve lenf eklendi. Kan gerçek renginde görünür, mavi şema yalnızca ölçümden sonra açılır.
- **B4:** Program "konsantrasyon" diyor; ekranda ilk geçtiği yerde "konsantrasyon (derişim)" yazar. İzotonik, hipertonik, hipotonik, plazmoliz ve turgor programın bu bölümünde
  geçmediği için isteğe bağlı kartta. Dengede iki yöndeki geçiş ayrı ayrı sayılır (80 ve 80). Patates kütleleri yayımlanmış bir üniversite ders sorusundandır.
- **B8:** Türler kızılgeyik ve kurttur (Kuzeybatı Anadolu'da birlikte yaşadıkları yayımlanmış); orman kurgudur ve sayılar bizim modelimizden gelir, bu ekranda yazar.
  Kurtlar gidince geyik 1000'den 3450'ye çıkar, sonra iner. Süksesyon simülasyonda yok, derste işlenir. Yalnızca enerji piramidi kurulur; %10 aktarım "yaklaşık ve ortalama" diye verilir.
- **B26:** Haritadaki "tedaviyi yarıda keser" fikri kaldırıldı; direnci artırdığı yönündeki cümle tartışmalı (Llewelyn ve ark., 2017). Yerine virüse karşı gereksiz antibiyotik
  kullanımı kondu. Direncin önceden var olduğu, kopya kap deneyiyle gösterilir. İlaç adı, miktar, süre ve bakteri üretme yöntemi hiçbir yerde yazmaz.
- **B13:** Kol masada yatay durur; yer çekimi "gevşeyen kas iter" yanılgısını beslemesin. Program sınırı (s. 56) nedeniyle kalsiyum, ATP ve çapraz köprüler yoktur. Kısalmadan kasılma ayrı bir görevdir.
- **Onaydan sonra değişenler:** Öğretmenin istekleri işlendi: B13'te "pazı kası (biseps)" ve "üç başlı kol kası (triseps)", B8'de birikim notu, B26'da plazmit. Proje sahibi, aklına yatmayan yerde
  kararı yapay zekâya bıraktı. Bununla şunlar değişti: B8'de birikim her basamakta 10 yerine 5 kat (10 kat, %10 enerji kuralıyla karışıyordu) ve bir geri bildirim modelle uyumlu yazıldı;
  B26 Görev 5'te oranların gerçekte bu kadar keskin değişmeyebileceği ekrana eklendi; B4'te koku deneyine ateş uyarısı kondu. Öğretmen bunları bitmiş simülasyonda görür.
- **Öğretmenin sınıf gözlemi** yanılgı tablolarında "gözlem" diye yazılır; araştırma kaynağı veya yüzde yerine geçmez.
- **Site listesindeki kısa açıklamalar** senaryoya uyduruldu: B26'dan "tedaviyi yarıda keser", B17'den "kapakçıkları ve basıncı izler" çıktı.

## 30. Biyoloji simülasyonları kodlanırken uyulacak kurallar (30 Aralık 2026)

- **Sıra:** B17, B4, B8, B26, B13. Prompt ve sahne notları `docs/promptlar/biyoloji.md` içindedir. Teker teker yapılır; biri bitmeden ötekine başlanmaz.
- **Çalışma biçimi kimyadakiyle aynıdır (bölüm 22):** Proje sahibi promptu verince beşi tek sohbette, ara onay beklenmeden yapılır. Görünümü çalışan yapay zekâ üç ekran boyutunda denetler.
  Denemeleri geçen birleştirilir ve yayımlanır; geçmeyen dalında kalır, nedeni yol haritasına yazılır. Öğretmen bitmiş simülasyona bakana kadar belgelere "öğretmenin son kontrolü bekleniyor" yazılır. (Beşi de 30 Aralık 2026'da onaylandı.)
- **Gerçekçilik en zor yer burasıdır.** Kalp, gövde, kol, geyik ve kurt "Öğrenci bunu görünce gerçeğini tanır mı?" sorusuyla denetlenir. Basit küre ve silindirle yapılmış organ kabul edilmez.
  Hazır model kullanılacaksa lisansı ve kaynağı `docs/KAYNAKLAR.md` dosyasına yazılır. CC BY-SA modelin değiştirilmiş hâli de aynı lisansla paylaşılır.
- **Görüntü ve sağlık kuralları** bölüm 28'dedir ve kodda da geçerlidir.
- **Sayılar tek hesaptan gelir:** `araclar/biyoloji_hesaplari.py` içindeki bağıntılar `fizik.ts` karşılığına taşınır; senaryonun 6. bölümündeki tablolar testte satır satır okunup karşılaştırılır.
- **Kapsam dışı bırakılan konu sonradan eklenmez:** kapakçık kartı isteğe bağlı kalır; kalsiyum, ATP ile kasılma, simport ve antiport ekrana girmez.
- **Ortak parçalar:** Bir kez yapılır, sonrakiler kullanır.

| Parça | İlk yapıldığı yer | Sonra kullananlar |
|---|---|---|
| Büyükten küçüğe yakınlaşma | B17 (gövde, kalp, kılcal damar) | B13 (kol, kas, sarkomer) |
| Yarı saydam gövde, damar ve kas yüzeyi | B17 | B13 |
| Cümle tamamlama ve model önerme kartı | B17 | B4, B13 |
| Zar ve iki yönlü sayaç, mikroskop görünümü | B4 | B26 |
| Çok çizgili zaman grafiği, ok kurma | B8 | B26 (grafik) |

## 31. B17 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve biyoloji öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır.

- **Gerçek anatomi modeli:** Kalp, akciğer, damar ve deri HuBMAP kütüphanesindendir (CC BY 4.0). Üç dosya toplam yaklaşık 0,6 MB'tır. Gövde kalça hizasında biter ve aşağı doğru söner.
  Modelin adı ve lisansı sahnenin altında yazar (`modelKaynagi`).
- **Renk baştan ele verilmez:** Damarlar Görev 1'de ve ölçülene kadar tek renktir (damar duvarının rengi). Ölçülen damar, içindeki kanın rengini alır. Görev 1'de izlenen alyuvarlar da tek renktir.
- **Kesit:** Dört boşluk aynı anda görünsün diye kesme düzlemi hafif eğiktir; sol kulakçık biraz daha derinden kesildi. Büyük damarlar cam gibi saydamdır, içlerinden geçen alyuvarlar görünür.
- **Büyük dolaşımın yolu** kol üzerinden izlenir (aort, kol atardamarı, el, toplardamar); bacaklar sahnede yoktur.
- **Görev 1:** Alyuvar durak durak, öğrencinin düğmesiyle ilerler. Öğrencinin ilk modeli denetlenmeden saklanır; yol izlenince yalnızca yolun koptuğu ilk kart işaretlenir.
- **Görev 2:** Yönü öğrenci söyler; yanlışsa akan alyuvarlara bakması istenir. **Görev 4:** Net basıncı öğrenci yazar.
- **Senaryoda olmayan kısa metinler** (düğme adları, "Akan alyuvarları izle.", "Yeniden hesapla.", "İşaretine bak.", "Bu ok, istenen üç oktan biri değil.") `paneller.tsx` içindedir.
- **Hızlar:** Çizimdeki alyuvarların hızı, sıralaması doğru ama oranı küçültülmüş hızdır; gerçek oran 1000 kattır ve ekranda gösterilemez. Toplam kesit alanı kareleri gerçek orandadır.
- **Biyolojinin ortak parçaları:** model yükleme (`src/sahne3b/modelYukle.ts`), canlı doku, yarı saydam yüzey, stüdyo ışığı ve alyuvar (`src/sahne3b/organ.ts`), model küçültme betikleri
  (`araclar/modeller/`), döndürme alanı (`DondurKatmani.tsx`), serbest çizim alanı (`CizimTuvali.tsx`), ok kurma (`OkKurma.tsx`). `KimyaSahnesi` iki görünümle de çalışır; `SahneTuvali`
  laboratuvar yerine başka bir ortam kurabilir (`ortamYap`). `KartSiralama` öneri almayı ve yanlış kartı işaretlemeyi öğrendi.

## 32. B4 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve biyoloji öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır.

- **Kaç taneciğin geçeceği hesaptan, hangisinin geçeceği rastgeledir** (`src/kutuphane/zarKutusu.ts`). Taneciğin hızı hiç değişmez; dengede de iki yöne geçiş sürer. Bu üçü testle denetlenir.
- **Görev 1:** Her dakika öğrencinin düğmesiyle sayılır; 5. dakikadan sonra 20. dakikaya hızlanır. Tablonun yanında tanecik sayısı grafiği de çizilir.
- **Görev 2'de büyük görüntü zarın kendisidir:** iki katlı lipit, su kanalı, taşıyıcı protein, pompa; bakteride zar cep oluşturup kopar, salgıda kesecik açılır. Adları yalnızca ilgili madde
  seçilince yazar. Sayaçtaki sayılar temsilîdir ve ekranda böyle yazar. Dört nitelik, enerji açık ve kesikken izlenince tabloya kendiliğinden girer.
- **Su sayacı (Görev 3-5):** İki yöndeki sayıların farkı, hacimdeki veya kütledeki değişimle orantılıdır; tabanı 60 moleküldür (temsilî).
- **Mikroskop:** Alyuvarın dört hâli aynı ağın biçim değiştirmesidir (kesit eğrisi Evans ve Fung, 1972). Soğan zarı gölgelendiriciyle çizilir; renkli bölüm hesaplanan hacimle daralır, duvar yerinde
  kalır. Patlayan alyuvar solar; kan görüntüsü yoktur.
- **Görev 5:** Öğrenci iki yüzdeyi (0,0 M ve 0,5 M) kendisi hesaplar, kalanları program aynı bağıntıyla doldurur. Parçalar mantar deliciyle çıkarılmış silindirdir; boyları kütleleriyle orantılıdır.
- **Senaryoda olmayan kısa metinler** (düğmeler, "Yeniden hesapla.", "Sayı doğru, işaretine bak.", 2. ayırmanın uyarısı) `paneller.tsx` içindedir.
- **Ortak parçalara eklenenler:** zar görünümü ve iki yönlü sayaç (`ZarTuvali.tsx`), mikroskop çerçevesi (`Mikroskop.tsx`), grafikte sıfırın altı (`enAz`), düzeneğe özel ortam (`Duzen.ortam`), iki görünümlü geniş
  düzen, 0,1 g'lık terazi (`labAletleri.ts`, K14'ten taşındı).

## 33. B8 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve biyoloji öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır.

- **Tek hesap, iki görünüm:** Orman ve grafik aynı bağıntıdan beslenir (`fizik.ts`, yılda 200 adım). Kare hızı sonucu değiştirmez; testle denetlenir.
- **Sahnedeki hayvan sayısı:** Bir geyik yaklaşık 100 geyiği, bir kurt yaklaşık 5 kurdu gösterir; ekranda böyle yazar. Hayvanlar soluklaşarak görünür ve kaybolur; ölen hayvan çizilmez.
- **Bitki örtüsü:** Ot, çiçek ve çayırdaki fidanların sayısı ve boyu bitki yüzdesiyle değişir. Büyük ağaçlar değişmez. Yağış azalınca otların bir bölümü kurur.
- **Hayvanlar ve ağaçlar kodla üretildi.** Kızılgeyik ve kurt için açık lisanslı, gerçekçi bir model indirilemedi. Hayvanlar Blender'da biçimlendirilip küçültüldü (`b8_hayvan.py`, 360 KB); ağaç ve otlar
  kameraya dönük resimlerdir (`b8_bitki.py`).
- **Görev 2 ve 5'in görüntüleri** (13 resim) Blender'da çizildi (`b8_kare.py`); altında "Bu görüntü bilgisayarda çizildi; fotoğraf değildir." yazar. Avlanma yoktur; kurt ile geyik uzak durur.
- **Görev 1'de sıcaklığın dört oku örnek olarak hazır durur;** öğrenci kalan yedi oku kurar. Meşe ile otlar okta tek kutudur. Gerçekte de olan ama çizimde istenmeyen etkilere (su → geyik gibi) "yanlış"
  denmez: "Bu etki de vardır."
- **Görev 5'te ayrıştırıcıların okları** ağ kurulunca kendiliğinden eklenir. Piramidin altı değerini öğrenci hesaplar; basamakların eni enerjiyle doğru orantılıdır.
- **Görev 4'e "100 yıl" düğmesi eklendi** (yılda 0,1 saniye). Altı denemenin her biri böylece 10 saniye sürer.
- **Senaryoda olmayan kısa metinler** (düğmeler, ok ve ad uyarıları, temsil notu) `paneller.tsx` ve `Sema.tsx` içindedir.
- **Ortak parçalara eklenenler:** `ZamanGrafigi` çizgi biçimi, karşılaştırma çizgisi ve ölçüm noktası çizer; `modelYukle` köşe renginin ikinci kanalını (post tonu) da verir; ok tipi `src/kutuphane/ok.ts` dosyasına
  taşındı.

## 34. B26 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve biyoloji öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır.

- **Hiçbir bakteri yaşarken türünü değiştirmez.** Mikroskop alanında dirençli bakteri yalnızca dirençlinin bölünmesiyle çoğalır, duyarlı olan soluklaşıp kaybolur. Bu kural 20 nesil boyunca testle denetlenir
  (`src/moduller/b26/bakteriler.ts`).
- **Mikroskopta görünen küçük bir örnektir:** İzlenen dirençli bakterinin çevresi çizilir; en çok 34 bakteri sığar. Oran 4. nesilden sonra hesaptakiyle aynıdır; öncesinde duyarlılar alana sığmaz. Ekranda
  "Görüntü, kaptaki küçük bir alandır; sayılar için göstergelere bak." yazar.
- **Kaptaki koloni yoğunluğu** sayının basamağıyla değişir (260 ile 1 000 000 aynı kapta görülebilsin diye). Dirençliler turuncu renk, halka ve "D" harfiyle ayrılır.
- **Görev 1:** Beş bakterinin boyu eşittir (2 µm) ve göstergede yazar. Direnç geni, ancak öğrenci C'nin DNA'sına bakınca çizilir.
- **Görev 2:** Kadife damga ana kaba ve kopyaya aynı yönde basılır; kapaklar yalnızca o sırada açılır. Numaralar yanda büyük çizimde okunur ve öğrenci üç kopyanın numaralarını kendisi yazar. Ana kapta 17, 42 ve 88
  numaralı kolonilerin üçüne de bakılması istenir; öteki kolonilere de bakılabilir.
- **Görev 5'te virüsler** büyütülerek çizilir; gerçekte bakteriden çok daha küçük oldukları yanında yazar.
- **İlaç adı, miktar, tedavi süresi ve üretme yöntemi** kodda ve ekranda yoktur; testle denetlenir.
- **Kavram kartı** 4. adımdaki not kutusundadır; plazmitli ek bilgi isteyen öğrencinin açtığı bölümdedir (şablona `aciklama.ek` eklendi).
- **Ortak grafiğe** her aralığı aynı kat büyüyen eksen eklendi (`Grafik`, `y.kat`).
- **Senaryoda olmayan kısa metinler** (düğmeler, "Kaba yeniden bak.", görüntü açıklamaları) `paneller.tsx` ve `LabSahne.tsx` içindedir.

## 35. B13 kodlanırken alınan kararlar (30 Aralık 2026)

Proje sahibi ve biyoloji öğretmeni bitmiş simülasyonu 30 Aralık 2026'da onayladı (öğretmenin onayı proje sahibince iletildi). Simülasyon yayındadır.

- **Gerçek anatomi modeli:** Kemikler, pazı kasının iki başı, üç başlı kol kasının üç başı ve deri BodyParts3D'dendir (CC BY-SA 2.1 Japonya; yaklaşık 330 KB). Senaryoda adı geçen Z-Anatomy indirilemedi;
  BodyParts3D onun da kaynağıdır. Değiştirilmiş model aynı lisansla dağıtılır; adı ve lisansı sahnenin altında yazar.
- **Kasın biçimi hesaplanır** (`src/moduller/b13/egri.ts`): kasın üst ucu omuzda durur, alt ucu önkolla döner. Kirişin boyu değişmez; kısalan etli bölüm kalınlaşır. Gevşek pazı kirişi sarkar. Üç başlı kol
  kasının kirişi dirseğin arkasından dolanır. Görüntüdeki kısalma, boy ölçerdeki sayıya yakındır (30°-120° arasında fark 0,7 cm'den az); öğrencinin okuduğu sayı senaryodaki bağıntıdan gelir.
- **Yalnızca iki kas çizilir.** Kolu büken öteki kaslar (senaryo, bölüm 10) ekranda yoktur.
- **Görev 1 ve 2'de kol masada yan yatar**, altında açıölçer vardır; kamera yukarıdan bakar. Model masaya sığsın diye yarı ölçeklidir. Görev 3 ve 4'te kol dik durur; Görev 3'te önkol bir desteğe dayanır, böylece
  sinyal yokken yer çekimiyle düşmesi gerekmez.
- **Görev 2'de önkolu önce öğrenci tutar**, sonra bırakır. Böylece "kasılı pazı kası, 90°" başlangıcı fiziksel olarak tutarlı olur. Her durum 90°'den başlar.
- **Görev 3'te kopuş yerini öğrenci seçer;** program yalnızca kas ve önkolun ne yaptığını yazar.
- **Görev 5:** Beş düzey sırayla açılır. Uzamış durumda altı uzunluğu öğrenci tek tek ölçer, öteki iki durumda altısı birlikte ölçülür. İlk model önerisine yorum yapılmaz; düzeltme ölçümlerden sonra istenir.
- **Aktin ve miyozinin çizilen boyu** her durumda piksel piksel aynıdır; testle denetlenir. Kalsiyum, ATP ve çapraz köprü yoktur.
- **Ağırlık elde bir bantla durur;** yük indirilirken avuçtan kaymaz.
- **Senaryoda olmayan kısa metinler** (düğmeler, yönlendirmeler, "Zinciri baştan izle.") `paneller.tsx` içindedir.
- **Ortak parçalara eklenenler:** canlı doku ve yarı saydam yüzey, biçim değiştirirken yüzey yönünü de döndürür (`Hareket.yonlu`), kirişi ayrı renkle çizer (`tonRenk`) ve istenen yerde söner (`solma`).
