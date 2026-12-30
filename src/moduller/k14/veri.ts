import { BASINCLAR, SICAKLIKLAR, type Basinc, type G1Madde, type G2Madde, type GazSicaklik, type Sicaklik } from './baslangic'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface K14Veri {
  /** Görev 1: süzülüp tartılan ve iletkenliği ölçülen maddeler */
  g1?: G1Madde[]
  ilet?: G1Madde[]
  tanim?: boolean
  /** Görev 2: "kno3/40" */
  g2?: string[]
  /** Görev 3: incelenen sıcaklıklar */
  g3?: Sicaklik[]
  /** Görev 4: 'soguk', 'kristal', 'tepe', 'son' */
  g4?: string[]
  ayir1?: boolean
  ayir2?: boolean
  /** Görev 5: "20/4" (sıcaklık/basınç), katı denemesi, açılan kapak */
  g5?: string[]
  kati?: boolean
  kapak?: boolean
  [k: string]: unknown
}
type Liste = 'g1' | 'ilet' | 'g2' | 'g3' | 'g4' | 'g5'
export function ekle<K extends Liste>(v: K14Veri, ad: K, x: NonNullable<K14Veri[K]>[number]): K14Veri {
  const l = (v[ad] ?? []) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}
export const G1_SIRA: readonly G1Madde[] = ['kno3', 'nacl', 'seker']
export const G2_SIRA: readonly G2Madde[] = ['kno3', 'nacl', 'seryum']
export const cift = (a: string | number, b: string | number) => `${a}/${b}`
/** KNO₃ ve NaCl'nin 20 °C değerleri Görev 1'den hazırdır */
export const g2Olculdu = (v: K14Veri, m: G2Madde, t: Sicaklik) => (t === 20 && m !== 'seryum') || !!v.g2?.includes(cift(m, t))
export const g5Olculdu = (v: K14Veri, t: GazSicaklik, p: Basinc) => !!v.g5?.includes(cift(t, p))

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: K14Veri): boolean {
  if (id === 'g1') return G1_SIRA.every((m) => v.g1?.includes(m) && v.ilet?.includes(m)) && !!v.tanim
  if (id === 'g2') return G2_SIRA.every((m) => SICAKLIKLAR.every((t) => g2Olculdu(v, m, t)))
  if (id === 'g3') return SICAKLIKLAR.every((t) => v.g3?.includes(t))
  if (id === 'g4') return ['soguk', 'tepe', 'son'].every((x) => v.g4?.includes(x)) && !!v.ayir1 && !!v.ayir2
  return BASINCLAR.every((p) => g5Olculdu(v, 20, p)) && g5Olculdu(v, 5, 4) && g5Olculdu(v, 40, 4) && !!v.kati && !!v.kapak
}
