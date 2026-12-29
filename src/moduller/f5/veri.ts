import { CISIMLER, SIVILAR, agirlik, dinamometre, hacim, kaldirma, type CisimId, type SiviId } from './fizik'

export type Dort = 'tahta' | 'bilye' | 'kucuk-kutu' | 'buyuk-kutu'
export const DORT: Dort[] = ['tahta', 'bilye', 'kucuk-kutu', 'buyuk-kutu']
export type KutuYeri = 'yukari' | 'orta' | 'derin'
export type Olcum = { cisim: CisimId; sivi: SiviId }
export type Degisken = 'hacim' | 'madde' | 'sivi'
export const DEGISKENLER: Degisken[] = ['hacim', 'madde', 'sivi']

/** Öğrencinin deneyde topladığı veri; şablonun "veri" alanında saklanır. */
export interface F5Veri {
  g1?: Partial<Record<Dort, { tarti?: boolean; sonuc?: 'yuzer' | 'batar'; duzey?: number }>>
  g2?: { kutle: number; sonuc: 'yuzer' | 'batar' | 'askida'; yer?: number }[]
  g3?: Partial<Record<0 | 50 | 100, true>>
  g4?: Olcum[]
  kars?: Partial<Record<Degisken, [Olcum, Olcum]>>
  g5?: Partial<Record<1 | 4 | 8, true>>
  oklar?: boolean
  [k: string]: unknown
}

export const ILK_OLCUM: Olcum = { cisim: 'aluminyum-100', sivi: 'su' }
export const hesapla = ({ cisim, sivi }: Olcum) => {
  const { kutle, bicim } = CISIMLER[cisim]
  const ro = SIVILAR[sivi].yogunluk
  const v = hacim(bicim)
  return { hava: agirlik(kutle), sivida: dinamometre(kutle, v, ro), kaldirma: kaldirma(v, ro), tasan: v * ro }
}
/** İki deney arasında farklı olan değişkenler */
export function farklar(a: Olcum, b: Olcum): Degisken[] {
  const [ma, ha] = a.cisim.split('-')
  const [mb, hb] = b.cisim.split('-')
  return [ha !== hb && 'hacim', ma !== mb && 'madde', a.sivi !== b.sivi && 'sivi'].filter(Boolean) as Degisken[]
}

/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: F5Veri): boolean {
  if (id === 'g1') return DORT.every((c) => v.g1?.[c]?.tarti && v.g1[c]?.sonuc)
  if (id === 'g2') {
    const l = v.g2 ?? []
    const askida = l.filter((x) => x.sonuc === 'askida').map((x) => x.yer ?? 0)
    return l.some((x) => x.sonuc === 'yuzer') && l.some((x) => x.sonuc === 'batar') && askida.length > 1 && Math.max(...askida) - Math.min(...askida) > 1
  }
  if (id === 'g3') return !!(v.g3?.[0] && v.g3[50] && v.g3[100])
  if (id === 'g4') return DEGISKENLER.every((d) => v.kars?.[d])
  return !!(v.g5?.[1] && v.g5[4] && v.g5[8] && v.oklar)
}
