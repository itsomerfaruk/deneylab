/** K6'nın hesapları. Bağıntıların kaynağı: docs/senaryolar/k6.md, bölüm 9. Sıcaklık °C, basınç kPa. */
export type SiviId = 'su' | 'etanol'
const K = 273.15
const R = 8.314
/** Deniz kıyısındaki hava basıncı */
export const DENIZ = 101.325
/** Düdüklü tencerenin ayar valfi, dış basıncın bu kadar üstünde açılır */
export const DUDUKLU_FARK = 80
export const YUKSEKLIKLER = [0, 2000, 4000] as const
export type Yukseklik = (typeof YUKSEKLIKLER)[number]
export const SU_KUTLE = 1000
const OZ_ISI = 4.186
const BUHARLASMA_ISISI = 2257
const DEMLENME_ENERJISI = 41000

export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  return Math.round((x + Math.sign(x) * 1e-9) * k) / k
}

/** IAPWS buhar basıncı bağıntısı */
function suBuhari(t: number) {
  const [Tc, pc] = [647.096, 22064]
  const T = t + K
  const x = 1 - T / Tc
  return pc * Math.exp((Tc / T) * (-7.85951783 * x + 1.84408259 * x ** 1.5 - 11.7866497 * x ** 3 + 22.6807411 * x ** 3.5 - 15.9618719 * x ** 4 + 1.80122502 * x ** 7.5))
}
/** Antoine bağıntısı (NIST), bar → kPa */
const etanolBuhari = (t: number) => 100 * 10 ** (5.24677 - 1598.673 / (t + K - 46.424))
export const buharBasinci = (s: SiviId, t: number) => (s === 'su' ? suBuhari(t) : etanolBuhari(t))

/** Suyun buhar basıncının, üstündeki basınca eşit olduğu sıcaklık */
export function kaynamaSicakligi(p: number) {
  let [a, b] = [0, 200]
  for (let i = 0; i < 50; i++) {
    const o = (a + b) / 2
    if (suBuhari(o) < p) a = o
    else b = o
  }
  return (a + b) / 2
}
export const havaBasinci = (h: number) => DENIZ * (1 - 2.25577e-5 * h) ** 5.25588
/** 1,0 kg suyun ısınma süresi (s) */
export const isinmaSuresi = (guc: number, t1: number, t2 = 100) => (SU_KUTLE * OZ_ISI * (t2 - t1)) / guc
/** Saniyede ısınma (°C/s) */
export const isinmaHizi = (guc: number) => guc / (SU_KUTLE * OZ_ISI)
/** Kaynarken dakikada buharlaşan su (g) */
export const buharlasma = (guc: number) => (guc * 60) / BUHARLASMA_ISISI
/** Çayın demlenme hızının, 100 °C'taki hıza oranı */
export const demlenme = (t: number) => Math.exp((-DEMLENME_ENERJISI / R) * (1 / (t + K) - 1 / (100 + K)))
/** Bardaktaki çayın yazıyla anlatılan koyuluğu */
export const cayRengi = (t: number) => {
  const h = demlenme(t)
  return h > 0.9 ? 'Koyu' : h > 0.7 ? 'Biraz açık' : 'Daha açık'
}
