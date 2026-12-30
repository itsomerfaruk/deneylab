import * as THREE from 'three'
import { rastgele } from '@/kutuphane/rastgele'
import { tuval } from '@/sahne3b/dokular'
import { doku, saydamYuzey } from '@/sahne3b/organ'
import { golgeli, kose, mesh } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { AKTIN, DURUMLAR, MIYOZIN } from '../fizik'
import { MODEL } from './modeller'

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
/** Boyuna eksen x'tir. */
const silX = (r: number, h: number, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0, parca = 48) => {
  const o = mesh(new THREE.CylinderGeometry(r, r, h, parca, 1), m, x, y, z)
  o.rotation.z = Math.PI / 2
  return o
}
/** Altıgen dizilim: merkezden dışa n halka */
const petek = (n: number, a: number) => {
  const l: [number, number][] = []
  for (let q = -n; q <= n; q++) for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) l.push([a * (q + r / 2), a * r * 0.866])
  return l
}
/** Bantlanma: boy boyunca sarkomerler. açık I, koyu A, ortada açık H, Z çizgisi */
function bant(sarkomer: number, koyu: string, acik: string, z: string, guc = 1) {
  const d = tuval(1024, 64, (c, w, h) => {
    const r = rastgele(8)
    const s = w / sarkomer
    const [A, H] = [MIYOZIN / DURUMLAR[0].boy, (DURUMLAR[0].boy - 2 * AKTIN) / DURUMLAR[0].boy]
    c.fillStyle = acik
    c.fillRect(0, 0, w, h)
    c.globalAlpha = guc
    for (let i = 0; i < sarkomer; i++) {
      const o = (i + 0.5) * s
      c.fillStyle = koyu
      c.fillRect(o - (A * s) / 2, 0, A * s, h)
      c.globalAlpha = guc * 0.42
      c.fillStyle = acik
      c.fillRect(o - (H * s) / 2, 0, H * s, h)
      c.globalAlpha = guc
      c.fillStyle = z
      c.fillRect(i * s - s * 0.018, 0, s * 0.036, h)
      c.fillRect((i + 1) * s - s * 0.018, 0, s * 0.036, h)
    }
    // İnce boyuna lifler
    c.globalAlpha = 0.09
    for (let i = 0; i < 26; i++) {
      c.fillStyle = i % 2 ? '#fff' : '#3b0a0a'
      c.fillRect(0, r() * h, w, 1 + r() * 2)
    }
  })
  // Silindirin yan yüzünde boy v yönündedir
  d.center.set(0.5, 0.5)
  d.rotation = Math.PI / 2
  d.wrapS = d.wrapT = THREE.RepeatWrapping
  return d
}
const et = (o: Partial<THREE.MeshPhysicalMaterialParameters>) => new THREE.MeshPhysicalMaterial({ roughness: 0.45, clearcoat: 0.45, clearcoatRoughness: 0.35, ...o })

type Duzey = { n: THREE.Vector3[]; adlar: (b: Benzetim) => Record<string, THREE.Vector3>; guncelle?: (b: Benzetim) => void }

/** 1. Bütün kas */
function kas(g: THREE.Group): Duzey {
  const m = doku({ renk: '#9c2f26', leke: '#c05a48', lekePay: 0.35, siklik: 0.6, lif: V(0.04, 1, 0), lifSiklik: 6.5, lifGuc: 0.8, kabarti: 0.02, puruz: 0.4, cila: 0.6, ic: '#4a0d0a', tonRenk: '#efe6d2' })
  const k = new THREE.Group()
  for (const ad of ['pazi-kisa', 'pazi-uzun']) for (const p of MODEL[ad] ?? []) k.add(golgeli(mesh(p.geo, m)))
  k.position.set(-13, 0, 0)
  const t = new THREE.Group()
  t.rotation.z = Math.PI / 2
  k.rotation.set(0, 0, 0)
  k.position.set(-1.6, -13, 0)
  t.add(k)
  g.add(t)
  return { n: kose(-19, 19, 6, -3, 3, -6), adlar: () => ({ 'Kasın etli bölümü': V(0, 4.4, 0), Kiriş: V(14.5, 3, 0) }) }
}
/** 2. Lif demeti: ince bir kılıf içinde yan yana kas lifleri */
function demet(g: THREE.Group): Duzey {
  const r = rastgele(4)
  const yan = [bant(60, '#a8443a', '#c96a5c', '#8e342c', 0.4), bant(60, '#9d3d35', '#bf6054', '#8e342c', 0.4)]
  const uc = et({ color: '#c9695b' })
  for (const [y, z] of petek(3, 3.5)) {
    const L = 34 + (r() - 0.5) * 7
    const x = 5 - (40 - L) / 2 + r()
    g.add(golgeli(silX(1.68, L + (y === 0 && z === 0 ? 9 : 0), [et({ map: yan[r() < 0.5 ? 0 : 1] }), uc, uc], x - 4 + (y === 0 && z === 0 ? 4.5 : 0), y, z, 28)))
  }
  const kilif = mesh(new THREE.CylinderGeometry(12.6, 12.6, 26, 64, 1, true), saydamYuzey({ renk: '#f0d9c4', kenar: '#fff4e6', ic: 0.12, dis: 0.7, us: 1.7 }), -9, 0, 0)
  kilif.rotation.z = Math.PI / 2
  kilif.renderOrder = 5
  g.add(kilif)
  return { n: kose(-21, 25, 12.8, -8, 8, -12.8), adlar: () => ({ 'Kas lifi (bir hücre)': V(21, 3, 0), 'Bağ dokusu kılıfı': V(-12, 11, 6) }) }
}
/** 3. Kas lifi: çok çekirdekli tek hücre; içi miyofibrillerle dolu */
function lif(g: THREE.Group): Duzey {
  const zar = mesh(new THREE.CylinderGeometry(9.4, 9.4, 28, 72, 1, true), et({ map: bant(16, '#b0564b', '#dd9486', '#8e342c', 0.75), transparent: true, opacity: 0.93, side: THREE.DoubleSide }), -8, 0, 0)
  zar.rotation.z = Math.PI / 2
  g.add(golgeli(zar))
  const r = rastgele(6)
  const cek = et({ color: '#5b4aa0', roughness: 0.4 })
  for (const [x, a] of [[-17, 1.1], [-9, 0.3], [-3, 1.75], [2, 0.75], [-13, -0.5], [-6, 2.5]]) {
    const o = mesh(new THREE.SphereGeometry(1, 24, 16), cek, x, Math.sin(a) * 9.35, Math.cos(a) * 9.35)
    o.scale.set(1.9, 0.62, 0.95)
    o.rotation.x = -a + Math.PI / 2
    g.add(o)
  }
  const yan = bant(14, '#8f2f2a', '#dba093', '#4a1512')
  const uc = et({ color: '#c77466' })
  for (const [y, z] of petek(5, 1.62)) {
    if (Math.hypot(y, z) > 8.7) continue
    const L = 27 + r() * 5 + (Math.hypot(y, z) < 0.1 ? 8 : 0)
    g.add(golgeli(silX(0.76, L, [et({ map: yan }), uc, uc], -22 + L / 2 + 4, y, z, 16)))
  }
  return { n: kose(-22, 23, 9.8, -6, 6, -9.8), adlar: () => ({ Miyofibril: V(16.5, 2.4, 0), Çekirdek: V(-9, 9.6, 7), 'Hücre zarı': V(-19, 9.6, 0) }) }
}
/** 4. Miyofibril: sarkomerler uç uca */
function miyofibril(g: THREE.Group): Duzey {
  const N = 5
  const L = 46
  const d = bant(N, '#8f2f2a', '#e7b7aa', '#2f0d0b')
  const uc = et({ map: tuval(256, 256, (c, w) => {
    c.fillStyle = '#e7b7aa'
    c.fillRect(0, 0, w, w)
    for (const [y, z] of petek(7, 17)) { c.fillStyle = '#8f2f2a'; c.beginPath(); c.arc(w / 2 + y, w / 2 + z, 4.6, 0, 7); c.fill() }
    for (const [y, z] of petek(13, 9.8)) { c.fillStyle = '#1d4ed8'; c.beginPath(); c.arc(w / 2 + y, w / 2 + z, 1.4, 0, 7); c.fill() }
  }) })
  g.add(golgeli(silX(5.4, L, [et({ map: d }), uc, uc], 0, 0, 0, 72)))
  const s = L / N
  const cerceve = new THREE.MeshBasicMaterial({ color: '#facc15', toneMapped: false })
  for (const x of [-s / 2, s / 2]) { const h = mesh(new THREE.TorusGeometry(5.75, 0.16, 10, 80), cerceve, x, 0, 0); h.rotation.y = Math.PI / 2; g.add(h) }
  return { n: kose(-24, 24, 7.6, -4, 4, -6.6), adlar: () => ({ 'Bir sarkomer': V(0, 7.6, 0), 'Z çizgisi': V(s * 1.5, 6, 0) }) }
}
/** 5. Sarkomer: 1 µm 10 birimdir. İpliklerin geometrisi hiç değişmez; aktin yalnızca kayar. */
function sarkomer(g: THREE.Group): Duzey {
  const U = 10
  const kalin = petek(2, 3.1).filter(([, z]) => Math.abs(z) < 3)
  // Her kalın ipliğin çevresinde ince iplikler: üçgenlerin ortası
  const ince = new Map<string, [number, number]>()
  for (const [y, z] of kalin) for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 + Math.PI / 6
    const p: [number, number] = [y + Math.cos(a) * 1.79, z + Math.sin(a) * 1.79]
    ince.set(p.map((x) => x.toFixed(1)).join(), p)
  }
  const miy = et({ color: '#b3261e', roughness: 0.38 })
  const L = MIYOZIN * U
  const profil = [[0, -L / 2], [0.2, -L / 2], [0.52, -L / 2 + 1], [0.58, -L / 2 + 1.6], [0.58, L / 2 - 1.6], [0.52, L / 2 - 1], [0.2, L / 2], [0, L / 2]].map(([x, y]) => new THREE.Vector2(x, y))
  for (const [y, z] of kalin) { const o = mesh(new THREE.LatheGeometry(profil, 20), miy, 0, y, z); o.rotation.z = Math.PI / 2; g.add(golgeli(o)) }
  // Aktin: iki sıra boncuktan burulmuş ip
  const boncuk = new THREE.SphereGeometry(0.25, 10, 8)
  const akt = et({ color: '#2563eb', roughness: 0.35 })
  const n = Math.round((AKTIN * U) / 0.36)
  const yanlar = [-1, 1].map((yon) => {
    const k = new THREE.Group()
    const l = [...ince.values()]
    const o = new THREE.InstancedMesh(boncuk, akt, l.length * n * 2)
    // Komşu sarkomerin iplikleri Z çizgisinin öteki yanında kısaca görünür
    const nk = 9
    const komsu = new THREE.InstancedMesh(boncuk, et({ color: '#93b4f5', roughness: 0.4 }), l.length * nk * 2)
    const m = new THREE.Matrix4()
    let [i, j] = [0, 0]
    for (const [y, z] of l)
      for (let t = 0; t < n; t++)
        for (const f of [0, Math.PI]) {
          const a = t * 0.42 + f
          // t = 0 Z çizgisinde, son boncuk serbest uçta
          const x = 0.25 + ((AKTIN * U - 0.5) * t) / (n - 1)
          o.setMatrixAt(i++, m.makeTranslation(-yon * x, y + Math.cos(a) * 0.17, z + Math.sin(a) * 0.17))
          if (t < nk) komsu.setMatrixAt(j++, m.makeTranslation(yon * x, y + Math.cos(a) * 0.17, z + Math.sin(a) * 0.17))
        }
    o.frustumCulled = komsu.frustumCulled = false
    o.castShadow = true
    // Z çizgisi: aktinlerin tutunduğu zikzaklı ince tabaka
    const zm = et({ color: '#a3b1c6', roughness: 0.5 })
    const zg = new THREE.BufferGeometry()
    const p: number[] = []
    const d: number[] = []
    const Y = 8.4
    for (let a = 0; a <= 40; a++) for (const zz of [-3.6, 3.6]) p.push((a % 2 ? 0.42 : -0.42), -Y + (a / 40) * 2 * Y, zz)
    for (let a = 0; a < 40; a++) d.push(a * 2, a * 2 + 1, a * 2 + 2, a * 2 + 1, a * 2 + 3, a * 2 + 2)
    zg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
    zg.setIndex(d)
    zg.computeVertexNormals()
    zm.side = THREE.DoubleSide
    k.add(o, komsu, mesh(zg, zm))
    g.add(k)
    return { yon, k }
  })
  return {
    n: kose(-20.5, 20.5, 10.6, -4, 4, -9),
    guncelle(b) {
      for (const { yon, k } of yanlar) k.position.x = (yon * b.boy * U) / 2
    },
    adlar: (b) => ({ Z: V((-b.boy * U) / 2, 10, 0), 'Z ': V((b.boy * U) / 2, 10, 0), Miyozin: V(0, 8.2, 3), Aktin: V((b.boy * U) / 2 - 3.6, -8.4, 4) }),
  }
}

const YAP = [kas, demet, lif, miyofibril, sarkomer]
/** Görev 5: kasın içi, beş düzey. Yeni düzey geniş kareden yakına gelir. */
export function icDuzeni(i: number): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const d = YAP[i](grup)
  return {
    grup,
    guncelle: (b) => d.guncelle?.(b),
    kadraj: (b) => {
      const k = 1 + 1.6 * (1 - b.yakin) ** 2
      return { n: d.n.map((p) => p.clone().multiplyScalar(k)), egim: i === 4 ? 0 : 0.16 }
    },
    adlar: (b) => d.adlar(b),
  }
}
