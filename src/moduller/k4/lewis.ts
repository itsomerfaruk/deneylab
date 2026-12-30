import { DEGERLIK, GEREKEN } from './fizik'
import { MOLEKULLER, type MolekulId } from './molekuller'

export type LewisId = 'h2o' | 'co2' | 'nh3' | 'ch4' | 'ch3cl' | 'hcl'
/** Kâğıttaki yerleşim (birim): Lewis yapısı molekülün şeklini göstermez */
export const KAGIT: Record<LewisId, [number, number][]> = {
  h2o: [[0, 0], [1, 0], [-1, 0]],
  co2: [[0, 0], [1, 0], [-1, 0]],
  nh3: [[0, 0], [1, 0], [0, 1], [-1, 0]],
  ch4: [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]],
  ch3cl: [[0, 0], [1, 0], [0, -1], [0, 1], [-1, 0]],
  hcl: [[-0.5, 0], [0.5, 0]],
}
/** Öğrencinin koyduğu çiftler: bağ yerlerindeki ve atomlardaki */
export interface Yapi {
  bag: number[]
  tek: number[]
}
export const bosYapi = (id: LewisId): Yapi => ({ bag: MOLEKULLER[id].baglar.map(() => 0), tek: MOLEKULLER[id].atomlar.map(() => 0) })
export const toplamElektron = (id: LewisId) => MOLEKULLER[id].atomlar.reduce((n, a) => n + DEGERLIK[a.e], 0)
export const kullanilan = (y: Yapi) => 2 * [...y.bag, ...y.tek].reduce((a, b) => a + b, 0)
export const kalan = (id: LewisId, y: Yapi) => toplamElektron(id) - kullanilan(y)
/** Atomun çevresindeki elektron: bağlayıcı çiftin iki elektronu da sayılır */
export const cevre = (id: LewisId, y: Yapi, atom: number) =>
  2 * y.tek[atom] + 2 * MOLEKULLER[id].baglar.reduce((n, [a, b], i) => n + (a === atom || b === atom ? y.bag[i] : 0), 0)
export const EN_COK_BAG = 3
export const EN_COK_TEK = 4

export type Sonuc = { durum: 'kaldi' | 'eksik' | 'fazla' | 'esitsiz' | 'dogru'; atomlar: number[] }
export function denetle(id: LewisId, y: Yapi): Sonuc {
  const l = MOLEKULLER[id].atomlar
  if (kalan(id, y) > 0) return { durum: 'kaldi', atomlar: [] }
  const fark = l.map((a, i) => cevre(id, y, i) - GEREKEN(a.e))
  const sec = (f: (x: number) => boolean) => fark.flatMap((x, i) => (f(x) ? [i] : []))
  const eksik = sec((x) => x < 0)
  if (eksik.length) return { durum: 'eksik', atomlar: eksik }
  const fazla = sec((x) => x > 0)
  if (fazla.length) return { durum: 'fazla', atomlar: fazla }
  // CO₂: bir üçlü ve bir tek bağ da oktete uyar, ama molekülün iki bağı aynıdır
  return { durum: MOLEKULLER[id].baglar.every((b, i) => b[2] === y.bag[i]) ? 'dogru' : 'esitsiz', atomlar: [] }
}
/** Doğru yapı; biten molekülün çizimi için */
export function dogruYapi(id: LewisId): Yapi {
  const m = MOLEKULLER[id]
  return { bag: m.baglar.map((b) => b[2]), tek: m.atomlar.map((_, i) => m.ciftler.filter(([a]) => a === i).length) }
}
export const lewisMi = (id: MolekulId): id is LewisId => id in KAGIT

/** Henüz yerleştirilmemiş elektronların atomlara dağılımı. Yanlış yere konan çift komşu atomun elektronundan düşer; toplam hep doğrudur. */
export function bostaki(id: LewisId, y: Yapi): number[] {
  const m = MOLEKULLER[id]
  const l = m.atomlar.map((a, i) => DEGERLIK[a.e] - 2 * y.tek[i] - m.baglar.reduce((n, [p, q], k) => n + (p === i || q === i ? y.bag[k] : 0), 0))
  for (let i = 0; i < l.length; i++) while (l[i] < 0) {
    const k = l.indexOf(Math.max(...l))
    if (l[k] <= 0) break
    l[k]--
    l[i]++
  }
  return l.map((x) => Math.max(0, x))
}
