import type { SiviId } from './fizik'

export type DuzenId = 'sise' | 'caydanlik' | 'vakum' | 'duduklu'
/** Görevlerin düzeneği (senaryo, bölüm 6) */
export const GOREV_DUZENI: Record<string, DuzenId> = { g1: 'sise', g2: 'caydanlik', g3: 'caydanlik', g4: 'vakum', g5: 'caydanlik' }

export interface SiseAyari {
  sivi: SiviId
  miktar: 50 | 100
  sicaklik: 25 | 50
}
/** Görev 1'in denemeleri; hepsi ilk denemeyle karşılaştırılır */
export const DENEMELER = [
  { id: 'baslangic', ad: 'Başlangıç', sivi: 'su', miktar: 50, sicaklik: 25 },
  { id: 'miktar', ad: 'Miktar değişti', sivi: 'su', miktar: 100, sicaklik: 25 },
  { id: 'sicaklik', ad: 'Sıcaklık değişti', sivi: 'su', miktar: 50, sicaklik: 50 },
  { id: 'cins', ad: 'Cins değişti', sivi: 'etanol', miktar: 50, sicaklik: 25 },
  { id: 'istege-bagli', ad: 'İsteğe bağlı', sivi: 'etanol', miktar: 50, sicaklik: 50 },
] as const satisfies readonly ({ id: string; ad: string } & SiseAyari)[]
export type DenemeId = (typeof DENEMELER)[number]['id']
export const SIVI_ADI: Record<SiviId, string> = { su: 'Su', etanol: 'Etanol' }

export const denemeBul = (a: SiseAyari) => DENEMELER.find((d) => d.sivi === a.sivi && d.miktar === a.miktar && d.sicaklik === a.sicaklik)
/** Başlangıç denemesine göre kaç şey değişti? */
export const farkSayisi = (a: SiseAyari) => +(a.sivi !== 'su') + +(a.miktar !== 50) + +(a.sicaklik !== 25)
