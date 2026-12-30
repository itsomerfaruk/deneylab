/** B13'ün bütün sayıları ve bağıntıları. Kaynaklar: docs/senaryolar/b13.md, bölüm 9. Arayüzden bağımsızdır. */

/** Dirsek 0° (düz) ile 130° arasında döner; boy ölçer 30° ile 120° arasında çalışır */
export const ACI = { enAz: 0, enCok: 130, olcum: [30, 120] as const }
export const OLCUM_ACILARI = [30, 60, 90, 120] as const
/** Lif demetinin en uygun boyu (cm), dönüşte değişen payı ve o dönüşün büyüklüğü (derece) */
export const KAS = {
  pazi: { boy: 12.8, pay: 0.56, donus: 100, yon: -1 },
  uc: { boy: 12.7, pay: 0.28, donus: 90, yon: 1 },
} as const
export type KasId = keyof typeof KAS
/** Dirsek 30° bükülüyken olan boya göre değişim (cm) */
export function boyDegisimi(kas: KasId, aci: number) {
  const k = KAS[kas]
  return (k.yon * k.boy * k.pay * (aci - 30)) / k.donus
}

export const G = 9.81
/** Önkol ve el: kütle (kg) ve ağırlık merkezinin dirseğe uzaklığı (cm); yükün ve kasın dirseğe uzaklığı (cm) */
export const KOL = { kutle: 1.6, merkez: 16, yuk: 33, kas: 4.5 }
export const YUKLER = [0, 1, 2, 4] as const
export type Yuk = (typeof YUKLER)[number]
/** Dirsek 90°'de sabitken pazı kasının çekme kuvveti (N): kaldıraç bağıntısı */
export const paziKuvveti = (yuk: number) => (G * (KOL.kutle * KOL.merkez + yuk * KOL.yuk)) / KOL.kas

/** Sarkomer (µm) */
export const MIYOZIN = 1.6
export const AKTIN = 1.27
export const DURUMLAR = [
  { id: 'uzamis', ad: 'Uzamış', boy: 3.4 },
  { id: 'orta', ad: 'Orta', boy: 3.0 },
  { id: 'kisa', ad: 'Kısalmış', boy: 2.6 },
] as const
export type UzunlukId = 'sarkomer' | 'miyozin' | 'aktin' | 'i' | 'h' | 'ust'
export const UZUNLUKLAR: { id: UzunlukId; ad: string }[] = [
  { id: 'sarkomer', ad: "Sarkomer (Z'den Z'ye)" }, { id: 'miyozin', ad: 'Miyozin ipliği = A bandı' }, { id: 'aktin', ad: 'Aktin ipliği (her biri)' },
  { id: 'i', ad: 'I bandı' }, { id: 'h', ad: 'H bandı' }, { id: 'ust', ad: 'Bir yandaki üst üste binme' },
]
export function sarkomer(boy: number): Record<UzunlukId, number> {
  const h = boy - 2 * AKTIN
  return { sarkomer: boy, miyozin: MIYOZIN, aktin: AKTIN, i: boy - MIYOZIN, h, ust: (MIYOZIN - h) / 2 }
}
/** Uç uca dizili sarkomer sayısı: 12,8 cm ÷ 2,8 µm, binliğe yuvarlanır */
export const SARKOMER_SAYISI = Math.round(12.8e4 / 2.8 / 1000) * 1000
/** Hepsi birlikte kısalınca toplam kısalma (cm) */
export const TOPLAM_KISALMA = (SARKOMER_SAYISI * (DURUMLAR[0].boy - DURUMLAR[2].boy)) / 1e4
/** Kas kısalırken hangisi kısalır? */
export const DOGRU_MODEL = { miyozin: false, aktin: false, i: true, h: true } as const
export type ParcaId = keyof typeof DOGRU_MODEL
