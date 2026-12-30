import { MADDE_SIRA, PATATES, SAYIM_DAKIKALARI, SEKERLI, TUZLU, type MaddeId } from './fizik'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface B4Veri {
  /** Görev 1: kaydedilen dakikalar; işaretlenen tanecik izlendi mi */
  g1?: number[]
  izlendi?: boolean
  /** Görev 2: enerji açıkken ve kesikken izlenen maddeler; iki ayırma */
  acik?: MaddeId[]
  kesik?: MaddeId[]
  grup?: boolean
  ad?: boolean
  /** Görev 3 ve 4: hacmi ölçülen çözeltiler */
  g3?: number[]
  tuz?: boolean
  g4?: number[]
  duvar?: number[]
  kiyas?: boolean
  /** Görev 5: plan, tartım aşaması (1: ilk kütleler, 2: son kütleler), hesaplananlar, grafik */
  plan?: boolean
  tarti?: number
  hesap?: number[]
  hepsi?: boolean
  grafik?: boolean
  [k: string]: unknown
}
type Liste = 'g1' | 'acik' | 'kesik' | 'g3' | 'g4' | 'duvar' | 'hesap'
export function ekle<K extends Liste>(v: B4Veri, ad: K, x: NonNullable<B4Veri[K]>[number]): B4Veri {
  const l = (v[ad] ?? []) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}
/** Öğrencinin kendisinin hesapladığı iki örnek: biri artan, biri azalan. Kalanları aynı bağıntıyla program doldurur. */
export const ELLE = [0, 5]
export const hesaplandi = (v: B4Veri, i: number) => !!v.hepsi || !!v.hesap?.includes(i)

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: B4Veri): boolean {
  if (id === 'g1') return SAYIM_DAKIKALARI.every((d) => v.g1?.includes(d)) && !!v.izlendi
  if (id === 'g2') return MADDE_SIRA.every((m) => v.acik?.includes(m) && v.kesik?.includes(m)) && !!v.grup && !!v.ad
  if (id === 'g3') return TUZLU.every((t) => v.g3?.includes(t)) && !!v.tuz
  if (id === 'g4') return SEKERLI.every((t) => v.g4?.includes(t) && v.duvar?.includes(t)) && !!v.kiyas
  return !!v.plan && (v.tarti ?? 0) >= 2 && PATATES.every((_, i) => hesaplandi(v, i)) && !!v.grafik
}
/** Görev 5: seçilen beherdeki patates hücresinin zarından geçen su (içeri, dışarı). Farkı kütledeki değişimle orantılıdır. */
export function patatesSuyu(beher: number, pay: number): [number, number] {
  const [, ilk, son] = PATATES[beher]
  const fark = Math.round((100 * (son - ilk)) / ilk)
  return (fark >= 0 ? [60 + fark, 60] : [60, 60 - fark]).map((x) => Math.round(x * pay)) as [number, number]
}
