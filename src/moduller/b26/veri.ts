import { BAKTERILER, GUNLER, KOPYA, NESILLER } from './fizik'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface B26Veri {
  /** Görev 1: antibiyotikten önce geni okunan bakteriler; antibiyotik verildi; C'nin geni yeniden okundu */
  once?: string[]
  verildi?: boolean
  sonra?: boolean
  /** Görev 2: yapılan kopya sayısı, numaraları yazılan kopyalar, ana kapta geni okunan koloniler */
  kopya?: number
  yazilan?: number[]
  koloni?: number[]
  /** Görev 3: antibiyotikli ve antibiyotiksiz kapta kaydedilen nesiller */
  g3?: number[]
  /** Görev 4: antibiyotiksiz 20 nesil beklendi; antibiyotik yeniden verilip izlendi */
  bekledi?: boolean
  yeniden?: boolean
  /** Görev 5: okunan günler */
  g5?: number[]
  [k: string]: unknown
}
type Liste = 'once' | 'yazilan' | 'koloni' | 'g3' | 'g5'
export function ekle<K extends Liste>(v: B26Veri, ad: K, ...x: NonNullable<B26Veri[K]>[number][]): B26Veri {
  const l = (v[ad] ?? []) as (typeof x)[number][]
  const y = x.filter((a) => !l.includes(a))
  return y.length ? { ...v, [ad]: [...l, ...y] } : v
}
/** Görev 4: antibiyotik yeniden verilince en az bu kadar nesil izlenir; Görev 3'teki en düşük sayı bu sürede görülmüştü */
export const YENIDEN_NESIL = 5

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: B26Veri): boolean {
  if (id === 'g1') return BAKTERILER.every((b) => v.once?.includes(b)) && !!v.verildi && !!v.sonra
  if (id === 'g2') return (v.yazilan?.length ?? 0) >= KOPYA && [17, 42, 88].every((k) => v.koloni?.includes(k))
  if (id === 'g3') return NESILLER.every((n) => v.g3?.includes(n))
  if (id === 'g4') return !!v.bekledi && !!v.yeniden
  return GUNLER.every((g) => v.g5?.includes(g))
}
