import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { YAZI, rakam, tuval } from './dokular'

export const plastik = (renk: string, r = 0.5, cila = 0.2) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: r, clearcoat: cila, clearcoatRoughness: 0.4 })
export const krom = (r = 0.18, renk = '#dfe3e8') => new THREE.MeshStandardMaterial({ color: renk, metalness: 1, roughness: r })
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  return o
}
export const kutu = (w: number, h: number, d: number, r: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z)
/** Ekseni z olan silindir (ön yüzlerdeki düğme ve uçlar için) */
export const silZ = (r: number, h: number, m: THREE.Material, x: number, y: number, z: number, r2 = r, parca = 40) => {
  const o = mesh(new THREE.CylinderGeometry(r2, r, h, parca), m, x, y, z)
  o.rotation.x = Math.PI / 2
  return o
}
export const golgeli = <T extends THREE.Object3D>(g: T) => {
  g.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh && ![m.material].flat().some((x) => x.transparent)) o.castShadow = o.receiveShadow = true
  })
  return g
}

/** Yedi parçalı sayı: "0.600" gibi. Nokta da çizilir. Dönen değer sayının bittiği yerdir. */
export function sayiYaz(c: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, h: number, renk: string, sonuk: string) {
  for (const k of s) {
    if (k === '.') {
      c.fillStyle = renk
      c.beginPath()
      c.arc(x - w * 0.1, y + h - w * 0.09, w * 0.1, 0, 7)
      c.fill()
      x += w * 0.12
      continue
    }
    if (sonuk) rakam(c, 8, x, y, w, h, sonuk)
    if (k === '-') {
      c.fillStyle = renk
      c.fillRect(x + w * 0.2, y + h * 0.46, w * 0.6, w * 0.16)
    } else if (k !== ' ') rakam(c, +k, x, y, w, h, renk)
    x += w * 1.3
  }
  return x
}

export function canliEkran(w: number, h: number) {
  const t = document.createElement('canvas')
  t.width = w
  t.height = h
  const doku = new THREE.CanvasTexture(t)
  doku.colorSpace = THREE.SRGBColorSpace
  doku.anisotropy = 8
  return { c: t.getContext('2d')!, doku }
}
export const silY = (r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, r2 = r, parca = 40) => mesh(new THREE.CylinderGeometry(r2, r, h, parca), m, x, y, z)
/** Kutunun sekiz köşesi; kadraj hesabında kullanılır */
export const kose = (x0: number, x1: number, y1: number, z0: number, z1: number, y0 = 0) => {
  const n: THREE.Vector3[] = []
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) n.push(new THREE.Vector3(x, y, z))
  return n
}

/** Kısa yazı veya işaret basılı saydam levha */
export function baski(w: number, h: number, ciz: (c: CanvasRenderingContext2D, W: number, H: number) => void, px = 90) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, map: tuval(Math.round(w * px), Math.round(h * px), (c, W, H) => {
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      ciz(c, W, H)
    }) }),
  )
}
export const yaziBaski = (yazi: string, w: number, h: number, renk = '#ffffff', kalinlik = 800, oran = 0.78) =>
  baski(w, h, (c, W, H) => {
    let p = H * oran
    c.font = `${kalinlik} ${p}px ${YAZI}`
    const en = c.measureText(yazi).width
    if (en > W * 0.96) p *= (W * 0.96) / en
    c.font = `${kalinlik} ${p}px ${YAZI}`
    c.fillStyle = renk
    c.fillText(yazi, W / 2, H / 2 + p * 0.05)
  })

/** Ön yüzdeki 4 mm'lik yuva; ekseni z */
export function onYuva(x: number, y: number, z: number, renk: string) {
  const g = new THREE.Group()
  g.add(silZ(0.66, 0.34, plastik(renk, 0.4, 0.5), x, y, z + 0.1, 0.6), silZ(0.3, 0.36, new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.9 }), x, y, z + 0.11))
  g.add(mesh(new THREE.TorusGeometry(0.31, 0.055, 8, 26), krom(0.3, '#d8b566'), x, y, z + 0.28))
  return g
}
