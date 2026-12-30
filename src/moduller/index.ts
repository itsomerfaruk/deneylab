import type { Modul } from '@/sablon/tipler'

/**
 * Biten simülasyonlar. Yeni modül eklemek için:
 * 1. src/moduller/<numara>/ klasöründe Modul tipinde bir nesne dışa aktar.
 * 2. Buraya satırını ekle: F5: () => import('./f5').then((m) => m.modul)
 * 3. veri/simulasyonlar.json içinde durum alanını "yayinda" yap.
 */
export const moduller: Record<string, () => Promise<Modul>> = {
  K21: () => import('./k21').then((m) => m.modul),
  K6: () => import('./k6').then((m) => m.modul),
  K14: () => import('./k14').then((m) => m.modul),
  F5: () => import('./f5').then((m) => m.modul),
  F13: () => import('./f13').then((m) => m.modul),
  F16: () => import('./f16').then((m) => m.modul),
  F24: () => import('./f24').then((m) => m.modul),
  F35: () => import('./f35').then((m) => m.modul),
}
