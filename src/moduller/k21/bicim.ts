import { yuvarla } from './fizik'

export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',').replace('-', '−')
export const ml = (x: number) => `${sayi(x, 2)} mL`
export const iletkenlikYaz = (x: number) => `${sayi(x, 1)} mS/cm`
export const molar = (x: number, basamak = 3) => `${sayi(x, basamak)} M`
/** İyon sayacı: gösterilemeyecek kadar az olan "0", eş değerlik noktasının çok yakınındaki üç basamak yazar */
export const mmol = (x: number) => (x < 0.004 ? '0' : `${sayi(x, x < 0.0099 ? 3 : 2)} mmol`)
/** Görev 1 tablosu */
export const mmolH = (x: number) => (x < 0.004 ? 'Eser miktarda' : mmol(x))
export const buyukHarfle = (s: string) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1)
