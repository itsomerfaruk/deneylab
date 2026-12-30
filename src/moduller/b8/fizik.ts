/** B8'in bütün sayıları ve bağıntıları. Kaynaklar: docs/senaryolar/b8.md, bölüm 9. Arayüzden bağımsızdır. Orman kurgudur. */

export interface Orman {
  /** Bitki (en yüksek miktarın yüzdesi), kızılgeyik ve kurt sayısı */
  b: number
  g: number
  w: number
}
export const BASLANGIC: Orman = { b: 70, g: 1000, w: 20 }
/** Ormanın taşıyabileceği en çok bitki: olağan ve %60'a inmiş yağışta */
export const YAGIS = { olagan: 100, az: 60 } as const
export type Yagis = keyof typeof YAGIS
/** Bir yıl 200 küçük adımda hesaplanır */
export const ADIM = 200

export function ilerlet(o: Orman, yagis: Yagis, adim = ADIM): Orman {
  let { b, g, w } = o
  const [k, d] = [YAGIS[yagis], 1 / ADIM]
  for (let i = 0; i < adim; i++) {
    const db = 0.3 * b * (1 - b / k) - 0.00009 * g * b
    const dg = g * (0.005 * b - 0.15 - 0.01 * w)
    const dw = 0.25 * w * (g / 1000 - 1)
    b += db * d
    g += dg * d
    w += dw * d
  }
  return { b, g, w }
}
/** Her yılın başındaki değerler: 0. yıldan son yıla */
export function yillar(yil: number, yagis: Yagis, bas: Orman = BASLANGIC) {
  const l = [bas]
  for (let i = 0; i < yil; i++) l.push(ilerlet(l[i], yagis))
  return l
}
/** Kurtsuz orman; bitki, yağışın izin verdiği düzeyin %70'inde başlar */
export const kurtsuz = (g: number, yagis: Yagis): Orman => ({ b: 0.7 * YAGIS[yagis], g, w: 0 })

export const G1_YILLAR = [0, 1, 3, 5, 10] as const
export const G3_YILLAR = [0, 5, 11, 20, 30, 40] as const
export const G4_SAYILAR = [200, 1000, 3000] as const
export type G4Sayi = (typeof G4_SAYILAR)[number]

const onbellek = new Map<string, { enCok: number; son: number }>()
/** 100 yıllık deneme: en yüksek sayı ve 100. yıldaki sayı */
export function deneme(g: G4Sayi, yagis: Yagis) {
  const im = `${g}/${yagis}`
  let d = onbellek.get(im)
  if (!d) {
    const l = yillar(100, yagis, kurtsuz(g, yagis))
    onbellek.set(im, (d = { enCok: Math.max(...l.map((x) => x.g)), son: l[100].g }))
  }
  return d
}

/** Enerji piramidi (kJ, 1 m², bir yıl) */
export const URETICI = 10000
export const ORANLAR = [10, 5, 20] as const
export type Oran = (typeof ORANLAR)[number]
export const BASAMAKLAR = ['Üretici (bitki)', 'Otçul (kızılgeyik)', 'Etçil (kurt)'] as const
export const enerji = (basamak: number, oran: number) => (URETICI * oran ** basamak) / 100 ** basamak
/** Atılamayan maddenin yoğunluğu: bu modelde her basamakta 5 kat (varsayım) */
export const birikim = (basamak: number) => 5 ** basamak
