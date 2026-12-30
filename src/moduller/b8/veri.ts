import { G1_YILLAR, G3_YILLAR, G4_SAYILAR, ORANLAR, enerji, type G4Sayi, type Yagis } from './fizik'
import { okVar, type Ok } from '@/kutuphane/ok'

/** Öğrencinin deneyde topladığı veri. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface B8Veri {
  /** Görev 1: ayırma, oklar, az yağışta kaydedilen yıllar */
  ayir?: boolean
  ok?: Ok[]
  g1?: number[]
  /** Görev 2: işaretleri doğru olan ilişkiler; adı da doğru olanlar */
  isaret?: number[]
  ad?: number[]
  /** Görev 3: kurtsuz ormanda kaydedilen yıllar */
  g3?: number[]
  /** Görev 4: 100 yılı izlenen denemeler */
  g4?: string[]
  /** Görev 5: açılan kayıtlar, besin ağı, hesaplanan basamaklar, açılan kartlar */
  kayit?: number[]
  ag?: Ok[]
  piramit?: string[]
  kart?: string[]
  [k: string]: unknown
}
type Liste = 'g1' | 'isaret' | 'ad' | 'g3' | 'g4' | 'kayit' | 'piramit' | 'kart'
export function ekle<K extends Liste>(v: B8Veri, ad: K, ...x: NonNullable<B8Veri[K]>[number][]): B8Veri {
  const l = (v[ad] ?? []) as (typeof x)[number][]
  const y = x.filter((a) => !l.includes(a))
  return y.length ? { ...v, [ad]: [...l, ...y] } : v
}

/** Görev 1'in okları. Sıcaklığın okları örnek olarak hazır durur. */
export const HAZIR1: Ok[] = [['sicaklik', 'bitki'], ['sicaklik', 'geyik'], ['sicaklik', 'kurt'], ['sicaklik', 'mantar']]
export const OKLAR1: Ok[] = [['isik', 'bitki'], ['su', 'bitki'], ['mineral', 'bitki'], ['co2', 'bitki'], ['bitki', 'geyik'], ['geyik', 'kurt'], ['mantar', 'mineral']]
/** Görev 5'in besin ağı. Ayrıştırıcıların okları, ağ kurulunca eklenir. */
export const OKLAR5: Ok[] = [['bitki', 'tavsan'], ['bitki', 'geyik'], ['bitki', 'domuz'], ['bitki', 'tilki'], ['tavsan', 'tilki'], ['tavsan', 'kurt'], ['domuz', 'kurt'], ['geyik', 'kurt']]
export const AYRISTIRICI: Ok[] = ['bitki', 'tavsan', 'geyik', 'domuz', 'tilki', 'kurt'].map((x): Ok => [x, 'mantar'])
export const tamAg = (l: Ok[] | undefined, dogru: Ok[]) => dogru.every((o) => okVar(l ?? [], o))

export const denemeAdi = (g: G4Sayi, y: Yagis) => `${y}/${g}`
export const DENEMELER = (['olagan', 'az'] as const).flatMap((y) => G4_SAYILAR.map((g) => [g, y] as [G4Sayi, Yagis]))
/** Öğrencinin hesapladığı basamaklar: önce %10, sonra %5 ve %20; her birinde geyik, sonra kurt */
export const HESAPLAR = ORANLAR.flatMap((o) => [1, 2].map((b) => ({ id: `${o}/${b}`, oran: o, basamak: b, deger: enerji(b, o) })))
export const KAYIT_SAYISI = 7

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: B8Veri): boolean {
  if (id === 'g1') return !!v.ayir && tamAg(v.ok, OKLAR1) && G1_YILLAR.every((y) => v.g1?.includes(y))
  if (id === 'g2') return [0, 1, 2, 3, 4, 5].every((i) => v.isaret?.includes(i) && v.ad?.includes(i))
  if (id === 'g3') return G3_YILLAR.every((y) => v.g3?.includes(y))
  if (id === 'g4') return DENEMELER.every(([g, y]) => v.g4?.includes(denemeAdi(g, y)))
  return (v.kayit?.length ?? 0) >= KAYIT_SAYISI && tamAg(v.ag, OKLAR5) && HESAPLAR.every((h) => v.piramit?.includes(h.id)) && ['yuzde', 'birikim'].every((k) => v.kart?.includes(k))
}
