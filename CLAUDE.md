# DeneyLab: yapay zekâ çalışma talimatı

Bu dosya, depoda çalışan yapay zekâ içindir. Kod yazmadan önce baştan sona oku.

## Proje nedir?

DeneyLab; lise (9-12. sınıf) Fizik, Kimya ve Biyoloji için ücretsiz, açık kaynak, web tabanlı bir
öğrenme sitesidir. Hedef, laboratuvara erişemeyen veya soyut konularda zorlanan öğrencilerdir.
Öğretmenler aynı sayfayı akıllı tahtada kullanabilir. Ticari değildir.

DeneyLab, öğrencinin rastgele kurcaladığı bir simülasyon arşivi **değildir**. Her modül öğrenciyi adım
adım yönlendirir, neden-sonuç ilişkisini açıklar ve bilinen bir kavram yanılgısını düzeltir.

## Önce şunları oku

| Sıra | Dosya | Ne için |
|---|---|---|
| 1 | `docs/YOL-HARITASI.md` | Şu an neredeyiz, sıradaki iş ne |
| 2 | `docs/PROJE.md` | Bütün kararlar ve kurallar |
| 3 | `veri/simulasyonlar.json` | 89 simülasyonun listesi: sınıf, kazanım, yanılgı, durum |
| 4 | `docs/haritalar/<ders>.md` | Seçimlerin gerekçesi. Yalnızca üzerinde çalıştığın dersi oku |
| 5 | `arsiv/eski-karsilama/NOTLAR.md` | Yalnızca karşılama sayfası üzerinde çalışırken: neyi koru, neyi düzelt |

## Kiminle çalışıyorsun?

Proje sahibi bilişim teknolojileri öğretmenidir. Kod yazmaz; test eder ve karar verir. Onunla sade
Türkçeyle konuş. Branş öğretmenleri her modülün bilimsel doğruluğunu yayından önce onaylar.

## Değişmez kurallar

1. **Gerçekçi görünüm.** Kas, kalp, insan, cam, su ve metal gerçeğine benzemeli. Ölçüt: "Öğrenci bunu
   görünce gerçeğini tanır mı?" Cevap hayırsa yeniden yap.
2. **Kazanıma bağlılık.** Her modül `veri/simulasyonlar.json` içindeki kazanım kodlarını karşılar.
3. **Öğrenme akışı sabittir:** yanılgı sorusu, tahmin, rehberli deney, açıklama, yeni duruma aktarma.
   Deneyin sonucunu baştan söyleme.
4. **Bilimsel doğruluk.** Hesaplar arayüzden ayrı dosyada durur ve otomatik testle denetlenir. Emin
   olmadığın bilgiyi kesinmiş gibi yazma; öğretmen kontrol listesine ekle.
5. **Model uyarısı.** Atom, alan, molekül gibi görüntülerde "Bu bir modeldir; renkler ve boyutlar
   temsilîdir" yazar.
6. **Uydurma bilgi yok.** Sahte kullanıcı sayısı, puan, yorum veya kurum bilgisi kullanma.
7. **Öğrenci gizliliği.** Üyelik yok, kişisel veri toplanmaz.
8. **Herkes kullanabilmeli.** Telefon, bilgisayar ve akıllı tahta; klavyeyle kullanım; yeterli kontrast;
   yalnızca renge dayanmayan anlatım.
9. **Derslere özel kurallar** (kimya güvenliği, biyoloji ve deprem görüntüleri) `docs/PROJE.md`
   bölüm 6'dadır.

## Teknik temel

React, TypeScript, Vite, Tailwind CSS ve shadcn/ui. 3B için React Three Fiber. Kütüphane, yazı tipi ve
modeller sitenin içinden sunulur. Hazır model eklerken lisansını ve kaynağını `docs/KAYNAKLAR.md`
dosyasına yaz; dosya yoksa oluştur.

### Komutlar

| Komut | Ne yapar |
|---|---|
| `npm install` | Kurulum (Node 22 veya üstü) |
| `npm run dev` | Geliştirme sunucusu |
| `npm test` | Veri dosyası ve hesap testleri |
| `npm run build` | Tür denetimi, derleme ve bütün sayfaların HTML olarak yazılması (`dist/`) |
| `npm run test:site` | Sayfaları, menüleri ve şablonu 390, 1440 ve 1920 pikselde gerçek tarayıcıda dener. Önce `npm run build` |
| `npm run test:modul -- f5` | Yalnızca yazılan simülasyonu baştan sona dener (yaklaşık 1 dakika). Önce `npm run build` |
| `npm run build:deneme` | Tek sayfadan açılan deneme sürümü (`dist-deneme/`) |

Site alt klasörde yayımlanacaksa derlerken `SITE_KOKU=/deneylab/` verilir.

### Kod nerede?

| Yol | İçerik |
|---|---|
| `src/veri/` | `veri/simulasyonlar.json` dosyasını okur; listeler buradan gelir, elle yazılmaz |
| `src/sayfalar/` | Karşılama, sınıf, liste ve simülasyon sayfaları |
| `src/sablon/` | Beş adımlı ortak şablon. İçerik biçimi `tipler.ts`, örnek `ornekModul.tsx` |
| `src/moduller/` | Biten simülasyonlar. Yeni modülün nasıl ekleneceği `index.ts` içinde yazar |
| `src/bilesenler/ui/` | shadcn/ui düzenindeki temel bileşenler |
| `araclar/` | Sayfa yazma, tarayıcı testi ve görsel üretme betikleri |

## Çalışma şekli

- **Süreyi iyi kullan.** Yalnızca değişen yeri dene: simülasyon değiştiyse `test:modul`, sayfalar veya şablon değiştiyse
  `test:site`, yalnızca belge değiştiyse hiçbiri. Ana dala girdikten sonra GitHub denetiminin başında bekleme; proje sahibine
  haber ver. GitHub aynı denemeleri kendisi yapar, sorun varsa siteyi yayımlamaz.
- Bir komut beklenenden uzun sürerse nedenini ara; aynı uzun işi yineleme. 10 dakikayı aşacak iş varsa önceden söyle.

- Bir seferde tek iş yap: önce senaryo, sonra onay, sonra simülasyon.
- Senaryosu öğretmence onaylanmamış simülasyonu kodlamaya başlama.
- Küçük kararları kendin ver ve kısaca bildir. Geri dönüşü zor kararlarda sor.
- Göstermeden önce sayfayı gerçekten aç; 390, 1440 ve 1920 piksel genişlikte dene.
- Denemediğin bir şeye "çalışıyor" deme.
- İş bitince proje sahibine en fazla 10 maddelik bir test listesi ver.

## Her işin sonunda güncelle

- `docs/YOL-HARITASI.md`: biten ve sıradaki iş
- `veri/simulasyonlar.json`: simülasyonun `durum` alanı
- `docs/PROJE.md`: yeni veya değişen karar
