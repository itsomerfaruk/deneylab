import type { CisimId } from './fizik'

/** Masada bekleyen cisimlerin yeri [x, z, dönme]; cm */
export const MASADA: Partial<Record<CisimId, [number, number, number]>> = {
  'buyuk-kutu': [-18, -3.6, 0.12],
  'saydam-kutu': [-11.4, -4, 0],
  'kucuk-kutu': [-7.4, 1.6, 0],
  tahta: [-14.6, 5, 0.5],
  bilye: [-10.6, 5.4, 0],
}
export const BIRAKILANLAR: CisimId[] = ['tahta', 'bilye', 'kucuk-kutu', 'buyuk-kutu', 'saydam-kutu']
export const TERAZI_X = 11.6
