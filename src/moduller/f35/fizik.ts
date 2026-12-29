/**
 * F35 "Işık Elektron Söker mi?" hesapları. Arayüzden bağımsızdır; fizik.test.ts ile denetlenir.
 * Birimler: enerji eV, gerilim V, akım nA, dalga boyu nm, frekans 10¹⁴ Hz.
 * Kaynaklar ve sadeleştirmeler: docs/senaryolar/f35.md, bölüm 9 ve 10.
 */
/** Planck sabiti (eV·s), ışık hızı (m/s), elektronun yükü (C): tam değerler */
export const H = 4.135667696e-15
export const C = 299792458
export const E_YUK = 1.602176634e-19

export const ISIKLAR = {
  kirmizi: { ad: 'Kırmızı', nm: 620, enerji: 2 },
  'mavi-yesil': { ad: 'Mavi-yeşil', nm: 496, enerji: 2.5 },
  mor: { ad: 'Mor', nm: 413, enerji: 3 },
  morotesi1: { ad: 'Morötesi 1', nm: 310, enerji: 4 },
  morotesi2: { ad: 'Morötesi 2', nm: 248, enerji: 5 },
} as const
export type IsikId = keyof typeof ISIKLAR
export const ISIK_SIRASI = Object.keys(ISIKLAR) as IsikId[]
/** Gözle görülmeyen ışıklar */
export const morotesiMi = (i: IsikId) => ISIKLAR[i].nm < 380

/** Eşik enerjileri (eV) */
export const METALLER = {
  sezyum: { ad: 'Sezyum', esik: 2.1 },
  potasyum: { ad: 'Potasyum', esik: 2.3 },
  kalsiyum: { ad: 'Kalsiyum', esik: 2.9 },
  magnezyum: { ad: 'Magnezyum', esik: 3.68 },
  cinko: { ad: 'Çinko', esik: 4.3 },
} as const
export type MetalId = keyof typeof METALLER
/** Görev 5'te adı yazmayan tüpteki metal */
export const GIZLI: MetalId = 'potasyum'

export const PARLAKLIKLAR = [1, 2, 4] as const
export type Parlaklik = (typeof PARLAKLIKLAR)[number]
/** Parlaklık 1'de, bütün elektronlar toplanırken okunan akım (nA) */
export const BIRIM_AKIM = 10
export const GERILIM = { enAz: -3, enCok: 6, adim: 0.01 } as const

export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  const y = Math.round(Math.abs(x) * k + 1e-6) / k
  return y === 0 ? 0 : Math.sign(x) * y
}
/** Gerilim 0,01 V'luk adımlara oturur ve kaynağın sınırlarını aşmaz */
export const gerilimSinirla = (v: number) => yuvarla(Math.min(GERILIM.enCok, Math.max(GERILIM.enAz, v)), 2)

/** Enerjinin karşılığı olan frekans (10¹⁴ Hz): f = E ÷ h */
export const frekans = (enerji: number) => enerji / H / 1e14
/** En hızlı elektronların kinetik enerjisi (eV); foton enerjisi eşiği aşmıyorsa null: elektron çıkmaz */
export function kinetik(metal: MetalId, isik: IsikId): number | null {
  const k = yuvarla(ISIKLAR[isik].enerji - METALLER[metal].esik, 2)
  return k > 0 ? k : null
}
/** Durdurma geriliminin büyüklüğü (V), K = e × V: eV cinsinden kinetik enerjiyle aynı sayıdır */
export const durdurma = kinetik

/** Ampermetrenin okuduğu akım (nA). Eksi gerilimde basit model: akım durdurma gerilimine kadar düzgün azalır. */
export function akim(metal: MetalId, isik: IsikId, parlaklik: number, gerilim: number) {
  const v0 = durdurma(metal, isik)
  if (v0 === null) return 0
  const oran = gerilim >= 0 ? 1 : 1 - Math.abs(gerilim) / v0
  return oran > 1e-9 ? BIRIM_AKIM * parlaklik * oran : 0
}

/**
 * Bu gerilim durdurma gerilimi olarak kaydedilebilir mi?
 * akim-var: akım henüz sıfır değil. fazla: akım daha önce sıfırlanmıştı. cikmiyor: hiç elektron çıkmıyor.
 */
export function durdurmaDenetle(metal: MetalId, isik: IsikId, gerilim: number): 'tamam' | 'akim-var' | 'fazla' | 'cikmiyor' {
  const v0 = durdurma(metal, isik)
  if (v0 === null) return 'cikmiyor'
  const fark = yuvarla(-gerilim - v0, 2)
  return fark === 0 ? 'tamam' : fark < 0 ? 'akim-var' : 'fazla'
}
