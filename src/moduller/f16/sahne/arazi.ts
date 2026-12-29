import * as THREE from 'three'
import { YAZI, tuval } from '@/sahne3b/dokular'

/** Tekrarlanabilir gürültü: kurgu arazi her açılışta aynı görünür */
const kar = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
export function gurultu(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)]
  let [u, v] = [x - i, y - j]
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  return (kar(i, j) * (1 - u) + kar(i + 1, j) * u) * (1 - v) + (kar(i, j + 1) * (1 - u) + kar(i + 1, j + 1) * u) * v
}
/** Üst üste binen gürültü, 0-1 */
export function fbm(x: number, y: number, kat = 5) {
  let [t, g, top] = [0, 0.5, 0]
  for (let k = 0; k < kat; k++) {
    t += g * gurultu(x, y)
    top += g
    x = x * 2.03 + 17.1
    y = y * 2.03 + 9.7
    g *= 0.5
  }
  return t / top
}
export const yumusak = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export type Renk = readonly [number, number, number]
export const karistir = (a: Renk, b: Renk, t: number): Renk => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** Piksel piksel hesaplanan doku */
export function pikselDoku(w: number, h: number, renk: (x: number, y: number) => Renk, ustune?: (c: CanvasRenderingContext2D) => void) {
  return tuval(w, h, (c) => {
    const im = c.createImageData(w, h)
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const r = renk(x, y)
        im.data[i] = r[0]
        im.data[i + 1] = r[1]
        im.data[i + 2] = r[2]
        im.data[i + 3] = 255
      }
    c.putImageData(im, 0, 0)
    ustune?.(c)
  })
}

/** Kameraya dönük, ekranda en az belli bir boyda duran işaret */
export class Isaret {
  o: THREE.Sprite
  private c: CanvasRenderingContext2D
  private doku: THREE.CanvasTexture
  private son = ''
  constructor(private ciz: (c: CanvasRenderingContext2D, ne: string) => void, private cm: number, private enAzPx: number, sira = 10) {
    this.doku = tuval(192, 192, () => {})
    this.c = (this.doku.image as HTMLCanvasElement).getContext('2d')!
    this.o = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.doku, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))
    this.o.renderOrder = sira
  }
  yaz(ne: string, pxCm: number) {
    this.o.scale.setScalar(Math.max(this.cm, pxCm ? this.enAzPx / pxCm : 0))
    if (ne === this.son) return
    this.son = ne
    this.c.clearRect(0, 0, 192, 192)
    this.c.textAlign = 'center'
    this.c.textBaseline = 'middle'
    this.ciz(this.c, ne)
    this.doku.needsUpdate = true
  }
}
/** Yuvarlak rozet: koyu kenarlı, ortasında yazı */
export function rozet(c: CanvasRenderingContext2D, yazi: string, dolgu: string, renk = '#0b1220') {
  c.beginPath()
  c.arc(96, 96, 86, 0, 7)
  c.fillStyle = '#ffffff'
  c.fill()
  c.beginPath()
  c.arc(96, 96, 78, 0, 7)
  c.fillStyle = dolgu
  c.fill()
  c.lineWidth = 9
  c.strokeStyle = '#0b1220'
  c.stroke()
  c.fillStyle = renk
  let p = 104
  do c.font = `800 ${p--}px ${YAZI}`
  while (c.measureText(yazi).width > 122)
  c.fillText(yazi, 96, 101)
}
