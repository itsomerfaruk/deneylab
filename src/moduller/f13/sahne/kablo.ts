import * as THREE from 'three'
import { YAZI, tuval } from '@/sahne3b/dokular'
import { golgeli, krom, mesh, plastik } from './aletler'
import { FIS, KABLO_R, ORNEK, type FisYeri, type KabloYolu } from './yerlesim'

const RENK = { kirmizi: '#cf1526', siyah: '#1a1d22' } as const
const silikon = (renk: string) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.46, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color(renk) })

/** Üst üste takılabilen 4 mm'lik fiş. Yerel y: takılma ekseni, x: kablonun çıktığı yön */
function fisYap(m: THREE.Material) {
  const g = new THREE.Group()
  const s = [[0, 0], [0.44, 0], [0.5, 0.08], [0.5, 1.45], [0.46, 1.6], [0.4, FIS.boy], [0.27, FIS.boy], [0.27, FIS.boy - 0.5]].map(([x, y]) => new THREE.Vector2(x, y))
  g.add(new THREE.Mesh(new THREE.LatheGeometry(s, 36), m))
  g.add(mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 20), new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.9 }), 0, FIS.boy - 0.42, 0))
  const halka = mesh(new THREE.TorusGeometry(0.285, 0.035, 8, 26), krom(0.28, '#d8b566'), 0, FIS.boy - 0.01, 0)
  halka.rotation.x = Math.PI / 2
  g.add(halka)
  const bilek = mesh(new THREE.CylinderGeometry(0.25, 0.37, FIS.bilek, 24), m, FIS.bilek / 2 + 0.25, FIS.boy * 0.52, 0)
  bilek.rotation.z = -Math.PI / 2
  g.add(bilek)
  for (let i = 0; i < 3; i++) {
    const t = mesh(new THREE.TorusGeometry(0.31 - i * 0.03, 0.045, 8, 22), m, 0.82 + i * 0.26, FIS.boy * 0.52, 0)
    t.rotation.y = Math.PI / 2
    g.add(t)
  }
  return g
}

const X = new THREE.Vector3()
const Z = new THREE.Vector3()
const M = new THREE.Matrix4()
function yon(f: FisYeri) {
  X.copy(f.e).addScaledVector(f.n, -f.e.dot(f.n)).normalize()
  Z.crossVectors(X, f.n)
  return new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(X, f.n, Z))
}

function etiket(yazi: string, renk: string) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tuval(128, 128, (c) => {
    c.fillStyle = '#ffffff'
    c.strokeStyle = renk
    c.lineWidth = 12
    c.beginPath()
    c.arc(64, 64, 54, 0, 7)
    c.fill()
    c.stroke()
    c.fillStyle = renk
    c.font = `900 104px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(yazi, 64, 70)
  }), toneMapped: false }))
  s.scale.setScalar(1.25)
  return s
}

interface Uc {
  o: THREE.Group
  p0: THREE.Vector3
  p1: THREE.Vector3
  q0: THREE.Quaternion
  q1: THREE.Quaternion
}
class Kablo {
  grup = new THREE.Group()
  /** Şu an çizilen noktalar */
  simdi: THREE.Vector3[] = []
  private boru: THREE.Mesh
  private uclar: [Uc, Uc]
  private isaret: THREE.Sprite | null = null
  private bas: THREE.Vector3[] = []
  yol!: KabloYolu

  constructor(yol: KabloYolu) {
    const m = silikon(RENK[yol.renk])
    const fisMal = plastik(RENK[yol.renk], 0.4, 0.45)
    this.boru = new THREE.Mesh(new THREE.BufferGeometry(), m)
    const uc = (): Uc => ({ o: fisYap(fisMal), p0: new THREE.Vector3(), p1: new THREE.Vector3(), q0: new THREE.Quaternion(), q1: new THREE.Quaternion() })
    this.uclar = [uc(), uc()]
    this.grup.add(this.boru, this.uclar[0].o, this.uclar[1].o)
    golgeli(this.grup)
    if (yol.isaret) this.grup.add((this.isaret = etiket(yol.isaret, yol.renk === 'kirmizi' ? '#c01022' : '#14181f')))
    // Yeni kablo yukarıdan iner
    this.simdi = yol.noktalar.map((p) => p.clone().setY(p.y + 13))
    this.uclar.forEach((u, i) => {
      u.o.position.copy(yol.uclar[i].p).y += 13
      u.o.quaternion.copy(yon(yol.uclar[i]))
    })
    this.hedefle(yol)
  }
  hedefle(yol: KabloYolu) {
    this.yol = yol
    this.bas = this.simdi.map((p) => p.clone())
    this.uclar.forEach((u, i) => {
      u.p0.copy(u.o.position)
      u.q0.copy(u.o.quaternion)
      u.p1.copy(yol.uclar[i].p)
      u.q1.copy(yon(yol.uclar[i]))
    })
  }
  ciz(t: number) {
    const e = t * t * (3 - 2 * t)
    const tasindi = this.uclar.map((u) => Math.min(1, u.p0.distanceTo(u.p1) / 4))
    for (let i = 0; i <= ORNEK; i++) {
      // Yalnızca taşınan uç havalanır
      const k = i / ORNEK
      const kalk = Math.sin(Math.PI * t) * 4.5 * (tasindi[0] * (1 - k) ** 2 + tasindi[1] * k ** 2)
      this.simdi[i].lerpVectors(this.bas[i], this.yol.noktalar[i], e).y += kalk
    }
    this.uclar.forEach((u, i) => {
      u.o.position.lerpVectors(u.p0, u.p1, e).y += Math.sin(Math.PI * t) * 4.5 * tasindi[i]
      u.o.quaternion.slerpQuaternions(u.q0, u.q1, e)
    })
    this.boru.geometry.dispose()
    this.boru.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(this.simdi), 110, KABLO_R, 10)
    this.isaret?.position.copy(this.simdi[Math.round(ORNEK * 0.3)]).add(X.set(0, 0.95, 0))
  }
  birak() {
    this.grup.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      if (m.material) (m.material as THREE.Material).dispose()
    })
  }
}

/** Masadaki bütün kablolar. Adı aynı kalan kablo yeni yerine taşınır; yenisi iner, gereksizi kalkar. */
export class Kablolar {
  grup = new THREE.Group()
  hepsi = new Map<string, Kablo>()
  hedefle(yollar: KabloYolu[]) {
    const adlar = new Map(yollar.map((y) => [`${y.ad}-${y.renk}-${y.kisa}`, y]))
    for (const [ad, k] of this.hepsi)
      if (!adlar.has(ad)) {
        this.grup.remove(k.grup)
        k.birak()
        this.hepsi.delete(ad)
      }
    for (const [ad, y] of adlar) {
      const var_ = this.hepsi.get(ad)
      if (var_) var_.hedefle(y)
      else {
        const k = new Kablo(y)
        this.hepsi.set(ad, k)
        this.grup.add(k.grup)
      }
    }
  }
  ciz(t: number) {
    for (const k of this.hepsi.values()) k.ciz(t)
  }
}

/** Akım okları: yön akımın yönüdür, kalınlık akımla orantılıdır (1 A = 0,7 cm yarı genişlik). */
const KALIN = 0.7
export class Oklar {
  grup = new THREE.Group()
  private mal = [
    new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, depthWrite: false, transparent: true, toneMapped: false, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: '#0a55e8', depthTest: false, depthWrite: false, transparent: true, toneMapped: false, side: THREE.DoubleSide }),
  ]
  temizle() {
    for (const o of [...this.grup.children]) {
      o.traverse((x) => (x as THREE.Mesh).geometry?.dispose())
      this.grup.remove(o)
    }
  }
  /** p: okun ortası, d: akımın yönü (yatay) */
  ekle(p: THREE.Vector3, d: THREE.Vector3, akim: number, boy = 3.4) {
    const w = KALIN * akim
    const bas = Math.min(boy * 0.62, 0.62 + w * 1.25)
    const u = 0.34 + w * 1.55
    const g = new THREE.Group()
    for (const [i, k] of [0.13, 0].entries()) {
      const s = new THREE.Shape()
      s.moveTo(-boy / 2 - k, -w - k)
      s.lineTo(boy / 2 - bas - k * 0.6, -w - k)
      s.lineTo(boy / 2 - bas - k * 0.6, -u - k * 1.6)
      s.lineTo(boy / 2 + k * 1.7, 0)
      s.lineTo(boy / 2 - bas - k * 0.6, u + k * 1.6)
      s.lineTo(boy / 2 - bas - k * 0.6, w + k)
      s.lineTo(-boy / 2 - k, w + k)
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), this.mal[i])
      m.renderOrder = 30 + i
      g.add(m)
    }
    g.position.copy(p)
    g.rotation.y = Math.atan2(-d.z, d.x)
    this.grup.add(g)
  }
}
