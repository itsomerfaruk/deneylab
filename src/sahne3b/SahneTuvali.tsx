import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Kalite } from './cihaz'
import { YAZI } from './dokular'
import { sigdir } from './kadraj'
import { masaMalzemesi } from './masa'
import { cevreYap, odaYap } from './ortam'

/** Arka duvarın yeri (cm) */
const DUVAR = -40
/** Sahnenin çizdiği benzetimden beklediği bilgiler */
export interface CanliBenzetim {
  readonly hareketli: boolean
  ilerle: (dt: number) => void
  /** Sahnenin altında yazıya ayrılan yükseklik (piksel) */
  altBosluk: number
}
/** Elle sürüklenen parça: şimdiki yeri ve yolun iki ucu */
export interface Tutamak {
  yer: THREE.Vector3
  dis: THREE.Vector3
  ic: THREE.Vector3
}
export interface Gorus {
  /** Karenin eninin boyuna oranı */
  oran: number
  /** Son çizimde 1 cm'nin yaklaşık piksel karşılığı; ilk çizimde 0 */
  pxCm: number
  kamera: THREE.PerspectiveCamera
}
/** Laboratuvar odasının yerine geçen ortam: ışıklar, zemin ve arka plan */
export interface Ortam {
  kok: THREE.Object3D
  arka: THREE.Color | THREE.Texture
  /** Odanın yansıyan ışığının gücü */
  cevreGucu?: number
}
/** Masadaki bir düzenek */
export interface Duzen<B> {
  grup: THREE.Group
  guncelle: (b: B, g: Gorus) => void
  /** Kareye sığması gereken noktalar ve kameranın eğimi (radyan) */
  kadraj: (b: B, oran: number) => { n: THREE.Vector3[]; egim: number }
  /** Sahnenin üstünde yazan adlar ve yerleri */
  adlar: (b: B) => Record<string, THREE.Vector3>
  tutamak?: (b: B) => Tutamak
  /** Bu düzenek laboratuvarda değilse kendi ortamı (mikroskop, zarın yakını) */
  ortam?: Ortam
}
const KALITE = [
  { dpr: 1, golge: 1024 },
  { dpr: 1.5, golge: 2048 },
  { dpr: 2, golge: 4096 },
] as const

/** Derslerin ortak odası: güneş, dolgu ışığı, duvar ve masa */
function laboratuvar(kalite: Kalite) {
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
  return new THREE.Group().add(gunes, gunes.target, dolgu, odaYap(DUVAR, masaMalzemesi()))
}

function kur<B>(gl: THREE.WebGLRenderer, scene: THREE.Scene, kalite: Kalite, duzenYap: SahneOzellik<B>['duzenYap'], ortamYap?: (kalite: Kalite) => Ortam) {
  const cevre = cevreYap(gl)
  const kok = new THREE.Group()
  scene.environment = cevre.yumusak
  // Ortak ortam ilk gerektiğinde kurulur; kendi ortamı olan düzenek açılınca gizlenir
  let ana: Ortam | null = null
  const ortamlar = new Set<Ortam>()
  const ortamAc = (o?: Ortam) => {
    const x = o ?? (ana ??= ortamYap?.(kalite) ?? { kok: laboratuvar(kalite), arka: new THREE.Color('#2a56bd') })
    if (!ortamlar.has(x)) kok.add(x.kok)
    ortamlar.add(x)
    for (const y of ortamlar) y.kok.visible = y === x
    scene.environmentIntensity = x.cevreGucu ?? 0.7
    scene.background = x.arka
  }
  scene.add(kok)
  const duzenler = new Map<string, Duzen<B>>()
  return {
    kok,
    birak: () => cevre.keskin.dispose(),
    /** Düzenek ilk açıldığında kurulur, sonra saklanır */
    duzen(ad: string) {
      let d = duzenler.get(ad)
      if (!d) {
        duzenler.set(ad, (d = duzenYap(ad, cevre.keskin)))
        kok.add(d.grup)
      }
      for (const [x, y] of duzenler) y.grup.visible = x === ad
      ortamAc(d.ortam)
      return d
    },
  }
}
type Sahne<B> = ReturnType<typeof kur<B>>

/** Sahnedeki bir noktayı (cm) piksele çevirir */
export type Yansit = (p: THREE.Vector3) => { sol: number; ust: number; cm: number }
export interface SahneOzellik<B> {
  benzetim: B
  /** Masada o anda duran düzeneğin adı; verilmezse sahnede tek düzenek vardır */
  duzenAdi?: (b: B) => string
  /** Düzenek ilk gerektiğinde kurulur. keskin: camların yansıttığı oda görüntüsü */
  duzenYap: (ad: string, keskin: THREE.CubeTexture) => Duzen<B>
  /** Verilirse laboratuvar odası yerine kendi ortamı kurulur (gövde, orman, mikroskop) */
  ortamYap?: (kalite: Kalite) => Ortam
  /** Her çizimden hemen önce */
  oncesi?: (b: B, azHareket: boolean) => void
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

function Dongu<B extends CanliBenzetim>({ benzetim: b, duzenAdi, duzenYap, ortamYap, oncesi, kalite, kaliteDus, sabit, kare }: SahneOzellik<B>) {
  const { gl, scene, camera, size, invalidate } = useThree()
  const [s, setS] = useState<Sahne<B> | null>(null)
  const kam = useRef<{ p: THREE.Vector3; egim: number; pxCm: number; duzenek: string } | null>(null)
  const olcum = useRef({ n: 0, t: 0 })

  useEffect(() => {
    let gecerli = true
    let s: Sahne<B> | null = null
    // Aletlerin üstündeki yazılar sitenin yazı tipiyle çizilir; önce o yüklenir
    document.fonts.load(`700 40px ${YAZI}`, 'Ağİ+Ω').catch(() => {}).then(() => {
      if (!gecerli) return
      s = kur(gl, scene, kalite, duzenYap, ortamYap)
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
      s.birak()
      scene.environment?.dispose()
    }
  }, [gl, kalite, scene, duzenYap, ortamYap])
  useEffect(() => invalidate(), [s, invalidate])

  useFrame((_, dt) => {
    if (!s) return
    const hareketli = b.hareketli
    if (hareketli) b.ilerle(Math.min(dt, 0.1))
    oncesi?.(b, azHareket())
    const ad = duzenAdi?.(b) ?? ''
    const d = s.duzen(ad)
    const c = camera as THREE.PerspectiveCamera
    d.guncelle(b, { oran: size.width / size.height, pxCm: kam.current?.pxCm ?? 0, kamera: c })

    c.fov = 24
    c.aspect = size.width / size.height
    const tv = Math.tan((c.fov * Math.PI) / 360)
    const { n, egim } = d.kadraj(b, c.aspect)
    // Düzenek değişince kamera kaymaz, doğrudan yeni yerine geçer
    const e = kam.current?.duzenek === ad ? kam.current : null
    const yumusak = e && !azHareket() ? Math.min(1, dt * 4.5) : 1
    const eg = e ? e.egim + (egim - e.egim) * yumusak : egim
    c.quaternion.setFromAxisAngle(v.set(1, 0, 0), -eg)
    const hedef = sigdir(n, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -egim), tv * c.aspect * 0.96, tv * 0.94, b.altBosluk / size.height)
    const p = e ? e.p.lerp(hedef, yumusak) : hedef.clone()
    kam.current = { p, egim: eg, pxCm: size.height / (2 * tv * Math.max(1, p.length())), duzenek: ad }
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
    }, d.adlar(b), d.tutamak?.(b) ?? null)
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

function Uyandir({ uyandir }: { uyandir: SahneOzellik<unknown>['uyandir'] }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    uyandir.current = () => invalidate()
  }, [uyandir, invalidate])
  return null
}

/** Derslerin ortak 3B masası: oda, ışık, kamera, kalite ve yalnızca hareket varken çizen döngü */
export function SahneTuvali<B extends CanliBenzetim>(o: SahneOzellik<B>) {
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
