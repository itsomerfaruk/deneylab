import * as THREE from 'three'
import type { Alan, MiknatisId, Yuzey } from '../fizik'
import { K } from './kutu'

/** Alan çizgileri modeldir: ışıktan ve gölgeden etkilenmez, gerçek parçalardan ayrı görünür. */
const mal = (renk: string, mat = 1) => new THREE.MeshBasicMaterial({ color: renk, toneMapped: false, transparent: mat < 1, opacity: mat, depthWrite: mat === 1 })

/**
 * Kutudaki düzgün alan. Çizgi sıklığı alanla, çerçeveden geçen çizgi sayısı akıyla orantılıdır:
 * 0,25 mWb'de 4, 0,50 mWb'de 8, 1,00 mWb'de 16 çizgi geçer.
 */
export function cizgiYerleri(alan: Alan): [number, number][] {
  const [ara, kay] = alan === 0.1 ? [2.5, [0.625, -0.625, 0.625, -0.625]] : [5, [0.625, -1.875, -0.625, 1.875]]
  return [-3.75, -1.25, 1.25, 3.75].flatMap((z, i) => {
    const l: [number, number][] = []
    for (let k = -3; k <= 3; k++) if (Math.abs(kay[i] + k * ara) < K.levha / 2 - 0.2) l.push([kay[i] + k * ara, z])
    return l
  })
}
export const icindenGecer = (dy: number, yuzey: Yuzey, derece: number) => Math.abs(dy) < (yuzey / 20) * Math.abs(Math.cos((derece * Math.PI) / 180))

export function kutuCizgileri() {
  const g = new THREE.Group()
  const gecen = mal('#ffd130')
  const disari = mal('#f4f8ff', 0.72)
  const boy = K.aralik - 0.1
  const ince = new THREE.CylinderGeometry(0.05, 0.05, boy, 8).rotateZ(-Math.PI / 2)
  const kalin = new THREE.CylinderGeometry(0.12, 0.12, boy, 10).rotateZ(-Math.PI / 2)
  const okI = new THREE.ConeGeometry(0.19, 0.62, 14).rotateZ(-Math.PI / 2)
  const okK = new THREE.ConeGeometry(0.34, 0.95, 18).rotateZ(-Math.PI / 2)
  let son: Alan | null = null
  let l: { dy: number; o: THREE.Mesh[] }[] = []
  return {
    grup: g,
    guncelle(alan: Alan, yuzey: Yuzey, derece: number) {
      if (alan !== son) {
        son = alan
        g.clear()
        l = cizgiYerleri(alan).map(([dy, z]) => {
          const o = [new THREE.Mesh(), new THREE.Mesh(), new THREE.Mesh()]
          o.forEach((m, i) => {
            m.position.set(i === 1 ? -3.9 : i ? 4.3 : 0, K.eksen + dy, z)
            g.add(m)
          })
          return { dy, o }
        })
      }
      for (const { dy, o } of l) {
        const ic = icindenGecer(dy, yuzey, derece)
        o.forEach((m, i) => {
          m.geometry = i ? (ic ? okK : okI) : ic ? kalin : ince
          m.material = ic ? gecen : disari
        })
      }
    },
  }
}

/** Çubuk mıknatısın alan çizgileri: iki uçtaki kutuplardan hesaplanır. Zayıf mıknatısta çizgi sayısı üçte bire iner. */
export function miknatisCizgileri(m: MiknatisId) {
  const g = new THREE.Group()
  const renk = mal('#fff3b0', 0.92)
  const KUTUP = 4.3
  const adim = (p: THREE.Vector3) => {
    const a = p.clone().sub(new THREE.Vector3(KUTUP, 0, 0))
    const b = p.clone().sub(new THREE.Vector3(-KUTUP, 0, 0))
    return a.multiplyScalar(1 / a.length() ** 3).sub(b.multiplyScalar(1 / b.length() ** 3)).normalize()
  }
  const acilar = m === 'guclu' ? [18, 40, 62, 84, 108, 134] : [40, 100]
  for (const aci of acilar)
    for (const s of [1, -1]) {
      const t = (aci * Math.PI) / 180
      const p = new THREE.Vector3(KUTUP + Math.cos(t) * 1.15, s * Math.sin(t) * 1.15, 0)
      const n = [p.clone()]
      for (let i = 0; i < 900; i++) {
        const k = adim(p)
        p.addScaledVector(adim(p.clone().addScaledVector(k, 0.06)), 0.12)
        n.push(p.clone())
        if (p.distanceTo(new THREE.Vector3(-KUTUP, 0, 0)) < 1.1 || Math.abs(p.y) > 13 || Math.abs(p.x) > 22) break
      }
      const egri = new THREE.CatmullRomCurve3(n.filter((_, i) => i % 5 === 0 || i === n.length - 1))
      g.add(new THREE.Mesh(new THREE.TubeGeometry(egri, 90, 0.07, 6), renk))
      const orta = p.distanceTo(new THREE.Vector3(-KUTUP, 0, 0)) < 1.2 ? 0.5 : 0.3
      const ok = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.8, 14), renk)
      ok.position.copy(egri.getPointAt(orta))
      ok.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), egri.getTangentAt(orta))
      g.add(ok)
    }
  return g
}
