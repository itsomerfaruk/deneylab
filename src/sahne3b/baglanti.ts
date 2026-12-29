import * as THREE from 'three'
import { krom, mesh, plastik } from './parca'

/** Fişin üst üste takılabilen gövdesi (cm) */
export const FIS = { boy: 1.75, r: 0.5, bilek: 1.25 }
export const KABLO_R = 0.19

export const silikon = (renk: string) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.46, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color(renk) })

/** Üst üste takılabilen 4 mm'lik fiş. Yerel y: takılma ekseni, x: kablonun çıktığı yön */
export function fisYap(m: THREE.Material) {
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
/** Fişin duruşu: n takılma ekseni, e kablonun çıktığı yön */
export function fisYonu(f: { n: THREE.Vector3; e: THREE.Vector3 }) {
  X.copy(f.e).addScaledVector(f.n, -f.e.dot(f.n)).normalize()
  Z.crossVectors(X, f.n)
  return new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(X, f.n, Z))
}

/** Altlıktaki 4 mm'lik kablo yuvası */
export function yuva(x: number, y: number, renk = '#11151b') {
  const g = new THREE.Group()
  g.add(mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.34, 32), plastik(renk, 0.42, 0.5), x, y - 0.15, 0))
  g.add(mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.36, 24), new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.9 }), x, y - 0.145, 0))
  const t = mesh(new THREE.TorusGeometry(0.27, 0.05, 8, 26), krom(0.28, '#d8b566'), x, y + 0.03, 0)
  t.rotation.x = Math.PI / 2
  g.add(t)
  return g
}
