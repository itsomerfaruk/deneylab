/** B4'ün bütün sayıları ve bağıntıları. Kaynaklar: docs/senaryolar/b4.md, bölüm 9. Arayüzden bağımsızdır. */

export const TANECIK = 640
/** Her tanecik bir dakikada dörtte bir olasılıkla karşıya geçer */
export const GECIS_PAYI = 4
/** dk. dakikanın başında iki yandaki tanecikler ve sonraki dakikada geçenler */
export function sayim(dk: number) {
  let [sol, sag] = [TANECIK, 0]
  for (let i = 0; i < dk; i++) [sol, sag] = [sol - sol / GECIS_PAYI + sag / GECIS_PAYI, sag + sol / GECIS_PAYI - sag / GECIS_PAYI]
  const y = (x: number) => Math.round(x)
  return { sol: y(sol), sag: TANECIK - y(sol), saga: y(sol / GECIS_PAYI), sola: y(sag / GECIS_PAYI), net: y((sol - sag) / GECIS_PAYI) }
}
export const SAYIM_DAKIKALARI = [0, 1, 2, 3, 4, 20] as const

export type MaddeId = 'oksijen' | 'karbondioksit' | 'su' | 'glikoz' | 'sodyum' | 'potasyum' | 'salgi' | 'bakteri'
export type Yol = 'Basit difüzyon' | 'Kolaylaştırılmış difüzyon' | 'Ozmoz' | 'Aktif taşıma' | 'Endositoz' | 'Ekzositoz'
export const PASIF: Yol[] = ['Basit difüzyon', 'Kolaylaştırılmış difüzyon', 'Ozmoz']
export const YOLLAR: Yol[] = [...PASIF, 'Aktif taşıma', 'Endositoz', 'Ekzositoz']
/** saniyede geçen (içeri, dışarı): enerji açıkken ve kesilince. Taneciklerin sayısı temsilîdir, yönü tablodaki gibidir. */
export const GECIS: Record<MaddeId, { yol: Yol; hiz: [number, number] }> = {
  oksijen: { yol: 'Basit difüzyon', hiz: [1.8, 0.6] }, karbondioksit: { yol: 'Basit difüzyon', hiz: [0.6, 1.8] }, su: { yol: 'Ozmoz', hiz: [2.4, 1.2] },
  glikoz: { yol: 'Kolaylaştırılmış difüzyon', hiz: [0.9, 0.3] }, sodyum: { yol: 'Aktif taşıma', hiz: [0, 0.75] }, potasyum: { yol: 'Aktif taşıma', hiz: [0.75, 0] },
  salgi: { yol: 'Ekzositoz', hiz: [0, 0.22] }, bakteri: { yol: 'Endositoz', hiz: [0.22, 0] },
}
export const MADDE_SIRA = Object.keys(GECIS) as MaddeId[]
export const enerjiIster = (m: MaddeId) => !PASIF.includes(GECIS[m].yol)
/** t saniyede geçenler */
export function gecen(m: MaddeId, t: number, enerji: boolean): [number, number] {
  if (enerjiIster(m) && !enerji) return [0, 0]
  return GECIS[m].hiz.map((h) => Math.floor(h * t + 1e-9)) as [number, number]
}

/** Alyuvarda suya karışmayan pay ve denk tuzluluk (%) */
const [ALYUVAR_B, DENK_TUZ] = [0.4, 0.9]
/** Bu tuzluluğun altında alyuvarlar patlamaya başlar (%) */
export const PATLAMA = 0.5
export const alyuvarPatlar = (tuz: number) => tuz < PATLAMA
/** Dengedeki hacim, başlangıcın yüzdesi */
export const alyuvarHacmi = (tuz: number) => 100 * (ALYUVAR_B + ((1 - ALYUVAR_B) * DENK_TUZ) / tuz)
export const TUZLU = [0.9, 1.8, 0.6, 0] as const
export type Tuzlu = (typeof TUZLU)[number]

const [SOGAN_B, DENK_SEKER, ESNEKLIK, RT] = [0.1, 0.3, 10, 8.314462e-3 * 298.15]
/** Soğan hücresinin dengedeki hacmi (%). Saf suda duvarın geri itmesi, ozmotik basınca eşitlenir. */
export function soganHacmi(seker: number) {
  if (seker > 0) return 100 * (SOGAN_B + ((1 - SOGAN_B) * DENK_SEKER) / seker)
  let [alt, ust] = [1, 1.5]
  for (let i = 0; i < 60; i++) {
    const v = (alt + ust) / 2
    if ((RT * DENK_SEKER * (1 - SOGAN_B)) / (v - SOGAN_B) > ESNEKLIK * (v - 1)) alt = v
    else ust = v
  }
  return 100 * alt
}
export const SEKERLI = [0.3, 0.6, 0] as const
export type Sekerli = (typeof SEKERLI)[number]

/** Hacim değişirken zardan geçen su molekülleri (içeri, dışarı). Farkı hacimdeki değişimle orantılıdır. */
export function suGecisi(hacim: number): [number, number] {
  const fark = Math.round((hacim - 100) / 2)
  return fark >= 0 ? [60 + fark, 60] : [60, 60 - fark]
}
export const suYonu = ([ic, dis]: [number, number]) => (ic === dis ? 'İçeri ve dışarı eşit' : ic > dis ? (ic - dis > 25 ? 'İçeri giren çok fazla' : 'İçeri giren fazla') : 'Dışarı çıkan fazla')

/** Sorbitol konsantrasyonu (M), ilk ve son kütle (g): yayımlanmış ders sorusu */
export const PATATES: [number, number, number][] = [[0, 12, 13.8], [0.1, 13, 14.3], [0.2, 10, 10.7], [0.3, 14, 14.6], [0.4, 11, 11.2], [0.5, 12, 11.6], [0.6, 11, 10], [0.7, 14, 12.1]]
export const degisim = (ilk: number, son: number) => (100 * (son - ilk)) / ilk
/** Kütle değişiminin işaret değiştirdiği iki çözelti */
export function sifirAraligi() {
  const i = PATATES.findIndex(([, a, b], k) => k > 0 && degisim(a, b) < 0 && degisim(PATATES[k - 1][1], PATATES[k - 1][2]) > 0)
  return [PATATES[i - 1][0], PATATES[i][0]] as const
}
