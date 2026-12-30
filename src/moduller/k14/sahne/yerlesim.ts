import { dipKosesi, type Profil } from '@/kutuphane/kapHacmi'

/** Kapların ölçüleri (cm). Kaynağı: docs/senaryolar/k14.md, bölüm 6 */
/** 400 mL beher: 7,5 × 11 cm */
export const BEHER = {
  dis: [[0, 0.01], ...dipKosesi(3.75, 0.65), [10.4, 3.75], [10.8, 3.8], [11, 3.94]] as Profil,
  ic: [[0.25, 0.01], ...dipKosesi(3.56, 0.52, 0.25), [10.5, 3.56]] as Profil,
}
/** 1 L plastik (PET) şişe: dar ağız, kubbe omuz, bilezikli gövde, beş ayaklı dip */
const govde: Profil = [[4.6, 4.15], [6.4, 4.2], [7, 4.02], [7.6, 4.2], [12.4, 4.2], [13, 4.02], [13.6, 4.2], [17.6, 4.2]]
const omuz: Profil = Array.from({ length: 10 }, (_, i) => {
  const t = (i + 1) / 10
  return [17.6 + t * 6.2, 1.28 + (4.2 - 1.28) * (1 - t * t * (3 - 2 * t))]
})
export const PET = {
  dis: [[0, 0.01], [0.05, 1.6], [0, 2.5], [0.35, 3.3], [1.6, 3.95], ...govde, ...omuz, [24.4, 1.28], [24.5, 1.62], [24.8, 1.62], [24.9, 1.28], [26.2, 1.28]] as Profil,
  ic: [[1.05, 0.01], [0.75, 1.3], [0.4, 2.5], [0.6, 3.2], [1.7, 3.87], ...govde.map(([y, r]) => [y, r - 0.06]), ...omuz.map(([y, r]) => [y, r - 0.06]), [26.1, 1.2]] as Profil,
}
/** Saat camı ve tartı kabı */
export const KEFE_Y = 5.4
