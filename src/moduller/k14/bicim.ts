import { yuvarla } from './fizik'

export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',').replace('-', '−')
export const gram = (x: number) => `${sayi(x, 1)} g`
export const derece = (x: number, basamak = 0) => `${sayi(x, basamak)} °C`
/** Çözünürlük: 100 ve üstünde ondalıksız ("106"), altında bir basamak ("31,6") */
export const cozYaz = (x: number) => sayi(x, x >= 100 && x < 150 ? 0 : 1)
/** Görev 3'te kütleler: "106 g", "61,3 g", "0 g" */
export const kutleYaz = (x: number) => (x < 0.05 ? '0 g' : `${cozYaz(x)} g`)
