import * as THREE from 'three'
import { YAZI, golge, tuval } from '@/sahne3b/dokular'
import { SIRA } from '@/sahne3b/kap'
import { golgeli, kose, krom, mesh, plastik, silY } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { aciYaz } from '../bicim'
import type { Element } from '../fizik'
import { MOLEKULLER, bagAcisi, merkezBaglari, type Molekul, type V3 } from '../molekuller'

/** 1 Å = 3,5 cm */
const S = 3.5
const ORTA = new THREE.Vector3(0, 11.2, 0)
const Y = new THREE.Vector3(0, 1, 0)
/** Yaygın atom renkleri; atomun üstünde simgesi de yazar */
const ATOM: Record<Element, { renk: string; r: number; yazi: string }> = {
  H: { renk: '#f4f6f8', r: 1.12, yazi: '#111827' },
  Be: { renk: '#a9cf5a', r: 1.6, yazi: '#111827' },
  B: { renk: '#f0a58c', r: 1.55, yazi: '#111827' },
  C: { renk: '#3b424d', r: 1.62, yazi: '#ffffff' },
  N: { renk: '#3b6fe0', r: 1.56, yazi: '#ffffff' },
  O: { renk: '#dd3b40', r: 1.52, yazi: '#ffffff' },
  Cl: { renk: '#3fae5a', r: 1.95, yazi: '#ffffff' },
}
const v3 = (p: V3) => new THREE.Vector3(...p)
const parlak = (renk: string) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 })
// Doku her sahnede yeniden yapılır: sahne kapanınca dokular silinir
const simge = (e: Element) =>
  tuval(128, 128, (c) => {
    c.fillStyle = ATOM[e].yazi
    c.font = `800 ${e.length > 1 ? 74 : 92}px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(e, 64, 70)
  })

/** Ucu yuvarlak, dibi dar damla: orbital ve ortaklanmamış çift. Ekseni +y, boyu 1 */
const damlaGeo = () => new THREE.LatheGeometry(Array.from({ length: 25 }, (_, i) => {
  const a = (i / 24) * Math.PI
  return new THREE.Vector2(0.4 * Math.sin(a) * Math.sin(a / 2) ** 1.5, (1 - Math.cos(a)) / 2)
}), 36)
const bulutMal = (renk: string, opaklik: number) => new THREE.MeshPhysicalMaterial({ color: renk, transparent: true, opacity: opaklik, roughness: 0.3, clearcoat: 0.6, depthWrite: false, side: THREE.DoubleSide })

/** İki nokta arasında silindir */
function cubuk(a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) {
  const d = b.clone().sub(a)
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 24), m)
  o.position.copy(a).add(b).multiplyScalar(0.5)
  o.quaternion.setFromUnitVectors(Y, d.normalize())
  return o
}
/** Bağın yanındaki ikinci ve üçüncü çift hangi yönde durur? */
const yan = (d: THREE.Vector3) => (Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).cross(d).cross(d).normalize()

interface Kurulu {
  grup: THREE.Group
  atomlar: THREE.Group[]
  baglar: THREE.Group[]
  ciftler: THREE.Group
  aci: THREE.Group | null
  aciYeri: THREE.Vector3
}
/** Top-çubuk modeli: atomlar, bağlar, ortaklanmamış çiftler ve bağ açısı */
function molekulYap(m: Molekul): Kurulu {
  const grup = new THREE.Group()
  const atomlar = m.atomlar.map((a) => {
    const g = new THREE.Group()
    const { renk, r } = ATOM[a.e]
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), parlak(renk)))
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: simge(a.e), depthWrite: false, toneMapped: false }))
    s.scale.setScalar(r * 1.5)
    s.renderOrder = 3
    s.name = 'simge'
    g.add(s)
    g.position.copy(v3(a.p)).multiplyScalar(S)
    golgeli(g)
    s.castShadow = false
    grup.add(g)
    return g
  })
  const bagM = plastik('#c3cad3', 0.35, 0.6)
  const baglar = m.baglar.map(([a, b, n]) => {
    const g = new THREE.Group()
    const [p, q] = [v3(m.atomlar[a].p).multiplyScalar(S), v3(m.atomlar[b].p).multiplyScalar(S)]
    const y = yan(q.clone().sub(p).normalize())
    for (let i = 0; i < n; i++) {
      const k = y.clone().multiplyScalar((i - (n - 1) / 2) * 0.78)
      g.add(cubuk(p.clone().add(k), q.clone().add(k), n > 1 ? 0.22 : 0.32, bagM))
    }
    golgeli(g)
    grup.add(g)
    return g
  })
  // Ortaklanmamış çift: saydam bulut ve içinde iki elektron
  const ciftler = new THREE.Group()
  const lob = damlaGeo()
  const lobM = bulutMal('#f7c531', 0.5)
  const eM = parlak('#1f2937')
  for (const [i, yon] of m.ciftler) {
    const d = v3(yon).normalize()
    const p = v3(m.atomlar[i].p).multiplyScalar(S)
    const g = new THREE.Group()
    const r = ATOM[m.atomlar[i].e].r
    const o = new THREE.Mesh(lob, lobM)
    o.scale.set(4.6, r + 2.5, 4.6)
    o.renderOrder = SIRA.icinde
    g.add(o)
    for (const s of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.24, 20, 14), eM, s * 0.42, r + 1.25, 0))
    g.position.copy(p)
    g.quaternion.setFromUnitVectors(Y, d)
    ciftler.add(g)
  }
  grup.add(ciftler)
  // Açıölçer: iki bağın arasındaki yay
  let aci: THREE.Group | null = null
  const aciYeri = new THREE.Vector3()
  if (m.merkez !== null && merkezBaglari(m).length > 1) {
    aci = new THREE.Group()
    const c = v3(m.atomlar[m.merkez].p)
    const [a, b] = merkezBaglari(m).map((x) => v3(m.atomlar[x[0] === m.merkez ? x[1] : x[0]].p).sub(c).normalize())
    const w = a.angleTo(b)
    const n = Math.abs(w - Math.PI) < 0.01 ? new THREE.Vector3(0, 0, 1) : a.clone().cross(b).normalize()
    const R = 2.75
    const l = Array.from({ length: 33 }, (_, i) => a.clone().applyAxisAngle(n, (w * i) / 32).multiplyScalar(R))
    const sari = new THREE.MeshBasicMaterial({ color: '#ffd400', toneMapped: false })
    aci.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 48, 0.11, 10), sari))
    for (const u of [l[0], l[32]]) aci.add(mesh(new THREE.SphereGeometry(0.2, 14, 10), sari, u.x, u.y, u.z))
    aci.position.copy(c).multiplyScalar(S)
    aciYeri.copy(l[16]).multiplyScalar(1.5).add(aci.position)
    grup.add(aci)
  }
  return { grup, atomlar, baglar, ciftler, aci, aciYeri }
}

// Mavi arka planda ve ahşapta ayırt edilen üç renk; adları da yazar
const SARI = '#ffe14d'
const [P1, P1ACIK] = ['#f0468f', '#ffc2da']
const [P2, P2ACIK] = ['#19a974', '#b9f2d9']
/** Orbitaller ayrı dururken karbonların arasına eklenen açıklık (cm) */
const AYRIK = 2.3
/** 12. sınıf Görev 4: iki karbonun orbitalleri ayrı durur, sonra örtüşür */
function orbitalYap(m: Molekul) {
  const grup = new THREE.Group()
  const damla = damlaGeo()
  const uclar = [0, 1].map((c) => {
    const g = new THREE.Group()
    const [ham, hibrit, pler, atomlar] = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()]
    const s = c ? 1 : -1
    const merkez = v3(m.atomlar[c].p)
    const cM = new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 22), parlak(ATOM.C.renk))
    // Hibritleşmeden önce: 2s küresi ve birbirine dik üç 2p orbitali
    const sKure = new THREE.Mesh(new THREE.SphereGeometry(1.5, 36, 24), bulutMal('#ffffff', 0.5))
    ham.add(sKure)
    const pYap = (yon: THREE.Vector3, renk: string) => {
      const o = new THREE.Group()
      for (const y of [1, -1]) {
        const l = new THREE.Mesh(damla, bulutMal(y > 0 ? renk : renk === P1 ? P1ACIK : P2ACIK, 0.66))
        l.scale.set(4, 3.5 * y, 4)
        l.renderOrder = SIRA.icinde
        o.add(l)
      }
      o.quaternion.setFromUnitVectors(Y, yon)
      return o
    }
    for (const yon of [new THREE.Vector3(1, 0, 0), Y.clone(), new THREE.Vector3(0, 0, 1)]) ham.add(pYap(yon, P1))
    // Hibrit orbitaller komşu atomların yönündedir
    const komsu = m.baglar.filter((b) => b[0] === c || b[1] === c).map((b) => (b[0] === c ? b[1] : b[0]))
    for (const k of komsu) {
      const d = v3(m.atomlar[k].p).sub(merkez).normalize()
      const l = new THREE.Mesh(damla, bulutMal(SARI, 0.55))
      l.scale.set(4.4, 3.9, 4.4)
      l.quaternion.setFromUnitVectors(Y, d)
      l.renderOrder = SIRA.icinde
      hibrit.add(l)
      if (m.atomlar[k].e !== 'H') continue
      // Hidrojenin 1s orbitali, hibrit orbitalin ucuyla örtüşür
      const h = new THREE.Group()
      const kure = new THREE.Mesh(new THREE.SphereGeometry(1.15, 30, 20), bulutMal('#dfe6ee', 0.42))
      kure.renderOrder = SIRA.icinde
      const y = new THREE.Sprite(new THREE.SpriteMaterial({ map: simge('H'), depthWrite: false, toneMapped: false }))
      y.scale.setScalar(1.5)
      y.renderOrder = 6
      h.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), parlak(ATOM.H.renk)), kure, y)
      h.position.copy(d).multiplyScalar(1.09 * S)
      atomlar.add(h)
    }
    const p = 4 - komsu.length
    const yonler = [new THREE.Vector3(0, 0, 1), Y.clone()].slice(0, p)
    for (const [i, yon] of yonler.entries()) pler.add(pYap(yon, i ? P2 : P1))
    const y = new THREE.Sprite(new THREE.SpriteMaterial({ map: simge('C'), depthWrite: false, toneMapped: false }))
    y.scale.setScalar(1.3)
    y.renderOrder = 6
    y.name = 'simge'
    y.userData.r = 0.85
    g.add(cM, ham, hibrit, pler, atomlar, y)
    grup.add(g)
    return { g, ham, hibrit, pler, atomlar, s }
  })
  // σ bulutu bağ ekseninde, π bulutları eksenin iki yanında
  const uz = Math.abs(m.atomlar[1].p[0] - m.atomlar[0].p[0]) * S
  const sigma = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 26), bulutMal(SARI, 0.6))
  sigma.scale.set(uz * 0.46, 0.92, 0.92)
  sigma.renderOrder = SIRA.icinde
  const pi = new THREE.Group()
  const piSay = m.baglar[0][2] - 1
  for (const [i, yon] of [new THREE.Vector3(0, 0, 1), Y.clone()].slice(0, piSay).entries())
    for (const y of [1, -1]) {
      const o = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 26), bulutMal(y > 0 ? (i ? P2 : P1) : i ? P2ACIK : P1ACIK, 0.66))
      o.scale.set(uz * 0.62, 0.82, 1.25)
      if (yon.z) o.scale.set(uz * 0.62, 1.25, 0.82)
      o.position.copy(yon).multiplyScalar(y * 2.05)
      o.renderOrder = SIRA.icinde
      pi.add(o)
    }
  grup.add(sigma, pi)
  return { grup, uclar, sigma, pi, uz }
}

export function modelDuzeni(): Duzen<Benzetim> {
  const sahne = new THREE.Group()
  // Modelin altındaki yuvarlak kaide
  const kaide = new THREE.Group()
  kaide.add(silY(6.4, 1.1, plastik('#1d232c', 0.35, 0.6), 0, 0.55, 0, 6.2, 96), silY(6.25, 0.08, krom(0.3, '#aeb6c0'), 0, 1.12, 0, 6.2, 96))
  golgeli(kaide)
  sahne.add(kaide, golge(19, 18, 0.55, 0.5))
  const tutucu = new THREE.Group()
  tutucu.position.copy(ORTA)
  sahne.add(tutucu)
  const hazir = new Map<string, Kurulu>()
  const orbitaller = new Map<string, ReturnType<typeof orbitalYap>>()
  const q = new THREE.Quaternion()
  const p = new THREE.Vector3()
  const t = new THREE.Vector3()
  // Merkez atomu ortada durmayan molekül, dönerken savrulmasın diye ortalanır
  const ortala = (m: Molekul) => (m === MOLEKULLER.ch3cl ? -0.42 : 0)
  /** 9. sınıf Görev 4, metanın yanında bekleyen klor atomu */
  const klor = new THREE.Mesh(new THREE.SphereGeometry(ATOM.Cl.r, 48, 32), parlak(ATOM.Cl.renk))
  const klorAd = new THREE.Sprite(new THREE.SpriteMaterial({ map: simge('Cl'), depthWrite: false, toneMapped: false }))
  klorAd.scale.setScalar(ATOM.Cl.r * 1.5)
  klorAd.renderOrder = 3
  klorAd.name = 'simge'
  const klorG = new THREE.Group()
  klorG.add(klor, klorAd)
  klorG.position.set(7.2, ORTA.y - 1.6, 1.5)
  golgeli(klorG)
  klorAd.castShadow = false
  sahne.add(klorG)
  const klorVar = (b: Benzetim) => b.gorev === 'g4' && b.sinif === 9 && b.molekul === 'ch4'
  /** Molekülü her duruşta içine alan küre (cm) */
  const yaricap = (m: Molekul, ayrik: boolean) =>
    Math.max(...m.atomlar.map((a) => (ayrik ? v3(a.p).multiplyScalar(1.62) : v3(a.p)).add(t.set(0, ortala(m), 0)).length() * S + ATOM[a.e].r), ...(ayrik ? [] : m.ciftler.map(([i, y]) => v3(m.atomlar[i].p).multiplyScalar(S).addScaledVector(v3(y).normalize(), ATOM[m.atomlar[i].e].r + 2.4).length())))
  const cevreler = new Map<number, THREE.Vector3[]>()
  const cevre = (r: number, h = r) => {
    if (!cevreler.has(r)) cevreler.set(r, kose(-r, r, ORTA.y + h, -r * 0.4, r * 0.4, ORTA.y - h))
    return cevreler.get(r)!
  }
  let sonAdlar: Record<string, THREE.Vector3> = {}
  const orbitalMi = (b: Benzetim) => b.gorev === 'g4' && b.sinif === 12
  /** Simge, küreye bakan yönde yüzeyin hemen önünde durur */
  const simgeyiCevir = (g: THREE.Object3D, kamera: THREE.Camera) => {
    for (const s of g.children) {
      if (s.name !== 'simge') continue
      g.getWorldPosition(p)
      t.copy(kamera.position).sub(p).normalize()
      g.getWorldQuaternion(q)
      const r = (s.userData.r as number) ?? (((g.children[0] as THREE.Mesh).geometry as THREE.SphereGeometry).parameters.radius)
      s.position.copy(t.multiplyScalar(r * 1.01).applyQuaternion(q.invert()))
    }
  }
  return {
    grup: sahne,
    guncelle(b, { kamera }) {
      tutucu.quaternion.set(...b.durus)
      sonAdlar = {}
      const m = MOLEKULLER[b.molekul]
      for (const x of hazir.values()) x.grup.visible = false
      for (const x of orbitaller.values()) x.grup.visible = false
      const dunya = (v: THREE.Vector3) => v.applyQuaternion(tutucu.quaternion).add(ORTA)
      klorG.visible = false
      if (orbitalMi(b)) {
        let o = orbitaller.get(b.molekul)
        if (!o) {
          o = orbitalYap(m)
          orbitaller.set(b.molekul, o)
          tutucu.add(o.grup)
        }
        o.grup.visible = true
        const ayri = AYRIK * (1 - b.sigma)
        for (const u of o.uclar) {
          u.g.position.set(u.s * (o.uz / 2 + ayri), 0, 0)
          u.g.rotation.x = u.s > 0 ? (b.cevirme * Math.PI) / 180 : 0
          u.ham.visible = b.hibrit === null
          u.hibrit.visible = u.atomlar.visible = u.pler.visible = b.hibrit !== null
          u.pler.visible &&= b.pi < 0.98
          for (const l of u.pler.children) for (const x of l.children) ((x as THREE.Mesh).material as THREE.MeshPhysicalMaterial).opacity = 0.66 * (1 - b.pi)
        }
        o.sigma.visible = b.sigma > 0.6
        ;(o.sigma.material as THREE.MeshPhysicalMaterial).opacity = Math.max(0, (b.sigma - 0.6) / 0.4) * 0.62
        o.pi.visible = b.pi > 0.02
        for (const x of o.pi.children) ((x as THREE.Mesh).material as THREE.MeshPhysicalMaterial).opacity = 0.66 * b.pi
        o.grup.updateWorldMatrix(true, true)
        for (const u of o.uclar) {
          simgeyiCevir(u.g, kamera)
          for (const h of u.atomlar.children) h.children[2].position.copy(t.copy(kamera.position).sub(h.getWorldPosition(p)).normalize().multiplyScalar(0.5).applyQuaternion(h.getWorldQuaternion(q).invert()))
        }
        // Adlar karbonların ve bağın üstünde veya altında durur; model dönünce orbitallerin üstüne binmez
        const ad = (x: number, y: number) => dunya(new THREE.Vector3(x, 0, 0)).add(t.set(0, y, 0))
        const x = o.uz / 2 + ayri
        if (b.hibrit === null) {
          sonAdlar['üç 2p orbitali'] = ad(-x, 4.5)
          sonAdlar['ortada 2s'] = ad(-x, -4.5)
        } else if (b.sigma < 0.6) sonAdlar[`${b.hibritAdi} orbitalleri (sarı)`] = ad(-x, b.kalanP ? -4.5 : 5)
        if (b.hibrit !== null && b.kalanP && b.pi < 0.5) sonAdlar[b.kalanP > 1 ? 'p orbitalleri' : 'p orbitali (pembe)'] = ad(x, 4.5)
        if (b.sigma > 0.9) sonAdlar['σ bağı (sarı)'] = ad(0, b.kalanP ? -4.4 : 2)
        if (b.pi > 0.9) sonAdlar[b.kalanP > 1 ? 'π bağları (pembe, yeşil)' : 'π bağı (pembe)'] = ad(0, 4)
        return
      }
      let k = hazir.get(b.molekul)
      if (!k) {
        k = molekulYap(m)
        k.grup.position.y = ortala(m) * S
        hazir.set(b.molekul, k)
        tutucu.add(k.grup)
      }
      k.grup.visible = true
      // Lewis yapısı kurulana kadar atomlar ayrı durur
      const f = 1 + 0.62 * (1 - b.birlesme) ** 2
      k.atomlar.forEach((g, i) => g.position.copy(v3(m.atomlar[i].p)).multiplyScalar(S * f))
      for (const g of k.baglar) g.visible = b.birlesme > 0.97
      k.ciftler.visible = b.cift && b.birlesme === 1
      if (k.aci) k.aci.visible = b.aci
      k.grup.updateWorldMatrix(true, true)
      klorG.visible = klorVar(b)
      if (klorG.visible) simgeyiCevir(klorG, kamera)
      for (const g of k.atomlar) simgeyiCevir(g, kamera)
      if (b.aci && k.aci) sonAdlar[aciYaz(bagAcisi(m))] = dunya(k.aciYeri.clone())
    },
    kadraj: (b) => ({
      n: klorVar(b) ? cevre(9.4, 5.6) : orbitalMi(b) ? (b.sigma > 0.6 ? cevre(7.3, 5.6) : cevre(9, 5.7)) : cevre(yaricap(MOLEKULLER[b.molekul], !b.bagli) + 0.3),
      egim: 0.1,
    }),
    adlar: () => sonAdlar,
  }
}
