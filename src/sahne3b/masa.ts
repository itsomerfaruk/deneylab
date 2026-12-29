import * as THREE from 'three'
import { rastgele, tuval } from './dokular'

/** Kayın kaplama laboratuvar masası */
export function masaMalzemesi() {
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
