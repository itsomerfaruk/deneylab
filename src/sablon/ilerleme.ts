import type { Gorev, Modul, Soru, Veri } from './tipler'

export interface Ilerleme {
  /** Ekrandaki adım, 0-4 */
  adim: number
  soru: string | null
  tahminler: Record<string, string>
  /** Deneye geçildi mi? Geçildiyse soru ve tahminler değiştirilemez. */
  deneyBasladi: boolean
  /** Ekranda açık olan görevin sırası */
  gorev: number
  /** Ölçümleri tamamlanan görevler */
  olcumler: string[]
  /** Görev sorularına verilen son yanıtlar */
  secimler: Record<string, string>
  aktarmalar: Record<string, string>
  veri: Veri
}

export const BOS: Ilerleme = {
  adim: 0, soru: null, tahminler: {}, deneyBasladi: false, gorev: 0, olcumler: [], secimler: {}, aktarmalar: {}, veri: {},
}

export const secilen = (s: Soru, id: string | null | undefined) => s.secenekler.find((x) => x.id === id)
const dogruMu = (s: Soru, id: string | undefined) => !!secilen(s, id)?.dogru

export const gorevBittiMi = (g: Gorev, d: Ilerleme) =>
  d.olcumler.includes(g.id) && (!g.soru || dogruMu(g.soru, d.secimler[g.id]))

/** Adımın işi bitti mi? Sonraki adım ancak bu bittiğinde açılır. */
export function bittiMi(m: Modul, d: Ilerleme, adim: number): boolean {
  switch (adim) {
    case 0:
      return d.soru !== null
    case 1:
      return m.tahminler.every((t) => !!secilen(t, d.tahminler[t.id]))
    case 2:
      return m.deney.gorevler.every((g) => gorevBittiMi(g, d))
    case 3:
      return true
    default:
      return !!m.aktarmaIstegeBagli || m.aktarmalar.every((a) => dogruMu(a, d.aktarmalar[a.id]))
  }
}

export function acikMi(m: Modul, d: Ilerleme, adim: number): boolean {
  for (let i = 0; i < adim; i++) if (!bittiMi(m, d, i)) return false
  return true
}

const anahtar = (id: string) => `deneylab:ilerleme:2:${id}`
const nesne = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/** Kayıt bozuksa veya modül değişmişse baştan başlar. */
export function oku(m: Modul): Ilerleme {
  try {
    const d = { ...BOS, ...JSON.parse(localStorage.getItem(anahtar(m.id)) ?? 'null') } as Ilerleme
    const uygun = (sorular: Soru[], y: unknown) =>
      nesne(y) && Object.entries(y).every(([k, v]) => sorular.some((s) => s.id === k && secilen(s, v as string)))
    const gorevSorulari = m.deney.gorevler.flatMap((g) => (g.soru ? [{ ...g.soru, id: g.id }] : []))
    if (
      !Array.isArray(d.olcumler) ||
      !nesne(d.veri) ||
      !Number.isInteger(d.adim) || d.adim < 0 || d.adim > 4 ||
      !Number.isInteger(d.gorev) || !m.deney.gorevler[d.gorev] ||
      (d.soru !== null && !secilen(m.soru, d.soru)) ||
      !uygun(m.tahminler, d.tahminler) ||
      !uygun(m.aktarmalar, d.aktarmalar) ||
      !uygun(gorevSorulari, d.secimler) ||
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
