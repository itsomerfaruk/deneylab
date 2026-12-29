# DeneyLab

**Site:** https://itsomerfaruk.github.io/deneylab/

Lise öğrencileri için ücretsiz Fizik, Kimya ve Biyoloji simülasyonları.

DeneyLab, laboratuvara erişemeyen veya soyut konularda zorlanan 9-12. sınıf öğrencileri için hazırlanan
bir öğrenme sitesidir. Öğrenci önce tahmin eder, sonra adım adım dener ve sonucun nedenini keşfeder.
İçerik MEB yıllık planlarındaki kazanımlara göre seçilir.

## Durum

Açık simülasyonlar: **Yüzer mi, Batar mı?** (9. sınıf Fizik, kaldırma kuvveti) ve **Devre Laboratuvarı** (10. sınıf Fizik,
Ohm Yasası, dirençlerin ve üreteçlerin bağlanması). Güncel durum:
[yol haritası](docs/YOL-HARITASI.md).

| Ders | Planlanan simülasyon | Karşılanan kazanım |
|---|---|---|
| [Fizik](docs/haritalar/fizik.md) | 35 | 105 / 144 |
| [Kimya](docs/haritalar/kimya.md) | 28 | 79 / 100 |
| [Biyoloji](docs/haritalar/biyoloji.md) | 26 | 62 / 84 |
| **Toplam** | **89** | **246 / 328** |

İlk sürümde her dersten beş, toplam 15 simülasyon hedefleniyor. Sırada
"Devre Laboratuvarı" (10. sınıf Fizik) var.

## Depoda ne var?

| Yol | İçerik |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Yapay zekâ için çalışma talimatı |
| [docs/PROJE.md](docs/PROJE.md) | Amaç, kararlar ve kurallar |
| [docs/YOL-HARITASI.md](docs/YOL-HARITASI.md) | Yapılacaklar ve ilerleme |
| [docs/senaryolar/](docs/senaryolar/) | Simülasyonların öğretmen onaylı ders senaryoları |
| [docs/haritalar/](docs/haritalar/) | Ders ders seçilen simülasyonlar ve gerekçeleri |
| [veri/simulasyonlar.json](veri/simulasyonlar.json) | Aynı listenin sitenin kullanacağı veri hali |
| [src/](src/) | Sitenin kodu |
| [docs/KAYNAKLAR.md](docs/KAYNAKLAR.md) | Görsel, yazı tipi ve kütüphane kaynakları |
| [arsiv/eski-karsilama/](arsiv/eski-karsilama/) | İlk karşılama sayfası ve yeniden yapım notları. İçindeki sayılar ve yorumlar gerçek değildir |

## Bilgisayarında çalıştırma

Node.js 22 veya üstü gerekir.

```
npm install
npm run dev
```

Testler: `npm test`, ardından `npm run build` ve `npm run test:site`.

## Katkı

Simülasyon seçimleri taslaktır ve branş öğretmenlerinin onayına sunulur. Hata veya öneri için bir
[issue](https://github.com/itsomerfaruk/deneylab/issues) açabilirsiniz.

## Lisans

Lisans henüz kesinleşmedi. Öneri: kod için MIT, ders içeriği için CC BY-SA.
