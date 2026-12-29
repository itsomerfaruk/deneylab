import type { Titrasyon } from './fizik'

/** Görevlerin başlangıç durumu ve Görev 3'ün asitleri (senaryo, bölüm 6) */
export type OrnekId = 'g1' | 'g2' | 'a060' | 'a140' | 'g4' | 'g5'
export type Alet = 'ph' | 'iletkenlik' | 'yok'
export interface Ornek extends Titrasyon {
  alet: Alet
  /** Derişimi yazmayan örnekte sayaçlar gizlidir */
  gizli?: boolean
}
const asit = (derisim: number) => ({ kapta: 'asit', hacim: 25, derisim, titrant: 0.1 }) as const
export const ORNEKLER: Record<OrnekId, Ornek> = {
  g1: { ...asit(0.1), alet: 'ph' },
  g2: { ...asit(0.1), alet: 'iletkenlik' },
  a060: { ...asit(0.06), alet: 'ph' },
  a140: { ...asit(0.14), alet: 'ph' },
  g4: { ...asit(0.082), alet: 'yok', gizli: true },
  g5: { kapta: 'baz', hacim: 20, derisim: 0.15, titrant: 0.1, alet: 'yok', gizli: true },
}
export const GOREV_ORNEGI: Record<string, OrnekId> = { g1: 'g1', g2: 'g2', g3: 'a060', g4: 'g4', g5: 'g5' }
