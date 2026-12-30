# Biyoloji senaryoları için prompt

Beş senaryo ve beş öğretmen onay dosyası tek sohbette hazırlanır. Bu sohbette simülasyon kodlanmaz.
Kurallar `docs/PROJE.md` bölüm 28'dedir. Kodlama promptu, öğretmen onayından sonra bu dosyaya eklenir.

## Prompt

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
