import { DEGERLIK, EN, enFarki, GAZ, type Element, type GazId } from './fizik'

export type V3 = [number, number, number]
export interface Atom {
  e: Element
  /** Yeri (Å) */
  p: V3
}
export interface Molekul {
  formul: string
  ad: string
  atomlar: Atom[]
  /** Merkez atomun sırası; iki atomlu molekülde yok */
  merkez: number | null
  /** [atom, atom, kaç çift] */
  baglar: [number, number, number][]
  /** Ortaklanmamış çift: [atom, yönü] */
  ciftler: [number, V3][]
  sekil?: string
}
export type MolekulId = GazId | 'c2h6' | 'c2h4' | 'c2h2' | 'beh2' | 'bh3'

const R = Math.PI / 180
export const carp = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
export const topla = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const cikar = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const boyu = (a: V3) => Math.hypot(...a)
export const birim = (a: V3): V3 => carp(a, 1 / (boyu(a) || 1))
export const aci = (a: V3, b: V3) => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (boyu(a) * boyu(b))))) / R

/** Düşey eksenle a derece yapan, çevresine eşit dağılmış n yön; alt: aşağı bakar */
const cember = (n: number, a: number, alt = true, kay = 0): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const f = ((i * 360) / n + kay) * R
    return [Math.sin(a * R) * Math.cos(f), Math.cos(a * R) * (alt ? -1 : 1), Math.sin(a * R) * Math.sin(f)]
  })
/** Üç eşit bağın aralarındaki açı w ise her birinin eksenle açısı */
const piramit = (w: number) => Math.acos(Math.sqrt((Math.cos(w * R) + 0.5) / 1.5)) / R
/** Düzgün dörtyüzlü: cos açı = −1/3 */
const DORT = Math.acos(1 / 3) / R
const atom = (e: Element, p: V3 = [0, 0, 0]): Atom => ({ e, p })
const h = (y: V3, b: number, m: V3 = [0, 0, 0]) => atom('H', topla(m, carp(y, b)))
const ORTA: V3 = [0, 0, 0]
const YUKARI: V3 = [0, 1, 0]

const ORTAKLANMAMIS_SU: V3[] = [[0, Math.cos(57 * R), Math.sin(57 * R)], [0, Math.cos(57 * R), -Math.sin(57 * R)]]
const uclu = cember(3, DORT, true, 90)
const x = (v: V3): V3 => [v[1], v[0], v[2]]

export const MOLEKULLER: Record<MolekulId, Molekul> = {
  h2o: {
    formul: 'H₂O', ad: 'su', merkez: 0, sekil: 'Açısal (kırık doğru)',
    atomlar: [atom('O'), ...[1, -1].map((s): Atom => h([s * Math.sin(52.25 * R), -Math.cos(52.25 * R), 0], 0.96))],
    baglar: [[0, 1, 1], [0, 2, 1]], ciftler: ORTAKLANMAMIS_SU.map((y) => [0, y]),
  },
  co2: {
    formul: 'CO₂', ad: 'karbondioksit', merkez: 0, sekil: 'Doğrusal',
    atomlar: [atom('C'), atom('O', [1.16, 0, 0]), atom('O', [-1.16, 0, 0])],
    baglar: [[0, 1, 2], [0, 2, 2]], ciftler: [[1, [0.5, 0.866, 0]], [1, [0.5, -0.866, 0]], [2, [-0.5, 0.866, 0]], [2, [-0.5, -0.866, 0]]],
  },
  nh3: {
    formul: 'NH₃', ad: 'amonyak', merkez: 0, sekil: 'Üçgen piramit',
    atomlar: [atom('N'), ...cember(3, piramit(107), true, 90).map((y) => h(y, 1.01))],
    baglar: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], ciftler: [[0, YUKARI]],
  },
  ch4: {
    formul: 'CH₄', ad: 'metan', merkez: 0, sekil: 'Düzgün dörtyüzlü',
    atomlar: [atom('C'), h(YUKARI, 1.09), ...uclu.map((y) => h(y, 1.09))],
    baglar: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], ciftler: [],
  },
  ch3cl: {
    formul: 'CH₃Cl', ad: 'klorometan', merkez: 0,
    atomlar: [atom('C'), atom('Cl', [0, 1.78, 0]), ...uclu.map((y) => h(y, 1.09))],
    baglar: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], ciftler: cember(3, 70, false, 30).map((y) => [1, y]),
  },
  hcl: {
    formul: 'HCl', ad: 'hidrojen klorür', merkez: null,
    atomlar: [atom('H', [-0.9, 0, 0]), atom('Cl', [0.37, 0, 0])],
    baglar: [[0, 1, 1]], ciftler: cember(3, 70, false, 30).map((y) => [1, x(y)]),
  },
  n2: {
    formul: 'N₂', ad: 'azot', merkez: null,
    atomlar: [atom('N', [-0.55, 0, 0]), atom('N', [0.55, 0, 0])],
    baglar: [[0, 1, 3]], ciftler: [[0, [-1, 0, 0]], [1, [1, 0, 0]]],
  },
  c2h6: {
    formul: 'C₂H₆', ad: 'etan', merkez: 0,
    atomlar: [atom('C', [-0.77, 0, 0]), atom('C', [0.77, 0, 0]), ...cember(3, DORT, true, 90).map((y) => h(x(y), 1.09, [-0.77, 0, 0])), ...cember(3, DORT, false, 30).map((y) => h(x(y), 1.09, [0.77, 0, 0]))],
    baglar: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]], ciftler: [],
  },
  c2h4: {
    formul: 'C₂H₄', ad: 'eten', merkez: 0,
    atomlar: [atom('C', [-0.67, 0, 0]), atom('C', [0.67, 0, 0]), ...[1, -1].map((s) => h([-0.5, s * 0.866, 0], 1.09, [-0.67, 0, 0])), ...[1, -1].map((s) => h([0.5, s * 0.866, 0], 1.09, [0.67, 0, 0]))],
    baglar: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], ciftler: [],
  },
  c2h2: {
    formul: 'C₂H₂', ad: 'etin', merkez: 0,
    atomlar: [atom('C', [-0.6, 0, 0]), atom('C', [0.6, 0, 0]), atom('H', [-1.66, 0, 0]), atom('H', [1.66, 0, 0])],
    baglar: [[0, 1, 3], [0, 2, 1], [1, 3, 1]], ciftler: [],
  },
  beh2: {
    formul: 'BeH₂', ad: 'berilyum hidrür', merkez: 0, sekil: 'Doğrusal',
    atomlar: [atom('Be'), atom('H', [1.33, 0, 0]), atom('H', [-1.33, 0, 0])],
    baglar: [[0, 1, 1], [0, 2, 1]], ciftler: [],
  },
  bh3: {
    formul: 'BH₃', ad: 'boran', merkez: 0, sekil: 'Düzlem üçgen',
    atomlar: [atom('B'), ...[90, 210, 330].map((a) => atom('H', [1.19 * Math.cos(a * R), 1.19 * Math.sin(a * R), 0]))],
    baglar: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], ciftler: [],
  },
}

export const degerlikToplami = (m: Molekul) => m.atomlar.reduce((n, a) => n + DEGERLIK[a.e], 0)
export const baglayici = (m: Molekul) => m.baglar.reduce((n, b) => n + b[2], 0)
export const merkezBaglari = (m: Molekul) => m.baglar.filter((b) => b[0] === m.merkez || b[1] === m.merkez)
export const merkezCifti = (m: Molekul) => m.ciftler.filter(([i]) => i === m.merkez).length
/** Bağlı her atom bir gruptur; çift ve üçlü bağ da bir grup sayılır */
export const elektronGrubu = (m: Molekul) => merkezBaglari(m).length + merkezCifti(m)
export const HIBRIT: Record<number, string> = { 2: 'sp', 3: 'sp²', 4: 'sp³' }
const ALT = ['', '', '₂', '₃', '₄']
export const vsepr = (m: Molekul) => `AX${ALT[merkezBaglari(m).length]}${merkezCifti(m) ? `E${ALT[merkezCifti(m)]}` : ''}`
/** Merkez atomdaki iki bağın arasındaki açı */
export function bagAcisi(m: Molekul) {
  const c = m.merkez!
  const [a, b] = merkezBaglari(m).map((x) => cikar(m.atomlar[x[0] === c ? x[1] : x[0]].p, m.atomlar[c].p))
  return aci(a, b)
}
export const sigma = (m: Molekul) => m.baglar.length
export const pi = (m: Molekul) => m.baglar.reduce((n, b) => n + b[2] - 1, 0)

/** Bağ dipolleri: elektronları daha çok çeken atoma doğru; uzunluk elektronegatiflik farkıyla orantılı */
export function bagDipolleri(m: Molekul) {
  return m.baglar.filter(([a, b]) => m.atomlar[a].e !== m.atomlar[b].e).map(([a, b]) => {
    const [arti, eksi] = EN[m.atomlar[a].e] < EN[m.atomlar[b].e] ? [a, b] : [b, a]
    return { arti, eksi, v: carp(birim(cikar(m.atomlar[eksi].p, m.atomlar[arti].p)), enFarki(m.atomlar[a].e, m.atomlar[b].e)) }
  })
}
export const toplamDipol = (m: Molekul) => bagDipolleri(m).reduce<V3>((t, d) => topla(t, d.v), ORTA)
const TUR = ['', '–', '=', '≡']
/** "C=O", "C–Cl ve C–H" gibi */
export function bagYaz(m: Molekul) {
  const l = m.baglar.map(([a, b, n]) => {
    const [x, y] = [m.atomlar[a].e, m.atomlar[b].e]
    return `${x}${TUR[n]}${y}`
  })
  return [...new Set(l)].join(' ve ')
}
export const enYaz = (m: Molekul) => [...new Set(m.baglar.map(([a, b]) => enFarki(m.atomlar[a].e, m.atomlar[b].e)))]
export const polar = (g: GazId) => GAZ[g].dipol > 0
