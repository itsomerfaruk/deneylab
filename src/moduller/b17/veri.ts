import { DAMARLAR, DURUM_SIRA, OLCULER, type DurumId, type OlcuId } from './fizik'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface B17Veri {
  /** Görev 1: ilk önerilen sıra, izlenen durak sayısı, doğru sıra, denenen kapakçık */
  model?: number[]
  izlendi?: number
  sira?: boolean
  kapak?: boolean
  /** Görev 2: yönü bulunup kaydedilen damarlar */
  g2?: OlcuId[]
  /** Görev 3: ölçülen duraklar ve duvarı incelenenler (DAMARLAR sırası) */
  g3?: number[]
  duvar?: number[]
  /** Görev 4: net basıncı ve yönü bulunan noktalar; kapalı lenfle izlenen saatler */
  g4?: number[]
  saat?: number[]
  /** Görev 5 */
  g5?: DurumId[]
  tutuldu?: boolean
  oklar?: [string, string][]
  cumle?: boolean
  [k: string]: unknown
}
type Liste = 'g2' | 'g3' | 'duvar' | 'g4' | 'saat' | 'g5'
export function ekle<K extends Liste>(v: B17Veri, ad: K, x: NonNullable<B17Veri[K]>[number]): B17Veri {
  const l = (v[ad] ?? []) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}
export const DURAK_SAYISI = 10
/** Görev 5'te modele eklenen üç ok */
export const YENI_OKLAR: [string, string][] = [['kilcal', 'doku'], ['doku', 'kilcal'], ['doku', 'lenf']]

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: B17Veri): boolean {
  if (id === 'g1') return !!v.model && (v.izlendi ?? 0) >= DURAK_SAYISI && !!v.sira && !!v.kapak
  if (id === 'g2') return OLCULER.every((o) => v.g2?.includes(o.id))
  if (id === 'g3') return DAMARLAR.every((_, i) => v.g3?.includes(i)) && DAMARLAR.some((d, i) => d.tur === 'atardamar' && v.duvar?.includes(i)) && !!v.duvar?.includes(2)
  if (id === 'g4') return [0, 1, 2].every((i) => v.g4?.includes(i)) && !!v.saat?.includes(24)
  return DURUM_SIRA.every((d) => v.g5?.includes(d)) && !!v.tutuldu && YENI_OKLAR.every(([a, b]) => v.oklar?.some(([x, y]) => x === a && y === b)) && !!v.cumle
}
