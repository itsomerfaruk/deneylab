import { sayi } from '../b17/bicim'
export { sayi }
/** Çok küçük oranlarda üç, 1'in altında ve 100'e çok yakında bir basamak */
export const oranYaz = (o: number) => `%${sayi(o, o < 0.01 ? 3 : o < 1 || (o > 99 && o < 99.95) ? 1 : 0)}`
export const birim = (x: number) => `${sayi(x)} birim`
