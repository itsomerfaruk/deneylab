/** Türkçe sayı: virgüllü ondalık, beş ve daha çok basamakta binlik boşluk, gerçek eksi */
export function sayi(x: number, basamak = 0) {
  const y = Math.abs(x) < 1e-9 ? 0 : x
  const [tam, kesir] = Math.abs(Number(`${Math.round(Number(`${y}e${basamak}`))}e-${basamak}`)).toFixed(basamak).split('.')
  const t = tam.length > 4 ? tam.replace(/\B(?=(\d{3})+$)/g, ' ') : tam
  return `${y < 0 ? '−' : ''}${t}${kesir ? `,${kesir}` : ''}`
}
export const mL = (x: number) => `${sayi(x)} mL`
export const litre = (x: number) => `${sayi(x / 1000, 1)} L`
export const atimYaz = (x: number) => `${sayi(x, x % 1 ? 1 : 0)} mL`
export const mmHg = (x: number, isaretli = false) => `${isaretli && x > 0 ? '+' : ''}${sayi(x)} mmHg`
export const hizYaz = (x: number, basamak: number) => `${sayi(x, basamak)} mm/s`
export const alanYaz = (x: number) => `${sayi(x, x % 1 ? 1 : 0)} cm²`
export const birikmeYaz = (x: number) => (x ? `${sayi(x, 1)} L` : '0 L')
