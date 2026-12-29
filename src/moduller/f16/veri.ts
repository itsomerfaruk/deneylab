import type { Nokta } from './benzetim'
import { BUYUKLUKLER, ILCE_SIRASI, UC_MODEL, type ModelId } from './fizik'

export type Cozum = 'izolatorlu' | 'sonumleyicili'
/** Öğrencinin deneyde topladığı veri; şablonun "veri" alanında saklanır. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface F16Veri {
  /** Titreşimi sayılan modeller (Görev 1 ve 3) */
  sayilan?: ModelId[]
  /** Görev 1: "2'ye böl" düğmesi kullanıldı */
  bol?: boolean
  /** Görev 2: ölçülen frekanslar */
  g2?: number[]
  /** Görev 3: "izolatorlu/4": model, frekans */
  g3?: string[]
  /** Görev 3: ölçümle uyuşan öneri kartının modeli */
  oneri?: Cozum
  /** Görev 4: etiketlerin yeri */
  g4?: { odak?: Nokta; merkez?: Nokta }
  /** Görev 5: "akcaduz/6": ilçe, büyüklük */
  g5?: string[]
  [k: string]: unknown
}

/** Listeye bir kez eklenir; zaten varsa veri olduğu gibi kalır. */
export function ekle<K extends 'sayilan' | 'g2' | 'g3' | 'g5'>(v: F16Veri, ad: K, x: NonNullable<F16Veri[K]>[number]): F16Veri {
  const l = (v[ad] ?? []) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}

/** Görev 3 tablosunda her zaman duran frekanslar */
export const G3_FREKANS = [1, 2, 4, 6] as const
export const COZUMLER = ['izolatorlu', 'sonumleyicili'] as const satisfies readonly Cozum[]
/** Yalın modelin 1 ve 4 Hz ölçümleri tabloda hazırdır */
export const g3Olculdu = (v: F16Veri, m: ModelId, f: number) => (m === 'orta' && (f === 1 || f === 4)) || !!v.g3?.includes(`${m}/${f}`)
export const kartAcik = (v: F16Veri) => COZUMLER.every((m) => g3Olculdu(v, m, 1) && g3Olculdu(v, m, 4))
/** Öneri kartında yalın modele göre sallanmayı en çok azaltan ve işe yaramayan frekans */
export const ONERI_DOGRU = { azaltti: 4, yaramadi: 1 } as const

export const g5Okundu = (v: F16Veri, ilce: string, b: number) => !!v.g5?.includes(`${ilce}/${b}`)

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: F16Veri): boolean {
  if (id === 'g1') return UC_MODEL.every((m) => v.sayilan?.includes(m))
  if (id === 'g2') return [2, 4, 6].every((f) => v.g2?.includes(f)) && v.g2!.length >= 4
  if (id === 'g3') return kartAcik(v) && !!v.oneri
  if (id === 'g4') return v.g4?.odak === 'odak' && v.g4.merkez === 'ust'
  return BUYUKLUKLER.every((b) => ILCE_SIRASI.every((i) => g5Okundu(v, i, b)))
}
