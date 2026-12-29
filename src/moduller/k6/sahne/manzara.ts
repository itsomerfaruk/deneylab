import * as THREE from 'three'
import { rastgele, tuval } from '@/sahne3b/dokular'
import type { Yukseklik } from '../fizik'

/** Kodla boyanan arka plan: kıyı, yayla, yüksek dağ kampı. Fotoğraftaki gibi odak dışıdır; gerçek bir yer değildir. */
const [W, H] = [1536, 1024]
/** Ufkun resimdeki yeri */
const UFUK = 0.6

type C = CanvasRenderingContext2D
const gok = (c: C, ust: string, alt: string) => {
  const g = c.createLinearGradient(0, 0, 0, H * UFUK)
  g.addColorStop(0, ust)
  g.addColorStop(1, alt)
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
}
function bulut(c: C, r: () => number, x: number, y: number, en: number, saydam: number) {
  for (let i = 0; i < 46; i++) {
    const [a, k] = [(r() - 0.5) * en, r()]
    const R = en * (0.05 + 0.1 * r()) * (1 - Math.abs(a / en))
    const [px, py] = [x + a, y - k * en * 0.09 + Math.abs(a) * 0.05]
    const g = c.createRadialGradient(px, py, 0, px, py, R)
    g.addColorStop(0, `rgba(255,255,255,${saydam})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(px - R, py - R, R * 2, R * 2)
  }
}
/** Yumuşak geçişli iki boyutlu gürültü, 0-1 */
function gurultu(tohum: number) {
  const k = (x: number, z: number) => {
    const s = Math.sin(x * 127.1 + z * 311.7 + tohum * 74.7) * 43758.5453
    return s - Math.floor(s)
  }
  return (x: number, z: number) => {
    const [i, j] = [Math.floor(x), Math.floor(z)]
    let [u, v] = [x - i, z - j]
    u = u * u * (3 - 2 * u)
    v = v * v * (3 - 2 * v)
    return (k(i, j) * (1 - u) + k(i + 1, j) * u) * (1 - v) + (k(i, j + 1) * (1 - u) + k(i + 1, j + 1) * u) * v
  }
}
/** Sırtlı arazi yüksekliği: keskin sırtlar, dallanan vadiler */
function sirtli(tohum: number, sert: number) {
  const g = gurultu(tohum)
  return (x: number, z: number) => {
    let [y, a, f, agirlik] = [0, 0.5, 1, 1]
    for (let i = 0; i < 7; i++) {
      let n = g(x * f + i * 17.3, z * f - i * 9.1)
      n = sert ? (1 - Math.abs(2 * n - 1)) ** 2 : n
      y += n * a * (sert ? agirlik : 1)
      agirlik = Math.min(1, n * 1.7)
      f *= 2.03
      a *= 0.5
    }
    return y
  }
}
type Renk = [number, number, number]
const karis = (a: Renk, b: Renk, t: number): Renk => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
/** Araziyi uzaktan yakına, güneşi soldan alarak boyar; uzaklar havanın rengine karışır */
function arazi(c: C, o: { y: (x: number, d: number) => number; renk: (y: number, egim: number, x: number, d: number) => Renk; uzak: number; yakin: number; goz: number; pus: Renk; pusGuc: number }) {
  const [N, M, F] = [300, 130, 900]
  const d = (j: number) => o.uzak * (o.yakin / o.uzak) ** (j / M)
  const nokta = (i: number, j: number) => {
    const u = d(j)
    const x = ((i / N - 0.5) * W * 1.08 * u) / F
    return { x, u, y: o.y(x, u) }
  }
  let ust = Array.from({ length: N + 1 }, (_, i) => nokta(i, 0))
  const ek = (p: { x: number; u: number; y: number }) => [W / 2 + (p.x / p.u) * F, H * UFUK - ((p.y - o.goz) / p.u) * F] as const
  const gunes = [-0.62, 0.66, -0.42]
  for (let j = 1; j <= M; j++) {
    const alt = Array.from({ length: N + 1 }, (_, i) => nokta(i, j))
    for (let i = 0; i < N; i++) {
      const [p, q, r] = [ust[i], ust[i + 1], alt[i]]
      const [ax, ay, az] = [q.x - p.x, q.y - p.y, q.u - p.u]
      const [bx, by, bz] = [r.x - p.x, r.y - p.y, r.u - p.u]
      let [nx, ny, nz] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]
      const b = Math.hypot(nx, ny, nz) || 1
      if (ny < 0) (nx = -nx), (ny = -ny), (nz = -nz)
      const isik = Math.max(0, (nx * gunes[0] + ny * gunes[1] + nz * gunes[2]) / b)
      const t = o.renk(p.y, ny / b, p.x, p.u)
      // Gölgede kalan yüzler gökyüzünden mavi ışık alır
      const l = 0.42 + 0.85 * isik
      const g: Renk = [t[0] * l * (0.9 + isik * 0.12), t[1] * l, t[2] * (l + 0.14 * (1 - isik))]
      const k = karis(g, o.pus, Math.min(0.92, 1 - Math.exp(-p.u * o.pusGuc)))
      c.fillStyle = c.strokeStyle = `rgb(${k.map((v) => Math.max(0, Math.min(255, v)) | 0).join()})`
      c.beginPath()
      c.moveTo(...ek(p))
      c.lineTo(...ek(q))
      c.lineTo(...ek(alt[i + 1]))
      c.lineTo(...ek(r))
      c.closePath()
      c.fill()
      c.stroke()
    }
    ust = alt
  }
}
const dolgu = (c: C, f: (x: number) => number, alt: number, renk: string | CanvasGradient) => {
  c.fillStyle = renk
  c.beginPath()
  c.moveTo(0, alt)
  for (let x = 0; x <= W; x += 4) c.lineTo(x, f(x))
  c.lineTo(W, alt)
  c.fill()
}
const inis = (c: C, y0: number, y1: number, ...renk: string[]) => {
  const g = c.createLinearGradient(0, y0, 0, y1)
  renk.forEach((k, i) => g.addColorStop(i / (renk.length - 1), k))
  return g
}
function cam(c: C, x: number, y: number, h: number, renk: string) {
  c.fillStyle = renk
  for (let i = 0; i < 6; i++) {
    const t = i / 6
    c.beginPath()
    c.moveTo(x, y - h * (1 - t * 0.7))
    c.lineTo(x + h * (0.07 + t * 0.17), y - h * (0.66 - t * 0.66))
    c.lineTo(x - h * (0.07 + t * 0.17), y - h * (0.66 - t * 0.66))
    c.fill()
  }
}

function kiyi(c: C) {
  const r = rastgele(17)
  gok(c, '#4f97d8', '#d9ecf7')
  bulut(c, r, 420, 210, 620, 0.32)
  bulut(c, r, 1150, 300, 520, 0.26)
  const u = H * UFUK
  const burun = sirtli(4, 1)
  arazi(c, { y: (x, d) => (d > 14 ? burun(x * 0.12, d * 0.12) * 3.1 * Math.min(1, Math.max(0, (Math.abs(x + 1) - 2.4) / 6)) : 0) - 0.02, renk: (y) => (y < 0.12 ? [190, 176, 140] : karis([84, 118, 74], [120, 128, 100], y / 2)), uzak: 26, yakin: 13, goz: 0.5, pus: [176, 206, 226], pusGuc: 0.045 })
  c.fillStyle = inis(c, u, u + 210, '#3d86b4', '#2f9fb8', '#7fd0cb')
  c.fillRect(0, u, W, 220)
  for (let i = 0; i < 900; i++) {
    const t = r() ** 1.6
    c.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.3})`
    c.fillRect(r() * W, u + 3 + t * 200, 8 + t * 60, 1 + t * 2.4)
  }
  // Kıyıya vuran köpük ve kum
  dolgu(c, (x) => u + 196 + Math.sin(x / 130) * 9 + Math.sin(x / 47) * 4, H, '#f4f8f6')
  dolgu(c, (x) => u + 212 + Math.sin(x / 130 + 0.4) * 9, H, inis(c, u + 205, H, '#d3b98c', '#e9d5ac', '#dcc394'))
}
function yayla(c: C) {
  const r = rastgele(29)
  gok(c, '#3f8bd6', '#cfe6f5')
  bulut(c, r, 300, 190, 560, 0.34)
  bulut(c, r, 1080, 150, 640, 0.3)
  const u = H * UFUK
  const uzak = sirtli(8, 1)
  arazi(c, { y: (x, d) => 0.4 + uzak(x * 0.13, d * 0.13) * 6.4, renk: (y, e) => (y > 3.7 && e > 0.45 ? [236, 241, 248] : karis([92, 116, 82], [138, 134, 126], (y - 1.4) / 2.4)), uzak: 34, yakin: 17, goz: 1.5, pus: [158, 190, 218], pusGuc: 0.03 })
  const tepe = sirtli(3, 0)
  const on = (x: number, d: number) => tepe(x * 0.3 + 5, d * 0.3) * 2.6 * Math.min(1, d / 9) - 0.35
  arazi(c, { y: on, renk: (_y, _e, x, d) => karis([98, 148, 62], [134, 172, 74], tepe(x * 2.1, d * 2.1)), uzak: 17, yakin: 1.1, goz: 1.5, pus: [158, 190, 218], pusGuc: 0.022 })
  // Çamlar yamaçlara küme küme dağılır; uzaktakiler önce çizilir
  const l = Array.from({ length: 420 }, () => ({ x: (r() - 0.5) * 26, d: 5 + r() * 11, k: r() })).filter((t) => tepe(t.x * 0.55 + 9, t.d * 0.55) > 0.52).sort((p, q) => q.d - p.d)
  for (const { x, d, k } of l) cam(c, W / 2 + (x / d) * 900, u - ((on(x, d) - 1.5) / d) * 900 + 3, ((0.75 + k * 0.6) / d) * 900, ['#25523a', '#2e6145', '#1f4632'][Math.floor(k * 3)])
  for (let i = 0; i < 2600; i++) {
    const t = r()
    c.fillStyle = `rgba(${40 + r() * 70},${110 + r() * 70},40,.3)`
    c.fillRect(r() * W, u + 40 + t * 380, 2 + t * 3, 5 + t * 20)
  }
  for (let i = 0; i < 260; i++) {
    const t = r()
    c.fillStyle = ['#fff', '#ffe27a', '#e58fc0'][i % 3]
    c.beginPath()
    c.arc(r() * W, u + 70 + t * 340, 1.5 + t * 5, 0, 7)
    c.fill()
  }
}
function dag(c: C) {
  const r = rastgele(53)
  gok(c, '#1d5fb5', '#a9cdec')
  bulut(c, r, 1000, 420, 760, 0.22)
  const u = H * UFUK
  const f = sirtli(21, 1)
  const kar = (esik: number) => (y: number, e: number): Renk => karis([104, 104, 112], [250, 252, 255], Math.max(0, Math.min(1, (e - esik) * 5 + (y - 1.2) * 0.22)))
  arazi(c, { y: (x, d) => Math.max(0, f(x * 0.075 + 1.4, d * 0.075) - 0.2) ** 1.4 * 19 * Math.min(1, Math.max(0, (d - 15) / 14)) - 0.3, renk: kar(0.5), uzak: 40, yakin: 15, goz: 1.7, pus: [150, 186, 224], pusGuc: 0.02 })
  const yer = sirtli(12, 0)
  arazi(c, { y: (x, d) => yer(x * 0.5, d * 0.5) * 1.1 * Math.min(1, d / 7), renk: () => [238, 243, 250], uzak: 15, yakin: 1, goz: 1.7, pus: [150, 186, 224], pusGuc: 0.012 })
  for (let i = 0; i < 90; i++) {
    const t = r()
    const g = 88 + r() * 40
    c.fillStyle = `rgba(${g},${g + 3},${g + 10},.85)`
    c.beginPath()
    c.ellipse(r() * W, u + 95 + t * 290, 5 + t * 24, 3 + t * 10, 0, 0, 7)
    c.fill()
  }
  // Kamp çadırları
  for (const [x, y, k, renk, koyu] of [[530, u + 74, 96, '#e8641b', '#a93f0c'], [1010, u + 66, 78, '#f2b21d', '#b57a08'], [1190, u + 96, 100, '#2f74c9', '#1b4a87']] as const) {
    c.fillStyle = renk
    c.beginPath()
    c.moveTo(x - k, y)
    c.quadraticCurveTo(x - k * 0.7, y - k * 0.92, x, y - k * 0.95)
    c.quadraticCurveTo(x + k * 0.7, y - k * 0.92, x + k, y)
    c.fill()
    c.fillStyle = koyu
    c.beginPath()
    c.moveTo(x - k * 0.1, y - k * 0.93)
    c.quadraticCurveTo(x + k * 0.62, y - k * 0.8, x + k * 0.72, y)
    c.lineTo(x + k * 0.05, y)
    c.fill()
  }
}

export function manzaraYap(h: Yukseklik) {
  const keskin = document.createElement('canvas')
  keskin.width = W
  keskin.height = H
  ;({ 0: kiyi, 2000: yayla, 4000: dag })[h](keskin.getContext('2d')!)
  const doku = tuval(W, H, (c) => {
    c.filter = 'blur(5px)'
    c.drawImage(keskin, -10, -10, W + 20, H + 20)
  })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(132, 88), new THREE.MeshBasicMaterial({ map: doku, toneMapped: false }))
  m.position.set(0, 26, -37)
  return m
}
