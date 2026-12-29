import * as THREE from 'three'

/**
 * Bütün noktaları kareye sığdıran kamera yeri: yönü verilir, uzaklığı ve kayması hesaplanır.
 * th, tv: yarı açıların tanjantı; alt: karenin altında yazı için boş kalan pay (0-1)
 */
export function sigdir(noktalar: THREE.Vector3[], q: THREE.Quaternion, th: number, tv: number, alt: number) {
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
