import type { Modul } from '@/sablon/tipler'

/**
 * Biten simülasyonlar. Yeni modül eklemek için:
 * 1. src/moduller/<numara>/ klasöründe Modul tipinde bir nesne dışa aktar.
 * 2. Buraya satırını ekle: F5: () => import('./f5').then((m) => m.modul)
 * 3. veri/simulasyonlar.json içinde durum alanını "yayinda" yap.
 * Durumu "yayinda" olmayan modül sitede açılmaz; F5 şimdilik yalnızca /f5-onizleme adresindedir.
 */
export const moduller: Record<string, () => Promise<Modul>> = {
  F5: () => import('./f5').then((m) => m.modul),
}
