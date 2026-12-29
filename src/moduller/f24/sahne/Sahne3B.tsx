import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { YAZI } from '@/sahne3b/dokular'
import { sigdir } from '@/sahne3b/kadraj'
import { masaMalzemesi } from '@/sahne3b/masa'
import { cevreYap, odaYap } from '@/sahne3b/ortam'
import type { Benzetim, Duzenek } from '../benzetim'
import { alanDuzeni, uretecDuzeni } from './duzenKutu'
import { rayDuzeni } from './duzenRay'
import { trafoDuzeni } from './duzenTrafo'
import { DUVAR, type Duzen, type Tutamak } from './ortak'

export type Kalite = 0 | 1 | 2
const KALITE = [
  { dpr: 1, golge: 1024 },
  { dpr: 1.5, golge: 2048 },
  { dpr: 2, golge: 4096 },
] as const
const KUR: Record<Duzenek, () => Duzen> = { alan: alanDuzeni, bobin: rayDuzeni, uretec: uretecDuzeni, trafo: trafoDuzeni }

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
  scene.add(kok)
  const duzenler = new Map<Duzenek, Duzen>()
  return {
    kok,
    /** Düzenek ilk açıldığında kurulur, sonra saklanır */
    duzen(ad: Duzenek) {
      let d = duzenler.get(ad)
      if (!d) {
        duzenler.set(ad, (d = KUR[ad]()))
        kok.add(d.grup)
      }
      for (const [x, y] of duzenler) y.grup.visible = x === ad
      return d
    },
  }
}
type Sahne = ReturnType<typeof kur>

/** Sahnedeki bir noktayı (cm) piksele çevirir */
export type Yansit = (p: THREE.Vector3) => { sol: number; ust: number; cm: number }
export interface SahneOzellik {
  benzetim: Benzetim
  kalite: Kalite
  kaliteDus: () => void
  /** Kalite kendiliğinden değişmesin (görüntü denemeleri için) */
  sabit?: boolean
  /** Benzetim dışarıdan değiştirildiğinde sahneyi uyandıran işlev buraya yazılır */
  uyandir: { current: () => void }
  etiket: string
  /** Her çizimde çağrılır; sahnenin üstündeki yazılar için */
  kare?: (yansit: Yansit, adlar: Record<string, THREE.Vector3>, tutamak: Tutamak | null) => void
}

const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const v = new THREE.Vector3()

function Dongu({ benzetim: b, kalite, kaliteDus, sabit, kare }: SahneOzellik) {
  const { gl, scene, camera, size, invalidate } = useThree()
  const [s, setS] = useState<Sahne | null>(null)
  const kam = useRef<{ p: THREE.Vector3; egim: number; duzenek: Duzenek } | null>(null)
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
    if (hareketli) b.ilerle(Math.min(dt, 0.1))
    // Az hareket isteyen öğrencide çerçeve gerçek hızda dönmez, durağan görünür
    if (b.donus === 'gercek' && azHareket()) b.aci = 0
    const d = s.duzen(b.duzenek)
    d.guncelle(b)

    const c = camera as THREE.PerspectiveCamera
    c.fov = 24
    c.aspect = size.width / size.height
    const tv = Math.tan((c.fov * Math.PI) / 360)
    const { n, egim } = d.kadraj(b)
    // Düzenek değişince kamera kaymaz, doğrudan yeni yerine geçer
    const e = kam.current?.duzenek === b.duzenek ? kam.current : null
    const yumusak = e && !azHareket() ? Math.min(1, dt * 4.5) : 1
    const eg = e ? e.egim + (egim - e.egim) * yumusak : egim
    c.quaternion.setFromAxisAngle(v.set(1, 0, 0), -eg)
    const hedef = sigdir(n, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -egim), tv * c.aspect * 0.96, tv * 0.94, b.altBosluk / size.height)
    const p = e ? e.p.lerp(hedef, yumusak) : hedef.clone()
    kam.current = { p, egim: eg, duzenek: b.duzenek }
    c.position.copy(p)
    c.near = 5
    c.far = 500
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    kare?.((q) => {
      v.copy(q).applyMatrix4(c.matrixWorldInverse)
      const uzak = -v.z
      v.applyMatrix4(c.projectionMatrix)
      return { sol: ((v.x + 1) / 2) * size.width, ust: ((1 - v.y) / 2) * size.height, cm: size.height / (2 * tv * uzak) }
    }, b.yakin ? {} : d.adlar(b), d.tutamak?.(b) ?? null)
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
