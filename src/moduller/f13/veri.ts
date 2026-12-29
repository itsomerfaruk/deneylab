import { hesapla, type Duzen, type Kurulum, type PilBag } from './devre'
import type { DirencId } from './fizik'

/** Öğrencinin deneyde topladığı veri; şablonun "veri" alanında saklanır. Sayılar saklanmaz, devreden yeniden hesaplanır. */
export interface F13Veri {
  /** Akımı ölçülen dirençler */
  g1?: DirencId[]
  /** "r10a-2" gibi: direnç ve potansiyel fark */
  g2?: string[]
  /** "Böl" kullanılan dirençler */
  bol?: DirencId[]
  /** "seri", "seri-r10a" gibi: kurulan devre ve okunan direnç */
  g3?: string[]
  g4?: string[]
  /** Ölçülen pil bağlantıları ve pil bitene kadar çalıştırılanlar */
  g5?: PilBag[]
  bitenler?: PilBag[]
  [k: string]: unknown
}
type Liste = 'g1' | 'g2' | 'bol' | 'g3' | 'g4' | 'g5' | 'bitenler'
/** Aynı ölçüm ikinci kez yazılmaz. */
export const ekle = (v: F13Veri, ad: Liste, x: string): F13Veri => {
  const l = (v[ad] ?? []) as string[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}

const guc = (volt: number, acik = true) => ({ tur: 'guc', volt, acik }) as const
export const G1_DIRENC: DirencId[] = ['r10a', 'r20', 'r30']
export const G2_DIRENC: DirencId[] = ['r10a', 'r20']
export const G2_VOLT = [2, 4, 6] as const

/** Görevlerin başlangıç durumu (senaryodaki tablo) ve o görevde masada bulunan dirençler */
export const BASLA: Record<string, { k: Kurulum; takim: DirencId[] }> = {
  g1: { k: { uretec: guc(6, false), duzen: 'tek', yuvalar: ['r10a'], amper: 'yok', volt: 'yok' }, takim: G1_DIRENC },
  g2: { k: { uretec: guc(2), duzen: 'tek', yuvalar: ['r10a'], amper: 'ana', volt: 0 }, takim: G2_DIRENC },
  g3: { k: { uretec: guc(6), duzen: 'tek', yuvalar: ['r10a'], amper: 'ana', volt: 'uretec' }, takim: ['r10a', 'r20'] },
  g4: { k: { uretec: guc(6), duzen: 'seri3', yuvalar: [null, null, null], amper: 'ana', volt: 'uretec' }, takim: ['r10a', 'r10b', 'r20'] },
  g5: { k: { uretec: { tur: 'pil', bag: 'tek' }, duzen: 'tek', yuvalar: ['r10a'], amper: 'ana', volt: 0 }, takim: ['r10a'] },
}

/** Görev 1'deki bağlantının senaryodaki karşılığı */
export type Baglanti = 'dogru' | 'kisaDevre' | 'voltYolda' | 'ters' | 'ikisiYolda' | 'voltYok' | 'amperYok' | 'hicbiri'
export function baglanti({ amper, volt }: Pick<Kurulum, 'amper' | 'volt'>): Baglanti {
  const yolda = amper === 'ana' || amper === 'ote'
  if (volt === 'yol') return yolda ? 'ikisiYolda' : amper === 'uc' ? 'ters' : 'voltYolda'
  if (amper === 'uc') return 'kisaDevre'
  if (yolda) return volt === 0 ? 'dogru' : 'voltYok'
  return volt === 0 ? 'amperYok' : 'hicbiri'
}

/** Üç dirençle kurulabilen devreler. Yuvaların sırası değişse de devre aynıysa anahtar aynıdır. */
export const DEVRELER: Record<string, { ad: string; duzen: Duzen; yuvalar: DirencId[]; hedef?: boolean }> = {
  seri: { ad: 'Üçü seri', duzen: 'seri3', yuvalar: ['r10a', 'r10b', 'r20'] },
  paralel: { ad: 'Üçü paralel', duzen: 'paralel3', yuvalar: ['r10a', 'r10b', 'r20'] },
  'once-20': { ad: "20 Ω, paralel iki 10 Ω'a seri", duzen: 'onceTek', yuvalar: ['r20', 'r10a', 'r10b'], hedef: true },
  'once-10': { ad: "10 Ω, paralel 10 Ω ile 20 Ω'a seri", duzen: 'onceTek', yuvalar: ['r10a', 'r10b', 'r20'] },
  'yol-20': { ad: "Seri iki 10 Ω, 20 Ω'a paralel", duzen: 'yolIki', yuvalar: ['r10a', 'r10b', 'r20'] },
  'yol-10': { ad: "Seri 10 Ω ile 20 Ω, 10 Ω'a paralel", duzen: 'yolIki', yuvalar: ['r10a', 'r20', 'r10b'] },
}
export function devreAnahtari({ duzen, yuvalar }: Pick<Kurulum, 'duzen' | 'yuvalar'>): string | null {
  if (yuvalar.length !== 3 || yuvalar.some((x) => !x)) return null
  if (duzen === 'seri3') return 'seri'
  if (duzen === 'paralel3') return 'paralel'
  if (duzen === 'onceTek') return yuvalar[0] === 'r20' ? 'once-20' : 'once-10'
  return yuvalar[2] === 'r20' ? 'yol-20' : 'yol-10'
}

export const G5_BAG: PilBag[] = ['tek', 'seri', 'seri-ters', 'paralel']
export const PIL_ADI: Record<string, string> = { tek: 'Tek pil', seri: 'İki pil seri, düz', 'seri-ters': 'İki pil seri, biri ters', paralel: 'İki pil paralel' }

/** Tablolardaki değerler; hepsi aynı hesaptan gelir */
export const olc = {
  tek: (r: DirencId, volt: number) => hesapla({ ...BASLA.g2.k, uretec: guc(volt), yuvalar: [r] }),
  iki: (d: 'tek' | 'seri' | 'paralel') => hesapla({ ...BASLA.g3.k, duzen: d === 'tek' ? 'tek' : `${d}2`, yuvalar: d === 'tek' ? ['r10a'] : ['r10a', 'r20'] }),
  uc: (anahtar: string) => hesapla({ ...BASLA.g4.k, duzen: DEVRELER[anahtar].duzen, yuvalar: DEVRELER[anahtar].yuvalar }),
  pil: (bag: PilBag) => hesapla({ ...BASLA.g5.k, uretec: { tur: 'pil', bag } }),
}
export const esdeger = (akim: number) => 6 / akim

/** Görev 2'de bir direncin bütün ölçümleri bitti mi? 6 V ölçümleri Görev 1'den hazırdır. */
export const g2Bitti = (v: F13Veri, r: DirencId) => [2, 4].every((x) => v.g2?.includes(`${r}-${x}`))

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: F13Veri): boolean {
  if (id === 'g1') return G1_DIRENC.every((r) => v.g1?.includes(r))
  if (id === 'g2') return G2_DIRENC.every((r) => g2Bitti(v, r) && v.bol?.includes(r))
  if (id === 'g3') return ['seri', 'paralel'].every((d) => ['r10a', 'r20'].every((r) => v.g3?.includes(`${d}-${r}`)))
  if (id === 'g4') return ['seri', 'paralel', 'once-20'].every((d) => v.g4?.includes(d))
  return G5_BAG.every((b) => v.g5?.includes(b)) && (['tek', 'seri', 'paralel'] as const).every((b) => v.bitenler?.includes(b))
}
