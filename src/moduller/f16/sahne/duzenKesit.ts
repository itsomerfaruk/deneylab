import * as THREE from 'three'
import { golge } from '@/sahne3b/dokular'
import { golgeli, kose, kutu, mesh } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim, Nokta } from '../benzetim'
import { ODAK_KM } from '../fizik'
import { Isaret, fbm, gurultu, karistir, pikselDoku, rozet, yumusak, type Renk } from './arazi'
import { duvarDevami } from './duvar'
import { FAY, KESIT, fayX, kesitYeri } from './yerlesim'

const { olcek, x0, x1, dip, derin, on, taban } = KESIT
/** Yeryüzünün yüksekliği (km); x: km, z: cm */
const yuzey = (x: number, z: number) => {
  const tepe = 1.5 * yumusak(-9, -19, x + (z - on) * 0.12) * (0.35 + fbm(x * 0.16 + 3, z * 0.13, 4))
  const kuzey = 1.3 * yumusak(on - 8, on - 19, z) * fbm(x * 0.13 + 40, z * 0.12, 4)
  // Fayın iki yanındaki küçük basamak
  return 0.18 + 0.3 * fbm(x * 0.12, z * 0.1 + 7, 3) + tepe + kuzey + 0.16 * (1 - yumusak(FAY.x - 0.15, FAY.x + 0.35, x))
}

const KATMAN: { alt: number; renk: Renk; tur: 'toprak' | 'kum' | 'kil' | 'kirec' | 'granit' }[] = [
  { alt: 0.5, renk: [96, 68, 44], tur: 'toprak' },
  { alt: 2.6, renk: [205, 165, 108], tur: 'kum' },
  { alt: 4.1, renk: [122, 112, 104], tur: 'kil' },
  { alt: 6.6, renk: [204, 198, 180], tur: 'kirec' },
  { alt: 8.2, renk: [168, 112, 78], tur: 'kum' },
  { alt: 99, renk: [146, 132, 130], tur: 'granit' },
]
/** Kayanın bir noktadaki rengi; x ve derinlik km */
function kaya(x: number, d: number): Renk {
  const sag = x > fayX(d)
  // Fayın iki yanında katmanlar kaymıştır
  const kay = sag ? 1.05 : 0
  const dalga = (fbm(x * 0.11 + 5, 2, 3) - 0.5) * 1.5 + (fbm(x * 0.9, d * 0.4, 2) - 0.5) * 0.12
  const k = d - kay - dalga
  const ust = d + yuzey(x, on)
  const l = ust < 0.55 ? KATMAN[0] : KATMAN.slice(1).find((q) => k < q.alt)!
  const ince = gurultu(x * 34, d * 34)
  let t = 0.88 + ince * 0.2
  if (l.tur === 'kum') t *= 0.9 + 0.2 * gurultu(x * 0.8, k * 11) + 0.05 * Math.sin(k * 26 + x * 0.5)
  if (l.tur === 'kil') t *= 0.82 + 0.34 * gurultu(x * 0.6, k * 17)
  if (l.tur === 'kirec') {
    // Kireç taşı blokları: yatay tabaka ve düşey çatlak çizgileri
    const s = k / 0.62
    const c = x / 1.25 + (Math.floor(s) % 2) * 0.5 + (gurultu(x * 2, k * 2) - 0.5) * 0.12
    const f = Math.min(Math.abs(s - Math.round(s)) * 0.62, Math.abs(c - Math.round(c)) * 1.25)
    t *= 0.72 + 0.28 * yumusak(0, 0.06, f) + 0.06 * (gurultu(Math.floor(c) * 7.3, Math.floor(s) * 3.1) - 0.5)
  }
  let renk = l.renk
  if (l.tur === 'granit') {
    const b = gurultu(x * 13, d * 13)
    renk = b > 0.7 ? [196, 158, 146] : b < 0.27 ? [70, 68, 74] : l.renk
    t *= 0.86 + 0.26 * fbm(x * 0.7, d * 0.7, 3)
  }
  if (l.tur === 'toprak') t *= 0.8 + 0.4 * gurultu(x * 9, d * 9)
  // Katman sınırları koyu, ince
  const sinir = l === KATMAN[0] ? 1 : Math.min(...KATMAN.slice(1, -1).map((q) => Math.abs(k - q.alt)))
  t *= 0.66 + 0.34 * yumusak(0, 0.07, sinir)
  // Fay: ezilmiş koyu kuşak
  const uz = Math.abs(x - fayX(d)) * Math.sin(FAY.egim)
  const cizgi = yumusak(0.17, 0.08, uz)
  renk = karistir(renk, [104, 82, 66], 0.55 * yumusak(0.6, 0.15, uz + gurultu(x * 6, d * 6) * 0.2))
  // Derinlere inildikçe hafifçe koyulaşır
  t *= 1.04 - 0.012 * d
  return karistir([renk[0] * t, renk[1] * t, renk[2] * t], [24, 12, 10], cizgi * 0.94)
}

function blokYap() {
  const g = new THREE.Group()
  const PX = 52
  const UST = 3.2
  const [W, H] = [(x1 - x0) * PX, Math.round((dip + UST) * PX)]
  const doku = pikselDoku(W, H, (px, py) => kaya(x0 + (px + 0.5) / PX, (py + 0.5) / PX - UST))
  const mat = new THREE.MeshStandardMaterial({ map: doku, roughness: 0.92, envMapIntensity: 0.55, bumpMap: doku, bumpScale: 0.8 })
  const uv = (x: number, d: number) => [(x - x0) / (x1 - x0), 1 - (d + UST) / (dip + UST)]
  // Kesilen yüzler: üst kenarı araziyi izleyen düşey levhalar
  const levha = (n: number, nokta: (t: number) => { x: number; z: number; u: number }) => {
    const [P, U, I] = [[] as number[], [] as number[], [] as number[]]
    const kat = 8
    for (let i = 0; i <= n; i++) {
      const { x, z, u } = nokta(i / n)
      const h = yuzey(x, z)
      for (let j = 0; j <= kat; j++) {
        const d = -h + ((dip + h) * j) / kat
        P.push(x * olcek, taban + (dip - d) * olcek, z)
        U.push(...uv(u, d))
        if (i && j) {
          const [a, b, c, e] = [(i - 1) * (kat + 1) + j - 1, (i - 1) * (kat + 1) + j, i * (kat + 1) + j - 1, i * (kat + 1) + j]
          I.push(a, b, c, b, e, c)
        }
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2))
    geo.setIndex(I)
    geo.computeVertexNormals()
    return new THREE.Mesh(geo, mat)
  }
  const arka = on - derin
  g.add(levha(320, (t) => ({ x: x0 + (x1 - x0) * t, z: on, u: x0 + (x1 - x0) * t })))
  g.add(levha(60, (t) => ({ x: x1, z: on - derin * t, u: x1 - t * 4 })), levha(60, (t) => ({ x: x0, z: arka + derin * t, u: x0 + (1 - t) * 4 })))

  // Yeryüzü: çayır, tarlalar, dağ etekleri
  const [nx, nz] = [260, 110]
  const geo = new THREE.PlaneGeometry((x1 - x0) * olcek, derin, nx, nz).rotateX(-Math.PI / 2).translate(0, 0, on - derin / 2)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, taban + (dip + yuzey(p.getX(i) / olcek, p.getZ(i))) * olcek)
  geo.computeVertexNormals()
  const TW = 1500
  const TH = Math.round((TW * derin) / ((x1 - x0) * olcek))
  const cim = pikselDoku(TW, TH, (px, py) => {
    const x = x0 + ((px + 0.5) / TW) * (x1 - x0)
    const z = arka + ((py + 0.5) / TH) * derin
    const h = yuzey(x, z)
    const n = fbm(x * 0.7, z * 0.6, 4)
    let r: Renk = karistir([86, 122, 52], [128, 148, 70], n)
    // Tarlalar
    const [a, b] = [x * 0.42 + z * 0.1, z * 0.3 - x * 0.05]
    const tarla = gurultu(Math.floor(a) * 5.7 + 0.5, Math.floor(b) * 9.1 + 0.5)
    const ic = Math.min(a - Math.floor(a), 1 - a + Math.floor(a), (b - Math.floor(b)) * 1.4, (1 - b + Math.floor(b)) * 1.4)
    if (h < 0.62 && tarla > 0.38) {
      const t: Renk = tarla > 0.72 ? [196, 172, 92] : tarla > 0.55 ? [150, 160, 74] : [142, 112, 74]
      r = karistir(r, t, 0.75 * yumusak(0.03, 0.08, ic) * yumusak(0.62, 0.5, h))
      r = karistir(r, [90, 84, 50], 0.12 + 0.12 * Math.sin((tarla > 0.6 ? z : x) * 24))
    }
    r = karistir(r, [132, 118, 92], yumusak(1, 1.7, h + n * 0.3))
    // Fayın yeryüzündeki izi
    r = karistir(r, [70, 48, 32], 0.9 * yumusak(0.2, 0.06, Math.abs(x - FAY.x - 0.08)))
    const t = 0.86 + gurultu(px * 0.6, py * 0.6) * 0.26
    return [r[0] * t, r[1] * t, r[2] * t]
  })
  g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: cim, roughness: 0.95, envMapIntensity: 0.5 })))

  // Ağaçlar
  const yer: THREE.Vector3[] = []
  for (let i = 0; i < 900 && yer.length < 190; i++) {
    const x = x0 + 0.6 + ((i * 0.75487766) % 1) * (x1 - x0 - 1.2)
    const z = arka + 0.6 + ((i * 0.56984029) % 1) * (derin - 1.6)
    if (Math.abs(x - FAY.x) < 0.9 || gurultu(x * 0.45 + 9, z * 0.4) < 0.56) continue
    yer.push(new THREE.Vector3(x * olcek, taban + (dip + yuzey(x, z)) * olcek, z))
  }
  const tac = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), yer.length)
  const govde = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 7), new THREE.MeshStandardMaterial({ color: '#5a4027', roughness: 1 }), yer.length)
  const m = new THREE.Matrix4()
  yer.forEach((q, i) => {
    const s = 0.75 + ((i * 0.618) % 1) * 0.6
    govde.setMatrixAt(i, m.makeTranslation(q.x, q.y + 0.15, q.z))
    tac.setMatrixAt(i, m.compose(new THREE.Vector3(q.x, q.y + 0.3 + 0.36 * s, q.z), new THREE.Quaternion(), new THREE.Vector3(s, s * 1.15, s)))
    tac.setColorAt(i, new THREE.Color().setHSL(0.26 + ((i * 0.37) % 1) * 0.06, 0.42, 0.2 + ((i * 0.71) % 1) * 0.09))
  })
  g.add(tac, govde)
  golgeli(g)
  return g
}

/** Etiket konabilen noktalar ve harfleri */
export const NOKTALAR: Record<Nokta, { harf: string; yer: THREE.Vector3 }> = (() => {
  const yer = (x: number, d?: number) => kesitYeri(x, d ?? -yuzey(x, on), on + 0.1)
  return { 'fay-cikisi': { harf: 'A', yer: yer(FAY.x) }, ust: { harf: 'B', yer: yer(fayX(ODAK_KM)) }, odak: { harf: 'C', yer: yer(fayX(ODAK_KM), ODAK_KM) } }
})()

/** Odak: parlak yıldız; merkez üssü: halkalı hedef. Biçimleri de renkleri de ayrıdır. */
function yildiz(c: CanvasRenderingContext2D) {
  c.beginPath()
  for (let i = 0; i < 20; i++) {
    const r = i % 2 ? 44 : 88
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2
    c.lineTo(96 + Math.cos(a) * r, 96 + Math.sin(a) * r)
  }
  c.closePath()
  c.fillStyle = '#ffd21f'
  c.strokeStyle = '#0b1220'
  c.lineWidth = 10
  c.lineJoin = 'round'
  c.fill()
  c.stroke()
}
export function hedef(c: CanvasRenderingContext2D) {
  for (const [r, renk] of [[88, '#0b1220'], [80, '#ffffff'], [60, '#c4162a'], [40, '#ffffff'], [22, '#c4162a']] as const) {
    c.beginPath()
    c.arc(96, 96, r, 0, 7)
    c.fillStyle = renk
    c.fill()
  }
}

/** Görev 4: kurgu bölgenin yer kesiti */
export function kesitDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const en = (x1 - x0) * olcek
  const altlik = kutu(en + 1.6, taban, derin + 1.6, 0.25, new THREE.MeshPhysicalMaterial({ color: '#1b212b', roughness: 0.5, clearcoat: 0.4 }), 0, taban / 2, on - derin / 2)
  golgeli(altlik)
  const yer = golge(en * 1.15, derin * 1.5, 0.6, 0.55)
  yer.position.z = on - derin / 2
  grup.add(altlik, yer, blokYap(), duvarDevami())
  const isaretler = (Object.keys(NOKTALAR) as Nokta[]).map((id) => {
    const i = new Isaret((c, ne) => (ne === 'odak' ? yildiz(c) : ne === 'merkez' ? hedef(c) : rozet(c, ne, '#ffffff')), 2.6, 30)
    i.o.position.copy(NOKTALAR[id].yer)
    grup.add(i.o)
    return { id, i }
  })
  // Odaktan yukarı kesikli çizgi: iki etiket de yerindeyken
  const [ust, alt] = [NOKTALAR.ust.yer, NOKTALAR.odak.yer]
  const cizgi = new THREE.Group()
  const cm = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
  for (let y = alt.y + 1.8; y < ust.y - 1.6; y += 1) cizgi.add(mesh(new THREE.BoxGeometry(0.16, 0.55, 0.05), cm, alt.x, y, on + 0.06))
  grup.add(cizgi)
  // Derinlik ölçeği: sol kenarda çentikler
  for (const d of [0, 5, 10, 15]) grup.add(mesh(new THREE.BoxGeometry(1.3, 0.16, 0.05), cm, x0 * olcek + 0.65, kesitYeri(0, d).y, on + 0.06))

  const n = kose(x0 * olcek - 0.6, x1 * olcek + 0.6, taban + (dip + 1.4) * olcek, on, on)
  n.push(...kose(x0 * olcek, x0 * olcek + 14, taban + (dip + 3) * olcek, on - derin, on - derin, taban))
  return {
    grup,
    guncelle(b, { pxCm }) {
      for (const { id, i } of isaretler) i.yaz(b.etiket.odak === id ? 'odak' : b.etiket.merkez === id ? 'merkez' : NOKTALAR[id].harf, pxCm)
      cizgi.visible = b.etiket.odak === 'odak' && b.etiket.merkez === 'ust'
    },
    kadraj: () => ({ n, egim: 0.36 }),
    adlar(b) {
      const l: Record<string, THREE.Vector3> = {}
      for (const d of [0, 5, 10, 15]) l[`${d} km`] = kesitYeri(x0 + 3, d, on + 0.1).add(new THREE.Vector3(0, -0.75, 0))
      l.Fay = kesitYeri(fayX(4.6) - 2.6, 5.2)
      if (b.etiket.odak) l['Odak noktası'] = NOKTALAR[b.etiket.odak].yer.clone().add(new THREE.Vector3(0, -3.7, 0))
      if (b.etiket.merkez) l['Merkez üssü'] = NOKTALAR[b.etiket.merkez].yer.clone().add(new THREE.Vector3(0, 1.9, 0))
      return l
    },
  }
}
