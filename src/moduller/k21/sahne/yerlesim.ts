import { dipKosesi, type Profil } from '@/kutuphane/kapHacmi'

/** Düzeneğin ölçüleri ve yeri (cm). Ölçülerin kaynağı: docs/senaryolar/k21.md, bölüm 6 */
/** 250 mL erlenmayer: taban çapı 8,5, boyu 14,5, ağzı 3,4 cm */
const CIDAR = 0.18
export const ERLEN = { boy: 14.5, taban: 0.25 }
const omuz = (r0: number, y0: number, r1: number, y1: number, n = 6): Profil =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    return [y0 + (y1 - y0) * t, r0 + (r1 - r0) * (1 - (1 - t) ** 2)]
  })
export const ERLEN_DIS: Profil = [[0, 0.01], ...dipKosesi(4.25, 0.75), [9.6, 1.98], ...omuz(1.98, 9.6, 1.7, 11), [14.2, 1.7], [14.5, 1.92]]
export const ERLEN_IC: Profil = [[ERLEN.taban, 0.01], ...dipKosesi(4.25 - CIDAR, 0.6, ERLEN.taban), [9.6, 1.98 - CIDAR], ...omuz(1.98 - CIDAR, 9.6, 1.7 - CIDAR, 11), [14.2, 1.7 - CIDAR]]
/** 50 mL büret: bölmeli bölüm 52 cm */
export const BURET_OLCU = { ic: Math.sqrt(50 / 52 / Math.PI), dis: 0.67, bolmeli: 52 }

/** Erlenmayerin altı: karıştırıcının üstündeki beyaz kâğıt */
export const KAP_Y = 6.26
export const MUSLUK_Y = KAP_Y + ERLEN.boy + 5.4
/** Büretin 50 mL çizgisi */
export const BURET_ALT = MUSLUK_Y + 3.4
export const UC_Y = KAP_Y + ERLEN.boy - 1.6
export const BURET_X = -0.62
export const STATIF = { x: -8.6, z: -5.6, boy: 84 }
export const ELEKTROT_X = 0.72
export const OLCER = { x: 13.2, z: -0.4 }
