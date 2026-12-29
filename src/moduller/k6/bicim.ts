import { yuvarla } from './fizik'

export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',').replace('-', '−')
export const kpa = (x: number, basamak = 1) => `${sayi(x, basamak)} kPa`
export const derece = (x: number, basamak = 1) => `${sayi(x, basamak)} °C`
/** "5 dk 35 sn" */
export const sure = (s: number) => {
  const t = Math.round(s)
  return `${Math.floor(t / 60)} dk ${t % 60} sn`
}
