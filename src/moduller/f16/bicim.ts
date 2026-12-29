import { yuvarla } from './fizik'

/** Ekrandaki sayı: virgüllü */
export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',')
/** Tepenin genliği: "20,1 mm" */
export const mm = (x: number) => `${sayi(x, 1)} mm`
