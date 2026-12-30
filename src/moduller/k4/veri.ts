import type { HibritId } from './benzetim'
import type { GazId } from './fizik'
import type { LewisId } from './lewis'
import type { MolekulId } from './molekuller'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface K4Veri {
  /** Doğrulanan Lewis yapıları */
  lewis?: LewisId[]
  /** Görev 2: açısı ölçülen ve ortaklanmamış çiftleri gösterilen moleküller */
  aci?: MolekulId[]
  cift?: MolekulId[]
  /** Hücrede ölçülen ve bağ okları toplanan gazlar */
  olcum?: GazId[]
  ok?: GazId[]
  /** 9. sınıf Görev 4 */
  kutu?: boolean
  olcut?: boolean
  /** 12. sınıf Görev 4: orbitalleri kurulan ve bir ucu çevrilen moleküller */
  orb?: HibritId[]
  uc?: HibritId[]
  /** 12. sınıf Görev 5: sınıflanan ve açısı ölçülen moleküller */
  vsepr?: MolekulId[]
  aci5?: MolekulId[]
  [k: string]: unknown
}
type Liste = 'lewis' | 'aci' | 'cift' | 'olcum' | 'ok' | 'orb' | 'uc' | 'vsepr' | 'aci5'
export function ekle<K extends Liste>(v: K4Veri, ad: K, x: NonNullable<K4Veri[K]>[number]): K4Veri {
  const l = (v[ad] ?? []) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}
export const G1_SIRA: readonly LewisId[] = ['h2o', 'co2', 'nh3', 'ch4']
export const G2_SIRA = ['co2', 'h2o', 'nh3', 'ch4'] as const
export const G3_SIRA = ['co2', 'ch4', 'nh3', 'h2o'] as const satisfies readonly GazId[]
export const G4_GAZ = ['ch3cl', 'hcl'] as const satisfies readonly GazId[]
export const HIBRIT_SIRA: readonly HibritId[] = ['c2h6', 'c2h4', 'c2h2']
export const G5_SIRA = ['beh2', 'bh3', 'ch4', 'nh3', 'h2o'] as const satisfies readonly MolekulId[]

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(sinif: number, id: string, v: K4Veri): boolean {
  const hepsi = <T,>(l: readonly T[], x?: T[]) => l.every((y) => x?.includes(y))
  if (id === 'g1') return hepsi(G1_SIRA, v.lewis)
  if (id === 'g2') return hepsi<MolekulId>(G2_SIRA, v.aci) && hepsi<MolekulId>(['h2o', 'nh3'], v.cift)
  if (id === 'g3') return hepsi<GazId>(G3_SIRA, v.olcum) && hepsi<GazId>(G3_SIRA, v.ok)
  if (id === 'g4' && sinif === 9) return hepsi<LewisId>(G4_GAZ, v.lewis) && hepsi<GazId>(G4_GAZ, v.olcum) && !!v.kutu && !!v.olcut
  if (id === 'g4') return hepsi(HIBRIT_SIRA, v.orb) && hepsi<HibritId>(['c2h6', 'c2h4'], v.uc)
  return hepsi<MolekulId>(G5_SIRA, v.vsepr) && hepsi<MolekulId>(G5_SIRA, v.aci5)
}
