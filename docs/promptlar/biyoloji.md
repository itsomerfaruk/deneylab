# Biyoloji simülasyonları için promptlar

**Durum:** Kullanıldı; beş simülasyon da bitti ve onaylandı (30 Aralık 2026). Aşağısı kayıt olarak durur.

**Durum:** Senaryolar bitti ve onaylandı (30 Aralık 2026). Sıradaki, aşağıdaki kodlama promptudur. Kurallar `docs/PROJE.md` bölüm 30'dadır.

Beşi tek sohbette, sırayla yapılır. Aynı anda beş sohbet açılmaz: ortak parçalar ve aynı dosyalar değiştiği için birbirini bozar.

## Kodlama promptu

```text
DEPO: https://github.com/itsomerfaruk/deneylab
Yazma izniyle ekle, ana daldan başla. CLAUDE.md'yi baştan sona oku ve okuma sırasını izle. docs/PROJE.md bölüm 5, 6, 12, 14, 22, 28, 29 ve 30'a uy. Her simülasyonun sahne ve dikkat notları docs/promptlar/biyoloji.md içinde.

GÖREV: Beş biyoloji simülasyonunu bu sırayla, teker teker bitir: B17, B4, B8, B26, B13. Senaryoları onaylı: docs/senaryolar/. Metinleri ve sayıları oradan aynen al. Her biri açık fizik ve kimya simülasyonları gibi tam bitmiş olsun: 3B sahne, beş adım, bütün görevler, tablolar ve grafikler, testler, belgeler; sitede açık.

BANA SORU SORMA: Hiçbir aşamada onay için durma. Görünüm onayını da sana bırakıyorum: Sahneyi 390, 1440 ve 1920 pikselde aç, ekran görüntüsüne bakıp kendin eleştir. Kalp, insan gövdesi, kol, kas, geyik ve kurt gerçeğine benzemiyorsa yeniden yap. Kararları kendin ver, sonunda bildir.

HAZIR MODEL: Açık lisanslı model kullanabilirsin (docs/PROJE.md bölüm 4). Önce indirebildiğini dene; indiremiyorsan bana sormadan kodla veya Blender ile üret. Lisansını ve kaynağını docs/KAYNAKLAR.md dosyasına yaz. Telefonda hızlı açılması için modeli küçült.

HER SİMÜLASYONDA:
1) Kendi dalında çalış (b17, b4, b8, b26, b13), sık sık depoya gönder. Buna izin veriyorum.
2) npm test, npm run build, test:modul ve test:site geçsin. Ortak kod değiştiyse açık fizik ve kimya simülasyonlarını da dene.
3) Hepsi geçerse belgeleri güncelle, ana dalla birleştir ve sonrakine geç. Birleştirmeye ve sitede yayımlamaya izin veriyorum.
4) Bir deneme geçmiyorsa o simülasyonu birleştirme. Dalında bırak, nedenini yol haritasına yaz, sonrakine geç.
5) Sonraki simülasyonu bitirince önceki birleştirmenin GitHub denetimine bak; sorun varsa düzelt.

KAYIT: Biyoloji öğretmeni senaryoları onayladı, bitmiş simülasyonları henüz görmedi. Belgelere "öğretmenin son kontrolü bekleniyor" yaz, onaylandı yazma.

DEVAM: Beşi de bitene kadar kendine şu mesajla hatırlatma kur: "Devam et: yol haritasına ve dallara bak, kaldığın yerden sürdür. Beş simülasyon da bittiyse yeni iş yapma, yalnızca raporu ver." Beşi bitince hatırlatmayı kaldır.

SONUNDA: Kısa bir rapor ver: bitenler, kalanlar, verdiğin kararlar, her simülasyon için en fazla 5 maddelik test listesi ve öğretmene göndereceğim kısa bir mesaj. Öğretmenin görmediği, onaydan sonra değişen yerleri (senaryoların 13. bölümü) mesajda ayrıca belirt. Kod yazmıyorum, sade Türkçeyle anlat.
```

## Kodlama notları

### B17: Kalbin Yolculuğu (11. sınıf)

- **Sahne:** Yarı saydam insan gövdesinde atan kalp, akciğerler ve büyük damarlar; kalbin kesiti; kılcal damarın içi, doku sıvısı ve lenf damarı. Sol karıncığın duvarı sağdakinden kalın. Kalp anatomi modeli gibi dursun; ameliyat görüntüsü olmasın.
- **Ortak parçalar:** Yakınlaşma, yarı saydam gövde ve cümle tamamlama kartı burada ortak parça olarak yapılsın; B13 ve B4 de kullanacak. Kart sıralama K21'de var.
- **Dikkat:** Kan her zaman kırmızı, yalnızca tonu değişsin; mavi-kırmızı şema ancak ölçümden sonra açılsın. Kalbin sağı izleyenin solunda. Kapakçık kartı isteğe bağlı, hiçbir koşul ona bağlanmasın. Kalp atışı seçilen hızla uyuşsun. Sağlık notu hep görünsün.

### B4: Zardan Geçiş (9. sınıf)

- **Sahne:** Zarla bölünmüş cam kap, mikroskopta alyuvar (ortası çukur disk) ve kırmızı soğan zarı, sekiz beher, patates parçaları, terazi. Kan damlası yok.
- **Ortak parçalar:** Tanecik görünümü `src/kutuphane/tanecik.ts` içinden uyarlansın; zar, iki yönlü sayaç ve mikroskop görünümü ortak parça olsun, B26 da kullanacak. Kutulara ayırma K14'te var.
- **Dikkat:** Dengede tanecikler durmasın; iki yönün sayacı 80 ve 80 göstersin. Taneciklerin hızı değişmesin. Soğanda renkli bölüm duvardan ayrılırken duvar yerinde kalsın. "İzotonik" ve benzeri adlar yalnızca isteğe bağlı kartta.

### B8: Yaşayan Orman (10. sınıf)

- **Sahne:** Karma orman yamacı; meşe, çam, otlar, kızılgeyikler, uzakta kurtlar. Bitki örtüsü ve hayvan sayısı modeldeki sayılarla birlikte değişsin. Yanında üç çizgili grafik.
- **Ortak parçalar:** Çok çizgili zaman grafiği F24'tekinden genişletilsin; ok kurma (besin ağı) yeni ortak parça olsun.
- **Dikkat:** Avlanma, ölen hayvan ve kan gösterilmesin. "Bu orman kurgudur" uyarısı hep görünsün. Sahnedeki az sayıda geyik, sayaçtaki sayıyı temsil eder; bu ekranda yazsın. Birikim örneği 5 kattır (1, 5, 25) ve sabit kural olmadığı notu yanında durur.

### B26: Dirençli Bakteriler (12. sınıf)

- **Sahne:** Kapağı kapalı yuvarlak kaplar ve üzerlerindeki koloniler; mikroskopta çubuk biçimli bakteriler. Kopya kap yapılırken damga hareketi görünsün.
- **Ortak parçalar:** Mikroskop görünümü B4'ten, grafik B8'den. Her aralığı 10 kat olan eksen ortak grafiğe eklensin.
- **Dikkat:** Hiçbir bakteri yaşarken dirençliye dönüşmesin; duyarlı olan soluklaşıp kaybolsun, dirençli olan bölünsün. Üç kopyada aynı numaralar (17, 42, 88) çıksın. İlaç adı, miktar, tedavi süresi ve üretme yöntemi hiçbir yerde yazmasın. Dirençliler renkle birlikte işaretle de ayrılsın.

### B13: Kol Nasıl Bükülür? (11. sınıf)

- **Sahne:** Yarı saydam deri altında kemikler, dirsek eklemi, pazı kası, üç başlı kol kası ve kirişler. Kasılan kas kısalıp kalınlaşsın. Kastan sarkomere beş düzeyli iniş.
- **Ortak parçalar:** Yakınlaşma, yarı saydam gövde ve model önerme kartı B17'den.
- **Dikkat:** Görev 1 ve 2'de önkol masada yatay dursun. Gevşeyen kasın kirişi gevşesin, kemiği itiyormuş gibi görünmesin. Sarkomer kısalırken aktin ve miyozinin ekrandaki boyu piksel piksel aynı kalsın; yalnızca I ve H bantları daralsın. Kalsiyum, ATP ve çapraz köprü çizilmesin.

## Senaryo promptu (kullanıldı, kayıt olarak durur)

```text
DEPO: https://github.com/itsomerfaruk/deneylab
Yazma izniyle ekle, ana daldan başla. CLAUDE.md'yi baştan sona oku ve okuma sırasını izle; ders haritası olarak docs/haritalar/biyoloji.md'yi oku. docs/PROJE.md bölüm 5, 6, 12, 14, 21 ve 28'e uy. Her senaryonun notları docs/promptlar/biyoloji.md içinde.

GÖREV: Beş biyoloji simülasyonunun senaryosunu ve öğretmen onay dosyasını (Word) bu sırayla, tek seferde hazırla: B17, B4, B8, B26, B13. Bu sohbette simülasyon kodlama.

BİÇİM: Onaylı kimya senaryolarını örnek al (docs/senaryolar/k4.md ve k23.md). Aynı 13 bölüm, aynı ayrıntı: kazanımlar, yanılgılar, ders akışı, beş adımın bütün ekran metinleri, her yanlışa özel geri bildirim, görevler ve başlangıç durumları, ölçüm tabloları, formüller ve sabitler, sadeleştirmeler, öğretmen kontrol listesi.

BANA SORU SORMA: Hiçbir aşamada onay için durma. Kararları kendin ver, gerekçesini senaryoya yaz, sonunda bildir. Emin olmadığın bilgiyi kesinmiş gibi yazma; öğretmenin kontrol listesine koy.

HER SENARYODA:
1) Kazanımları MEB'in güncel program dosyasından bul; kodu, resmî ifadeyi, yılı ve sayfayı yaz. Haritadaki kodları da bununla denetle.
2) Yanılgıların araştırma kaynağını ara. Bulamazsan bulamadığını açıkça yaz; kaynak uydurma.
3) Sayıları kaynağından al veya hesapla. Tabloları kodla hesaplayıp denetle.
4) Bitince baştan oku: bilim, dil, tablo ile metnin uyumu, sorunun yanıtını baştan ele verme. Bulduğun hataları düzelt.
5) Word dosyasını senaryodan betikle üret: docs/senaryolar/<numara>-ogretmen-onay.docx. Kimyanın ilk onay dosyalarının düzenini kullan (ea98188 kaydındaki k23-ogretmen-onay.docx): 1. sayfada nasıl kullanılacağı, 6. bölümde işaret kutulu kontrol soruları, 7. bölümde onay, düzeltmeler, ad ve imza yeri. Betiği araclar/ klasörüne koy. Word'ü sayfa sayfa görüntüye çevirip gözünle denetle.
6) biyoloji-senaryolar dalında çalış, her senaryo bitince depoya gönder. Buna izin veriyorum. Durumunu "onay-bekliyor" yap, yol haritasını güncelle, durmadan sonrakine geç.

KAYIT: Biyoloji öğretmeni hiçbirini henüz görmedi. Belgelere "onay bekliyor" yaz, onaylandı yazma. Ben onayı iletmeden ana dalla birleştirme.

DEVAM: Beşi de bitene kadar kendine şu mesajla hatırlatma kur: "Devam et: yol haritasına ve biyoloji-senaryolar dalına bak, kaldığın yerden sürdür. Beş senaryo da bittiyse yeni iş yapma, yalnızca raporu ver." Beşi bitince hatırlatmayı kaldır.

SONUNDA: Beş Word dosyasını sohbette bana ver. Öğretmene göndereceğim kısa bir mesaj yaz. Sonra kısa bir rapor ver: bitenler, kalanlar, verdiğin kararlar, öğretmenin özellikle bakması gereken noktalar (senaryo başına en fazla 5 madde). Kod yazmıyorum, sade Türkçeyle anlat.

Öğretmenin yanıtını ve düzeltmelerini bu sohbete yazacağım. O zaman düzeltmeleri kaynağından denetleyip işle, Word dosyalarını yenile, ana dalla birleştir ve biyoloji simülasyonlarını kodlama promptunu hazırla.
```

## Senaryo notları

Aşağıdakiler başlangıç fikridir. Program veya kaynak başka bir şey söylüyorsa kaynak geçerlidir; değişen yer senaryoda belirtilir.

### B17: Kalbin Yolculuğu (11. sınıf, 11.2.6)

- **Yanılgı:** "Atardamarlar her zaman oksijence zengin kan taşır." Akciğer atardamarı ve akciğer toplardamarı ölçülerek sınansın.
- **Deney fikri:** Atan kalbin kesiti; kanla birlikte küçük ve büyük dolaşımda ilerleme; kapakçıkların açılıp kapanması ile basınç grafiğinin birlikte izlenmesi; nabzın değiştirilmesi.
- **Dikkat:** Oksijence fakir kan mavi değil, koyu kırmızıdır; şemalardaki mavi bir gösterimdir ve ekranda yazmalıdır. Kalbin sağı ve solu, kalbin sahibine göredir. Kapakçıkları açıp kapatan basınç farkıdır.
  Kan yalnızca damarın ve kalbin içinde görünür; ameliyat görüntüsü olmaz. Nabız ve basınç değerleri, öğrencinin kendi sağlığı hakkında sonuç çıkarmasına yol açmamalı.

### B4: Zardan Geçiş (9. sınıf, 9.2.2 ve 9.2.3)

- **Yanılgı:** "Denge kurulunca moleküllerin hareketi durur." Dengede iki yöndeki geçişlerin sayılması, geçişin sürdüğünü ama net değişimin sıfır olduğunu göstersin.
- **Deney fikri:** Hayvan ve bitki hücresinin üç ayrı derişimdeki çözeltiye konması; hacim veya kütle ölçümü; madde geçiş yollarının karşılaştırılması.
- **Dikkat:** Suyun yönü "çok suludan az suluya" gibi yanlış kurala açık bir dille değil, programın diliyle anlatılsın. Hayvan hücresi patlayabilir, bitki hücresini duvar korur.
  Kimyadaki tanecik görünümü (`src/kutuphane/tanecik.ts`) ve deney düzeni yeniden kullanılabilir. Tanecik sayıları hesapla uyuşmalı.

### B8: Yaşayan Orman (10. sınıf, 10.2.1-10.2.3)

- **Yanılgı:** "Yırtıcılar yok olursa otçullar sürekli çoğalır." Yırtıcı çıkınca otçul önce artsın, sonra besin yetmediği için azalsın.
- **Deney fikri:** Bitki, otçul ve yırtıcı sayılarının yıllar içindeki grafiği; ortamın kaldırabileceği birey sayısı; enerjinin basamaklar arasında azalması.
- **Dikkat:** Türler Türkiye ormanlarında gerçekten birlikte yaşayan türlerden seçilsin ve kaynağı yazılsın. Sayılar bir modelden geliyorsa bu, ekranda söylensin; gerçek bir yerin sayımı gibi sunulmasın.
  Enerjinin yaklaşık %10'unun aktarılması ortalama bir değerdir, kesin yasa gibi yazılmasın. Avlanma kanlı gösterilmez.

### B26: Dirençli Bakteriler (12. sınıf, 12.4.1.1)

- **Yanılgı:** "Bakteri antibiyotiğe alışarak direnç kazanır." Direnç ilaçtan önce, birkaç bakteride rastgele vardır; antibiyotik onu yaratmaz, ayıklar. Tek bir bakterinin yaşamı boyunca değişmediği görünsün.
- **Deney fikri:** Antibiyotiksiz ve antibiyotikli ortamda nesiller boyu sayım; dirençli bakterinin oranının izlenmesi; aynı ilacın yeniden verilmesi.
- **Dikkat, haritadaki fikir değişebilir:** Haritada "tedaviyi yarıda keser" yazıyor. "Tedaviyi yarıda bırakmak direnci artırır" cümlesi bilimsel olarak tartışmalıdır
  ([Llewelyn ve ark., BMJ 358, j3418, 2017](https://doi.org/10.1136/bmj.j3418)). Güncel kaynaklardan denetle; görevi bu cümleyi kanıtlıyormuş gibi kurma, gerekirse değiştir. Öğretmene ayrıca sor.
- **Güvenlik:** İlaç adı, doz ve tedavi süresi yazılmaz. Gerekli tek cümle: antibiyotik yalnızca hekim yazınca ve hekimin söylediği gibi kullanılır. Evde veya okulda dirençli bakteri üretmeyi anlatan yöntem bilgisi verilmez.

### B13: Kol Nasıl Bükülür? (11. sınıf, 11.1.9 ve 11.1.10)

- **Yanılgı:** "Kas, kemiği iterek de hareket ettirir." Kol açılırken de çeken bir kas olduğu görülsün.
- **Deney fikri:** Gerçekçi kolun bükülmesi ve açılması; kas çiftinin izlenmesi; kastan kas lifine ve sarkomere inme; sarkomerin boyunun ölçülmesi.
- **Dikkat:** Kasılırken iplikler kısalmaz, birbirinin arasına kayar; hangi bandın değiştiği, hangisinin değişmediği sayılarla tutarlı olsun. Kasın kasılması her zaman kısalması demek değildir (yükü sabit tutarken).
  Kaslar anatomi modeli gibi görünsün; yara veya ameliyat izlenimi vermesin.
