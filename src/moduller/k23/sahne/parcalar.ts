import * as THREE from 'three'
import { dipKosesi, kapHacmi, type Profil } from '@/kutuphane/kapHacmi'
import { FIS, fisYap, silikon } from '@/sahne3b/baglanti'
import { YAZI, golge, rastgele, tuval } from '@/sahne3b/dokular'
import { SIRA, Sivi, camKap, hacimOlcegi } from '@/sahne3b/kap'
import { egriBoru, kapEtiketi } from '@/sahne3b/labAletleri'
import { golgeli, krom, kutu, mesh, plastik, silY } from '@/sahne3b/parca'
import { METAL, METALLER, type Metal } from '../fizik'

/** Ölçüler (cm): docs/senaryolar/k23.md, bölüm 6 */
const BEHER = {
  dis: [[0, 0.01], ...dipKosesi(3.5, 0.6), [9, 3.5], [9.3, 3.55], [9.5, 3.68]] as Profil,
  ic: [[0.24, 0.01], ...dipKosesi(3.32, 0.48, 0.24), [9.1, 3.32]] as Profil,
}
export const LEVHA = { en: 2, boy: 10, kalin: 0.15 }
/** Beherdeki 100 mL çözeltinin yüksekliği */
export const DUZEY = kapHacmi(BEHER.ic).yukseklik(100)
export const LEVHA_ALT = 0.4
/** Levhanın çözeltiye giren bölümü */
export const DALAN = DUZEY - LEVHA_ALT

/** Işığın 1 cm'de aldığı renk (1,0 M); ZnSO₄ ve AgNO₃ renksizdir */
const COZELTI: Record<Metal, [renk: string, guc: number]> = { zn: ['#dcecf2', 0.03], fe: ['#a9d8a0', 0.55], cu: ['#2468f2', 1.05], ag: ['#e4eef2', 0.03] }
export function cozeltiBoya(s: Sivi, m: Metal, derisim = 1) {
  const [renk, guc] = COZELTI[m]
  s.boya(renk, Math.max(0.02, guc * derisim))
}

/** 250 mL beher; etiketi çözeltinin adını yazar */
export function beherYap(keskin: THREE.CubeTexture) {
  const grup = new THREE.Group()
  const cam = camKap(keskin, { dis: BEHER.dis, ic: BEHER.ic, agiz: 0.13, kenar: 0.55, yansima: 0.72, renk: '#7f9aa6' })
  const sivi = new Sivi(BEHER.ic, { kalinlik: 2.6 })
  const olcek = hacimOlcegi(sivi.hesap, kapHacmi(BEHER.dis).yaricap, { cizgiler: [50, 100, 150, 200], yazili: [100, 200], baslik: '250 mL', ust: 8.7, aci: 0.95, genis: 0.72, renk: '#eef4fa' })
  const etiket = Object.fromEntries(METALLER.map((m) => {
    const e = kapEtiketi(METAL[m].cozelti, 3.6, 1.5, 3.56)
    e.position.y = 4.9
    e.renderOrder = SIRA.yazi
    e.visible = false
    grup.add(e)
    return [m, e]
  })) as unknown as Record<Metal, THREE.Mesh>
  grup.add(cam, sivi.mesh, olcek, golge(11, 10.4, 0.5, 0.45))
  return {
    grup,
    sivi,
    yaz(m: Metal | null, ml = 100) {
      for (const x of METALLER) etiket[x].visible = x === m
      sivi.yaz(m ? ml : 0)
    },
  }
}

const METAL_MAL: Record<Metal, () => THREE.MeshStandardMaterial> = {
  zn: () => new THREE.MeshStandardMaterial({ color: '#b9c3cd', metalness: 0.5, roughness: 0.42, envMapIntensity: 1.5 }),
  fe: () => new THREE.MeshStandardMaterial({ color: '#787f87', metalness: 0.5, roughness: 0.46, envMapIntensity: 1.4 }),
  cu: () => new THREE.MeshStandardMaterial({ color: '#d27d4c', metalness: 0.5, roughness: 0.34, envMapIntensity: 1.5 }),
  ag: () => new THREE.MeshStandardMaterial({ color: '#f6f8fa', metalness: 0.55, roughness: 0.22, envMapIntensity: 1.7 }),
}
const gurultu = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return s - Math.floor(s)
}
/** Yumuşak pütür (0-1) */
const putur = (x: number, y: number) => {
  const [i, j, f, g] = [Math.floor(x), Math.floor(y), x - Math.floor(x), y - Math.floor(y)]
  const [u, v] = [f * f * (3 - 2 * f), g * g * (3 - 2 * g)]
  return (gurultu(i, j) * (1 - u) + gurultu(i + 1, j) * u) * (1 - v) + (gurultu(i, j + 1) * (1 - u) + gurultu(i + 1, j + 1) * u) * v
}

/** Metal levha. Alt ucu (0,0,0)'dadır. Batan bölümü aşınabilir veya kalınlaşabilir. */
export function levhaYap(metal: Metal) {
  const grup = new THREE.Group()
  const { en, boy, kalin } = LEVHA
  const m = METAL_MAL[metal]()
  const ustBoy = boy - DALAN
  grup.add(kutu(en, ustBoy, kalin, 0.03, m, 0, DALAN + ustBoy / 2, 0))
  const altM = METAL_MAL[metal]()
  const alt = new THREE.Mesh(new THREE.BoxGeometry(en, DALAN, kalin, 26, 34, 1), altM)
  alt.position.y = DALAN / 2
  grup.add(alt)
  golgeli(grup)
  const ilk = (alt.geometry.attributes.position.array as Float32Array).slice()
  let son = 0
  return {
    grup,
    /** e < 0: aşınma, e > 0: üstünde metal birikmesi (−1 ile 1 arası) */
    isle(e: number) {
      const x = Math.round(e * 120) / 120
      if (x === son) return
      son = x
      const p = alt.geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) {
        const [a, b, c] = [ilk[i * 3], ilk[i * 3 + 1], ilk[i * 3 + 2]]
        // Çözeltinin yüzeyine yakın yerde değişim yavaş yavaş başlar
        const d = Math.min(1, (DALAN / 2 - b) / 0.35)
        const n = putur(a * 3.1 + 7, b * 3.1 + (c > 0 ? 0 : 31)) * 0.65 + putur(a * 8, b * 8 + 5) * 0.35
        if (x < 0) {
          const k = -x * d
          const dar = 1 - k * (0.16 + 0.5 * putur(b * 2.3 + (a > 0 ? 3 : 40), 1))
          const dip = b < -DALAN / 2 + 0.02 ? k * (0.25 + 0.9 * putur(a * 2.6, 9)) : 0
          p.setXYZ(i, a * (Math.abs(a) > en * 0.3 ? dar : 1), b + dip, c * (1 - k * (0.45 + 0.5 * n)))
        } else p.setXYZ(i, a * (1 + 0.07 * x * d), b - (b < -DALAN / 2 + 0.02 ? 0.08 * x : 0), c * (1 + x * d * (0.9 + 1.6 * n)))
      }
      p.needsUpdate = true
      alt.geometry.computeVertexNormals()
      altM.roughness = METAL_MAL[metal]().roughness + Math.abs(x) * 0.35
      if (metal === 'cu') altM.color.set('#d27d4c').lerp(new THREE.Color('#c4512e'), Math.min(1, x * 3))
      if (metal === 'zn') altM.color.set('#b9c3cd').lerp(new THREE.Color('#737c86'), Math.min(1, -x * 1.6))
    },
  }
}

/** Görev 1'de levhanın batan bölümünde biriken metal: bakır pütürlü ve kahverengi, gümüş iğne iğne */
export function birikinti(metal: 'cu' | 'ag') {
  const r = rastgele(metal === 'cu' ? 5 : 17)
  const N = metal === 'cu' ? 1500 : 1100
  const g = metal === 'cu' ? new THREE.IcosahedronGeometry(0.085, 0) : new THREE.ConeGeometry(0.028, 0.5, 5).translate(0, 0.2, 0)
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial(metal === 'cu' ? { color: '#ffffff', roughness: 0.95, metalness: 0.1 } : { color: '#ffffff', roughness: 0.38, metalness: 0.55 }), N)
  const [d, q, y, c] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(0, 1, 0), new THREE.Color()]
  const l = Array.from({ length: N }, () => {
    const dip = r() < 0.07
    const yuz = r() < 0.8
    const s = r() < 0.5 ? 1 : -1
    const [x, z] = yuz ? [(r() - 0.5) * LEVHA.en, (s * LEVHA.kalin) / 2] : [(s * LEVHA.en) / 2, (r() - 0.5) * LEVHA.kalin]
    const n = new THREE.Vector3(yuz ? (r() - 0.5) * 1.1 : s, (r() - 0.5) * 1.3 + (metal === 'ag' ? -0.1 : 0), yuz ? s : (r() - 0.5) * 1.2).normalize()
    // Bir bölümü koparak dibe düşer
    return dip
      ? { p: new THREE.Vector3((r() - 0.5) * 3.4, -LEVHA_ALT + 0.32, (r() - 0.5) * 2.6), n: new THREE.Vector3(r() - 0.5, 0.35, r() - 0.5).normalize(), b: 0.7 + r() * 0.8, w: 0.35 + r() * 0.65 }
      : { p: new THREE.Vector3(x, 0.02 + r() ** 1.15 * (DALAN - 0.12), z), n, b: 0.55 + r() * 0.95, w: r() * 0.55 }
  })
  l.forEach((_, i) => {
    if (metal === 'cu') c.set('#6e2d1a').lerp(new THREE.Color('#b1532f'), r())
    else c.set('#9aa1a9').lerp(new THREE.Color('#eef1f4'), r())
    m.setColorAt(i, c)
  })
  m.castShadow = true
  let son = -1
  return {
    mesh: m,
    yaz(ilerleme: number) {
      const x = Math.round(ilerleme * 200) / 200
      if (x === son) return
      son = x
      m.visible = x > 0
      l.forEach((t, i) => {
        const b = Math.max(0, Math.min(1, (x - t.w) / 0.4)) * t.b
        q.setFromUnitVectors(y, t.n)
        d.compose(t.p, q, new THREE.Vector3(b, b * (metal === 'ag' ? 1.15 : 1), b))
        m.setMatrixAt(i, d)
      })
      m.instanceMatrix.needsUpdate = true
    },
  }
}

/** U biçimli cam boru, içinde çözelti, uçlarında pamuk. Kolların alt ucu y = 0'dadır; kollar x = ±ara'dadır. */
export function kopruYap(ara: number, boy: number, etiket: string, renk: string) {
  const grup = new THREE.Group()
  const R = 1.5
  const n: THREE.Vector3[] = [new THREE.Vector3(-ara, 0.3, 0), new THREE.Vector3(-ara, boy - R, 0)]
  for (let i = 1; i < 8; i++) n.push(new THREE.Vector3(-ara + R - R * Math.cos((i / 8) * (Math.PI / 2)), boy - R + R * Math.sin((i / 8) * (Math.PI / 2)), 0))
  n.push(new THREE.Vector3(-ara + R, boy, 0), new THREE.Vector3(ara - R, boy, 0))
  for (let i = 1; i < 8; i++) n.push(new THREE.Vector3(ara - R + R * Math.sin((i / 8) * (Math.PI / 2)), boy - R + R * Math.cos((i / 8) * (Math.PI / 2)), 0))
  n.push(new THREE.Vector3(ara, boy - R, 0), new THREE.Vector3(ara, 0.3, 0))
  const yol = new THREE.CurvePath<THREE.Vector3>()
  for (let i = 1; i < n.length; i++) yol.add(new THREE.LineCurve3(n[i - 1], n[i]))
  const boru = (r: number, m: THREE.Material, sira: number) => {
    const o = new THREE.Mesh(new THREE.TubeGeometry(yol as unknown as THREE.Curve<THREE.Vector3>, 150, r, 20), m)
    o.renderOrder = sira
    grup.add(o)
    return o
  }
  boru(0.4, new THREE.MeshPhysicalMaterial({ color: renk, transparent: true, opacity: 0.5, roughness: 0.08, depthWrite: false }), SIRA.icinde).castShadow = false
  boru(0.52, new THREE.MeshPhysicalMaterial({ color: '#e4f1f5', transparent: true, opacity: 0.34, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8, depthWrite: false }), SIRA.icinde + 1)
  const pamuk = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 })
  for (const x of [-ara, ara]) grup.add(silY(0.42, 0.7, pamuk, x, 0.3, 0), mesh(new THREE.SphereGeometry(0.47, 18, 12), pamuk, x, 0, 0))
  // Üstteki kâğıt bilezik
  const e = mesh(new THREE.CylinderGeometry(0.56, 0.56, 4.6, 28, 1, true).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide, color: '#fbfaf4' }), 0, boy, 0)
  const y = mesh(new THREE.PlaneGeometry(4.4, 0.94), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(560, 120, (c, w, h) => {
    c.fillStyle = '#12233b'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    let p = 104
    do c.font = `800 ${p--}px ${YAZI}`
    while (c.measureText(etiket).width > w * 0.94)
    c.fillText(etiket, w / 2, h / 2 + 4)
  }) }), 0, boy + 0.02, 0.58)
  y.renderOrder = SIRA.yazi
  grup.add(e, y)
  return grup
}

/** Timsah ağızlı maşa: levhanın üst kenarını tutar; (0,0,0) levhanın üst kenarıdır */
export function masaYap(renk: string) {
  const g = new THREE.Group()
  const metal = krom(0.3, '#cfd4da')
  for (const s of [-1, 1]) {
    const c = kutu(0.62, 1.5, 0.14, 0.05, metal, 0, 0.1, s * 0.17)
    c.rotation.x = s * 0.1
    g.add(c)
  }
  g.add(silY(0.36, 1.9, plastik(renk, 0.45, 0.4), 0, 1.6, 0, 0.27, 24))
  return golgeli(g)
}
/** Maşadan alete uzanan kablo */
export function kabloYap(renk: string, n: [number, number, number][]) {
  const o = egriBoru(n, 0.17, silikon(renk), 110)
  o.castShadow = true
  return o
}
/** Kabloların takıldığı iki yuvalı küçük kutu ve fişleri */
export function ucKutusu(renkler: [string, string] = ['#1a1d22', '#cf1526'], yazilar: [string, string] = ['−', '+']) {
  const g = new THREE.Group()
  g.add(kutu(4.6, 1.5, 2.4, 0.25, plastik('#e9ebee', 0.45, 0.35), 0, 0.85, 0))
  const fis = renkler.map((r, i) => {
    const f = fisYap(plastik(r, 0.4, 0.45))
    f.position.set(i ? 1.1 : -1.1, 1.6, -0.2)
    f.rotation.y = i ? -0.3 : Math.PI + 0.3
    g.add(f)
    const y = mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(96, 96, (c) => {
      c.fillStyle = r
      c.font = `800 100px ${YAZI}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(yazilar[i], 48, 52)
    }) }), i ? 1.1 : -1.1, 0.85, 1.21)
    g.add(y)
    return f
  })
  golgeli(g)
  return { grup: g, fis }
}
export const FIS_ORTA = 1.6 + FIS.boy * 0.52
/** Seramik direnç, altlığıyla */
export function direncYap() {
  const g = new THREE.Group()
  g.add(kutu(7.6, 0.9, 3.8, 0.2, plastik('#2b333e', 0.5, 0.2), 0, 0.5, 0))
  const govde = silY(0.85, 4.2, new THREE.MeshPhysicalMaterial({ color: '#e9e1cd', roughness: 0.6, clearcoat: 0.2 }), 0, 1.9, 0)
  govde.rotation.z = Math.PI / 2
  g.add(govde)
  for (const x of [-1, 1]) {
    const u = silY(0.09, 1.4, krom(0.3), x * 2.7, 1.9, 0)
    u.rotation.z = Math.PI / 2
    g.add(u, silY(0.42, 1.5, krom(0.25, '#d8b566'), x * 3.2, 1.6, 0), silY(0.5, 0.35, plastik('#11151b', 0.5), x * 3.2, 2.4, 0))
  }
  const y = mesh(new THREE.PlaneGeometry(3, 1.1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(330, 120, (c, w, h) => {
    c.fillStyle = '#12233b'
    c.font = `800 92px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('100 Ω', w / 2, h / 2 + 5)
  }) }), 0, 1.95, 0.87)
  g.add(y)
  golgeli(g)
  g.add(golge(11, 6.5, 0.5, 0.45))
  return g
}
/** Çözelti şişesi; gümüş nitrat ışıktan bozulduğu için koyu şişededir */
export function siseYap(m: Metal) {
  const g = new THREE.Group()
  const koyu = m === 'ag'
  const [renk, guc] = COZELTI[m]
  const p = [[0.01, 0], [2.5, 0], [2.75, 0.3], [2.75, 7.2], [2.4, 8.2], [1.3, 9], [1.2, 10]].map(([r, y]) => new THREE.Vector2(r, y))
  g.add(new THREE.Mesh(new THREE.LatheGeometry(p, 56), new THREE.MeshPhysicalMaterial({ color: koyu ? '#6b3414' : guc > 0.1 ? renk : '#d9e8ee', roughness: 0.08, clearcoat: 1, transparent: !koyu, opacity: koyu ? 1 : guc > 0.1 ? 0.82 : 0.5, envMapIntensity: 1.3 })))
  g.add(silY(1.5, 1.5, plastik('#1d232c', 0.5), 0, 10.6, 0, 1.45, 40))
  const e = kapEtiketi(METAL[m].cozelti, 4, 2.6, 2.79)
  e.position.y = 4.2
  g.add(e, golge(8, 7.6, 0.5, 0.45))
  g.traverse((o) => ((o as THREE.Mesh).castShadow = koyu))
  return g
}
