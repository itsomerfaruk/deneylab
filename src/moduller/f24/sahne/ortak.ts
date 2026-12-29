import * as THREE from 'three'
import { YAZI, golge, rastgele, tuval } from '@/sahne3b/dokular'
import { canliEkran, golgeli, kutu, mesh, onYuva, plastik, silZ, yaziBaski } from '@/sahne3b/parca'
import type { Duzen as OrtakDuzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { sayi } from '../icerik'

/** Derslerdeki ortak lacivert plastik */
export const LACIVERT = '#24406e'
/** Mıknatıs kutuplarının renkleri; harfle birlikte kullanılır */
export const KUTUP = { N: '#c4192b', S: '#1f55c4' } as const

export type Duzen = OrtakDuzen<Benzetim>

/** Yuvarlak köşeli dikdörtgenin çevresi: nokta ve dışa bakan yön */
function cevre(w: number, h: number, r: number, parca = 10) {
  const l: { x: number; y: number; nx: number; ny: number }[] = []
  const [a, b] = [w / 2 - r, h / 2 - r]
  ;[[a, b, 0], [-a, b, 1], [-a, -b, 2], [a, -b, 3]].forEach(([x, y, k]) => {
    for (let i = 0; i <= parca; i++) {
      const t = ((k + i / parca) * Math.PI) / 2
      l.push({ x: x + Math.cos(t) * r, y: y + Math.sin(t) * r, nx: Math.cos(t), ny: Math.sin(t) })
    }
  })
  l.push({ ...l[0] })
  return l
}
/**
 * Dikdörtgen halka biçiminde sarılmış tel demeti: xy düzleminde w × h'lik ortalama yol, z yönünde en, dışa doğru kalınlık.
 * Doku koordinatı: u halka boyunca, v demetin kesiti çevresinde (cm); tel çizgileri böylece her yüzde sarım yönünde uzanır.
 */
export function sarimGeo(w: number, h: number, r: number, en: number, kalin: number) {
  const yol = cevre(w, h, r, 12)
  const kesit = cevre(kalin, en, Math.min(kalin, en) * 0.22, 3)
  const [P, N, UV, I] = [[] as number[], [] as number[], [] as number[], [] as number[]]
  let u = 0
  yol.forEach((p, i) => {
    if (i) u += Math.hypot(p.x - yol[i - 1].x, p.y - yol[i - 1].y)
    let v = 0
    kesit.forEach((k, j) => {
      if (j) v += Math.hypot(k.x - kesit[j - 1].x, k.y - kesit[j - 1].y)
      P.push(p.x + p.nx * k.x, p.y + p.ny * k.x, k.y)
      N.push(p.nx * k.nx, p.ny * k.nx, k.ny)
      UV.push(u, v)
      if (i && j) {
        const [a, b, c, d] = [(i - 1) * kesit.length + j - 1, (i - 1) * kesit.length + j, i * kesit.length + j - 1, i * kesit.length + j]
        I.push(a, c, b, b, c, d)
      }
    })
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2))
  g.setIndex(I)
  return g
}
/** Emaye kaplı bakır tel; tel: bir telin görünen kalınlığı (cm) */
export function bakirTel(tel: number, tohum = 5) {
  const r = rastgele(tohum)
  const ADET = 16
  const ciz = (renkli: boolean) => tuval(512, 512, (c, w, h) => {
    const b = h / ADET
    for (let i = 0; i < ADET; i++) {
      const y = i * b
      const g = c.createLinearGradient(0, y, 0, y + b)
      const k = renkli ? 0.9 + r() * 0.18 : 1
      const ton = (R: number, G: number, B: number) => `rgb(${R * k},${G * k},${B * k})`
      if (renkli) {
        g.addColorStop(0, ton(62, 22, 8))
        g.addColorStop(0.2, ton(150, 68, 32))
        g.addColorStop(0.5, ton(222, 128, 74))
        g.addColorStop(0.8, ton(150, 68, 32))
        g.addColorStop(1, ton(62, 22, 8))
      } else {
        g.addColorStop(0, '#000')
        g.addColorStop(0.5, '#fff')
        g.addColorStop(1, '#000')
      }
      c.fillStyle = g
      c.fillRect(0, y, w, b + 1)
      // Teller kusursuz düz değildir
      for (let j = 0; renkli && j < 5; j++) {
        c.fillStyle = `rgba(${r() > 0.5 ? '255,190,140' : '70,24,8'},${0.05 + r() * 0.1})`
        c.fillRect(r() * w, y + b * 0.2, 40 + r() * 160, b * 0.6)
      }
    }
  }, renkli)
  const [map, bump] = [ciz(true), ciz(false)]
  for (const d of [map, bump]) {
    d.wrapS = d.wrapT = THREE.RepeatWrapping
    d.repeat.set(0.14, 1 / (tel * ADET))
    d.anisotropy = 16
  }
  return new THREE.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 0.8, metalness: 0.55, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.22, side: THREE.DoubleSide })
}
/** Ortası boş, köşeleri yuvarlak levha; xy düzleminde, kalınlığı z */
export function halkaLevha(w: number, h: number, r: number, bw: number, bh: number, br: number, kalin: number, pah = 0.05) {
  const yolla = (s: THREE.Path, W: number, H: number, R: number) => {
    const [a, b] = [W / 2, H / 2]
    s.moveTo(-a + R, -b)
    s.lineTo(a - R, -b)
    s.quadraticCurveTo(a, -b, a, -b + R)
    s.lineTo(a, b - R)
    s.quadraticCurveTo(a, b, a - R, b)
    s.lineTo(-a + R, b)
    s.quadraticCurveTo(-a, b, -a, b - R)
    s.lineTo(-a, -b + R)
    s.quadraticCurveTo(-a, -b, -a + R, -b)
  }
  const s = new THREE.Shape()
  yolla(s, w - 2 * pah, h - 2 * pah, r)
  const d = new THREE.Path()
  yolla(d, bw + 2 * pah, bh + 2 * pah, br)
  s.holes.push(d)
  const g = new THREE.ExtrudeGeometry(s, { depth: kalin - 2 * pah, bevelEnabled: true, bevelSize: pah, bevelThickness: pah, bevelSegments: 2, curveSegments: 8 })
  return g.translate(0, 0, -kalin / 2 + pah)
}
/** Saydam akrilik */
export const akrilik = (renk = '#dcebff', mat = 0.34) =>
  new THREE.MeshPhysicalMaterial({ color: renk, transparent: true, opacity: mat, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide })

/** Eğik duran bir alet: yerel y yüz boyunca yukarı, z yüzden dışarı; başlangıç alt kenarın ortası */
export function yatir(g: THREE.Object3D, x: number, z: number, kalin: number, egim: number) {
  g.position.set(x, (kalin / 2) * Math.sin(egim) + 0.12, z)
  g.rotation.x = -egim
}
export const EKRAN_ZEMIN = '#0b1424'
export const VOLTMETRE = { en: 22, boy: 12.4, kalin: 3.6, egim: 0.44, ucY: 1.55, ucX: 1.6 }

/** Voltmetre: solda sıfırı ortada ibreli gösterge, sağda gerilimi zamana göre çizen ekran. Yüz tasarımı bizimdir, marka taşımaz. */
export function voltmetreYap() {
  const g = new THREE.Group()
  const { en, boy, kalin, ucY, ucX } = VOLTMETRE
  g.add(kutu(en, boy, kalin, 0.7, plastik('#2b323d', 0.6, 0.1), 0, boy / 2, 0))
  const yz = kalin / 2
  g.add(kutu(en - 1, boy - 1, 0.3, 0.14, plastik('#d9dde3', 0.55, 0.15), 0, boy / 2, yz))
  const z = yz + 0.16
  const [pw, ph] = [9.4, 7.5]
  const pY = 7.45
  const pX = 5.05
  for (const s of [-1, 1]) g.add(kutu(pw + 0.7, ph + 0.7, 0.36, 0.17, plastik('#10141b', 0.35, 0.6), s * pX, pY, z))
  // İbreli gösterge
  const kadran = tuval(940, 750, (c, w, h) => {
    const k = c.createLinearGradient(0, 0, 0, h)
    k.addColorStop(0, '#fbfaf5')
    k.addColorStop(1, '#ebe8dd')
    c.fillStyle = k
    c.fillRect(0, 0, w, h)
    const [ox, oy, R] = [w / 2, h * 0.93, 480]
    c.strokeStyle = '#151a22'
    c.lineWidth = 5
    c.beginPath()
    c.arc(ox, oy, R, -Math.PI / 2 - ACI, -Math.PI / 2 + ACI)
    c.stroke()
    for (let i = -10; i <= 10; i++) {
      const a = (i / 10) * ACI
      const uz = i === 0 ? 74 : i % 5 ? 34 : 54
      c.lineWidth = i === 0 ? 11 : i % 5 ? 4 : 7
      c.beginPath()
      c.moveTo(ox + Math.sin(a) * R, oy - Math.cos(a) * R)
      c.lineTo(ox + Math.sin(a) * (R + uz), oy - Math.cos(a) * (R + uz))
      c.stroke()
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#151a22'
    c.font = `800 84px ${YAZI}`
    c.fillText('0', ox, oy - R - 112)
    c.font = `900 120px ${YAZI}`
    c.fillStyle = '#1b4fc0'
    c.fillText('−', ox - 330, oy - 210)
    c.fillStyle = '#b8142a'
    c.fillText('+', ox + 350, oy - 210)
    c.fillStyle = '#151a22'
    c.font = `800 104px ${YAZI}`
    c.fillText('V', ox + 190, oy - 150)
  })
  g.add(mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.85, envMapIntensity: 0.7 }), -pX, pY, z + 0.19))
  const ibre = new THREE.Group()
  ibre.position.set(-pX, pY - ph / 2 + ph * 0.07, z + 0.34)
  const s = new THREE.Shape()
  s.moveTo(-0.11, 0)
  s.lineTo(-0.025, 5.3)
  s.lineTo(0.025, 5.3)
  s.lineTo(0.11, 0)
  ibre.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#c21020', roughness: 0.5 })))
  g.add(ibre, silZ(0.62, 0.34, plastik('#171b22', 0.4, 0.5), -pX, ibre.position.y, z + 0.38))
  const cam = mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.06, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false }), -pX, pY, z + 0.56)
  g.add(cam)
  // Ekran
  const { c, doku } = canliEkran(940, 750)
  g.add(mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshPhysicalMaterial({ color: '#0c0f14', emissive: '#ffffff', emissiveMap: doku, emissiveIntensity: 1.15, roughness: 0.2, clearcoat: 0.15, clearcoatRoughness: 0.2 }), pX, pY, z + 0.19))
  // Alt şerit
  const ad = yaziBaski('VOLTMETRE', 5.2, 0.95, '#1c2430', 800, 0.8)
  ad.position.set(-7.4, ucY + 0.15, yz + 0.16)
  g.add(ad)
  for (const [i, renk, im, yr] of [[-1, '#14181e', '−', '#14181e'], [1, '#c4162a', '+', '#b8142a']] as const) {
    g.add(onYuva(i * ucX, ucY, yz + 0.12, renk))
    const y = yaziBaski(im, 0.9, 0.9, yr, 900, 1)
    y.position.set(i * (ucX + 1.25), ucY, yz + 0.165)
    g.add(y)
  }
  for (const [x, renk] of [[6.2, '#4a5361'], [7.8, '#4a5361'], [9.4, '#1f7a46']] as const) g.add(silZ(0.45, 0.3, plastik(renk, 0.5), x, ucY, yz + 0.2, 0.42))
  golgeli(g)
  const yer = golge(en * 1.25, kalin * 3.6, 0.55, 0.45)
  yer.position.set(0, 0, 0)
  let son = ''
  /** egri: ekrandaki çizgi; tam: düşey eksenin ucu (V) */
  const yaz = (deger: number, noktalar: [number, number][], tam: number, sure: string, anahtar: string) => {
    ibre.rotation.z = -deger * ACI
    if (anahtar === son) return
    son = anahtar
    const [w, h] = [940, 750]
    c.fillStyle = EKRAN_ZEMIN
    c.fillRect(0, 0, w, h)
    const [sol, sag, ust, alt] = [150, 40, 92, 96]
    const X = (t: number) => sol + t * (w - sol - sag)
    const Y = (v: number) => ust + ((1 - v / tam) / 2) * (h - ust - alt)
    c.lineWidth = 2
    c.strokeStyle = 'rgba(140,170,220,.22)'
    for (let i = 0; i <= 10; i++) {
      c.beginPath()
      c.moveTo(X(i / 10), Y(tam))
      c.lineTo(X(i / 10), Y(-tam))
      c.stroke()
    }
    for (let i = -2; i <= 2; i++) {
      c.beginPath()
      c.moveTo(X(0), Y((i / 2) * tam))
      c.lineTo(X(1), Y((i / 2) * tam))
      c.stroke()
    }
    c.strokeStyle = 'rgba(225,235,255,.8)'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(X(0), Y(0))
    c.lineTo(X(1), Y(0))
    c.stroke()
    c.fillStyle = '#dbe6fb'
    c.font = `600 48px ${YAZI}`
    c.textBaseline = 'middle'
    c.textAlign = 'right'
    for (const v of [tam, 0, -tam]) c.fillText(sayi(v, v % 1 ? 1 : 0), sol - 18, Y(v))
    c.textAlign = 'left'
    c.fillText('Gerilim (V)', 30, 42)
    c.textAlign = 'right'
    c.fillText(sure, w - sag, h - 40)
    if (noktalar.length > 1) {
      c.lineJoin = c.lineCap = 'round'
      c.beginPath()
      noktalar.forEach(([t, v], i) => (i ? c.lineTo(X(t), Y(v)) : c.moveTo(X(t), Y(v))))
      c.strokeStyle = 'rgba(255,196,64,.28)'
      c.lineWidth = 22
      c.stroke()
      c.strokeStyle = '#ffc93f'
      c.lineWidth = 9
      c.stroke()
    }
    doku.needsUpdate = true
  }
  return { grup: g, yaz }
}
/** İbrenin sıfırdan en uca açısı */
const ACI = 0.72
