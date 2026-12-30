import type { MaddeId } from './fizik'

export const MADDE: Record<MaddeId, { ad: string; formul: string; kisa: string }> = {
  kno3: { ad: 'Potasyum nitrat', formul: 'KNO₃', kisa: 'KNO₃' },
  nacl: { ad: 'Yemek tuzu', formul: 'NaCl', kisa: 'NaCl' },
  seryum: { ad: 'Seryum(III) sülfat', formul: 'Ce₂(SO₄)₃', kisa: 'Seryum(III) sülfat' },
  asetat: { ad: 'Sodyum asetat (sulu kristal)', formul: 'CH₃COONa·3H₂O', kisa: 'Sodyum asetat' },
  seker: { ad: 'Şeker', formul: 'C₁₂H₂₂O₁₁', kisa: 'Şeker' },
}
/** Görev 1'de tartılmış kütleler */
export const G1_DOKULEN = { kno3: 50, nacl: 50, seker: 250 } as const
export type G1Madde = keyof typeof G1_DOKULEN
/** Görev 2'de beherlerdeki toplam madde: 60 °C'ta da dipte katı kalır */
export const G2_TOPLAM = { kno3: 130, nacl: 50, seryum: 15 } as const
export type G2Madde = keyof typeof G2_TOPLAM
export const G3_KNO3 = 61.3
export const SICAKLIKLAR = [20, 40, 60] as const
export type Sicaklik = (typeof SICAKLIKLAR)[number]
export const BASINCLAR = [1, 2, 4] as const
export type Basinc = (typeof BASINCLAR)[number]
export const GAZ_SICAKLIK = [5, 20, 40] as const
export type GazSicaklik = (typeof GAZ_SICAKLIK)[number]
