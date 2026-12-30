export { sayi } from '../b17/bicim'
import { sayi } from '../b17/bicim'
/** Geyik sayısı onluğa, taşıma kapasitesi yüzlüğe yuvarlanır */
export const geyikYaz = (x: number) => String(Math.round(x / 10) * 10)
export const yaklasik = (x: number) => `Yaklaşık ${Math.round(x / 100) * 100}`
export const yuzde = (x: number) => `%${sayi(x)}`
export const kJ = (x: number) => `${sayi(x)} kJ`
