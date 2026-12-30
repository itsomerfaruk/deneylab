# Kaynaklar ve lisanslar

Siteye eklenen her görsel, model, yazı tipi ve kütüphane buraya yazılır.

## Görseller

| Dosya | Kaynak | Not |
|---|---|---|
| `src/gorseller/yuzer-mi-genis.webp`, `yuzer-mi-kare.webp` | Bu proje; `araclar/gorseller/yuzer_mi.py` | Hazır model veya fotoğraf kullanılmadı |
| `src/gorseller/fizik.webp`, `kimya.webp`, `biyoloji.webp` | Bu proje; `araclar/gorseller/ders.py` | Hazır model veya fotoğraf kullanılmadı |

Görseller Blender'ın Cycles ışık hesabıyla üretildi. Blender yalnızca üretim aracıdır, siteyle dağıtılmaz.
Yeniden üretmek için betikler çalıştırılır, ardından `araclar/gorseller/son-islem.py` ile WebP'ye çevrilir.

"Yüzer mi, Batar mı?" görselinde cisimler bilerek suyun üstündedir; deneyin sonucu gösterilmez.

## Yazı tipleri

| Yazı tipi | Lisans | Paket |
|---|---|---|
| Space Grotesk | SIL Open Font License 1.1 | `@fontsource-variable/space-grotesk` |
| Inter | SIL Open Font License 1.1 | `@fontsource-variable/inter` |

## Siteyle dağıtılan kütüphaneler

React, React Router, Radix UI, class-variance-authority, clsx, tailwind-merge ve Tailwind CSS. Simgeler: Lucide.
3B sahne: three.js ve React Three Fiber (ikisi de MIT). F5, F13, F16, F24, F35, K21, K6, K14, K4 ve K23'teki bütün modeller ve dokular kodla üretilir; hazır model kullanılmadı. F13'teki aletler gerçek ölçülerdedir
(kaynaklar `docs/senaryolar/f13.md`, bölüm 6), yüz tasarımları bizimdir ve marka taşımaz. F24'teki bobinlerin ölçüsü `docs/senaryolar/f24.md`, bölüm 6'daki kaynaktandır; alan kutusu, ray ve üreteç bizim tasarımımızdır. F35'teki fotoselin ışık alan yüzeyi
gerçek ölçüdedir (kaynak `docs/senaryolar/f35.md`, bölüm 6); tüp, ışık kaynağı ve ölçü aletlerinin tasarımı bizimdir. F16'daki sarsma tablası, bina modelleri, izolatör ve sönümleyici bizim tasarımımızdır; ölçüleri
`docs/senaryolar/f16.md`, bölüm 6 ve 9'dadır. Yer kesiti ve harita kurgudur, gerçek bir yerin verisi kullanılmadı.
K21'deki büret, erlenmayer ve ölçü aletlerinin tasarımı bizimdir; kapların ölçüleri
`docs/senaryolar/k21.md`, bölüm 6'dadır. K6'daki kaplar, ocak, pompa ve manzaralar da kodla üretilir; ölçüleri `docs/senaryolar/k6.md`, bölüm 6'dadır. K14'teki kaplar ve kristaller de öyledir (`docs/senaryolar/k14.md`, bölüm 6). K4'teki molekül modelleri, gaz hücresi ve tüpler kodla üretilir; ölçüler `docs/senaryolar/k4.md`, bölüm 6 ve 9'dadır. K23'teki kaplar, levhalar, köprü ve aletler de öyledir (`docs/senaryolar/k23.md`, bölüm 6).
Düğme, sekme gibi temel bileşenler shadcn/ui düzenindedir. Lisans metinleri paketlerin kendi içindedir.
