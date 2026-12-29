import { GIZLI, ISIK_SIRASI, PARLAKLIKLAR, durdurma, type IsikId, type MetalId, type Parlaklik } from './fizik'

/** Öğrencinin deneyde topladığı veri; şablonun "veri" alanında saklanır. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface F35Veri {
  /** Görev 1: "kirmizi/4": ışık, parlaklık */
  g1?: string[]
  /** Görev 1: kırmızı ışıkta 1 saat beklenen parlaklıklar */
  bekle?: Parlaklik[]
  /** Görev 2: "-0.3/2": gerilim, parlaklık */
  g2?: string[]
  /** Görev 2: durdurma gerilimi kaydedilen parlaklıklar */
  d2?: Parlaklik[]
  /** "kalsiyum/mor": durdurma gerilimi kaydedilen metal ve ışık */
  d?: string[]
  /** "kalsiyum/kirmizi": "Akım yok" denilen metal ve ışık */
  yok?: string[]
  /** Görev 3: "Çıkar" düğmesi kullanıldı */
  cikar?: boolean
  /** Görev 5: eşik enerjisi ve metal doğru bulundu */
  esik5?: boolean
  metal5?: boolean
  [k: string]: unknown
}

/** Listeye bir kez eklenir; zaten varsa veri olduğu gibi kalır. */
export function ekle<K extends 'g1' | 'bekle' | 'g2' | 'd2' | 'd' | 'yok'>(v: F35Veri, ad: K, x: NonNullable<F35Veri[K]>[number]): F35Veri {
  const l = (v[ad] ?? []) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}

/** Görev 1'in ışıkları */
export const G1_ISIK = ['kirmizi', 'mavi-yesil', 'mor'] as const
/** Görev 2 tablosundaki gerilimler (V) */
export const G2_GERILIM = [6, 3, 0, -0.3, -0.6, -0.9] as const
/** Görev 3'te sezyumdan elektron söken ışıklar; mor Görev 2'den hazırdır */
export const G3_ISIK = ISIK_SIRASI.filter((i) => durdurma('sezyum', i) !== null)
/** Görev 4'te ölçülecek metaller */
export const G4_METAL = ['kalsiyum', 'magnezyum'] as const

export const cift = (m: MetalId, i: IsikId) => `${m}/${i}`
/** Bu metal ve ışık için durdurma gerilimi tabloda mı? Sezyumun mor değeri ve Görev 4'te bütün sezyum satırı hazırdır. */
export const olculdu = (v: F35Veri, m: MetalId, i: IsikId) => cift(m, i) === 'sezyum/mor' || !!v.d?.includes(cift(m, i))
export const denendi = (v: F35Veri, m: MetalId, i: IsikId) => olculdu(v, m, i) || !!v.yok?.includes(cift(m, i))
export const metalBitti = (v: F35Veri, m: MetalId) => ISIK_SIRASI.every((i) => denendi(v, m, i))

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: F35Veri): boolean {
  const g1 = (x: string) => !!v.g1?.includes(x)
  if (id === 'g1') return g1('kirmizi/1') && g1('kirmizi/4') && !!v.bekle?.length && g1('mavi-yesil/1') && PARLAKLIKLAR.some((p) => g1(`mor/${p}`))
  if (id === 'g2') return ['0', '6'].every((g) => v.g2?.some((x) => x.split('/')[0] === g)) && PARLAKLIKLAR.every((p) => v.d2?.includes(p))
  if (id === 'g3') return G3_ISIK.every((i) => olculdu(v, 'sezyum', i)) && !!v.cikar
  if (id === 'g4') return G4_METAL.every((m) => metalBitti(v, m))
  return olculdu(v, GIZLI, 'morotesi1') && !!v.metal5
}
