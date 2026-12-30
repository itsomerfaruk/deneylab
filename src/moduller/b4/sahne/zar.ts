import * as THREE from 'three'
import { rastgele, tuval, YAZI } from '@/sahne3b/dokular'
import { kose } from '@/sahne3b/parca'
import type { Duzen, Ortam } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { GECIS, enerjiIster, type MaddeId } from '../fizik'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
/** Birim temsilîdir. Zarın iki katı ±KAT yüksekliğindedir; ön kenarı kesiktir, içi görünür. */
const [KAT, ON, ARKA, EN] = [2.3, 1.2, -9.6, 23]
/** Kesecik: yarıçapı ve ağzının düz zardaki yarıçapı (alanlar eşit) */
const RK = 5.2
const RB = RK * 2
const KESE = V(2.5, 0, 0)
const YER = { kanal: -14, tasiyici: -7, pompa: 8 }
const arada = (x: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

function zarOrtami(): Ortam {
  const kok = new THREE.Group()
  const ana = new THREE.DirectionalLight('#fff4e8', 2.6)
  ana.position.set(-30, 60, 60)
  const alt = new THREE.DirectionalLight('#ffd7c2', 0.8)
  alt.position.set(20, -40, 50)
  kok.add(ana, alt)
  return { kok, cevreGucu: 0.75, arka: tuval(64, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#10345c')
    g.addColorStop(0.45, '#2a6c96')
    g.addColorStop(0.55, '#7a4a52')
    g.addColorStop(1, '#34182b')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  }) }
}

/** Yumrulu protein gövdesi */
function protein(renk: string, r: number, boy: number, tohum: number) {
  const g = new THREE.IcosahedronGeometry(1, 5)
  const p = g.attributes.position as THREE.BufferAttribute
  const k = rastgele(tohum)
  const [a, b, c] = [k() * 6, k() * 6, k() * 6]
  const v = V()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const d = 1 + 0.13 * Math.sin(v.x * 5 + a) * Math.sin(v.y * 6 + b) + 0.1 * Math.sin(v.z * 7 + c + v.y * 3)
    // Uçları küt silindire yakın
    const y = Math.sign(v.y) * Math.abs(v.y) ** 0.7
    p.setXYZ(i, v.x * d * r, y * boy, v.z * d * r)
  }
  g.computeVertexNormals()
  return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.35 }))
}
const kure = (r: number, renk: string, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.3, clearcoat: 0.7 }))
  m.position.set(x, y, z)
  return m
}
const yaziliKure = (r: number, renk: string, yazi: string) => {
  const g = new THREE.Group()
  g.add(kure(r, renk))
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: true, map: tuval(128, 128, (c) => {
    c.font = `800 74px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineWidth = 12
    c.strokeStyle = 'rgba(8,15,35,.85)'
    c.strokeText(yazi, 64, 68)
    c.fillStyle = '#fff'
    c.fillText(yazi, 64, 68)
  }) }))
  s.scale.setScalar(r * 2)
  s.position.z = r * 1.05
  g.add(s)
  return g
}
const [O, C, H] = ['#e0383c', '#444d5a', '#f5f7fa']
const TEMEL: Record<Exclude<MaddeId, 'salgi' | 'bakteri'> | 'cozunen', () => THREE.Object3D> = {
  oksijen: () => new THREE.Group().add(kure(0.44, O, -0.3), kure(0.44, O, 0.3)),
  karbondioksit: () => new THREE.Group().add(kure(0.42, C), kure(0.4, O, -0.58), kure(0.4, O, 0.58)),
  su: () => new THREE.Group().add(kure(0.36, O), kure(0.23, H, -0.3, -0.22), kure(0.23, H, 0.3, -0.22)),
  glikoz: () => {
    const g = new THREE.Group()
    for (let i = 0; i < 6; i++) g.add(kure(0.36, i ? C : O, Math.cos((i / 6) * 6.283) * 0.62, Math.sin((i / 6) * 6.283) * 0.62, i % 2 ? 0.14 : -0.14), kure(0.2, i % 2 ? O : H, Math.cos((i / 6) * 6.283) * 1.05, Math.sin((i / 6) * 6.283) * 1.05, i % 2 ? 0.3 : -0.3))
    return g
  },
  sodyum: () => yaziliKure(0.56, '#8b5cf6', 'Na⁺'),
  potasyum: () => yaziliKure(0.66, '#16a34a', 'K⁺'),
  cozunen: () => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72), new THREE.MeshPhysicalMaterial({ color: '#f59e0b', roughness: 0.4, clearcoat: 0.4, flatShading: true }))
    return new THREE.Group().add(m)
  },
}
/** Dışarıda ve içeride duran taneciklerin sayısı: çok ve az olan yanlar tablodaki gibidir */
const DURAN: Record<MaddeId, [number, number]> = { oksijen: [16, 6], karbondioksit: [6, 16], su: [20, 12], glikoz: [12, 4], sodyum: [14, 3], potasyum: [3, 14], salgi: [0, 0], bakteri: [0, 0] }
/** Geçiş yeri */
const KAPI: Partial<Record<MaddeId, number>> = { glikoz: YER.tasiyici, sodyum: YER.pompa, potasyum: YER.pompa }

/** Görev 2: hücre zarının yakın görünüşü. Üst yan hücrenin dışı, alt yan içidir. */
export function zarDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const r = rastgele(77)
  // Fosfolipitler: altıgen dizilir, proteinlerin yeri boş kalır
  const lipit: { x: number; z: number; d: number; e: number }[] = []
  /** Kesecikli geçişlerde proteinler çizilmez; onların yeri de lipitle doludur */
  const dolgu: typeof lipit = []
  for (let k = 0, z = ON - 0.5; z > ARKA; z -= 0.92, k++)
    for (let x = -EN + (k % 2) * 0.53; x < EN; x += 1.06) {
      const px = x + (r() - 0.5) * 0.16
      const pz = z + (r() - 0.5) * 0.16
      const bos = Object.values(YER).some((y, i) => Math.hypot(px - y, pz + 0.6) < [2.3, 2.9, 3.2][i])
      ;(bos ? dolgu : lipit).push({ x: px, z: pz, d: (r() - 0.5) * 0.3, e: r() * 6 })
    }
  const tam = [...lipit, ...dolgu]
  const N = tam.length * 2
  const basM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.36, clearcoat: 0.6 })
  const bas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.53, 2), basM, N)
  const kuyruk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.085, 1.75, 6, 3), new THREE.MeshStandardMaterial({ color: '#f3dca6', roughness: 0.6 }), N * 2)
  // Kopmuş kesecik kendi lipitleriyle çizilir
  const KN = 330
  const keseBas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.53, 2), basM, KN * 2)
  const keseKuy = new THREE.InstancedMesh(kuyruk.geometry, kuyruk.material, KN * 4)
  const [dis, ic] = [new THREE.Color('#e8745f'), new THREE.Color('#e79a5e')]
  for (let i = 0; i < N; i++) bas.setColorAt(i, i % 2 ? ic : dis)
  for (let i = 0; i < KN * 2; i++) keseBas.setColorAt(i, i % 2 ? ic : dis)
  for (const m of [bas, kuyruk, keseBas, keseKuy]) {
    m.frustumCulled = false
    grup.add(m)
  }
  const [m4, q, bir, p, n, yan, uc] = [new THREE.Matrix4(), new THREE.Quaternion(), V(1, 1, 1), V(), V(), V(), V()]
  const yukari = V(0, 1, 0)
  const sifir = V(0, 0, 0)
  /** Bir lipit çiftini yerine koyar: orta nokta p, zarın dışa bakan yönü n */
  const koy = (b: THREE.InstancedMesh, k: THREE.InstancedMesh, i: number, gorunur: boolean, e: number) => {
    q.setFromUnitVectors(yukari, n)
    yan.set(1, 0, 0).applyQuaternion(q)
    for (const s of [1, -1]) {
      const j = i * 2 + (s > 0 ? 0 : 1)
      b.setMatrixAt(j, m4.compose(uc.copy(p).addScaledVector(n, s * KAT), q, gorunur ? bir : sifir))
      for (const y of [1, -1]) k.setMatrixAt(j * 2 + (y > 0 ? 0 : 1), m4.compose(uc.copy(p).addScaledVector(n, s * 1.02).addScaledVector(yan, y * 0.2 + 0.05 * Math.sin(e)), q, gorunur ? bir : sifir))
    }
  }
  let son = ''
  /** cep 0: düz zar, 1: ağzı kapanmak üzere olan kesecik */
  const zariKur = (cep: number, dolu: boolean) => {
    if (`${cep}/${dolu}` === son) return
    son = `${cep}/${dolu}`
    const ro = cep > 0.001 ? RK / cep ** 0.8 : 1e5
    const psiB = Math.acos(Math.max(-1, 1 - (RB * RB) / (2 * ro * ro)))
    const agiz = ro * Math.sin(psiB)
    const der = ro * (1 - Math.cos(psiB))
    const L = 6
    tam.forEach((l, i) => {
      const [dx, dz] = [l.x - KESE.x, l.z - KESE.z]
      const R = Math.hypot(dx, dz) || 1e-4
      if (cep <= 0.001 || R > RB + L) {
        p.set(l.x, l.d, l.z)
        n.set(0, 1, 0)
      } else if (R > RB) {
        const y = agiz + (R - RB) * ((RB + L - agiz) / L)
        p.set(KESE.x + (dx / R) * y, l.d, KESE.z + (dz / R) * y)
        // Ağızdan düz zara yumuşak dönüş
        const e = (1 - (R - RB) / L) ** 3 * Math.min(1.2, psiB * 0.45)
        n.set(-(dx / R) * Math.sin(e), Math.cos(e), -(dz / R) * Math.sin(e))
      } else {
        const psi = Math.acos(Math.max(-1, 1 - (R * R) / (2 * ro * ro)))
        p.set(KESE.x + (dx / R) * ro * Math.sin(psi), ro * (1 - Math.cos(psi)) - der, KESE.z + (dz / R) * ro * Math.sin(psi))
        n.set(-(dx / R) * Math.sin(psi), Math.cos(psi), -(dz / R) * Math.sin(psi))
      }
      koy(bas, kuyruk, i, p.z <= ON && (dolu || i < lipit.length), l.e)
    })
    bas.instanceMatrix.needsUpdate = kuyruk.instanceMatrix.needsUpdate = true
  }
  const keseKur = (c: THREE.Vector3 | null) => {
    keseBas.visible = keseKuy.visible = !!c
    if (!c) return
    for (let i = 0; i < KN; i++) {
      const y = 1 - ((i + 0.5) / KN) * 2
      const a = i * 2.39996
      n.set(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y))
      p.copy(c).addScaledVector(n, RK)
      n.negate()
      koy(keseBas, keseKuy, i, p.z <= ON, i)
    }
    keseBas.instanceMatrix.needsUpdate = keseKuy.instanceMatrix.needsUpdate = true
  }

  // Proteinler: önleri açıktır, içlerinden geçen görünür
  const kanal = new THREE.Group()
  for (const [x, z, k] of [[-1.25, -0.5, 1], [1.25, -0.5, 2], [0, -1.7, 3]] as const) {
    const m = protein('#5b7fd6', 0.95, 3.5, 40 + k)
    m.position.set(x, 0, z)
    kanal.add(m)
  }
  kanal.position.set(YER.kanal, 0, -0.4)
  const tas = new THREE.Group()
  const yarim = [-1, 1].map((s) => {
    const g = new THREE.Group()
    const m = protein('#3f9d6b', 1.25, 3.7, 50 + s)
    m.position.set(s * 1.55, 0, 0)
    g.add(m)
    tas.add(g)
    return g
  })
  const arkaT = protein('#357f58', 1.3, 3.5, 57)
  arkaT.position.z = -2
  tas.add(arkaT)
  tas.position.set(YER.tasiyici, 0, -0.6)
  const pompa = new THREE.Group()
  const pYarim = [-1, 1].map((s) => {
    const g = new THREE.Group()
    const m = protein('#d9822b', 1.35, 3.9, 60 + s)
    m.position.set(s * 1.6, 0, 0)
    g.add(m)
    pompa.add(g)
    return g
  })
  const govde = protein('#c46f1d', 2, 2, 66)
  govde.position.set(0, -4.6, -1.2)
  const arkaP = protein('#b86618', 1.4, 3.7, 67)
  arkaP.position.z = -2.1
  pompa.add(govde, arkaP)
  pompa.position.set(YER.pompa, 0, -0.6)
  grup.add(kanal, tas, pompa)
  // Hücrenin harcadığı enerji: pompaya bağlanan ATP
  const atp = new THREE.Group()
  const isilti = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.55, depthWrite: false }))
  const atpYazi = yaziliKure(0.8, '#eab308', 'ATP')
  atp.add(atpYazi, isilti)
  grup.add(atp)

  // Tanecikler: her madde için bir kez hazırlanır
  const kume = new Map<string, THREE.Object3D[]>()
  const al = (ad: keyof typeof TEMEL, adet: number) => {
    let l = kume.get(ad)
    if (!l) kume.set(ad, (l = []))
    while (l.length < adet) {
      const o = TEMEL[ad]()
      grup.add(o)
      l.push(o)
    }
    l.forEach((o, i) => (o.visible = i < adet))
    return l
  }
  const bakteri = new THREE.Group()
  {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(1.05, 1.7, 10, 28), new THREE.MeshPhysicalMaterial({ color: '#6fae4a', roughness: 0.5, clearcoat: 0.4 }))
    m.rotation.z = 1.2
    bakteri.add(m)
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.28
      const t = r() * 3.4 - 1.7
      const k = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.75, 5), new THREE.MeshStandardMaterial({ color: '#4d8a30' }))
      const d = V(Math.cos(a), 0, Math.sin(a))
      const u = V(0, t, 0).addScaledVector(d, Math.abs(t) > 0.85 ? 0.9 : 1.2)
      if (Math.abs(t) > 0.85) d.y = Math.sign(t) * 0.9
      k.position.copy(u)
      k.quaternion.setFromUnitVectors(yukari, d.normalize())
      m.add(k)
    }
    grup.add(bakteri)
  }
  const salgi = new THREE.Group()
  for (let i = 0; i < 9; i++) {
    const m = protein(['#c06ad0', '#a855c7', '#d58ade'][i % 3], 0.55, 0.5, 80 + i)
    m.userData.ev = V(Math.cos(i * 2.4) * (i ? 1.3 : 0), Math.sin(i * 1.7) * 1.2, Math.sin(i * 2.4) * (i ? 0.9 : 0))
    m.userData.git = V((r() - 0.5) * 13, 6 + r() * 5, -1 + r() * 2)
    salgi.add(m)
  }
  grup.add(salgi)
  const ok = new THREE.Group()
  const okM = new THREE.MeshBasicMaterial({ color: '#ffe066', depthTest: false, transparent: true })
  const govdeOk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 5, 16), okM)
  const ucOk = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.7, 24), okM)
  ucOk.position.y = 3.2
  ok.add(govdeOk, ucOk)
  ok.traverse((o) => (o.renderOrder = 30))
  grup.add(ok)

  /** Duran taneciğin çevresinde gezindiği yer */
  const gez = (i: number, t: number, ust: boolean, x0: number, hedef: THREE.Vector3) => {
    const k = (a: number) => { const s = Math.sin(i * 127.1 + a * 311.7) * 43758.5453; return s - Math.floor(s) }
    hedef.set(x0 + (k(1) - 0.5) * 19 + 1.1 * Math.sin(t * (0.7 + k(2)) + k(3) * 6), (ust ? 1 : -1) * (5.2 + k(4) * 6.4) + 0.8 * Math.sin(t * (0.8 + k(5)) + k(6) * 6), -5.5 + k(7) * 6.4 + 0.7 * Math.cos(t * (0.6 + k(8)) + k(9) * 6))
  }
  const SUR = 2.4
  const ortaX = (m: MaddeId | null) => (m === null ? 0 : m === 'salgi' || m === 'bakteri' ? KESE.x : m === 'su' ? YER.kanal + 5.4 : (KAPI[m] ?? -1))

  return {
    grup,
    ortam: zarOrtami(),
    guncelle(b) {
      const m = b.madde
      const t = b.gozlem
      const z = b.zaman
      const kese = m === 'salgi' || m === 'bakteri'
      // Keseciğin çevrimi: saniyedeki geçiş sayısından
      const h = kese ? Math.max(...GECIS[m].hiz) : 0
      const evre = kese && b.enerji ? (t * h) % 1 : 0
      bakteri.visible = m === 'bakteri'
      salgi.visible = m === 'salgi'
      let cep = 0
      let c: THREE.Vector3 | null = null
      if (m === 'bakteri') {
        // Zarın cebi bakteriyi sarar, kapanır, kesecik içeri iner. Sayaç, kesecik koptuğunda artar.
        cep = evre < 0.72 ? arada(evre, 0.12, 0.7) : 0
        const in_ = arada(evre, 0.74, 1)
        const dip = V(KESE.x, -RK - KAT * 0.4, KESE.z)
        if (evre >= 0.72) c = dip.clone().add(V(0, -7.5 * in_, 0))
        const ro = cep > 0.001 ? RK / cep ** 0.8 : 1e5
        const der = ro * (1 - Math.cos(Math.acos(Math.max(-1, 1 - (RB * RB) / (2 * ro * ro)))))
        bakteri.position.copy(c ?? V(KESE.x, Math.max(-RK, KAT + 1.6 + 4.6 * (1 - arada(evre, 0, 0.16)) - der * 0.98 + (cep > 0.5 ? 0 : 0)), KESE.z))
        if (!c) bakteri.position.y = 7.6 - (7.6 - KAT - 1.9) * arada(evre, 0, 0.14) - (der - (KAT - 0.2) * cep) * Math.min(1, der / 4)
        bakteri.position.y = c ? c.y : Math.max(-RK, bakteri.position.y)
        bakteri.rotation.y = 0.4 + z * 0.12
      } else if (m === 'salgi') {
        const cik = arada(evre, 0, 0.38)
        if (evre < 0.38) c = V(KESE.x, -RK - KAT * 0.4 - 7.5 * (1 - cik), KESE.z)
        else cep = 1 - arada(evre, 0.38, 0.86)
        if (!b.enerji) c = V(KESE.x, -RK - KAT * 0.4 - 7.5, KESE.z)
        const acil = arada(evre, 0.5, 1)
        for (const o of salgi.children) {
          const [e, g] = [o.userData.ev as THREE.Vector3, o.userData.git as THREE.Vector3]
          o.position.copy(c ?? V(KESE.x, -RK, KESE.z)).add(e)
          if (acil > 0) o.position.lerp(V(KESE.x + g.x, g.y, g.z), acil)
          o.rotation.y = z * 0.4 + e.x
        }
      }
      zariKur(Math.round(cep * 200) / 200, kese)
      kanal.visible = tas.visible = pompa.visible = !kese
      keseKur(c)

      for (const l of kume.values()) for (const o of l) o.visible = false
      const oka = kese || !m ? null : m
      ok.visible = false
      let acikT = 0
      let acikP = 0
      if (oka) {
        const [ust, alt] = DURAN[oka]
        const [gi, gd] = b.geciyor ? GECIS[oka].hiz : [0, 0]
        const olay: [number, number][] = []
        for (const [hiz, yon] of [[gi, -1], [gd, 1]] as const) {
          if (!hiz) continue
          for (let k = Math.max(0, Math.floor((t - SUR) * hiz) - 1); k <= (t + SUR) * hiz; k++) {
            const u = (t - (k + 1) / hiz) / SUR + 0.5
            if (u > 0 && u < 1) olay.push([u, yon * (k % 97) + yon * 0.001])
          }
        }
        const l = al(oka, ust + alt + olay.length)
        const x0 = ortaX(oka)
        // Üstünde yazı olan iyonlar dönmez
        const iyon = KAPI[oka] === YER.pompa
        for (let i = 0; i < ust + alt; i++) {
          gez(i, z, i < ust, x0, l[i].position)
          if (!iyon) l[i].rotation.set(z * 0.5 + i, z * 0.37 + i * 2, i)
        }
        olay.forEach(([u, kod], i) => {
          const o = l[ust + alt + i]
          const yon = Math.sign(kod)
          const no = Math.abs(Math.trunc(kod))
          const gy = KAPI[oka] ?? (oka === 'su' && no % 3 ? YER.kanal : x0 + (((no * 7.3 + (yon > 0 ? 4 : 0)) % 13) - 6.5))
          // Yaklaşır, zardan düz geçer, uzaklaşır
          const s = Math.abs(u - 0.5) * 2
          const yana = arada(s, 0.45, 1) * (((no * 5.1) % 9) - 4.5)
          o.position.set(gy + yana, yon * (u - 0.5) * 2 * 8.4, (KAPI[oka] || gy === YER.kanal ? -0.6 : -0.4) + arada(s, 0.5, 1) * 1.2)
          if (!iyon) o.rotation.set(z * 0.6, z * 0.5 + no, no)
          if (s < 0.5) {
            const k = (1 - s / 0.5) * Math.sign(u - 0.5) * yon
            if (oka === 'glikoz') acikT = k * 0.32 || acikT
            if (KAPI[oka] === YER.pompa) acikP = k * 0.32 || acikP
          }
        })
        if (oka === 'su') {
          // Zardan geçemeyen çözünmüş madde: içeride çok, dışarıda az
          const l2 = al('cozunen', 11)
          l2.forEach((o, i) => {
            gez(i + 60, z * 0.6, i < 2, x0, o.position)
            o.rotation.set(i, z * 0.3 + i, 0)
          })
        }
        if (!b.oynuyor && b.geciyor) {
          ok.visible = true
          const icer = gi > gd
          ok.position.set((KAPI[oka] ?? x0) + 3.2, icer ? 1 : -1, 2)
          ok.rotation.z = icer ? Math.PI : 0
        }
      } else if (kese && !b.oynuyor && b.enerji) {
        ok.visible = true
        ok.position.set(KESE.x + 9, m === 'bakteri' ? 1 : -1, 2)
        ok.rotation.z = m === 'bakteri' ? Math.PI : 0
      }
      // Taşıyıcı iki yana sırayla açılır
      yarim.forEach((g, i) => (g.rotation.z = (i ? 1 : -1) * (0.1 + acikT * 0.6)))
      pYarim.forEach((g, i) => (g.rotation.z = (i ? 1 : -1) * (0.08 + acikP * 0.55)))
      const calisir = !!m && enerjiIster(m) && b.enerji
      atp.visible = calisir
      atp.position.set(kese ? KESE.x + 8 : YER.pompa + 3.1, kese ? -7 : -6.4 + 0.4 * Math.sin(z * 2.2), 1.4)
      isilti.scale.setScalar(1.1 + 0.25 * Math.sin(z * 4))
    },
    kadraj(b, oran) {
      const x = ortaX(b.madde)
      const w = Math.min(16, 11.5 * Math.max(1, oran))
      return { n: kose(x - w * 0.9, x + w * 0.9, 11.4, ON, ON, -12.6), egim: 0.2 }
    },
    adlar(b) {
      const x = ortaX(b.madde)
      const l: Record<string, THREE.Vector3> = { 'Hücrenin dışı': V(x - 5.4, 9.8, ON), 'Hücrenin içi': V(x - 5.4, -11.4, ON) }
      if (b.madde === 'su') {
        l['Su kanalı'] = V(YER.kanal, 4.8, 0)
        l['Çözünmüş madde'] = V(x + 5.6, -11.4, ON)
      }
      if (b.madde === 'glikoz') l['Taşıyıcı protein'] = V(YER.tasiyici, 4.9, 0)
      if (b.madde === 'sodyum' || b.madde === 'potasyum') l['Taşıyıcı protein (pompa)'] = V(YER.pompa, 5.2, 0)
      if (b.madde === 'salgi') l['Kesecik'] = V(KESE.x + 6.5, -8.6, ON)
      return l
    },
  }
}
