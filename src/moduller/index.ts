import type { ModulKaynagi } from '@/sablon/tipler'

/**
 * Biten simülasyonlar. Yeni modül eklemek için:
 * 1. src/moduller/<numara>/ klasöründe Modul tipinde bir nesne dışa aktar.
 * 2. Buraya satırını ekle: F5: () => import('./f5').then((m) => m.modul)
 *    İçeriği sınıfa göre değişiyorsa modul, (sinif) => Modul biçiminde bir işlevdir (örnek: k4).
 * 3. veri/simulasyonlar.json içinde durum alanını "yayinda" yap.
 */
export const moduller: Record<string, () => Promise<ModulKaynagi>> = {
  K21: () => import('./k21').then((m) => m.modul),
  K6: () => import('./k6').then((m) => m.modul),
  K14: () => import('./k14').then((m) => m.modul),
  K4: () => import('./k4').then((m) => m.modul),
  K23: () => import('./k23').then((m) => m.modul),
  B17: () => import('./b17').then((m) => m.modul),
  B4: () => import('./b4').then((m) => m.modul),
  B8: () => import('./b8').then((m) => m.modul),
  B26: () => import('./b26').then((m) => m.modul),
  B13: () => import('./b13').then((m) => m.modul),
  F5: () => import('./f5').then((m) => m.modul),
  F13: () => import('./f13').then((m) => m.modul),
  F16: () => import('./f16').then((m) => m.modul),
  F24: () => import('./f24').then((m) => m.modul),
  F35: () => import('./f35').then((m) => m.modul),
}
