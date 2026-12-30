/** K14'ün hesapları. Değerlerin kaynağı: docs/senaryolar/k14.md, bölüm 9. Kütleler gram, sıcaklık °C. */
export type MaddeId = 'kno3' | 'nacl' | 'seryum' | 'asetat' | 'seker'

export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  return Math.round((x + Math.sign(x) * 1e-9) * k) / k
}

/** Çözünürlük (g / 100 g su): [sıcaklık, değer]; aradaki değerler düz çizgiyle alınır */
export const COZUNURLUK: Record<MaddeId, [number, number][]> = {
  kno3: [[20, 31.6], [40, 61.3], [60, 106]],
  nacl: [[20, 35.9], [40, 36.4], [60, 37.1]],
  seryum: [[20, 9.84], [40, 5.63], [60, 3.87]],
  asetat: [[20, 46.4], [30, 54.6], [40, 65.6], [60, 139]],
  seker: [[20, 201.9]],
}
export const ILETIR: Record<MaddeId, boolean> = { kno3: true, nacl: true, seryum: true, asetat: true, seker: false }

const cizgi = (l: [number, number][], t: number) => {
  if (t <= l[0][0]) return l[0][1]
  for (let i = 1; i < l.length; i++) {
    const [[a, x], [b, y]] = [l[i - 1], l[i]]
    if (t <= b) return x + ((y - x) * (t - a)) / (b - a)
  }
  return l[l.length - 1][1]
}
export const cozunurluk = (m: MaddeId, t: number) => cizgi(COZUNURLUK[m], t)

/** 100 g suda: dökülen kütleden kaçı çözünür, kaçı dipte kalır? */
export function dagilim(m: MaddeId, toplam: number, t: number) {
  const cozunen = Math.min(toplam, cozunurluk(m, t))
  return { cozunen, kati: toplam - cozunen }
}
export type Doygunluk = 'Doymamış' | 'Doymuş' | 'Aşırı doymuş'
export function doygunluk(m: MaddeId, cozunmus: number, t: number): Doygunluk {
  const s = cozunurluk(m, t)
  return cozunmus > s + 0.05 ? 'Aşırı doymuş' : cozunmus > s - 0.05 ? 'Doymuş' : 'Doymamış'
}

/** CO₂'nin 1 atm'deki çözünürlüğü (g / 100 g su); basınçla doğru orantılıdır */
export const CO2: [number, number][] = [[5, 0.2774], [20, 0.1688], [40, 0.0973]]
export const co2 = (t: number, atm: number) => cizgi(CO2, t) * atm

/** Sodyum asetatın kristalleşmesi. Sulu kristal suyun bir bölümünü de yapısına alır. */
export const ASETAT = { susuz: 80, su: 100, molSusuz: 82.03, molSulu: 136.08, isi: 19700, ozIsi: 3.2, kutle: 180 }
/** n mol sulu kristal oluşunca kalan çözelti: 100 g suya düşen susuz asetat */
export const asetatOrani = (n: number) => (100 * (ASETAT.susuz - n * ASETAT.molSusuz)) / (ASETAT.su - n * (ASETAT.molSulu - ASETAT.molSusuz))
/** Çözeltinin t sıcaklığında doymuş kaldığı kristal miktarı (mol) */
export function asetatKristali(t: number) {
  const s = cozunurluk('asetat', t) / 100
  return Math.max(0, (ASETAT.susuz - s * ASETAT.su) / (ASETAT.molSusuz - s * (ASETAT.molSulu - ASETAT.molSusuz)))
}
/** Isı kaybı olmadan ulaşılan en yüksek sıcaklık: açığa çıkan ısı çözeltiyi, çözünürlük eşitleninceye kadar ısıtır */
export function asetatTepe() {
  let [a, b] = [20, 60]
  for (let i = 0; i < 50; i++) {
    const t = (a + b) / 2
    if ((asetatKristali(t) * ASETAT.isi) / (ASETAT.ozIsi * ASETAT.kutle) > t - 20) a = t
    else b = t
  }
  return a
}
