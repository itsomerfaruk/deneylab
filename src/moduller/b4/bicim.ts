export function sayi(x: number, basamak = 0) {
  const y = Number(`${Math.round(Number(`${Math.abs(x)}e${basamak}`))}e-${basamak}`)
  return `${x < 0 && y ? '−' : ''}${y.toFixed(basamak).replace('.', ',')}`
}
export const yuzde = (x: number) => `%${sayi(x)}`
export const gram = (x: number) => `${sayi(x, 1)} g`
/** Kütledeki değişim: "+%15,0", "−%3,3" */
export const degisimYaz = (x: number) => `${x < 0 ? '−' : '+'}%${sayi(Math.abs(x), 1)}`
export const tuzluAdi = (t: number) => (t ? `%${sayi(t, 1)} tuzlu su` : 'Saf su')
export const sekerliAdi = (t: number) => (t ? `${sayi(t, 1)} M şekerli su` : 'Saf su')
export const molarAdi = (m: number) => `${sayi(m, 1)} M`
