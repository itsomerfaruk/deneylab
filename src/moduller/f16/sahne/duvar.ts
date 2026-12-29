import * as THREE from 'three'
import { tuval } from '@/sahne3b/dokular'

/**
 * Bu sahnelerde kamera öteki derslerden uzaktadır; geniş ekranda ortak odanın duvar gölgesi (190 cm) yanlarda biter.
 * Gölgenin iki kenardaki tonu duvar boyunca sürdürülür. Geçişin sayıları src/sahne3b/ortam.ts ile aynıdır.
 */
export function duvarDevami(duvarZ = -40) {
  const g = new THREE.Group()
  for (const s of [-1, 1]) {
    const t = tuval(256, 256, (c) => {
      const y = c.createRadialGradient(104, 128, 12, 124, 138, 150)
      y.addColorStop(0, 'rgba(8,16,60,0)')
      y.addColorStop(0.3, 'rgba(8,16,60,.12)')
      y.addColorStop(1, 'rgba(6,12,46,.66)')
      c.fillStyle = y
      c.fillRect(0, 0, 256, 256)
    })
    // Yalnızca kenardaki sütun bütün genişliğe yayılır
    t.repeat.set(0.002, 1)
    t.offset.set(s < 0 ? 0.001 : 0.997, 0)
    const o = new THREE.Mesh(new THREE.PlaneGeometry(105, 120), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))
    o.position.set(s * (95 + 52.5), 30, duvarZ + 0.05)
    g.add(o)
  }
  return g
}
