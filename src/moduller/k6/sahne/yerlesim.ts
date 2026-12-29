import { dipKosesi, type Profil } from '@/kutuphane/kapHacmi'

/** Kapların ölçüleri (cm). Kaynağı: docs/senaryolar/k6.md, bölüm 6 */
/** 1,5 L'lik cam çaydanlık: basık küre gövde */
const govde = (R: number, d: number): Profil => {
  const l: Profil = []
  for (let i = 0; i <= 18; i++) {
    const y = 0.9 + (i / 18) * 11.1
    const t = (y - 5.6) / 7.9
    l.push([y + d, R * Math.sqrt(Math.max(0, 1 - t * t))])
  }
  return l
}
export const CAY = { dis: [[0, 0.01], [0, 4.9], [0.25, 5.35], ...govde(7.6, 0), [12.5, 4.55], [13, 4.5]] as Profil, ic: [[0.35, 0.01], [0.42, 4.7], ...govde(7.35, 0.1), [12.6, 4.3]] as Profil, agizY: 13 }
/** 500 mL'lik kalın camlı şişe */
export const SISE = {
  dis: [[0, 0.01], ...dipKosesi(4.3, 0.7), [11.4, 4.3], [12.6, 3.9], [13.4, 2.9], [14, 2.2], [16.2, 2.1]] as Profil,
  ic: [[0.5, 0.01], ...dipKosesi(3.92, 0.6, 0.5), [11.4, 3.92], [12.5, 3.5], [13.3, 2.5], [13.9, 1.8], [16, 1.75]] as Profil,
}
/** 250 mL'lik beher (vakum kabının içinde) */
export const BEHER = {
  dis: [[0, 0.01], ...dipKosesi(3.5, 0.6), [9.1, 3.5], [9.5, 3.72]] as Profil,
  ic: [[0.2, 0.01], ...dipKosesi(3.32, 0.5, 0.2), [9.1, 3.32]] as Profil,
}
/** İnce belli çay bardağı, yaklaşık 110 mL */
export const BARDAK = {
  dis: [[0, 0.01], [0, 1.95], [0.35, 2.3], [1.3, 2.62], [2.4, 2.55], [3.9, 2.12], [5.1, 2.02], [6.6, 2.35], [8.2, 2.85]] as Profil,
  ic: [[0.6, 0.01], [0.75, 1.9], [1.4, 2.42], [2.4, 2.36], [3.9, 1.94], [5.1, 1.84], [6.6, 2.16], [8, 2.62]] as Profil,
}
/** 6 L'lik düdüklü: 22 cm iç çap */
export const DUDUKLU = { r: 11.2, boy: 16.4 }
export const OCAK_UST = 5.6
