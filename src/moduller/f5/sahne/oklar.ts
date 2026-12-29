import * as THREE from 'three'
import type { Benzetim } from '../benzetim'
import { BEHER, SIVILAR, boyu, yuzKuvvetleri } from '../fizik'
import { YAZI, tuval } from '@/sahne3b/dokular'

const CM_N = 1.55 // 1 N kaç cm uzunlukla çizilir

/**
 * Sıvının cismin alt ve üst yüzüne uyguladığı kuvvetler. Okun kuyruğu etki ettiği yüzdedir, boyu kuvvetle orantılıdır.
 * İki ok yan yana ve aynı ölçektedir; öğrenci farkı gözüyle karşılaştırır.
 */
export function okYap() {
  const grup = new THREE.Group()
  const ok = (renk: string, yon: 1 | -1, x: number) => {
    const g = new THREE.Group()
    const parca = (kalin: number, r: string, sira: number) => {
      const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: r, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, side: THREE.DoubleSide }))
      m.renderOrder = sira
      m.userData.kalin = kalin
      g.add(m)
      return m
    }
    const parcalar = [parca(0.13, '#ffffff', 30), parca(0, renk, 31)]
    const doku = tuval(320, 96, () => {})
    const yazi = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.26), new THREE.MeshBasicMaterial({ map: doku, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }))
    yazi.renderOrder = 32
    g.add(yazi)
    g.position.x = x
    grup.add(g)
    let son = ''
    return (n: number, yuz: number) => {
      g.position.y = yuz
      const anahtar = n.toFixed(2)
      if (anahtar === son) return
      son = anahtar
      const L = Math.max(0.55, n * CM_N)
      const bas = Math.min(0.8, L * 0.6)
      for (const p of parcalar) {
        const k = p.userData.kalin as number
        const s = new THREE.Shape()
        const w = 0.21 + k
        const u = 0.55 + k * 1.7
        s.moveTo(-w, -k * yon)
        s.lineTo(w, -k * yon)
        s.lineTo(w, (L - bas) * yon)
        s.lineTo(u, (L - bas - k) * yon)
        s.lineTo(0, (L + k * 1.6) * yon)
        s.lineTo(-u, (L - bas - k) * yon)
        s.lineTo(-w, (L - bas) * yon)
        p.geometry.dispose()
        p.geometry = new THREE.ShapeGeometry(s)
      }
      const c = (doku.image as HTMLCanvasElement).getContext('2d')!
      c.clearRect(0, 0, 320, 96)
      c.fillStyle = 'rgba(255,255,255,.96)'
      c.beginPath()
      c.roundRect(4, 4, 312, 88, 20)
      c.fill()
      c.fillStyle = '#0f1a33'
      c.font = `700 62px ${YAZI}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(`${anahtar.replace('.', ',')} N`, 160, 51)
      doku.needsUpdate = true
      // Yazı, yüzün dış tarafında durur; okları kapatmaz
      yazi.position.set(Math.sign(x) * 0.75, -yon * 0.86, 0)
    }
  }
  // Üst yüz: aşağı (turuncu). Alt yüz: yukarı (camgöbeği).
  const ust = ok('#d9480f', -1, -1.65)
  const alt = ok('#0e7490', 1, 1.65)
  grup.visible = false
  return {
    grup,
    goster(b: Benzetim) {
      grup.visible = b.oklar && b.yer === 'asili' && b.derinlik > -1e-3 && b.bicim.tur === 'prizma'
      if (!grup.visible || b.bicim.tur !== 'prizma') return
      const h = boyu(b.bicim)
      const f = yuzKuvvetleri(Math.max(0, b.derinlik), h, b.bicim.en * b.bicim.derinlik, SIVILAR[b.sivi].yogunluk)
      ust(f.ust, BEHER.taban + b.y + h)
      alt(f.alt, BEHER.taban + b.y)
    },
  }
}
