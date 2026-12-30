import { DOGRU_MODEL, DURUMLAR, OLCUM_ACILARI, UZUNLUKLAR, YUKLER, type KasId, type ParcaId } from './fizik'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface B13Veri {
  /** Görev 1: sinyal verilen kaslar; boyu ölçülen açılar */
  sinyal?: KasId[]
  aci?: number[]
  /** Görev 2: denenen durumlar (0: kasılı, 1: iki kas gevşek, 2: üç başlı kasılı); kiriş itiliyor mu diye bakıldı */
  g2?: number[]
  itme?: boolean
  /** Görev 3: denenen parçalar; zincirin koptuğu yeri doğru işaretlenenler */
  parca?: number[]
  kopus?: number[]
  /** Görev 4: kuvveti okunan yükler; yavaşça indirildi */
  yuk?: number[]
  indi?: boolean
  /** Görev 5: açılan düzeyler; ilk öneri; ölçümler ("uzamis/i"); son model doğru */
  duzey?: number[]
  oneri?: Partial<Record<ParcaId, boolean>>
  olcu?: string[]
  model?: boolean
  [k: string]: unknown
}
type Liste = 'sinyal' | 'aci' | 'g2' | 'parca' | 'kopus' | 'yuk' | 'duzey' | 'olcu'
export function ekle<K extends Liste>(v: B13Veri, ad: K, ...x: NonNullable<B13Veri[K]>[number][]): B13Veri {
  const l = (v[ad] ?? []) as (typeof x)[number][]
  const y = x.filter((a) => !l.includes(a))
  return y.length ? { ...v, [ad]: [...l, ...y] } : v
}
export const PARCA_SAYISI = 5
export const DUZEY_SAYISI = 5
export const olcuAdi = (durum: string, uzunluk: string) => `${durum}/${uzunluk}`
export const TUM_OLCULER = DURUMLAR.flatMap((d) => UZUNLUKLAR.map((u) => olcuAdi(d.id, u.id)))
export const modelDogru = (m: B13Veri['oneri']) => (Object.keys(DOGRU_MODEL) as ParcaId[]).every((k) => m?.[k] === DOGRU_MODEL[k])

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: B13Veri): boolean {
  if (id === 'g1') return (['pazi', 'uc'] as const).every((k) => v.sinyal?.includes(k)) && OLCUM_ACILARI.every((a) => v.aci?.includes(a))
  if (id === 'g2') return [0, 1, 2].every((i) => v.g2?.includes(i)) && !!v.itme
  if (id === 'g3') return [0, 1, 2, 3, 4].every((i) => v.parca?.includes(i) && v.kopus?.includes(i))
  if (id === 'g4') return YUKLER.every((y) => v.yuk?.includes(y)) && !!v.indi
  return (v.duzey?.length ?? 0) >= DUZEY_SAYISI && !!v.oneri && TUM_OLCULER.every((o) => v.olcu?.includes(o)) && !!v.model
}
