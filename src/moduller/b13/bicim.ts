import { sayi } from '../b17/bicim'
export { sayi }
export const isaretli = (x: number, b = 1) => (Math.abs(x) < 0.05 ? sayi(0, b) : `${x > 0 ? '+' : ''}${sayi(x, b)}`)
export const cm = (x: number) => `${isaretli(x)} cm`
export const N = (x: number) => `${sayi(x)} N`
export const um = (x: number) => sayi(x, 2)
