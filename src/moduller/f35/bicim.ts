import { yuvarla } from './fizik'

/** Ekrandaki sayı: virgüllü, eksi işareti tam boy */
export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',').replace('-', '−')
/** Akım: tam sayıysa ondalıksız, değilse bir basamak: "10 nA", "6,7 nA" */
export const akimYaz = (x: number) => `${sayi(x, Number.isInteger(yuvarla(x, 1)) ? 0 : 1)} nA`
/** Yönlü gerilim: "+6,00 V", "−0,30 V", "0 V" */
export const gerilimYaz = (v: number) => (v === 0 ? '0 V' : `${v > 0 ? '+' : ''}${sayi(v, 2)} V`)
/** Büyüklük: "0,90 V" */
export const volt = (v: number) => `${sayi(v, 2)} V`
export const ev = (e: number) => `${sayi(e, 2)} eV`
