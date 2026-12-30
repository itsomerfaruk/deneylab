import { GAZ, polarMi, siga, yuvarla, type GazId } from './fizik'

export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',').replace('-', '−')
export const pf = (x: number) => `${sayi(x, 2)}\u00A0pF`
/** 109,5° · 180° */
export const aciYaz = (a: number) => {
  const y = yuvarla(a, 1)
  return `${sayi(y, Number.isInteger(y) ? 0 : 1)}°`
}
export const debye = (g: GazId) => (polarMi(g) ? `${sayi(GAZ[g].dipol, 2)}\u00A0D` : '0\u00A0D')
/** Tablodaki artış, göstergedeki iki basamaklı sayıların farkıdır */
export const artis = (g: GazId) => pf(yuvarla(siga(g), 2) - 100)
