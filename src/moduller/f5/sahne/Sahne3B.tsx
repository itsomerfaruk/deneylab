import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ORNEK_ML, type Benzetim } from '../benzetim'
import { BEHER, CISIMLER, TOPLAMA, boyu, kesit, type CisimId } from '../fizik'
import { BORU, DINAMO, TERAZI, boruYolu, destekYap, dinamometreYap, olcekYap, teraziYap } from './aletler'
import { SIVI_GORUNUM, beherGeometrisi, beherMalzemesi, inceCam, ortakDegerler, type BeherOlcu } from './beher'
import { KUTU_ORAN, cisimYap, kapakBoyu, kutuKutlesi } from './cisimler'
import { DUVAR_Z, camGolgesi, cevreYap, odaYap } from '@/sahne3b/ortam'
import { BIRAKILANLAR, MASADA } from '../masa'
import { golge } from '@/sahne3b/dokular'
import { okYap } from './oklar'

export type Kalite = 0 | 1 | 2
const KALITE = [
  { dpr: 1, adim: 10, golge: 1024, ornek: 0, genis: 512 },
  { dpr: 1.5, adim: 14, golge: 2048, ornek: 4, genis: 1024 },
  { dpr: 2, adim: 18, golge: 2048, ornek: 4, genis: 1400 },
] as const

// Katmanlar: 0 opak sahne, 1 sıvıya giren cisim ve ipi, 2 cam ile sıvı
const CISIM = 1
const CAM = 2
const IP = 8.7
const DONME = -0.6
const ASILI_DONME = -0.46

const katman = (o: THREE.Object3D, k: number) => o.traverse((x) => x.layers.set(k))

function kur(gl: THREE.WebGLRenderer, scene: THREE.Scene, kalite: Kalite) {
  const q = KALITE[kalite]
  const cevre = cevreYap(gl)
  scene.environment = cevre.yumusak
  scene.environmentIntensity = 0.72
  const ortak = ortakDegerler()
  ortak.uCevre.value = cevre.keskin
  ortak.uDuvarZ.value = DUVAR_Z
  const kok = new THREE.Group()

  const gunes = new THREE.DirectionalLight('#fff6e8', 2.3)
  gunes.position.set(-26, 52, 34)
  gunes.target.position.set(2, 10, -4)
  gunes.castShadow = true
  gunes.shadow.mapSize.set(q.golge, q.golge)
  Object.assign(gunes.shadow.camera, { left: -42, right: 42, top: 46, bottom: -26, near: 5, far: 140 })
  gunes.shadow.intensity = 0.62
  gunes.shadow.radius = 7
  gunes.shadow.blurSamples = 14
  gunes.shadow.bias = -0.0006
  gunes.shadow.normalBias = 0.06
  const dolgu = new THREE.DirectionalLight('#cfe0ff', 0.45)
  dolgu.position.set(40, 20, 30)
  for (const l of [gunes, dolgu]) l.layers.enableAll()
  kok.add(gunes, gunes.target, dolgu, odaYap())

  const buyukOlcu: BeherOlcu = { Ro: BEHER.disYaricap, Ri: BEHER.icYaricap, H: BEHER.boy, tb: BEHER.taban }
  const kucukOlcu: BeherOlcu = { Ro: TOPLAMA.disYaricap, Ri: TOPLAMA.icYaricap, H: TOPLAMA.boy, tb: TOPLAMA.taban }
  const beher = (o: BeherOlcu, yer: THREE.Vector3, gaga: number, ...olcek: [number, number, number, number]) => {
    const mal = beherMalzemesi(o, ortak, yer, q.adim)
    const m = new THREE.Mesh(beherGeometrisi(o, gaga), mal)
    const [enCok, aralik, yazili, aci] = olcek
    const yazi = olcekYap(o.Ro, o.Ri, o.tb, o.H, enCok, aralik, yazili, aci, 1.5)
    const g = new THREE.Group()
    g.add(m, yazi)
    g.position.copy(yer)
    katman(g, CAM)
    m.renderOrder = 4
    return { g, mal }
  }
  const ana = beher(buyukOlcu, new THREE.Vector3(0, 0, 0), Math.PI * 0.93, 900, 50, 100, 0.66)
  const toplama = beher(kucukOlcu, new THREE.Vector3(TERAZI.x, TERAZI.kefeY - 0.1, 0), Math.PI * 0.9, 140, 20, 40, 0.5)
  kok.add(ana.g, toplama.g)
  const anaGolge = camGolgesi(BEHER.disYaricap)
  kok.add(anaGolge)

  // Taşma borusu, içindeki sıvı ve akan ince su
  const yol = boruYolu()
  const boruCam = inceCam(ortak, { renk: '#f2fbff', kirilma: 0.5, yansima: 2.2, kenar: 1.7 })
  const boru = new THREE.Mesh(new THREE.TubeGeometry(yol, 40, BORU.r, 28), boruCam)
  const agiz = new THREE.Mesh(new THREE.TorusGeometry(BORU.r, 0.07, 10, 32), boruCam)
  agiz.position.copy(BORU.son)
  agiz.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), yol.getTangent(1))
  const kok2 = new THREE.Mesh(new THREE.TorusGeometry(BORU.r + 0.06, 0.13, 12, 32), boruCam)
  kok2.position.set(4.78, BORU.y, 0)
  kok2.rotation.y = Math.PI / 2
  const suCam = inceCam(ortak, { renk: '#cfe9f2', kirilma: 0.9, yansima: 1.9, kenar: 0.42 })
  const boruSu = new THREE.Mesh(new THREE.BufferGeometry(), suCam)
  const akan = new THREE.Mesh(new THREE.BufferGeometry(), suCam)
  const boruGrup = new THREE.Group()
  boruSu.renderOrder = akan.renderOrder = 5
  boru.renderOrder = agiz.renderOrder = kok2.renderOrder = 7
  // Borunun yalnızca parlak kenarları suyun önünde görünür
  boruCam.transparent = true
  boruCam.fragmentShader = boruCam.fragmentShader.replace('*uYansima,1.)', '*uYansima,mix(.95,.4,smoothstep(.12,.8,c)))')
  boruCam.depthWrite = false
  boruGrup.add(boru, agiz, kok2, boruSu, akan)
  katman(boruGrup, CAM)
  kok.add(boruGrup)

  const tupCam = inceCam(ortak, { renk: '#ffffff', kirilma: 0, yansima: 1.5 })
  tupCam.transparent = true
  tupCam.depthWrite = false
  tupCam.fragmentShader = tupCam.fragmentShader.replace('*uYansima,1.)', '*uYansima,mix(.75,.05,smoothstep(.12,.62,c)))')
  const dinamo = dinamometreYap(tupCam)
  const destek = destekYap()
  const terazi = teraziYap()
  dinamo.grup.traverse((o) => o.layers.set((o as THREE.Mesh).material === tupCam ? CAM : 0))
  const olc = new THREE.Group()
  olc.add(dinamo.grup, destek.grup)
  kok.add(olc, terazi.grup)

  const cisimler = {} as Record<CisimId, THREE.Group>
  const golgeler = {} as Record<string, THREE.Mesh>
  for (const id of Object.keys(CISIMLER) as CisimId[]) {
    const g = (cisimler[id] = cisimYap(id))
    g.visible = false
    kok.add(g)
    const m = MASADA[id]
    if (m) {
      const b = CISIMLER[id].bicim
      const cap = b.tur === 'prizma' ? b.en * 1.25 : b.yaricap * 2
      const gl2 = (golgeler[id] = golge(cap * 1.75, cap * 1.6, 0.62, 0.42))
      gl2.position.set(m[0], 0.03, m[1])
      kok.add(gl2)
    }
  }
  const ip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.9 }))
  katman(ip, CISIM)
  kok.add(ip)
  const oklar = okYap()
  katman(oklar.grup, CAM)
  kok.add(oklar.grup)
  scene.add(kok)

  const hedef = (ornek: number) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: ornek })
  const arka = hedef(q.ornek)
  const cis = hedef(q.ornek)
  const genis = hedef(0)
  genis.setSize(q.genis, Math.round(q.genis * 0.75))
  const nokta = new THREE.WebGLRenderTarget(1, 1)
  ortak.uArka.value = arka.texture
  ortak.uCisimler.value = cis.texture
  ortak.uGenis.value = genis.texture
  return { kok, ortak, ana, toplama, terazi, dinamo, destek, olc, cisimler, golgeler, oklar, ip, boruSu, akan, suCam, yol, boruGrup, anaGolge, hedefler: { arka, cis, genis, nokta }, q }
}
type Sahne = ReturnType<typeof kur>

const v1 = new THREE.Vector3()

/** Benzetimdeki sayıları modellere işler. */
function yerlestir(s: Sahne, b: Benzetim) {
  const olc = b.duzenek === 'olc'
  s.olc.visible = olc
  s.toplama.g.visible = olc || b.ornekSu
  const govde = CISIMLER[b.cisim].bicim
  const h = boyu(govde)
  for (const id of Object.keys(s.cisimler) as CisimId[]) {
    const g = s.cisimler[id]
    const secili = id === b.cisim
    const masada = !olc && BIRAKILANLAR.includes(id) && !(secili && b.yer !== 'masada')
    g.visible = masada || (secili && b.yer !== 'masada')
    if (s.golgeler[id]) s.golgeler[id].visible = masada
    if (!g.visible) continue
    const suda = secili && b.suda
    if (g.userData.k !== suda) {
      g.userData.k = suda
      katman(g, suda ? CISIM : 0)
    }
    if (masada) {
      const [x, z, d] = MASADA[id]!
      g.position.set(x, 0, z)
      g.rotation.y = d
    } else if (b.yer === 'elde') {
      g.position.set(b.elX, b.elY - h / 2, 6.6)
      g.rotation.y = 0.3
    } else if (b.yer === 'terazide') {
      g.position.set(TERAZI.x, TERAZI.kefeY - 0.1, 0)
      g.rotation.y = 0.35
    } else {
      g.position.set(0, BEHER.taban + b.y, 0)
      g.rotation.y = olc ? ASILI_DONME : DONME
    }
  }
  kutuKutlesi(s.cisimler['saydam-kutu'], b.cisim === 'saydam-kutu' ? b.kutle : 60)

  const g = SIVI_GORUNUM[b.sivi]
  const L = b.duzey
  const u = s.ana.mal.uniforms
  u.uL.value = BEHER.taban + L
  u.uTur.value = b.suda ? { prizma: 1, silindir: 2, kure: 3 }[govde.tur] : 0
  u.uCMerkez.value.set(0, BEHER.taban + b.y + h / 2, 0)
  if (govde.tur === 'prizma') u.uCYari.value.set(govde.en / 2, h / 2, govde.derinlik / 2)
  else u.uCYari.value.set(govde.yaricap * (govde.tur === 'silindir' ? KUTU_ORAN.kapak : 1), h / 2, 0)
  if (govde.tur === 'silindir') u.uGovde.value.set(govde.yaricap * KUTU_ORAN.govde, h / 2 - kapakBoyu(h))
  const d = olc ? ASILI_DONME : DONME
  u.uDonme.value.set(Math.cos(d), Math.sin(d))
  u.uIp.value = olc ? 1 : 0
  u.uDalga.value = b.dalga
  const t = s.toplama.mal.uniforms
  const toplanan = b.ornekSu ? ORNEK_ML : b.toplananMl
  const tL = toplanan / kesit(TOPLAMA.icYaricap)
  t.uL.value = toplanan > 0.05 ? TOPLAMA.taban + tL : -1
  t.uDalga.value = Math.min(0.05, b.akis * 0.0016)
  for (const x of [u, t]) {
    x.uN.value = g.n
    x.uEmme.value.fromArray(g.emme)
    x.uZaman.value = b.zaman
  }
  s.suCam.uniforms.uRenk.value.set(b.sivi === 'zeytinyagi' ? '#d9b93a' : '#cfe9f2')
  s.terazi.yaz(b.terazi)

  // Dinamometre: gövde yukarı kalkar, kanca cisimle birlikte kalır
  s.ip.visible = olc
  if (olc) {
    const ust = BEHER.taban + b.y + h + 0.5
    s.ip.scale.y = IP
    s.ip.position.set(0, ust + IP / 2 - 0.05, 0)
    const uzama = b.gosterge * DINAMO.cmN
    s.dinamo.grup.position.y = ust + IP + uzama
    s.dinamo.uzat(uzama)
    s.destek.kol.position.y = s.dinamo.grup.position.y + DINAMO.boy
  }

  s.oklar.goster(b)

  const q = b.havadaMl > 0.02 || b.akis > 0.02 ? Math.min(1, Math.sqrt(Math.max(b.akis, b.havadaMl * 4) / 55)) : 0
  s.boruSu.visible = s.akan.visible = q > 0
  s.boruGrup.visible = true
  if (q > 0) {
    const r = 0.1 + 0.2 * q
    s.boruSu.geometry.dispose()
    s.boruSu.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.35, 0.7, 1].map((x) => s.yol.getPoint(x, v1).clone().add(new THREE.Vector3(0, -(BORU.r - r - 0.04), 0)))), 24, r, 12)
    const p0 = BORU.son.clone().add(new THREE.Vector3(-0.1, -(BORU.r - r - 0.04), 0))
    const son = TERAZI.kefeY - 0.1 + TOPLAMA.taban + tL
    const vx = 14 + 26 * q
    const yol: THREE.Vector3[] = []
    const T = Math.sqrt((2 * Math.max(0.5, p0.y - son)) / 1000) * 0.92
    for (let i = 0; i <= 12; i++) {
      const z = (i / 12) * T
      yol.push(new THREE.Vector3(Math.min(p0.x + vx * z, TERAZI.x + 2.2), Math.max(son, p0.y - vx * 0.45 * z - 500 * z * z), Math.sin(i * 1.7 + b.zaman * 22) * 0.018 * i * 0.3))
    }
    s.akan.geometry.dispose()
    const boru = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(yol), 36, r, 12)
    // Hızlandıkça incelen akış
    const P = boru.attributes.position
    const ara = new THREE.CatmullRomCurve3(yol)
    for (let i = 0; i <= 36; i++) {
      ara.getPointAt(i / 36, v1)
      const k = 1 / Math.sqrt(1 + (i / 36) * 2.2) + Math.sin(i * 0.9 - b.zaman * 40) * 0.05
      for (let j = 0; j <= 12; j++) {
        const n = i * 13 + j
        P.setXYZ(n, v1.x + (P.getX(n) - v1.x) * k, v1.y + (P.getY(n) - v1.y) * k, v1.z + (P.getZ(n) - v1.z) * k)
      }
    }
    s.akan.geometry = boru
  }
}

interface Cerceve {
  sol: number
  sag: number
  alt: number
  ust: number
}
function cerceve(b: Benzetim, s: Sahne, dar: boolean): Cerceve {
  if (b.duzenek === 'birak') return dar ? { sol: -21, sag: 18.4, alt: -3.5, ust: 25 } : { sol: -21.5, sag: 19.5, alt: -2.8, ust: 21.5 }
  return { sol: dar ? -10 : -17.5, sag: 18.6, alt: -2.6, ust: s.destek.kol.position.y + 2.2 }
}

function Dongu({ b, kalite, kaliteDus, sabit, kare }: { b: Benzetim; kalite: Kalite; kaliteDus: () => void; sabit: boolean; kare: SahneOzellik['kare'] }) {
  const { gl, scene, camera, size, invalidate } = useThree()
  const [s, setS] = useState<Sahne | null>(null)
  const c = useRef<Cerceve | null>(null)
  const olcum = useRef({ n: 0, t: 0 })
  const genisKam = useMemo(() => new THREE.PerspectiveCamera(), [])

  useEffect(() => {
    const s = kur(gl, scene, kalite)
    setS(s)
    invalidate()
    return () => {
      setS(null)
      scene.remove(s.kok)
      s.kok.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        for (const x of [m.material ?? []].flat()) {
          for (const d of Object.values(x)) if (d instanceof THREE.Texture) d.dispose()
          x.dispose()
        }
      })
      for (const h of Object.values(s.hedefler)) h.dispose()
      s.ortak.uCevre.value?.dispose()
      scene.environment?.dispose()
    }
  }, [gl, kalite, scene, invalidate])

  useEffect(() => invalidate(), [s, invalidate])

  useFrame((_, dt) => {
    if (!s) return
    const hareketli = b.hareketli
    if (hareketli) b.ilerle(Math.min(dt, 0.1))
    yerlestir(s, b)

    // Kadraj: düzenek ekrana sığar; kol inip çıktıkça yumuşakça uyum sağlar
    const kam = camera as THREE.PerspectiveCamera
    const oran = size.width / size.height
    const h = cerceve(b, s, oran < 0.9)
    const e = c.current
    if (!e || !matchMedia('(prefers-reduced-motion: no-preference)').matches) c.current = h
    else for (const k of ['sol', 'sag', 'alt', 'ust'] as const) e[k] += (h[k] - e[k]) * Math.min(1, dt * 3.2)
    const f = c.current!
    const kayiyor = Math.abs(f.ust - h.ust) + Math.abs(f.sol - h.sol) + Math.abs(f.sag - h.sag) > 0.02
    kam.fov = 21
    kam.aspect = oran
    const yari = Math.tan((kam.fov * Math.PI) / 360)
    const uzak = Math.max((f.ust - f.alt) / 2 / yari, (f.sag - f.sol) / 2 / yari / oran) + 5
    const egim = 0.16
    const bosluk = Math.max(0, 2 * (uzak - 5) * yari - (f.ust - f.alt))
    v1.set((f.sol + f.sag) / 2, (f.ust + f.alt) / 2 + bosluk * 0.16, 0)
    kam.position.set(v1.x, v1.y + Math.sin(egim) * uzak, Math.cos(egim) * uzak)
    kam.lookAt(v1)
    kam.near = 10
    kam.far = 800
    kam.updateProjectionMatrix()
    kam.updateMatrixWorld()

    // Sahnenin üstündeki tutamaklar için: sahnedeki bir noktanın ekrandaki yeri
    kare((x, y, z) => {
      v1.set(x, y, z).project(kam)
      const sol = ((v1.x + 1) / 2) * size.width
      const ust = ((1 - v1.y) / 2) * size.height
      const cm = size.height / (2 * yari * (uzak - z))
      return { sol, ust, cm }
    })

    const { arka, cis, genis, nokta } = s.hedefler
    const dpr = gl.getPixelRatio()
    const [w, y] = [Math.round(size.width * dpr), Math.round(size.height * dpr)]
    if (arka.width !== w || arka.height !== y) {
      arka.setSize(w, y)
      cis.setSize(w, y)
    }
    genisKam.copy(kam)
    genisKam.fov = 2 * Math.atan(yari * 1.9) * (180 / Math.PI)
    genisKam.aspect = Math.max(oran, 1.3)
    genisKam.updateProjectionMatrix()
    genisKam.updateMatrixWorld()
    const o = s.ortak
    o.uKam.value.copy(kam.position)
    o.uVP.value.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)
    o.uGenisVP.value.multiplyMatrices(genisKam.projectionMatrix, genisKam.matrixWorldInverse)

    const zemin = scene.background
    scene.background = null
    gl.shadowMap.autoUpdate = false
    // 1. Gölge haritası (cisim de gölge yapar)
    gl.shadowMap.needsUpdate = true
    kam.layers.set(0)
    kam.layers.enable(CISIM)
    gl.setRenderTarget(nokta)
    gl.render(scene, kam)
    // 2. Camın arkasında görünenler
    gl.setClearColor('#2a56bd', 1)
    kam.layers.set(0)
    gl.setRenderTarget(arka)
    gl.render(scene, kam)
    genisKam.layers.set(0)
    gl.setRenderTarget(genis)
    gl.render(scene, genisKam)
    // 3. Yalnızca cisim ve ipi
    gl.setClearColor('#000000', 0)
    kam.layers.set(CISIM)
    gl.setRenderTarget(cis)
    gl.render(scene, kam)
    // 4. Hepsi
    gl.setClearColor('#2a56bd', 1)
    kam.layers.enableAll()
    gl.setRenderTarget(null)
    gl.render(scene, kam)
    scene.background = zemin

    if (hareketli || kayiyor) {
      invalidate()
      // Akıcı değilse kalite bir basamak düşer
      const m = olcum.current
      if (dt < 0.5) {
        m.n++
        m.t += dt
      }
      if (m.n >= 24) {
        if (m.t / m.n > 1 / 28 && !sabit && kalite > 0) kaliteDus()
        olcum.current = { n: 0, t: 0 }
      }
    } else olcum.current = { n: 0, t: 0 }
  }, 1)
  return null
}

export interface SahneOzellik {
  benzetim: Benzetim
  kalite: Kalite
  kaliteDus: () => void
  /** Kalite kendiliğinden değişmesin (görüntü denemeleri için) */
  sabit?: boolean
  /** Benzetim dışarıdan değiştirildiğinde sahneyi uyandıran işlev buraya yazılır */
  uyandir: { current: () => void }
  etiket: string
  /** Her çizimde çağrılır; sahne koordinatını (cm) piksele çeviren işlevi verir */
  kare: (yansit: Yansit) => void
}
export type Yansit = (x: number, y: number, z: number) => { sol: number; ust: number; cm: number }

function Uyandir({ uyandir }: { uyandir: SahneOzellik['uyandir'] }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    uyandir.current = () => invalidate()
  }, [uyandir, invalidate])
  return null
}

export default function Sahne3B({ benzetim, kalite, kaliteDus, sabit = false, uyandir, etiket, kare }: SahneOzellik) {
  return (
    <Canvas
      key={kalite}
      frameloop="demand"
      dpr={[1, KALITE[kalite].dpr]}
      shadows="variance"
      gl={{ antialias: kalite > 0, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.98 }}
      camera={{ position: [0, 20, 120], fov: 21 }}
      role="img"
      aria-label={etiket}
    >
      <Uyandir uyandir={uyandir} />
      <Dongu b={benzetim} kalite={kalite} kaliteDus={kaliteDus} sabit={sabit} kare={kare} />
    </Canvas>
  )
}
