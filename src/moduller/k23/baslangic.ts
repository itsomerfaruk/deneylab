import type { Metal } from './fizik'

/** Görev 1: hangi levha hangi çözeltiye? (0,10 M) */
export const DENEMELER = [
  { id: 'zn-cu', levha: 'zn', iyon: 'cu', gorunen: 'Levhada kırmızımsı kahverengi katı, mavi renk soluyor' },
  { id: 'cu-zn', levha: 'cu', iyon: 'zn', gorunen: 'Değişim yok' },
  { id: 'cu-ag', levha: 'cu', iyon: 'ag', gorunen: 'Levhada gri gümüş kristalleri, çözelti maviye dönüyor' },
  { id: 'ag-cu', levha: 'ag', iyon: 'cu', gorunen: 'Değişim yok' },
] as const satisfies readonly { id: string; levha: Metal; iyon: Metal; gorunen: string }[]
export type DenemeId = (typeof DENEMELER)[number]['id']
/** Görev 4'ün altı pili; ilki Görev 2'den hazır */
export const PILLER = ['zn-cu', 'zn-fe', 'zn-ag', 'fe-cu', 'fe-ag', 'cu-ag'] as const
export type PilId = (typeof PILLER)[number]
export const KOPRULER = ['kno3', 'yok', 'seker'] as const
export type KopruId = (typeof KOPRULER)[number]
/** Görev 5'in isteğe bağlı karşılaştırması (mol/L) */
export const DERISIMLER = [
  { id: 'esit', zn: 1, cu: 1 },
  { id: 'zn-az', zn: 0.01, cu: 1 },
  { id: 'cu-az', zn: 1, cu: 0.01 },
] as const
export type DerisimId = (typeof DERISIMLER)[number]['id']
