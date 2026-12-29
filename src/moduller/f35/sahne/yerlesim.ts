import { YOL } from '../benzetim'

/** Düzeneğin ölçüleri ve yeri (cm). Ölçülerin kaynağı: docs/senaryolar/f35.md, bölüm 6 */
/** Işığın yolu: masadan yüksekliği */
export const EKSEN = 5.1
export const TUP = { bas: -4, son: 8, r: 2 }
/** Işık kaynağının merceği, tüpün penceresinden 5 cm önde */
export const MERCEK = TUP.bas - 5
/** Işık alan metal yüzey: çapı 1,5 cm */
export const METAL = { x: MERCEK + YOL.foton, r: 0.75 }
export const HALKA = { x: METAL.x - YOL.elektron, r: 1.12 }
/** Metal yüzey ve halka, yüzleri görünsün diye öne doğru aynı açıyla dönüktür; birbirine paraleldir */
export const DONUK = (30 * Math.PI) / 180
export const DEMET_R = 0.62

export const TABAN = { x0: -18.2, x1: 12, z: 3.5, boy: 0.7 }
/** Tüpün arkasındaki mat siyah ışık siperi */
export const SIPER = { x0: -9.6, x1: 9.4, boy: 8.2, z: -3.7 }
export const ALET = { z: -8.5, boy: 14 }
export const KAYNAK = { x: -14.1, en: 8.2 }
export const AMPER = { x: -4.5, en: 10.2 }
export const VOLT = { x: 6.2, en: 10.2 }
/** Aletlerin ön yüzündeki kablo yuvaları */
export const UC = { y: 2.2, x: 1.5 }
/** Tüpün taban üstündeki uçları: toplayıcı uç (+) önde, metal yüzey (−) arkada */
export const TUP_UC = { x: 10.8, halka: 2.1, metal: -0.3 }
