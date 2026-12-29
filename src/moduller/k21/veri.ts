import type { OrnekId } from './baslangic'
import { yuvarla } from './fizik'

export interface Deneme {
  /** Rengin döndüğü görülen hacim (mL) */
  v: number
  /** tam: damla damla bulundu · kaba: en çok 0,5 mL'lik adımla · kacti: nokta kaçtı */
  tur: 'tam' | 'kaba' | 'kacti'
}
/** Öğrencinin deneyde topladığı veri. Göstergeler saklanmaz, hacimden yeniden hesaplanır. */
export interface K21Veri {
  /** Görev 1 ve 2: musluk kapalıyken okunan hacimler */
  okuma?: Partial<Record<OrnekId, number[]>>
  denemeler?: Partial<Record<OrnekId, Deneme[]>>
  /** Görev 3: milimoller hesaplandı, tanım kartı doldu */
  hesap?: boolean
  tanim?: boolean
  /** Görev 4: deney planı doğru sıralandı; derişimler doğru yazıldı */
  plan?: boolean
  derisim4?: boolean
  derisim5?: boolean
  [k: string]: unknown
}
/** Görev 1 tablosunun satırları (senaryo) */
export const G1_SATIR = [0, 10, 20, 24, 24.95, 25, 25.05, 26, 30] as const
export const G2_SATIR = [0, 10, 20, 25, 30, 40] as const

export const okunan = (v: K21Veri, o: OrnekId) => v.okuma?.[o] ?? []
export const denemeler = (v: K21Veri, o: OrnekId) => v.denemeler?.[o] ?? []
export const tamlar = (v: K21Veri, o: OrnekId) => denemeler(v, o).filter((d) => d.tur === 'tam')
export function okumaEkle(v: K21Veri, o: OrnekId, x: number): K21Veri {
  const l = okunan(v, o)
  return l.includes(x) ? v : { ...v, okuma: { ...v.okuma, [o]: [...l, x].sort((a, b) => a - b) } }
}
export const denemeEkle = (v: K21Veri, o: OrnekId, d: Deneme): K21Veri => ({ ...v, denemeler: { ...v.denemeler, [o]: [...denemeler(v, o), d] } })

/** Görev 4: kaba denemeden sonraki, birbirini tutan son iki dikkatli deneme */
export function g4Ciftleri(v: K21Veri) {
  const l = denemeler(v, 'g4')
  const kaba = l.findIndex((d) => d.tur !== 'kacti')
  const dikkatli = kaba < 0 ? [] : l.slice(kaba + 1).filter((d) => d.tur === 'tam').slice(-2)
  const uyumlu = dikkatli.length === 2 && Math.abs(yuvarla(dikkatli[0].v - dikkatli[1].v, 2)) <= 0.1
  return { kaba: kaba < 0 ? null : l[kaba], dikkatli, uyumlu }
}

/** Görev 1'in üç koşulu; ekranda da gösterilir */
export function g1Durumu(v: K21Veri) {
  const l = okunan(v, 'g1')
  return { once: l.filter((x) => x <= 24).length, sonra: l.filter((x) => x > 24).length, renk: tamlar(v, 'g1').length > 0 }
}
/** Görevin ölçümleri tamam mı? (Senaryodaki tamamlanma koşulları) */
export function olculduMu(id: string, v: K21Veri): boolean {
  if (id === 'g1') {
    const d = g1Durumu(v)
    return d.once >= 3 && d.sonra >= 3 && d.renk
  }
  if (id === 'g2') return G2_SATIR.every((x) => okunan(v, 'g2').includes(x))
  if (id === 'g3') return tamlar(v, 'a060').length > 0 && tamlar(v, 'a140').length > 0 && !!v.hesap && !!v.tanim
  if (id === 'g4') return !!v.plan && g4Ciftleri(v).uyumlu && !!v.derisim4
  return tamlar(v, 'g5').length > 0 && !!v.derisim5
}
