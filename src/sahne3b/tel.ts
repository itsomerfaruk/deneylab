import * as THREE from 'three'
import { FIS, KABLO_R, fisYap, fisYonu, silikon } from './baglanti'
import { golgeli, plastik } from './parca'

/** Bağlantı ucu: yeri, fişin takıldığı yön ve kablonun çıktığı yön (dünya koordinatı) */
export interface Uc {
  p: THREE.Vector3
  n: THREE.Vector3
  e: THREE.Vector3
}
/** Grubun içindeki bir ucu dünya koordinatına çevirir */
export function ucYap(o: THREE.Object3D, p: [number, number, number], n: [number, number, number], e: [number, number, number]): Uc {
  o.updateWorldMatrix(true, false)
  const y = (v: [number, number, number]) => new THREE.Vector3(...v).transformDirection(o.matrixWorld)
  return { p: new THREE.Vector3(...p).applyMatrix4(o.matrixWorld), n: y(n), e: y(e) }
}
const ORNEK = 56
const fisOrta = (u: Uc, t: number) => u.p.clone().addScaledVector(u.n, FIS.boy * 0.52).addScaledVector(u.e, t)
/** İki uç arasındaki kablo: fişlerden çıkar, masaya iner, ara noktalardan geçer */
export class Tel {
  grup = new THREE.Group()
  private boru: THREE.Mesh
  private fis: THREE.Group[]
  private son = ''
  constructor(renk: 'kirmizi' | 'siyah') {
    const r = renk === 'kirmizi' ? '#cf1526' : '#1a1d22'
    this.boru = new THREE.Mesh(new THREE.BufferGeometry(), silikon(r))
    const m = plastik(r, 0.4, 0.45)
    this.fis = [fisYap(m), fisYap(m)]
    this.grup.add(this.boru, ...this.fis)
    golgeli(this.grup)
  }
  /** yer: kablonun masadan yüksekliği; üst üste gelen kablolarda biraz artırılır */
  bagla(a: Uc, b: Uc, ara: [number, number][], yer = KABLO_R + 0.03) {
    const im = [a.p, b.p, a.e, b.e].map((v) => v.toArray().map((x) => x.toFixed(2))).join() + ara.join()
    if (im === this.son) return
    this.son = im
    const in_ = (u: Uc) => {
      const c = fisOrta(u, FIS.bilek + 0.8)
      const yatay = new THREE.Vector3(u.e.x + u.n.x * 0.5, 0, u.e.z + u.n.z * 0.5)
      if (yatay.lengthSq() > 0.01) yatay.normalize()
      return [c, new THREE.Vector3(c.x + yatay.x * (0.8 + c.y * 0.3), yer, c.z + yatay.z * (0.8 + c.y * 0.3))]
    }
    const n = [fisOrta(a, 0.3), fisOrta(a, FIS.bilek), ...in_(a), ...ara.map(([x, z]) => new THREE.Vector3(x, yer, z)), ...in_(b).reverse(), fisOrta(b, FIS.bilek), fisOrta(b, 0.3)]
    const egri = new THREE.CatmullRomCurve3(n, false, 'centripetal')
    egri.arcLengthDivisions = 200
    const s = egri.getSpacedPoints(ORNEK)
    // Keskin dönüşler yumuşar; bükülmeye direnen gerçek kablo gibi
    for (let t = 0; t < 46; t++)
      for (let i = 3; i < s.length - 3; i++) {
        const [o, p, q] = [s[i - 1], s[i], s[i + 1]]
        p.set(p.x + ((o.x + q.x) / 2 - p.x) * 0.6, Math.max(yer, p.y + ((o.y + q.y) / 2 - p.y) * 0.6 - 0.012), p.z + ((o.z + q.z) / 2 - p.z) * 0.6)
      }
    this.boru.geometry.dispose()
    this.boru.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s), 100, KABLO_R, 10)
    ;[a, b].forEach((u, i) => {
      this.fis[i].position.copy(u.p)
      this.fis[i].quaternion.copy(fisYonu(u))
    })
  }
}
