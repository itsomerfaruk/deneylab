import * as THREE from 'three'
import type { ModelId } from '../fizik'

/** Düzeneğin ölçüleri ve yeri (cm). Kaynağı: docs/senaryolar/f16.md, bölüm 6 */
/** Hareketli tabla 60 × 40 cm; ust: üst yüzünün masadan yüksekliği */
export const TABLA = { en: 60, derin: 40, kalin: 1.2, ust: 9.4 }
/** Tablanın altındaki sabit gövde */
export const GOVDE = { en: 58, derin: 38, alt: 0.8, ust: 6.2 }
/** Düzenek hafif çapraz durur: şeridin geniş yüzü ve ince kenarı birlikte görünür */
export const CAPRAZ = 0.42

/** Yay çeliği şerit: 25 mm geniş, 1 mm kalın */
export const SERIT = { en: 2.5, kalin: 0.1 }
/** Şeridi tablaya sıkan ayak: şeridin serbest boyu bunun üstünden başlar */
export const AYAK = { en: 4.6, boy: 1.7, derin: 4.6 }
/** 200 g'lık çelik kat plakası: 6 × 6 × 0,7 cm */
export const PLAKA = { en: 6, kalin: 0.7 }
export const IZOLATOR = { en: 10, boy: 3 }
export const SONUMLEYICI = { boy: 8, r: 0.95, yan: 6.2, tutus: 0.52 }

/** Modellerin tabladaki yeri */
export const MODEL_X: Record<ModelId, number> = { yuksek: -19.5, orta: 0.5, alcak: 19.5, izolatorlu: 0, sonumleyicili: 0 }
export const MODEL_Z = 2
/** Algılayıcı direklerinin yeri: tablanın arkasında, masada; tablaya değmez */
export const DIREK_Z = -TABLA.derin / 2 - 3.4

/** Yer kesiti: 1 km = 1,2 cm; düşey ve yatay ölçek aynıdır */
export const KESIT = { olcek: 1.2, x0: -20, x1: 20, dip: 16, derin: 19, on: 6, taban: 1.6 }
/** Fayın yeryüzüne çıktığı yer (km) ve yatayla açısı */
export const FAY = { x: -6, egim: (56 * Math.PI) / 180 }
/** Kesitte x (km), derinlik (km) → sahnedeki yer (cm) */
export const kesitYeri = (x: number, derinlik: number, z = KESIT.on) => new THREE.Vector3(x * KESIT.olcek, KESIT.taban + (KESIT.dip - derinlik) * KESIT.olcek, z)
export const fayX = (derinlik: number) => FAY.x + derinlik / Math.tan(FAY.egim)

/** Harita: 1 km = 0,4 cm */
export const HARITA = { olcek: 0.4, en: 56, derin: 38, kalin: 1.3 }
/** Merkez üssünün haritadaki yeri (cm) ve ilçelerin yönü (derece, doğudan saat yönünün tersine) */
export const USSU = { x: -15.5, z: 3 }
export const YON = { akcaduz: 0, pinarli: 128, taskoy: -24, uzunova: 13 } as const
