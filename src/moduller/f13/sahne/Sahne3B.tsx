import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { rastgele, tuval, YAZI } from '@/sahne3b/dokular'
import { cevreYap, odaYap } from '@/sahne3b/ortam'
import type { Benzetim } from '../benzetim'
import { YUVA_SAYISI, type Kurulum } from '../devre'
import type { DirencId } from '../fizik'
import { gucYap, metreYap } from './aletler'
import { Kablolar, Oklar } from './kablo'
import { direncYap, pillikYap } from './parcalar'
import { BEKLEME, DUVAR, GUC, METRE, PIL_BEKLEME, metreMatrisi, pilYeri, yollar, yuvaYeri } from './yerlesim'

export type Kalite = 0 | 1 | 2
const KALITE = [
  { dpr: 1, golge: 1024 },
  { dpr: 1.5, golge: 2048 },
  { dpr: 2, golge: 4096 },
] as const
const DIRENC_SIRA: DirencId[] = ['r10a', 'r10b', 'r20', 'r30']

/** Kayın kaplama laboratuvar masası */
function masaMalzemesi() {
  const r = rastgele(41)
  const d = tuval(2048, 1024, (c, w, h) => {
    c.fillStyle = '#d3b48c'
    c.fillRect(0, 0, w, h)
    // Geniş, yumuşak ton farkları
    for (let i = 0; i < 26; i++) {
      const y = r() * h
      const g = c.createLinearGradient(0, y - 70, 0, y + 70)
      const k = r() > 0.5 ? '176,136,92' : '232,205,168'
      g.addColorStop(0, `rgba(${k},0)`)
      g.addColorStop(0.5, `rgba(${k},.28)`)
      g.addColorStop(1, `rgba(${k},0)`)
      c.fillStyle = g
      c.fillRect(0, y - 70, w, 140)
    }
    // Damarlar ve kayına özgü kısa koyu çizgiler
    for (let i = 0; i < 260; i++) {
      const y = r() * h
      c.strokeStyle = `rgba(140,98,58,${0.05 + r() * 0.12})`
      c.lineWidth = 0.6 + r() * 1.6
      c.beginPath()
      c.moveTo(0, y)
      const a = (r() - 0.5) * 22
      c.bezierCurveTo(w * 0.3, y + a, w * 0.7, y - a, w, y)
      c.stroke()
    }
    for (let i = 0; i < 5200; i++) {
      c.fillStyle = `rgba(120,78,44,${0.12 + r() * 0.24})`
      c.fillRect(r() * w, r() * h, 6 + r() * 20, 1.4)
    }
  })
  d.wrapS = d.wrapT = THREE.RepeatWrapping
  d.repeat.set(7, 5.6)
  d.anisotropy = 16
  return new THREE.MeshPhysicalMaterial({ map: d, roughness: 0.52, clearcoat: 0.28, clearcoatRoughness: 0.32, envMapIntensity: 0.72 })
}

function kur(gl: THREE.WebGLRenderer, scene: THREE.Scene, kalite: Kalite) {
  const cevre = cevreYap(gl)
  cevre.keskin.dispose()
  scene.environment = cevre.yumusak
  scene.environmentIntensity = 0.7
  scene.background = new THREE.Color('#2a56bd')
  const kok = new THREE.Group()
  const gunes = new THREE.DirectionalLight('#fff4e4', 2.5)
  gunes.position.set(-30, 58, 34)
  gunes.target.position.set(-2, 0, 2)
  gunes.castShadow = true
  gunes.shadow.mapSize.setScalar(KALITE[kalite].golge)
  Object.assign(gunes.shadow.camera, { left: -44, right: 44, top: 36, bottom: -34, near: 5, far: 150 })
  gunes.shadow.radius = 5
  gunes.shadow.blurSamples = 14
  gunes.shadow.intensity = 0.72
  gunes.shadow.bias = -0.0004
  gunes.shadow.normalBias = 0.05
  const dolgu = new THREE.DirectionalLight('#cfe0ff', 0.5)
  dolgu.position.set(40, 26, 34)
  kok.add(gunes, gunes.target, dolgu, odaYap(DUVAR, masaMalzemesi()))

  const guc = gucYap()
  const amper = metreYap('A')
  const volt = metreYap('V')
  const direncler = {} as Record<DirencId, THREE.Group>
  for (const id of DIRENC_SIRA) kok.add((direncler[id] = direncYap(id)))
  const pillik = [pillikYap(), pillikYap()]
  const kablolar = new Kablolar()
  const oklar = new Oklar()
  kok.add(guc.grup, amper.grup, volt.grup, ...pillik.map((p) => p.grup), kablolar.grup, oklar.grup)
  scene.add(kok)
  return { kok, guc, amper, volt, direncler, pillik, kablolar, oklar, son: null as Kurulum | null, okAnahtar: '', yol: new Map<THREE.Object3D, { p0: THREE.Vector3; p1: THREE.Vector3; r0: number; r1: number }>() }
}
type Sahne = ReturnType<typeof kur>

const v = new THREE.Vector3()
function yerlestir(s: Sahne, b: Benzetim) {
  const k = b.kurulum
  const gucle = k.uretec.tur === 'guc'
  const ilk = !s.son
  if (s.son !== k) {
    s.son = k
    s.guc.grup.visible = gucle
    s.amper.yerlestir(gucle)
    s.volt.yerlestir(gucle)
    const hedefle = (o: THREE.Object3D, yer: [number, number] | null, r1 = 0) => {
      const gorunuyordu = o.visible && !ilk
      o.visible = !!yer
      if (!yer) return
      const p1 = new THREE.Vector3(yer[0], 0, yer[1])
      s.yol.set(o, { p0: gorunuyordu ? o.position.clone() : p1.clone().setY(ilk ? 0 : 12), p1, r0: gorunuyordu ? o.rotation.y : r1, r1 })
    }
    for (const id of DIRENC_SIRA) {
      const i = k.yuvalar.slice(0, YUVA_SAYISI[k.duzen]).indexOf(id)
      hedefle(s.direncler[id], i >= 0 ? yuvaYeri(k, i) : b.masada.includes(id) ? BEKLEME[id] : null)
    }
    s.pillik.forEach(({ grup, pil }, i) => {
      const bag = k.uretec.tur === 'pil' ? k.uretec.bag : null
      hedefle(grup, bag && (pilYeri(bag, i) ?? PIL_BEKLEME))
      const ters = i === 1 && !!bag?.endsWith('ters')
      s.yol.set(pil, { p0: pil.position.clone(), p1: pil.position.clone().setX(ters ? 0.08 : -0.08).setY(1.28), r0: ilk ? (ters ? Math.PI : 0) : pil.rotation.y, r1: ters ? Math.PI : 0 })
    })
    s.kablolar.hedefle(yollar(k))
    if (ilk) b.gecis = 1
  }
  const t = b.gecis
  const e = t * t * (3 - 2 * t)
  for (const [o, y] of s.yol) {
    o.position.lerpVectors(y.p0, y.p1, e)
    o.position.y += Math.sin(Math.PI * t) * Math.min(3.4, y.p0.distanceTo(y.p1) * 0.5 + Math.abs(y.r1 - y.r0))
    o.rotation.y = y.r0 + (y.r1 - y.r0) * e
  }
  if (b.elde) {
    const { ad, x, z } = b.elde
    const o = ad === 'pil' ? s.pillik[1].grup : s.direncler[ad]
    o.position.set(x, 2.6, z)
  }
  s.kablolar.ciz(t)

  s.amper.yaz(b.ampermetre)
  s.volt.yaz(b.voltmetre)
  if (k.uretec.tur === 'guc') {
    const acik = b.gucAcik
    s.guc.yaz(b.durum.asiriAkim && !b.tasiniyor ? 0 : k.uretec.volt, acik ? b.durum.anaKol : 0, acik, b.durum.asiriAkim && !b.tasiniyor, k.uretec.volt)
  }

  s.oklar.grup.visible = b.oklar && !b.tasiniyor && !b.bitti
  if (s.oklar.grup.visible) {
    const anahtar = JSON.stringify(k)
    if (anahtar !== s.okAnahtar) {
      s.okAnahtar = anahtar
      s.oklar.temizle()
      for (const { simdi, yol } of s.kablolar.hepsi.values()) {
        const I = b.durum.kablo[yol.ad]
        if (Math.abs(I) < 0.0005) continue
        const uz = simdi.reduce((x, p, i) => x + (i ? p.distanceTo(simdi[i - 1]) : 0), 0)
        if (uz < 7 && !/paralel|onceTek|yolIki/.test(k.duzen)) continue
        for (const o of uz > 26 ? [0.4, 0.72] : [uz > 12 ? 0.42 : 0.5]) {
          const i = Math.round(o * (simdi.length - 1))
          v.copy(simdi[Math.min(i + 2, simdi.length - 1)]).sub(simdi[i - 2]).multiplyScalar(Math.sign(I))
          s.oklar.ekle(simdi[i].clone().setY(simdi[i].y + 0.6), v, Math.abs(I), uz < 12 ? 2.4 : 3.4)
        }
      }
      b.durum.direncler.forEach((d, i) => {
        if (d.akim < 0.0005) return
        const [x, z] = yuvaYeri(k, i)
        s.oklar.ekle(new THREE.Vector3(x, 3.6, z), v.set(-1, 0, 0), d.akim, 3.6)
      })
    }
  }
}

/**
 * Bütün noktaları kareye sığdıran kamera yeri: yönü verilir, uzaklığı ve kayması hesaplanır.
 * th, tv: yarı açıların tanjantı; alt: karenin altında yazı için boş kalan pay (0-1)
 */
function sigdir(noktalar: THREE.Vector3[], q: THREE.Quaternion, th: number, tv: number, alt: number) {
  const r = new THREE.Vector3(1, 0, 0).applyQuaternion(q)
  const u = new THREE.Vector3(0, 1, 0).applyQuaternion(q)
  const f = new THREE.Vector3(0, 0, -1).applyQuaternion(q)
  const eksen = (a: THREE.Vector3, ustT: number, altT: number) => {
    const ust = Math.max(...noktalar.map((p) => p.dot(a) - ustT * p.dot(f)))
    const dip = Math.min(...noktalar.map((p) => p.dot(a) + altT * p.dot(f)))
    return { der: (dip - ust) / (ustT + altT), kay: (c: number) => (ust + ustT * c + dip - altT * c) / 2 }
  }
  const h = eksen(r, th, th)
  const d = eksen(u, tv, tv * (1 - 2 * alt))
  const c = Math.min(h.der, d.der)
  return new THREE.Vector3().addScaledVector(r, h.kay(c)).addScaledVector(u, d.kay(c)).addScaledVector(f, c)
}

function kadraj(b: Benzetim) {
  const k = b.kurulum
  const n: THREE.Vector3[] = []
  const kutu = (x0: number, x1: number, y1: number, z0: number, z1: number) => {
    for (const x of [x0, x1]) for (const y of [0, y1]) for (const z of [z0, z1]) n.push(new THREE.Vector3(x, y, z))
  }
  const say = YUVA_SAYISI[k.duzen]
  const y = Array.from({ length: say }, (_, i) => yuvaYeri(k, i))
  if (b.yakin) {
    const X = y.map((p) => p[0])
    const Z = y.map((p) => p[1])
    kutu(Math.min(...X) - 4.6, Math.max(...X) + 4.6, 4.6, Math.min(...Z) - 2.6, Math.max(...Z) + 3)
    if (k.uretec.tur === 'pil') {
      const { bag } = k.uretec
      for (const p of [pilYeri(bag, 0), pilYeri(bag, 1)]) if (p) kutu(p[0] - 5.2, p[0] + 5.2, 4, p[1] - 2, p[1] + 2)
    }
    return { n, egim: 0.78 }
  }
  if (k.uretec.tur === 'guc') kutu(GUC.x - 5.6, GUC.x + 5.6, GUC.boy + 0.5, GUC.z - GUC.derinlik * 0.72, GUC.z)
  else {
    kutu(-24.4, -20, 3, 8, 16)
    if (!pilYeri(k.uretec.bag, 1)) kutu(16, 19.8, 2, 8, 21.6)
  }
  for (const h of ['A', 'V'] as const) {
    const m = metreMatrisi(h, k.uretec.tur === 'guc')
    for (const x of [-4.6, 4.6]) n.push(new THREE.Vector3(x, METRE.boy + 2, 0).applyMatrix4(m))
  }
  const on = Math.max(...y.map((p) => p[1]), ...b.masada.map((r) => BEKLEME[r][1]))
  kutu(-20, 14, 0, 6, Math.max(on + 2.6, 15))
  if (b.masada.length) kutu(16, 20.8, 2, 8, on + 2.4)
  return { n, egim: 0.6 }
}

/** Sahnedeki bir noktayı (cm) piksele çevirir */
export type Yansit = (x: number, y: number, z: number) => { sol: number; ust: number; cm: number }
/** Ekrandaki noktanın masadaki yerini (cm) bulur */
export type Isin = (sol: number, ust: number) => { x: number; z: number }
export interface SahneOzellik {
  benzetim: Benzetim
  kalite: Kalite
  kaliteDus: () => void
  /** Kalite kendiliğinden değişmesin (görüntü denemeleri için) */
  sabit?: boolean
  /** Benzetim dışarıdan değiştirildiğinde sahneyi uyandıran işlev buraya yazılır */
  uyandir: { current: () => void }
  etiket: string
  /** Her çizimde çağrılır; sahnenin üstündeki yazı ve tutamaklar için */
  kare?: (yansit: Yansit, isin: Isin) => void
}

const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Dongu({ benzetim: b, kalite, kaliteDus, sabit, kare }: SahneOzellik) {
  const { gl, scene, camera, size, invalidate } = useThree()
  const [s, setS] = useState<Sahne | null>(null)
  const kam = useRef<{ p: THREE.Vector3; egim: number } | null>(null)
  const olcum = useRef({ n: 0, t: 0 })

  useEffect(() => {
    let gecerli = true
    let s: Sahne | null = null
    // Aletlerin üstündeki yazılar sitenin yazı tipiyle çizilir; önce o yüklenir
    document.fonts.load(`700 40px ${YAZI}`, 'Ağİ+Ω').catch(() => {}).then(() => {
      if (!gecerli) return
      s = kur(gl, scene, kalite)
      setS(s)
    })
    return () => {
      gecerli = false
      setS(null)
      if (!s) return
      scene.remove(s.kok)
      s.kok.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        for (const x of [m.material ?? []].flat()) {
          for (const d of Object.values(x)) if (d instanceof THREE.Texture) d.dispose()
          x.dispose()
        }
      })
      scene.environment?.dispose()
    }
  }, [gl, kalite, scene])
  useEffect(() => invalidate(), [s, invalidate])

  useFrame((_, dt) => {
    if (!s) return
    const hareketli = b.hareketli
    if (hareketli) b.ilerle(azHareket() ? 9 : Math.min(dt, 0.1))
    yerlestir(s, b)

    const c = camera as THREE.PerspectiveCamera
    c.fov = 24
    c.aspect = size.width / size.height
    const tv = Math.tan((c.fov * Math.PI) / 360)
    const { n, egim } = kadraj(b)
    const e = kam.current
    const yumusak = e && !azHareket() ? Math.min(1, dt * 4.5) : 1
    const eg = e ? e.egim + (egim - e.egim) * yumusak : egim
    c.quaternion.setFromAxisAngle(v.set(1, 0, 0), -eg)
    const hedef = sigdir(n, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -egim), tv * c.aspect * 0.97, tv * 0.95, b.altBosluk / size.height)
    const p = e ? e.p.lerp(hedef, yumusak) : hedef
    kam.current = { p, egim: eg }
    c.position.copy(p)
    c.near = 5
    c.far = 500
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    kare?.((x, y, z) => {
      v.set(x, y, z).applyMatrix4(c.matrixWorldInverse)
      const uzak = -v.z
      v.applyMatrix4(c.projectionMatrix)
      return { sol: ((v.x + 1) / 2) * size.width, ust: ((1 - v.y) / 2) * size.height, cm: size.height / (2 * tv * uzak) }
    }, (sol, ust) => {
      v.set((sol / size.width) * 2 - 1, 1 - (ust / size.height) * 2, 0.5).unproject(c).sub(c.position)
      const t = (2.6 - c.position.y) / v.y
      return { x: c.position.x + v.x * t, z: c.position.z + v.z * t }
    })
    gl.render(scene, c)

    if (hareketli || p.distanceTo(hedef) > 0.03) {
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

function Uyandir({ uyandir }: { uyandir: SahneOzellik['uyandir'] }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    uyandir.current = () => invalidate()
  }, [uyandir, invalidate])
  return null
}

export default function Sahne3B(o: SahneOzellik) {
  return (
    <Canvas
      key={o.kalite}
      frameloop="demand"
      dpr={[1, KALITE[o.kalite].dpr]}
      shadows="variance"
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.98 }}
      camera={{ position: [0, 40, 80], fov: 24 }}
      role="img"
      aria-label={o.etiket}
    >
      <Uyandir uyandir={o.uyandir} />
      <Dongu {...o} />
    </Canvas>
  )
}
