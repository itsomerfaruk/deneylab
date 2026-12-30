import * as THREE from 'three'
import type { OlcuId } from '../fizik'

/** Kanın yolundaki noktalar (cm; modelin kendi düzeni): x izleyenin sağına, y yukarı, z öne */
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
/** Her durağın noktaları: [yer, yarıçap]. Durağın kendisi listenin son noktasıdır. */
const PARCA: [THREE.Vector3, number][][] = [
  // 0 → 1: sağ karıncık → akciğer atardamarı
  [[V(1.5, 47.6, 6.4), 0.9], [V(1.8, 49.8, 5.2), 0.8], [V(1.75, 51.4, 3.9), 0.7], [V(1.6, 53, 2.4), 0.65]],
  // → akciğer kılcal damarları
  [[V(2.4, 53.4, 0.4), 0.6], [V(4.4, 52.7, -1), 0.5], [V(6.6, 52.8, -1.6), 0.4], [V(9, 53.6, -0.6), 0.5]],
  // → akciğer toplardamarları
  [[V(8.4, 52.2, 0.7), 0.4], [V(6, 51.8, 1), 0.4], [V(4, 52.2, 0.7), 0.45]],
  // → sol kulakçık
  [[V(3, 51, 0.3), 0.6], [V(1.6, 49.9, 0.4), 1.1]],
  // → sol karıncık
  [[V(2.2, 48, 1.4), 0.8], [V(3.3, 47, 2.8), 0.8], [V(4.7, 45.9, 4.2), 0.9]],
  // → aort
  [[V(3.4, 47.6, 3.9), 0.7], [V(1.5, 49.2, 3.2), 0.6], [V(0.2, 51, 2.8), 0.7], [V(-0.3, 53.2, 2.8), 0.75]],
  // → vücudun kılcal damarları (kol üzerinden)
  [[V(0.6, 55.9, 1.2), 0.7], [V(1.9, 58.4, 0.6), 0.4], [V(2.8, 60.8, 0.7), 0.35], [V(7.5, 61.7, -0.6), 0.3], [V(14, 59.8, -2), 0.3], [V(19.5, 54, -2.6), 0.28], [V(23.2, 45.5, -2.2), 0.26], [V(26.2, 36.5, -2), 0.24], [V(30, 28.5, -1.8), 0.22], [V(35, 19.2, -1.5), 0.2], [V(41, 8, 0.6), 0.2], [V(46, 6.4, 1.9), 0.25]],
  // → ana toplardamarlar
  [[V(43.6, 7.4, 2.4), 0.2], [V(35.4, 20.6, -0.3), 0.24], [V(30.4, 29.9, -0.6), 0.26], [V(26.6, 37.9, -0.8), 0.28], [V(23.6, 46.9, -1), 0.3], [V(19.9, 55.4, -1.4), 0.34], [V(14.4, 61.2, -0.8), 0.36], [V(7.9, 63.1, 0.6), 0.4], [V(4.4, 60.8, 3.1), 0.45], [V(0.5, 57.4, 3.1), 0.55], [V(-2.6, 55.6, 2.3), 0.65], [V(-2.9, 53, 1.9), 0.7]],
  // → sağ kulakçık
  [[V(-2.7, 50.6, 2.2), 0.8], [V(-2.3, 47.6, 3.4), 1.2]],
  // → sağ karıncık
  [[V(-0.9, 46.1, 4.7), 0.8], [V(0.6, 45.5, 5.7), 0.8], [V(1.7, 46, 6.3), 0.8]],
]
const BAS: [THREE.Vector3, number] = [V(1.7, 46, 6.3), 0.8]
const hepsi = [BAS, ...PARCA.flat()]
export const YOL = new THREE.CatmullRomCurve3(hepsi.map((n) => n[0]), false, 'centripetal')
/** Durağın eğri üzerindeki yeri (nokta sırası ÷ toplam) */
const DURAK_T = PARCA.reduce<number[]>((l, p) => [...l, l.at(-1)! + p.length], [0]).map((n) => n / (hepsi.length - 1))
/** Yolun yeri 0-10 → eğri değişkeni */
export function yolT(yer: number) {
  const i = Math.min(9, Math.floor(yer))
  return DURAK_T[i] + (DURAK_T[i + 1] - DURAK_T[i]) * (yer - i)
}
export function yaricap(t: number) {
  const x = t * (hepsi.length - 1)
  const i = Math.min(hepsi.length - 2, Math.floor(x))
  return hepsi[i][1] + (hepsi[i + 1][1] - hepsi[i][1]) * (x - i)
}
export const DURAK_YERI = DURAK_T.map((t) => YOL.getPoint(t))

/** Algılayıcının takıldığı yer, damarın doğrultusu ve yarıçapı */
export const OLCU_YERI: Record<OlcuId, { p: THREE.Vector3; d: THREE.Vector3; r: number }> = {
  aort: { p: V(-0.35, 53.4, 2.75), d: V(0.05, 1, -0.05), r: 1.32 },
  kol: { p: V(26.2, 36.5, -2), d: V(0.36, -0.9, 0.02), r: 0.42 },
  'ana-toplar': { p: V(-2.75, 54, 2.05), d: V(0, 1, 0.05), r: 1.25 },
  'akciger-atar': { p: V(1.75, 52.3, 3), d: V(-0.05, 0.85, -0.5), r: 1.3 },
  'akciger-toplar': { p: V(4.05, 52.45, 0.8), d: V(0.75, 0.6, 0), r: 0.85 },
}
/** Görev 3'te gövdedeki iki durak */
export const G3_YERI = { 0: OLCU_YERI.aort, 4: OLCU_YERI['ana-toplar'] } as Record<number, (typeof OLCU_YERI)[OlcuId]>
