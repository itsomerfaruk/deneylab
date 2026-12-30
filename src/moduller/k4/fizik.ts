/** K4'ün hesapları. Sabitlerin kaynağı: docs/senaryolar/k4.md, bölüm 9 */
export type Element = 'H' | 'Be' | 'B' | 'C' | 'N' | 'O' | 'Cl'
/** Pauling elektronegatifliği */
export const EN: Record<Element, number> = { H: 2.2, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, Cl: 3.16 }
export const DEGERLIK: Record<Element, number> = { H: 1, Be: 2, B: 3, C: 4, N: 5, O: 6, Cl: 7 }
/** Dublet ve oktet kuralı: atomun çevresinde olması gereken elektron */
export const GEREKEN = (e: Element) => (e === 'H' ? 2 : 8)

export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  return Math.round((x + Math.sign(x) * 1e-9) * k) / k
}
export const enFarki = (a: Element, b: Element) => yuvarla(Math.abs(EN[a] - EN[b]), 2)

export type GazId = 'n2' | 'co2' | 'ch4' | 'nh3' | 'h2o' | 'ch3cl' | 'hcl'
/** Dipol momenti (D) ve kutuplanabilirlik (Å³); N₂ ve CO₂ için 20 °C'ta ölçülmüş sığa artışı (milyonda) */
export const GAZ: Record<GazId, { dipol: number; kutup?: number; olculen?: number }> = {
  n2: { dipol: 0, olculen: 547.4 },
  co2: { dipol: 0, olculen: 921.62 },
  ch4: { dipol: 0, kutup: 2.448 },
  nh3: { dipol: 1.476, kutup: 2.103 },
  h2o: { dipol: 1.857, kutup: 1.501 },
  ch3cl: { dipol: 1.87, kutup: 4.416 },
  hcl: { dipol: 1.093, kutup: 2.515 },
}
const BOLTZMANN = 1.380649e-23
const E0 = 8.8541878e-12
const DEBYE = 3.33564e-30
export const SICAKLIK = 393.15
/** Boş hücrenin sığası (pF) */
export const BOS_SIGA = 100

/** Bağıl geçirgenlik − 1; 120 °C ve verilen basınçta (atm) */
export function gecirgenlikFarki(g: GazId, atm = 1) {
  const { dipol, kutup, olculen } = GAZ[g]
  if (olculen !== undefined) return olculen * 1e-6 * (293.15 / SICAKLIK) * atm
  const N = (101325 * atm) / (BOLTZMANN * SICAKLIK)
  // Debye bağıntısı: elektronların kayması + moleküllerin yönelmesi
  const x = ((4 * Math.PI) / 3) * N * kutup! * 1e-30 + (N * (dipol * DEBYE) ** 2) / (9 * E0 * BOLTZMANN * SICAKLIK)
  return (1 + 2 * x) / (1 - x) - 1
}
export const siga = (g: GazId | null, atm = 1) => BOS_SIGA * (1 + (g ? gecirgenlikFarki(g, atm) : 0))
export const polarMi = (g: GazId) => GAZ[g].dipol > 0
