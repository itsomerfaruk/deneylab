import { DENEMELER, KOPRULER, PILLER, type DenemeId, type DerisimId, type KopruId, type PilId } from './baslangic'
import { DURAKLAR, type Metal } from './fizik'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface K23Veri {
  g1?: DenemeId[]
  /** Görev 2: 1,10 V okundu, etiketler yerinde */
  okundu?: boolean
  etiket?: boolean
  g3?: KopruId[]
  /** Görev 4: gerilimi okunan ve anodu bulunan piller */
  g4?: PilId[]
  sira?: boolean
  /** Görev 5: okunan süreler ve isteğe bağlı derişimler */
  g5?: number[]
  derisim?: DerisimId[]
  [k: string]: unknown
}
type Liste = 'g1' | 'g3' | 'g4' | 'g5' | 'derisim'
export function ekle<K extends Liste>(v: K23Veri, ad: K, x: NonNullable<K23Veri[K]>[number]): K23Veri {
  const l = (v[ad] ?? []) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}
/** İki metalin tablodaki satırı */
export const pilId = (a: Metal, b: Metal) => PILLER.find((p) => p === `${a}-${b}` || p === `${b}-${a}`)!
/** Çinko - bakır satırı Görev 2'den hazırdır */
export const g4Bulundu = (v: K23Veri, p: PilId) => p === 'zn-cu' || !!v.g4?.includes(p)

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: K23Veri): boolean {
  if (id === 'g1') return DENEMELER.every((d) => v.g1?.includes(d.id))
  if (id === 'g2') return !!v.okundu && !!v.etiket
  if (id === 'g3') return KOPRULER.every((k) => v.g3?.includes(k))
  if (id === 'g4') return PILLER.every((p) => g4Bulundu(v, p)) && !!v.sira
  return DURAKLAR.every((d) => v.g5?.includes(d))
}
