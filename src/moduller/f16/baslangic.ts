import type { Benzetim } from './benzetim'
import { UC_MODEL } from './fizik'
import type { F16Veri } from './veri'

type Ayar = Partial<Pick<Benzetim, 'duzen' | 'modeller' | 'frekans' | 'buyukluk' | 'okunan' | 'etiket' | 'seciliEtiket'>>
/** Görevlerin başlangıç durumu (senaryodaki tablo). Tabla hepsinde kapalıdır. */
export const BASLA: Record<string, Ayar> = {
  g1: { duzen: 'tabla', modeller: UC_MODEL, frekans: 1 },
  g2: { duzen: 'tabla', modeller: UC_MODEL, frekans: 1 },
  g3: { duzen: 'tabla', modeller: ['orta'], frekans: 4 },
  g4: { duzen: 'kesit' },
  g5: { duzen: 'harita', buyukluk: 6 },
}
/** Yerleştirilen etiketler ve okunan ilçeler geri gelir */
export const baslangic = (gorev: string, v: F16Veri): Ayar => ({
  ...BASLA[gorev],
  ...(gorev === 'g4' && { etiket: v.g4 ?? {}, seciliEtiket: v.g4?.odak === 'odak' ? 'merkez' as const : 'odak' as const }),
  ...(gorev === 'g5' && { okunan: okunanlar(v, 6) }),
})
export const okunanlar = (v: F16Veri, buyukluk: number) => (v.g5 ?? []).filter((x) => x.endsWith(`/${buyukluk}`)).map((x) => x.split('/')[0]) as Benzetim['okunan']
