import { GIZLI, type IsikId, type MetalId, type Parlaklik } from './fizik'

export interface Ayar {
  metal: MetalId
  /** Tüpün üstünde metalin adı yazmaz (Görev 5) */
  gizli: boolean
  isik: IsikId
  parlaklik: Parlaklik
  acik: boolean
  gerilim: number
}
/** Görevlerin başlangıç durumu (senaryodaki tablo) */
export const BASLA: Record<string, Ayar> = {
  g1: { metal: 'sezyum', gizli: false, isik: 'kirmizi', parlaklik: 1, acik: false, gerilim: 0 },
  g2: { metal: 'sezyum', gizli: false, isik: 'mor', parlaklik: 1, acik: true, gerilim: 0 },
  g3: { metal: 'sezyum', gizli: false, isik: 'mavi-yesil', parlaklik: 1, acik: true, gerilim: 0 },
  g4: { metal: 'kalsiyum', gizli: false, isik: 'mavi-yesil', parlaklik: 1, acik: true, gerilim: 0 },
  g5: { metal: GIZLI, gizli: true, isik: 'morotesi1', parlaklik: 1, acik: true, gerilim: 0 },
}
