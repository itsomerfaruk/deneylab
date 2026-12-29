# Eski karşılama sayfası: yeniden yapım notları

`index.html`, proje sahibinin hazırladığı ilk karşılama sayfasıdır. Değiştirilmeden, yalnızca **tasarım
örneği** olarak saklanır.

- Bu dosyayı düzenleme ve yayımlama. Yeni sayfayı React ile sıfırdan kur.
- Sayfadaki sayılar, puan ve öğretmen yorumu gerçek değildir. Hiçbirini yeni siteye taşıma.

## Korunacaklar

| Öğe | Değer |
|---|---|
| Ana renk | `hsl(221 83% 53%)` mavi |
| Vurgu rengi | `hsl(187 92% 42%)` turkuaz; yalnızca süsleme ve simgelerde, küçük yazıda kullanma |
| Metin / soluk metin | `hsl(222 47% 11%)` / `hsl(215 16% 47%)` |
| Ders renkleri | Fizik gök mavisi, kimya mor, biyoloji yeşil |
| Yazı tipleri | Başlıkta Space Grotesk, gövdede Inter |
| Logo | Mavi-turkuaz geçişli atom (dosyanın sonundaki SVG) |
| Düzen | Yapışkan üst menü, ızgaralı giriş bölümü, üç adımlı anlatım, sınıf sekmeleri, özellik kartları, alt bilgi |
| İyi yanlar | Büyük düğmeler, klavyeyle gezilen sekmeler, hareket azaltma desteği, telefonda taşmayan düzen |

## Kaldırılacaklar

1. "Bugün öğrenen öğrenci 12.480 kişi"
2. "Öğretmen onaylı içerik ★★★★★ 4,9"
3. "Fen Bilimleri Öğretmeni, Ankara" imzalı yorum
4. "DeneyLab Eğitim Teknolojileri A.Ş." ve "Tüm hakları saklıdır"
5. "%100 MEB uyumu"; yerine "MEB kazanımlarına göre hazırlanır"
6. "Kayıt süreci hızlı" (üyelik yok) ve "Temel içeriklere ücretsiz erişim" (tamamı ücretsiz)
7. "Zengin simülasyon arşivi" ve "sınıf içi gösterim araçları mevcuttur"; henüz yok

## Düzeltilecekler

1. **Slogan:** "Önce Konuyu Öğren, Sonra Deneyimle" öğrenme akışıyla çelişiyor. Öneri: "Tahmin Et, Dene,
   Nedenini Keşfet". "Nasıl Çalışır?" bölümü de beş adımlı akışa göre yeniden yazılır.
2. **Giriş görseli:** Alan çizgileri yüklere bağlanmıyor, yani fizik olarak yanlış. Pilot simülasyonu
   ("Yüzer mi, Batar mı?") tanıtan bir görsel kullan; hazır değilse "Yakında" olarak belirt.
3. **Düğmeler:** Üst menüdeki "Hemen Keşfet" ve alt bilgideki "Bize Ulaşın" sayfanın başına dönüyor.
4. **"Dersler" bağlantısı:** Sınıf sekmelerini ve kart başlıklarını üst menünün altında bırakıyor.
   "Dersler" ile "Sınıflar" aynı yere gittiği için tek bağlantı yeterli.
5. **Ders kartları:** Tıklanabilir görünüyor ama bağlantıları yok. Her kart o sınıf ve dersin simülasyon
   listesine gitmeli.
6. **Kontrast:** Turkuaz yazılar 2,2-2,4 oranında; en az 4,5 olmalı.
7. **Altyapı:** Tailwind CDN ve Google Fonts kaldırılır; ikisi de siteye derlenir.
8. **JavaScript kapalıyken** bölümlerin çoğu görünmüyor; içerik animasyona bağlı kalmamalı.
9. **Alt bilgi:** Gizlilik ve koşul metinleri bağlantı değil. Yalnızca gerçekten var olan sayfaları yaz.
10. **E-posta:** destek@deneylab.com adresinin proje sahibine ait olduğu doğrulanmadı; doğrulanana kadar
    kullanma. İletişim için GitHub issues bağlantısı yeterli.

## Ders kartlarının doğru konuları

Eski kartlardan yalnızca 9. sınıf Biyoloji yıllık planla tam uyuşuyor. 2026-2027 planlarına göre konular:

| Sınıf | Fizik | Kimya | Biyoloji |
|---|---|---|---|
| 9 | Kuvvet ve hareket, akışkanlar, enerji | Atom ve periyodik tablo, kimyasal bağlar, katı ve sıvılar | Yaşamın molekülleri, hücre, sınıflandırma |
| 10 | Kuvvet ve hareket, enerji, elektrik, dalgalar | Kimyasal tepkimeler, mol, gazlar, çözeltiler | Fotosentez, solunum, ekoloji |
| 11 | Kuvvet ve hareket, elektrik ve manyetizma, optik | Enerji, tepkime hızı, denge, asitler ve bazlar | Tepki (sinir, kas, bağışıklık), homeostazi |
| 12 | Çembersel ve harmonik hareket, dalga mekaniği, atom fiziği, modern fizik | Kimya ve elektrik, karbon kimyası, organik bileşikler | Genden proteine, enerji dönüşümleri, bitki biyolojisi |

Kartlardaki simülasyon sayısını ve adlarını `veri/simulasyonlar.json` dosyasından üret.
