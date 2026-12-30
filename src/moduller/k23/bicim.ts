import { yuvarla } from './fizik'

export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',').replace('-', '−')
export const volt = (x: number) => `${sayi(x, 2)}\u00A0V`
export const mA = (x: number) => `${sayi(x, 1)}\u00A0mA`
/** +0,34 V · −0,76 V */
export const potansiyel = (x: number) => `${x > 0 ? '+' : ''}${volt(x)}`
export const molar = (x: number) => (x < 0.005 ? 'Tükendi' : `${sayi(x, x < 0.1 - 1e-9 ? 3 : 1)}\u00A0M`)
export const gram = (x: number) => `${sayi(x, 2)}\u00A0g`
