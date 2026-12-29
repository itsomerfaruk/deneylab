import type { Modul } from './tipler'

export interface Ilerleme {
  /** Ekrandaki adım, 0-4 */
  adim: number
  soru: string | null
  tahmin: string | null
  /** Deneye geçildi mi? Geçildiyse soru ve tahmin değiştirilemez. */
  deneyBasladi: boolean
  gorevler: string[]
  aktarma: string | null
}

export const BOS: Ilerleme = { adim: 0, soru: null, tahmin: null, deneyBasladi: false, gorevler: [], aktarma: null }

/** Adımın işi bitti mi? Sonraki adım ancak bu bittiğinde açılır. */
export function bittiMi(m: Modul, d: Ilerleme, adim: number): boolean {
  switch (adim) {
    case 0:
      return d.soru !== null
    case 1:
      return d.tahmin !== null
    case 2:
      return m.deney.gorevler.every((g) => d.gorevler.includes(g.id))
    case 3:
      return true
    default:
      return m.aktarma.secenekler.some((s) => s.id === d.aktarma && s.dogru)
  }
}

export function acikMi(m: Modul, d: Ilerleme, adim: number): boolean {
  for (let i = 0; i < adim; i++) if (!bittiMi(m, d, i)) return false
  return true
}

const anahtar = (id: string) => `deneylab:ilerleme:${id}`

/** Kayıt bozuksa veya modül değişmişse baştan başlar. */
export function oku(m: Modul): Ilerleme {
  try {
    const d = { ...BOS, ...JSON.parse(localStorage.getItem(anahtar(m.id)) ?? 'null') } as Ilerleme
    const varMi = (liste: { id: string }[], id: string | null) => id === null || liste.some((x) => x.id === id)
    if (
      !Array.isArray(d.gorevler) ||
      !Number.isInteger(d.adim) ||
      d.adim < 0 ||
      d.adim > 4 ||
      !varMi(m.soru.secenekler, d.soru) ||
      !varMi(m.tahmin.secenekler, d.tahmin) ||
      !varMi(m.aktarma.secenekler, d.aktarma) ||
      !acikMi(m, d, d.adim)
    )
      return BOS
    return d
  } catch {
    return BOS
  }
}

export function yaz(m: Modul, d: Ilerleme) {
  try {
    localStorage.setItem(anahtar(m.id), JSON.stringify(d))
  } catch {
    // Tarayıcı saklamaya izin vermiyorsa simülasyon yine çalışır; yalnızca ilerleme hatırlanmaz.
  }
}
