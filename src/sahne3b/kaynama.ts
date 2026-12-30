import * as THREE from 'three'
import { rastgele, tuval } from './dokular'
import { SIRA } from './kap'

/** Sıvının içindeki kabarcıklar: çepere tutunan küçükler, dipten yükselip büyüyen iriler (cm) */
export class Kabarciklar {
  grup = new THREE.Group()
  private kucuk: THREE.InstancedMesh
  private buyuk: THREE.InstancedMesh
  private yerler: { a: number; r: number; y: number; k: number }[]
  private yollar: { a: number; r: number; faz: number; hiz: number; boy: number; salin: number }[]
  constructor(private yaricap: (y: number) => number, private taban: number, ayar: { adet?: number; boy?: number; kucukAdet?: number } = {}) {
    const m = new THREE.MeshPhysicalMaterial({ color: '#f3fbff', roughness: 0.02, transparent: true, opacity: 0.5, clearcoat: 1, envMapIntensity: 2.6, depthWrite: false })
    const cizgi = m.clone()
    // Kabarcığın kenarı ışığı tümüyle yansıtır: ortası saydam, çevresi parlak görünür
    for (const x of [m, cizgi])
      x.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
          float kn=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))); float kk=smoothstep(.4,.96,kn); gl_FragColor.a*=mix(.3,1.9,kk); gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.93,.98,1.),kk*.55); gl_FragColor.rgb*=mix(1.,.45,smoothstep(.93,.995,kn));`)
      }
    const r = rastgele(91)
    const [n, k] = [ayar.adet ?? 90, ayar.kucukAdet ?? 220]
    this.kucuk = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), cizgi, k)
    this.buyuk = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), m, n)
    for (const o of [this.kucuk, this.buyuk]) {
      o.frustumCulled = false
      o.renderOrder = SIRA.icinde
      this.grup.add(o)
    }
    this.yerler = Array.from({ length: k }, () => ({ a: r() * 6.283, r: r(), y: r() ** 1.5, k: 0.045 + r() * 0.06 }))
    const boy = ayar.boy ?? 0.55
    this.yollar = Array.from({ length: n }, () => ({ a: r() * 6.283, r: Math.sqrt(r()), faz: r(), hiz: 0.75 + r() * 0.6, boy: boy * (0.45 + r() * 0.75), salin: r() * 6.3 }))
  }
  private m = new THREE.Matrix4()
  /** duzey: yüzeyin yüksekliği · kucuk, kaynama: 0-1 */
  yaz(duzey: number, kucuk: number, kaynama: number, zaman: number) {
    const { m, taban } = this
    let n = 0
    if (kucuk > 0 && !kaynama)
      for (const y of this.yerler) {
        if (n / this.yerler.length > kucuk) break
        // Yarısı dipte, yarısı çeperde
        const dipte = n % 2 === 0
        const yy = dipte ? taban + 0.08 : taban + 0.3 + y.y * (duzey - taban - 0.5)
        const rr = dipte ? this.yaricap(taban + 0.1) * Math.sqrt(y.r) * 0.96 : this.yaricap(yy) - 0.07
        m.makeScale(y.k, y.k, y.k).setPosition(Math.cos(y.a) * rr, yy, Math.sin(y.a) * rr)
        this.kucuk.setMatrixAt(n++, m)
      }
    this.kucuk.count = n
    this.kucuk.instanceMatrix.needsUpdate = true
    let k = 0
    if (kaynama > 0)
      for (const y of this.yollar) {
        if (k / this.yollar.length > kaynama) break
        const t = (y.faz + zaman * y.hiz * 0.62) % 1
        const yy = taban + 0.15 + (duzey - taban - 0.1) * t
        const boy = y.boy * (0.28 + 0.8 * t)
        const rr = Math.max(0, Math.min(this.yaricap(taban + 0.2) * y.r, this.yaricap(yy) - boy - 0.1))
        const a = y.a + Math.sin(zaman * 3 + y.salin) * 0.12
        // Yükselen iri kabarcık basıklaşır
        m.makeScale(boy * 1.12, boy * 0.86, boy * 1.12).setPosition(Math.cos(a) * rr + Math.sin(zaman * 5 + y.salin) * 0.12, yy, Math.sin(a) * rr)
        this.buyuk.setMatrixAt(k++, m)
      }
    this.buyuk.count = k
    this.buyuk.instanceMatrix.needsUpdate = true
  }
}

/** Ağızdan çıkan buhar bulutu: her zaman kameraya dönük yumuşak lekeler */
export class Bugu {
  grup = new THREE.Group()
  private l: { o: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; faz: number; x: number; z: number; don: number }[]
  constructor(private ayar: { yon: THREE.Vector3; boy: number; en: number; adet?: number }) {
    const r = rastgele(63)
    const doku = tuval(128, 128, (c) => {
      for (let i = 0; i < 26; i++) {
        const [x, y, R] = [36 + r() * 56, 36 + r() * 56, 14 + r() * 24]
        const g = c.createRadialGradient(x, y, 0, x, y, R)
        g.addColorStop(0, 'rgba(255,255,255,.13)')
        g.addColorStop(1, 'rgba(255,255,255,0)')
        c.fillStyle = g
        c.fillRect(0, 0, 128, 128)
      }
    })
    this.l = Array.from({ length: ayar.adet ?? 18 }, (_, i) => {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: doku, transparent: true, depthWrite: false, toneMapped: false }))
      o.renderOrder = SIRA.yazi + 2
      this.grup.add(o)
      return { o, faz: i / (ayar.adet ?? 18), x: r() - 0.5, z: r() - 0.5, don: r() * 6.3 }
    })
  }
  yaz(guc: number, zaman: number, kamera: THREE.Camera) {
    this.grup.visible = guc > 0.01
    if (!this.grup.visible) return
    const { yon, boy, en } = this.ayar
    for (const { o, faz, x, z, don } of this.l) {
      const t = (faz + zaman * 0.34) % 1
      const u = t * boy
      const yay = en * (0.16 + t * 0.95)
      o.position.set(yon.x * u * (1 - t * 0.45) + x * yay, yon.y * u + t * t * boy * 0.4, yon.z * u + z * yay)
      o.quaternion.copy(kamera.quaternion)
      o.rotateZ(don + t * 1.2)
      o.scale.setScalar(en * (0.5 + t * 1.7))
      o.material.opacity = Math.min(1, guc) * Math.min(1, t * 7) * (1 - t) ** 1.3
    }
  }
}
