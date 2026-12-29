import * as THREE from 'three'
import { YAZI, firca, golge, rastgele, tuval } from '@/sahne3b/dokular'
import { krom, kutu, mesh, plastik, silZ } from '@/sahne3b/parca'
import { yuva } from '@/sahne3b/baglanti'
import type { Alan, Yuzey } from '../fizik'
import { KUTUP, akrilik, bakirTel, baski, halkaLevha, sarimGeo, silY, yaziBaski } from './ortak'

/** Alan kutusunun ölçüleri (cm). x: alan yönü, y: yukarı, z: çerçevenin dönme ekseni. Karşılıklı levhaların arası 12 cm. */
export const K = { aralik: 12, levha: 12, kalin: 1.6, demir: 1.8, taban: 1.4, eksen: 9.6 }
const IC = K.aralik / 2
const DIS = IC + K.kalin + K.demir

/** Dövme görünümlü kalın boya */
function boya(renk: string) {
  const r = rastgele(23)
  const d = tuval(512, 512, (c, w, h) => {
    c.fillStyle = '#808080'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 2600; i++) {
      const [x, y, R] = [r() * w, r() * h, 5 + r() * 9]
      const g = c.createRadialGradient(x, y, 0, x, y, R)
      const k = r() > 0.45 ? '255,255,255' : '0,0,0'
      g.addColorStop(0, `rgba(${k},.26)`)
      g.addColorStop(1, `rgba(${k},0)`)
      c.fillStyle = g
      c.fillRect(x - R, y - R, 2 * R, 2 * R)
    }
  }, false)
  d.wrapS = d.wrapT = THREE.RepeatWrapping
  d.repeat.set(2, 2)
  return new THREE.MeshPhysicalMaterial({ color: renk, metalness: 0.45, roughness: 0.42, bumpMap: d, bumpScale: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.22 })
}
const altikose = (x: number, y: number, z: number) => {
  const g = new THREE.Group()
  g.add(silY(0.55, 0.16, krom(0.3, '#b9c0c9'), 0, 0.08, 0), silY(0.42, 0.34, krom(0.26, '#c9ced6'), 0, 0.3, 0, 0.42, 6))
  g.position.set(x, y, z)
  return g
}

/** Karşılıklı iki mıknatıs levhası; iç yüzleri ve üstleri kutup renginde */
export function levhalarYap(alan: Alan) {
  const g = new THREE.Group()
  // 0,05 T: koyu gri seramik mıknatıs. 0,10 T: nikel kaplı neodim mıknatıs.
  const govde = alan === 0.1 ? krom(0.24, '#cfd3d8') : new THREE.MeshStandardMaterial({ color: '#3b3d42', roughness: 0.8 })
  for (const [s, ad] of [[-1, 'N'], [1, 'S']] as const) {
    const l = levhaYap(ad, alan, govde)
    l.position.set(s * (IC + K.kalin / 2), K.eksen, 0)
    l.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2
    g.add(l)
  }
  return g
}
/** Tek levha; yüzü +z yönüne bakar */
export function levhaYap(ad: 'N' | 'S', alan: Alan, govde: THREE.Material) {
  const g = new THREE.Group()
  const { levha: L, kalin } = K
  g.add(kutu(L, L, kalin - 0.35, 0.12, govde, 0, 0, -0.17))
  g.add(kutu(L, L, 0.36, 0.12, plastik(KUTUP[ad], 0.42, 0.5), 0, 0, kalin / 2 - 0.18))
  const harf = baski(L * 0.86, L * 0.86, (c, w, h) => {
    c.fillStyle = 'rgba(255,255,255,.94)'
    c.font = `800 ${h * 0.6}px ${YAZI}`
    c.fillText(ad, w / 2, h * 0.44)
    c.font = `700 ${h * 0.15}px ${YAZI}`
    c.fillText(alan === 0.1 ? '0,10 T' : '0,05 T', w / 2, h * 0.86)
  }, 45)
  harf.position.z = kalin / 2 + 0.01
  g.add(harf)
  // Üst kenarda kutup harfi: iç yüzü görünmeyen levha da tanınsın
  const ust = kutu(3.4, 0.3, kalin, 0.08, plastik(KUTUP[ad], 0.42, 0.5), 0, L / 2 + 0.08, 0)
  const h2 = yaziBaski(ad, 1.5, 1.5, '#ffffff', 800, 1)
  h2.rotation.set(-Math.PI / 2, 0, ad === 'N' ? -Math.PI / 2 : Math.PI / 2)
  h2.position.set(0, L / 2 + 0.24, 0)
  g.add(ust, h2)
  return g
}

/** Demir gövde, taban ve yataklar. on: ön yatağın dışındaki boşluk (Görev 4'te kol için uzun taban) */
export function govdeYap(uzun: boolean) {
  const g = new THREE.Group()
  const { taban, demir, levha, eksen } = K
  const [z0, z1] = [-10.4, uzun ? 15 : 12.2]
  g.add(kutu(23, taban - 0.3, z1 - z0, 0.35, plastik('#2a303a', 0.55, 0.15), 0, 0.3 + (taban - 0.3) / 2, (z0 + z1) / 2))
  for (const x of [-9.6, 9.6]) for (const z of [z0 + 1.6, z1 - 1.6]) g.add(silY(0.7, 0.4, plastik('#0e1115', 0.9, 0), x, 0.2, z))
  // U biçimli demir boyunduruk
  const demirMal = boya('#8d9aa8')
  const D = levha + 1
  const ust = eksen + levha / 2
  g.add(kutu(DIS * 2, 1.7, D, 0.16, demirMal, 0, taban + 0.85, 0))
  for (const s of [-1, 1]) {
    g.add(kutu(demir, ust - taban, D, 0.16, demirMal, s * (DIS - demir / 2), taban + (ust - taban) / 2, 0))
    for (const z of [-4, 4]) g.add(altikose(s * (DIS + 0.75), taban, z))
    const kulak = kutu(1.9, 0.5, D - 1.5, 0.12, demirMal, s * (DIS + 0.5), taban + 0.25, 0)
    g.add(kulak)
  }
  // Mil yatakları: alüminyum ayak, pirinç burç
  const al = firca('#dde1e6', 0.42, 7)
  for (const z of uzun ? [-8.3, 8.3, 12.9] : [-8.3, 8.3]) {
    g.add(kutu(2.3, eksen + 1.3 - taban, 0.9, 0.2, al, 0, taban + (eksen + 1.3 - taban) / 2, z))
    g.add(kutu(4.2, 0.6, 1.7, 0.15, al, 0, taban + 0.3, z))
    g.add(silZ(0.72, 1.06, krom(0.28, '#d1a653'), 0, eksen, z))
  }
  const gl = golge(32, (z1 - z0) * 1.35, 0.6, 0.45)
  gl.position.z = (z0 + z1) / 2
  g.add(gl)
  return g
}

/**
 * Tel çerçeve: eksene (z) paralel kenarı 10 cm, öbür kenarı 5 veya 10 cm. Açı 0 iken yüzeyi alana (x) diktir.
 * kalin: tel demetinin kalınlığı; sarım sayısı artınca kalınlaşır.
 */
export function cerceveYap(yuzey: Yuzey, kalin = 0.55, mil: [number, number] | null = [-9.4, 10.6]) {
  const g = new THREE.Group()
  const w = yuzey / 10
  const donuk = new THREE.Group()
  const en = 0.7
  donuk.add(new THREE.Mesh(sarimGeo(10, w, 0.75, en, kalin), bakirTel(0.085)))
  const cam = akrilik('#e8f2ff', 0.2)
  for (const s of [-1, 1]) {
    const l = new THREE.Mesh(halkaLevha(11, w + 1, 0.8, 8.9, w - 1.1, 0.5, 0.2, 0.04), cam)
    l.position.z = s * (en / 2 + 0.12)
    donuk.add(l)
  }
  donuk.rotation.y = Math.PI / 2
  g.add(donuk)
  // Bir uzun kenarı beyaz bantla işaretli: dönüş izlenebilsin
  for (const z of [-2.4, 2.4]) g.add(kutu(en + 0.34, kalin + 0.3, 0.9, 0.08, plastik('#f3f5f8', 0.6, 0.1), 0, w / 2, z))
  // Mile bağlayan göbekler
  for (const s of [-1, 1]) g.add(kutu(1.5, 1.5, 0.75, 0.16, plastik('#1c222b', 0.5, 0.3), 0, 0, s * 5.55))
  if (mil) {
    const celik = krom(0.2, '#d5dae0')
    g.add(silZ(0.32, -5.4 - mil[0], celik, 0, 0, (mil[0] - 5.4) / 2), silZ(0.32, mil[1] - 5.4, celik, 0, 0, (mil[1] + 5.4) / 2))
  }
  return g
}

/** Görev 1: ön yatağın önündeki açı göstergesi. Dik duruşta ok yukarıyı gösterir. */
export function aciKadraniYap() {
  const g = new THREE.Group()
  const R = 3.3
  g.add(silZ(R, 0.3, plastik('#eef1f5', 0.55, 0.2), 0, 0, 0, R, 64))
  const yuz = baski(2 * R, 2 * R, (c, W) => {
    const m = W / 2
    c.strokeStyle = '#1c2430'
    for (let a = 0; a <= 90; a += 10) {
      const t = (a * Math.PI) / 180
      const ana = a === 0 || a === 60 || a === 90
      c.lineWidth = ana ? 13 : 5
      c.beginPath()
      c.moveTo(m + Math.sin(t) * m * 0.93, m - Math.cos(t) * m * 0.93)
      c.lineTo(m + Math.sin(t) * m * (ana ? 0.76 : 0.83), m - Math.cos(t) * m * (ana ? 0.76 : 0.83))
      c.stroke()
    }
    c.fillStyle = '#1c2430'
    c.font = `800 ${m * 0.23}px ${YAZI}`
    c.fillText('60°', m + m * 0.42, m - m * 0.14)
    c.font = `800 ${m * 0.2}px ${YAZI}`
    c.fillText('DİK', m - m * 0.33, m - m * 0.7)
    c.fillText('PARALEL', m, m + m * 0.62)
  }, 100)
  yuz.position.z = 0.16
  g.add(yuz)
  const ibre = new THREE.Group()
  const s = new THREE.Shape()
  s.moveTo(-0.24, 0)
  s.lineTo(-0.1, 2.3)
  s.lineTo(0, 2.6)
  s.lineTo(0.1, 2.3)
  s.lineTo(0.24, 0)
  ibre.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), plastik('#c21020', 0.5), 0, 0, 0.22))
  ibre.add(silZ(0.95, 0.9, plastik('#1c212a', 0.45, 0.3), 0, 0, 0.65, 0.86, 40), kutu(0.16, 0.7, 0.06, 0.03, plastik('#ffffff', 0.5), 0, 0.42, 1.1))
  g.add(ibre)
  return { grup: g, ibre }
}

/** Görev 4: iki bilezik, fırçalar, uçlar ve çevirme kolu */
export function kolektorYap() {
  const sabit = new THREE.Group()
  const donen = new THREE.Group()
  const pirinc = krom(0.2, '#e0b45e')
  donen.add(silZ(0.66, 3.2, plastik('#e9ecef', 0.5), 0, 0, 10.6))
  const bakir = krom(0.26, '#d98a55')
  const HALKA = [9.75, 11.45]
  HALKA.forEach((z, i) => {
    donen.add(silZ(1.02, 0.72, pirinc, 0, 0, z, 1.02, 48))
    // Fırça: tabandan yükselen, bileziğe yaslanan yaylı bakır şerit
    const s = i ? 1 : -1
    sabit.add(kutu(1.5, 1.7, 0.95, 0.12, plastik('#1b2028', 0.5), s * 2.5, K.taban + 0.85, z))
    const yol = new THREE.CatmullRomCurve3([[2.5, K.taban + 1.6], [2.55, 5], [2.1, 7.6], [1.25, 9], [1.06, K.eksen + 0.1], [1.35, K.eksen + 1.1]].map(([x, y]) => new THREE.Vector3(s * x, y, z)))
    const serit = new THREE.Shape([[-0.035, -0.26], [0.035, -0.26], [0.035, 0.26], [-0.035, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)))
    sabit.add(new THREE.Mesh(new THREE.ExtrudeGeometry(serit, { steps: 40, bevelEnabled: false, extrudePath: yol }), bakir))
    // Fırçadan uca giden tel
    const u = UC_YERI[i]
    const tel = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 3.1, K.taban + 0.5, z), new THREE.Vector3((s * 3.4 + u[0]) / 2, K.taban + 0.12, i ? 13.4 : (z + u[2]) / 2), new THREE.Vector3(u[0], K.taban + 0.12, u[2])])
    sabit.add(new THREE.Mesh(new THREE.TubeGeometry(tel, 30, 0.11, 8), plastik(i ? '#c4162a' : '#14181e', 0.45)))
  })
  UC_YERI.forEach(([x, , z], i) => {
    const y = yuva(0, 0.34, i ? '#c4162a' : '#14181e')
    y.position.set(x, K.taban, z)
    sabit.add(y)
  })
  // Kol: alüminyum tekerlek, ahşap tutamak
  const al = krom(0.34, '#cfd4da')
  const kol = new THREE.Group()
  const R = 4.5
  kol.add(mesh(new THREE.TorusGeometry(R, 0.42, 14, 72), al), silZ(1.05, 1.3, al, 0, 0, 0))
  for (let i = 0; i < 3; i++) {
    const c = kutu(0.85, R, 0.4, 0.12, al, 0, R / 2, 0)
    const t = new THREE.Group()
    t.add(c)
    t.rotation.z = (i * 2 * Math.PI) / 3
    kol.add(t)
  }
  const agac = new THREE.MeshPhysicalMaterial({ color: '#8a4b22', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 })
  const profil = [[0.36, 0], [0.62, 0.15], [0.78, 1], [0.7, 2.1], [0.82, 2.9], [0.55, 3.35], [0, 3.42]].map(([x, y]) => new THREE.Vector2(x, y))
  const tut = mesh(new THREE.LatheGeometry(profil, 30), agac, 0, R, 0.55)
  tut.rotation.x = Math.PI / 2
  kol.add(tut, silZ(0.24, 1.2, krom(), 0, R, 0.3))
  kol.position.z = 15.1
  donen.add(kol)
  return { sabit, donen }
}
/** Tabandaki eksi ve artı uç */
export const UC_YERI: [number, number, number][] = [[7.2, K.taban + 0.34, 9.2], [9.6, K.taban + 0.34, 12.6]]
