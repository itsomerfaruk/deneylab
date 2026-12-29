import type { DenemeId } from './baslangic'
import type { Yukseklik } from './fizik'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface K6Veri {
  /** Görev 1: basınçölçeri okunan denemeler ve doldurulan değişken kartları */
  g1?: DenemeId[]
  kart?: DenemeId[]
  /** Görev 2: geçilen sıcaklıklar, kaynarken okunan güçler, 20 °C'tan tek güçle kaynatılan güçler */
  g2t?: number[]
  g2g?: number[]
  g2s?: number[]
  /** Görev 3: kaynama sıcaklığı ölçülen yükseklikler ve demlenen çaylar */
  g3?: Yukseklik[]
  cay?: Yukseklik[]
  /** Görev 4: 'v60', 'v20', 'duduklu' */
  g4?: string[]
  /** Görev 5: açılan kartlar ve sıralama */
  acik?: number[]
  sira?: boolean
  [k: string]: unknown
}
type Liste = 'g1' | 'kart' | 'g2t' | 'g2g' | 'g2s' | 'g3' | 'cay' | 'g4' | 'acik'
/** Listeye bir kez eklenir; zaten varsa veri olduğu gibi kalır */
export function ekle<K extends Liste>(v: K6Veri, ad: K, x: NonNullable<K6Veri[K]>[number]): K6Veri {
  const l = (v[ad] ?? []) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}
export const G2_SICAKLIK = [60, 80, 90, 100] as const
export const KARSILASTIRMA = ['miktar', 'sicaklik', 'cins'] as const
export const G4_OLCUM = ['v20', 'v60', 'duduklu'] as const

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: K6Veri): boolean {
  if (id === 'g1') return (['baslangic', ...KARSILASTIRMA] as const).every((x) => v.g1?.includes(x)) && KARSILASTIRMA.every((x) => v.kart?.includes(x))
  if (id === 'g2') return [1000, 2000].every((g) => v.g2g?.includes(g))
  if (id === 'g3') return ([2000, 4000] as const).every((h) => v.g3?.includes(h))
  if (id === 'g4') return G4_OLCUM.every((x) => v.g4?.includes(x))
  return !!v.acik?.includes(1) && !!v.acik.includes(2) && !!v.sira
}
