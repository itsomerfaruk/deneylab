import alakarga from './kareler/alakarga.webp'
import domuz from './kareler/domuz.webp'
import geyikTavsan from './kareler/geyik-tavsan.webp'
import geyik from './kareler/geyik.webp'
import ikiErkek from './kareler/iki-erkek.webp'
import kene from './kareler/kene.webp'
import kurtGeyik from './kareler/kurt-geyik.webp'
import kurt from './kareler/kurt.webp'
import mantar from './kareler/mantar.webp'
import meseOt from './kareler/mese-ot.webp'
import tavsan from './kareler/tavsan.webp'
import tilki from './kareler/tilki.webp'
import yosun from './kareler/yosun.webp'

/** Görüntüler araclar/modeller/b8_kare.py ile çizildi; fotoğraf değildir. Sıra, icerik.ts'teki ILISKILER ve KAYITLAR ile aynıdır. */
export const ILISKI_KARESI = [
  [kurtGeyik, 'Orman kenarında bir kurt, uzaktaki kızılgeyiklere bakıyor.'],
  [ikiErkek, 'Boynuzlu iki erkek kızılgeyik karşı karşıya duruyor.'],
  [geyikTavsan, 'Bir kızılgeyik ve bir tavşan aynı çayırda.'],
  [alakarga, 'Meşe dalında, gagasında palamut tutan mavi kanatlı bir alakarga.'],
  [yosun, 'Meşe gövdesine tutunmuş yeşil karayosunları.'],
  [kene, 'Kızılgeyiğin tüyleri arasında bir kene, çok yakından.'],
] as const
export const KAYIT_KARESI = [
  [meseOt, 'Meşe gövdesi, fidanlar ve güneş alan otlar.'],
  [tavsan, 'Otların arasında bir tavşan.'],
  [geyik, 'Biri başını kaldırmış, biri otlayan iki kızılgeyik.'],
  [domuz, 'Yaprakların arasında, palamutların önünde bir yaban domuzu.'],
  [tilki, 'Orman yolunda bir kızıl tilki.'],
  [kurt, 'Ormanda yürüyen bir kurt, arkada ikincisi.'],
  [mantar, 'Çürüyen kütüğün ve ölü yaprakların üstünde mantarlar.'],
] as const
