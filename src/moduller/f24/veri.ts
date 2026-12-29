import { MIKNATIS, aki, ortalamaGerilim, tepe, trafo, type Alan, type Durus, type Hiz, type MiknatisId, type Sarim2, type Sure, type Yuzey } from './fizik'

export type Olay = 'gir' | 'dur' | 'cik' | 'bobin'
export const OLAYLAR: Olay[] = ['gir', 'dur', 'cik', 'bobin']
export type Degisken1 = 'alan' | 'yuzey' | 'durus'
export type Degisken3 = 'miknatis' | 'sure' | 'sarim'
export type Olcum1 = { alan: Alan; yuzey: Yuzey; durus: Durus }
export type Olcum3 = { sarim: 300 | 600; miknatis: MiknatisId; sure: Sure }
export type Cift3 = [string, string]

/** Öğrencinin deneyde topladığı veri; şablonun "veri" alanında saklanır. Ölçülen sayılar saklanmaz, yeniden hesaplanır. */
export interface F24Veri {
  /** "0.05/50/0": alan, yüzey, duruş */
  g1?: string[]
  k1?: Partial<Record<Degisken1, [string, string]>>
  g2?: Olay[]
  /** "300/guclu/0.2": sarım, mıknatıs, süre */
  g3?: string[]
  k3?: Partial<Record<Degisken3, Cift3>>
  /** Yavaş çekimde okunan konumlar (derece) */
  g4?: number[]
  /** "200/1": sarım, dönme hızı */
  hizlar?: string[]
  /** "ac/600", "dc/600" */
  g5?: string[]
  [k: string]: unknown
}

/** Listeye bir kez eklenir; zaten varsa veri olduğu gibi kalır. */
export function ekle<K extends 'g1' | 'g2' | 'g3' | 'g4' | 'hizlar' | 'g5'>(v: F24Veri, ad: K, x: NonNullable<F24Veri[K]>[number]): F24Veri {
  const l = (v[ad] ?? (ad === 'g3' ? [ILK_OLCUM] : [])) as (typeof x)[]
  return l.includes(x) ? v : { ...v, [ad]: [...l, x] }
}

export const yaz1 = (o: Olcum1) => `${o.alan}/${o.yuzey}/${o.durus}`
export const oku1 = (s: string): Olcum1 => {
  const [alan, yuzey, durus] = s.split('/').map(Number)
  return { alan, yuzey, durus } as Olcum1
}
export const yaz3 = (o: Olcum3) => `${o.sarim}/${o.miknatis}/${o.sure}`
export const oku3 = (s: string): Olcum3 => {
  const [n, m, t] = s.split('/')
  return { sarim: +n, miknatis: m, sure: +t } as Olcum3
}
export const aki1 = (s: string) => {
  const o = oku1(s)
  return aki(o.alan, o.yuzey, o.durus)
}
export const gerilim3 = (s: string) => {
  const o = oku3(s)
  return ortalamaGerilim(o.sarim, MIKNATIS[o.miknatis], o.sure)
}
/** Görev 3'te tabloda hazır duran ölçüm */
export const ILK_OLCUM = '300/guclu/0.2'
/** 1. tahmindeki iki durum */
export const TAHMIN_CIFTI: Cift3 = ['300/guclu/0.5', '300/zayif/0.1']
export const olcumler3 = (v: F24Veri) => v.g3 ?? [ILK_OLCUM]

/** İki ölçüm arasında farklı olan değişkenler */
export function farklar<T extends object>(a: T, b: T): (keyof T)[] {
  return (Object.keys(a) as (keyof T)[]).filter((k) => a[k] !== b[k])
}
export type Karar<D> = { tur: 'gecerli'; d: D } | { tur: 'cok'; d: D[] } | { tur: 'sifir' } | { tur: 'tahmin' }
/** Çerçeve alana paralelken alan veya yüzey karşılaştırması sayılmaz: akı hep sıfırdır. */
export function karar1(a: string, b: string): Karar<Degisken1> {
  const [p, q] = [oku1(a), oku1(b)]
  const f = farklar(p, q)
  if (f.length > 1) return { tur: 'cok', d: f }
  return f[0] !== 'durus' && p.durus === 90 ? { tur: 'sifir' } : { tur: 'gecerli', d: f[0] }
}
export function karar3(a: string, b: string): Karar<Degisken3> {
  if ([a, b].sort().join() === [...TAHMIN_CIFTI].sort().join()) return { tur: 'tahmin' }
  const f = farklar(oku3(a), oku3(b))
  return f.length > 1 ? { tur: 'cok', d: f } : { tur: 'gecerli', d: f[0] }
}

export const KONUMLAR = [0, 90, 180, 270] as const
export const hizYaz = (sarim: number, hiz: number) => `${sarim}/${hiz}`
export const hizOku = (s: string) => {
  const [sarim, hiz] = s.split('/').map(Number)
  return { sarim: sarim as 100 | 200, hiz: hiz as Hiz, tepe: tepe(sarim, hiz) }
}
/** Dönme hızı ve sarım için karşılaştırma yapıldı mı, LED yandı mı? */
export function hizDurumu(v: F24Veri) {
  const l = (v.hizlar ?? []).map(hizOku)
  const cift = (f: (a: (typeof l)[number], b: (typeof l)[number]) => boolean) => l.some((a, i) => l.slice(i + 1).some((b) => f(a, b)))
  return {
    hiz: cift((a, b) => a.sarim === b.sarim && a.hiz !== b.hiz),
    sarim: cift((a, b) => a.sarim !== b.sarim && a.hiz === b.hiz),
    led: l.some((x) => x.tepe > 2),
  }
}
export const g5Oku = (s: string) => {
  const [kaynak, n] = s.split('/')
  const sarim = +n as Sarim2
  return { kaynak: kaynak as 'ac' | 'dc', sarim, ...trafo(sarim, kaynak as 'ac' | 'dc') }
}

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: F24Veri): boolean {
  if (id === 'g1') return !!(v.k1?.alan && v.k1.yuzey && v.k1.durus && v.g1?.some((x) => oku1(x).durus === 90))
  if (id === 'g2') return OLAYLAR.every((x) => v.g2?.includes(x))
  if (id === 'g3') return !!(v.k3?.miknatis && v.k3.sure && v.k3.sarim && TAHMIN_CIFTI.every((x) => olcumler3(v).includes(x)))
  if (id === 'g4') {
    const h = hizDurumu(v)
    return KONUMLAR.every((k) => v.g4?.includes(k)) && h.hiz && h.sarim && h.led
  }
  return ['ac/150', 'ac/600', 'ac/1200'].every((x) => v.g5?.includes(x)) && !!v.g5?.some((x) => x.startsWith('dc'))
}
