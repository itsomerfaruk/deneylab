/**
 * F5 "Yüzer mi, Batar mı?" hesapları. Arayüzden bağımsızdır; fizik.test.ts ile denetlenir.
 * Birimler: kütle g, uzunluk cm, hacim cm³ (= mL), kuvvet N. Kaynaklar: docs/senaryolar/f5.md, bölüm 9.
 */
export const G = 10 // N/kg

export const SIVILAR = {
  su: { ad: 'Su', yogunluk: 1.0 },
  'tuzlu-su': { ad: 'Tuzlu su', yogunluk: 1.2 },
  zeytinyagi: { ad: 'Zeytinyağı', yogunluk: 0.92 },
} as const
export type SiviId = keyof typeof SIVILAR

/** 1000 mL uzun biçim beher. Yükseklikler kabın iç tabanından ölçülür. */
export const BEHER = { disYaricap: 4.75, icYaricap: 4.55, boy: 18, taban: 0.35, tasmaMl: 900 } as const
/** Taşan sıvının toplandığı 150 mL beher */
export const TOPLAMA = { disYaricap: 3, icYaricap: 2.85, boy: 8, taban: 0.25 } as const
export const kesit = (r: number) => Math.PI * r * r
export const BEHER_KESIT = kesit(BEHER.icYaricap)
export const duzeydenBoy = (ml: number) => ml / BEHER_KESIT

export type Bicim =
  | { tur: 'prizma'; en: number; boy: number; derinlik: number }
  | { tur: 'silindir'; yaricap: number; boy: number }
  | { tur: 'kure'; yaricap: number }

export interface Cisim {
  ad: string
  kutle: number
  bicim: Bicim
}

export function hacim(b: Bicim): number {
  if (b.tur === 'prizma') return b.en * b.boy * b.derinlik
  if (b.tur === 'silindir') return kesit(b.yaricap) * b.boy
  return (4 / 3) * Math.PI * b.yaricap ** 3
}
export const boyu = (b: Bicim) => (b.tur === 'kure' ? 2 * b.yaricap : b.boy)

/** Cismin en alt noktası yüzeyin d cm altındayken suya batan hacim */
export function batanHacim(b: Bicim, d: number): number {
  const x = Math.min(Math.max(d, 0), boyu(b))
  if (b.tur === 'prizma') return b.en * b.derinlik * x
  if (b.tur === 'silindir') return kesit(b.yaricap) * x
  return (Math.PI * x * x * (3 * b.yaricap - x)) / 3
}

const silindir = (v: number, cap: number): Bicim => ({ tur: 'silindir', yaricap: cap / 2, boy: v / kesit(cap / 2) })
const CELIK = 7.8
const ALUMINYUM = 2.7
const DEMIR = 7.87
const metal = (ad: string, yogunluk: number, v: 50 | 100): Cisim => ({
  ad: `${ad} ${v} cm³`,
  kutle: yogunluk * v,
  bicim: { tur: 'prizma', en: 5, derinlik: 4, boy: v / 20 },
})

export const CISIMLER = {
  tahta: { ad: 'Tahta küp', kutle: 14, bicim: { tur: 'prizma', en: 3, boy: 3, derinlik: 3 } },
  bilye: { ad: 'Çelik bilye', kutle: 20, bicim: { tur: 'kure', yaricap: Math.cbrt((3 * 20) / CELIK / (4 * Math.PI)) } },
  'kucuk-kutu': { ad: 'Küçük kutu', kutle: 60, bicim: silindir(50, 4) },
  'buyuk-kutu': { ad: 'Büyük kutu', kutle: 120, bicim: silindir(200, 6.5) },
  'saydam-kutu': { ad: 'Saydam kutu', kutle: 100, bicim: silindir(100, 5) },
  'aluminyum-50': metal('Alüminyum', ALUMINYUM, 50),
  'aluminyum-100': metal('Alüminyum', ALUMINYUM, 100),
  'demir-50': metal('Demir', DEMIR, 50),
  'demir-100': metal('Demir', DEMIR, 100),
} as const satisfies Record<string, Cisim>
export type CisimId = keyof typeof CISIMLER

export const agirlik = (kutle: number) => (kutle * G) / 1000
export const kaldirma = (batan: number, siviYogunlugu: number) => agirlik(batan * siviYogunlugu)
/** Asılı ve tabana değmeyen cisimde dinamometrenin gösterdiği değer */
export const dinamometre = (kutle: number, batan: number, siviYogunlugu: number) =>
  agirlik(kutle) - kaldirma(batan, siviYogunlugu)

export type Sonuc = 'yuzer' | 'askida' | 'batar'
export function sonuc(kutle: number, v: number, siviYogunlugu: number): Sonuc {
  const fark = kutle - v * siviYogunlugu
  return Math.abs(fark) < 1e-6 ? 'askida' : fark < 0 ? 'yuzer' : 'batar'
}
/** Kendi hâline bırakılan cismin denge durumunda batan hacmi */
export const dengeBatan = (kutle: number, v: number, siviYogunlugu: number) => Math.min(v, kutle / siviYogunlugu)

/** Tamamen batmış prizmanın alt ve üst yüzüne sıvının uyguladığı kuvvet (açık hava basıncı katılmaz) */
export function yuzKuvvetleri(ustDerinlik: number, boy: number, taban: number, siviYogunlugu: number) {
  const f = (derinlik: number) => agirlik(derinlik * taban * siviYogunlugu)
  return { ust: f(ustDerinlik), alt: f(ustDerinlik + boy) }
}

/**
 * Kapta siviMl sıvı varken, alt noktası tabandan y cm yukarıda duran cisim sıvı düzeyini nereye çıkarır?
 * Düzey ile batan hacim birbirine bağlıdır; ikiye bölme yöntemiyle çözülür.
 */
export function duzey(siviMl: number, b: Bicim | null, y: number): number {
  let alt = siviMl / BEHER_KESIT
  if (!b || y >= alt) return alt
  let ust = alt + hacim(b) / BEHER_KESIT
  for (let i = 0; i < 40; i++) {
    const o = (alt + ust) / 2
    if (o * BEHER_KESIT < siviMl + batanHacim(b, o - y)) alt = o
    else ust = o
  }
  return (alt + ust) / 2
}
