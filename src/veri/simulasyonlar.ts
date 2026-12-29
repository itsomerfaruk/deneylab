import ham from '../../veri/simulasyonlar.json'

export const DERSLER = ['fizik', 'kimya', 'biyoloji'] as const
export type Ders = (typeof DERSLER)[number]

export const SINIFLAR = [9, 10, 11, 12] as const
export type Sinif = (typeof SINIFLAR)[number]

export type Durum =
  | 'planlandi'
  | 'siradaki'
  | 'senaryo'
  | 'onay-bekliyor'
  | 'gelistiriliyor'
  | 'ogretmen-kontrolu'
  | 'yayinda'

export interface Simulasyon {
  id: string
  ders: Ders
  siniflar: Sinif[]
  ad: string
  kazanimlar: string[]
  haftalar: string
  ogrenciNeYapar: string
  yanilgilar: string[]
  yeniProgramKarsiligi: string | null
  puan: number
  ilkSurumSirasi: number | null
  durum: Durum
}

/** Tek kaynak: veri/simulasyonlar.json. Liste hiçbir yerde elle yazılmaz. */
export const simulasyonlar = ham.simulasyonlar as Simulasyon[]
export const veriGuncelleme = ham.guncelleme

export const DERS_ADI: Record<Ders, string> = { fizik: 'Fizik', kimya: 'Kimya', biyoloji: 'Biyoloji' }

export function sinifMi(d: string | undefined): Sinif | null {
  return SINIFLAR.find((s) => String(s) === d) ?? null
}

export function dersMi(d: string | undefined): Ders | null {
  return DERSLER.find((x) => x === d) ?? null
}

export const yayinda = (s: Simulasyon) => s.durum === 'yayinda'

/** Önce yayındakiler, sonra ilk sürüm sırası, sonra dosyadaki sıra. */
export function listele(sinif: Sinif, ders: Ders): Simulasyon[] {
  return simulasyonlar
    .filter((s) => s.ders === ders && s.siniflar.includes(sinif))
    .sort(
      (a, b) =>
        Number(yayinda(b)) - Number(yayinda(a)) || (a.ilkSurumSirasi ?? 99) - (b.ilkSurumSirasi ?? 99),
    )
}

export function bul(sinif: Sinif, ders: Ders, id: string | undefined): Simulasyon | undefined {
  return listele(sinif, ders).find((s) => s.id.toLowerCase() === id?.toLowerCase())
}

export function ilkSurum(ders: Ders): Simulasyon[] {
  return simulasyonlar
    .filter((s) => s.ders === ders && s.ilkSurumSirasi !== null)
    .sort((a, b) => a.ilkSurumSirasi! - b.ilkSurumSirasi!)
}

/** Üzerinde çalışılan simülasyon: planlama bitmiş, yayın başlamamış ilk kayıt. */
export const siradaki = simulasyonlar.find((s) => s.durum !== 'planlandi' && !yayinda(s))

/** Karşılama sayfasında öne çıkan: önce açık bir simülasyon, yoksa üzerinde çalışılan */
export const vitrin = simulasyonlar.find(yayinda) ?? siradaki

export const yol = (s: Simulasyon, sinif: Sinif = s.siniflar[0]) =>
  `/sinif/${sinif}/${s.ders}/${s.id.toLowerCase()}`

/** İki sınıfta işlenen simülasyonda yalnızca o sınıfın kodları. */
export function kazanimlar(s: Simulasyon, sinif: Sinif): string[] {
  return s.kazanimlar.filter((k) => k.startsWith(`${sinif}.`))
}

/** "11. sınıf: 13–15; 12. sınıf: 1–2" biçimindeki metinden o sınıfın haftası. */
export function haftalar(s: Simulasyon, sinif: Sinif): string {
  if (!s.haftalar.includes('sınıf:')) return s.haftalar
  const parca = s.haftalar.split(';').find((p) => p.trim().startsWith(`${sinif}. sınıf:`))
  return parca ? parca.split(':')[1].trim() : s.haftalar
}
