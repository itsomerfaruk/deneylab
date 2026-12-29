import * as THREE from 'three'
import { YAZI, golge, tuval } from '@/sahne3b/dokular'
import { yuva } from '@/sahne3b/baglanti'
import { baski, golgeli, krom, kutu, mesh, plastik, silY } from '@/sahne3b/parca'
import { LACIVERT } from './ortak'

export const KART = { en: 15, derinlik: 8.4, boy: 1.3, ucX: -6.1, ucZ: 2.1 }

/** Uçlarına ters yönlerde bağlı iki LED (kırmızı A, yeşil B) ve 100 Ω direnç, hepsi tek altlıkta */
export function ledKartiYap() {
  const g = new THREE.Group()
  const { en, derinlik, boy, ucX, ucZ } = KART
  g.add(kutu(en, boy - 0.2, derinlik, 0.3, plastik(LACIVERT, 0.5, 0.25), 0, (boy - 0.2) / 2 + 0.2, 0))
  const LX = [2.1, 5.4]
  const yol = baski(en - 0.4, derinlik - 0.4, (c, w, h) => {
    const P = w / (en - 0.4)
    const X = (x: number) => w / 2 + x * P
    const Y = (z: number) => h / 2 + z * P
    c.strokeStyle = '#ffffff'
    c.lineWidth = 7
    const cizgi = (n: [number, number][]) => {
      c.beginPath()
      n.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z))))
      c.stroke()
    }
    // Üst hat dirençten geçer; iki LED iki hat arasında paraleldir
    cizgi([[ucX, -ucZ], [LX[1], -ucZ], [LX[1], ucZ], [ucX, ucZ]])
    cizgi([[LX[0], -ucZ], [LX[0], ucZ]])
    for (const x of LX) for (const z of [-ucZ, ucZ]) {
      c.fillStyle = '#ffffff'
      c.beginPath()
      c.arc(X(x), Y(z), 11, 0, 7)
      c.fill()
    }
    c.fillStyle = '#ffffff'
    c.font = `800 100px ${YAZI}`
    c.fillText('A', X(LX[0] - 1.35), Y(0.95))
    c.fillText('B', X(LX[1] + 1.25), Y(0.95))
    c.font = `800 70px ${YAZI}`
    c.fillText('100 Ω', X(-2.3), Y(-0.75))
  }, 80)
  yol.rotation.x = -Math.PI / 2
  yol.position.y = boy + 0.012
  g.add(yol)
  for (const [z, renk] of [[-ucZ, '#c4162a'], [ucZ, '#14181e']] as const) {
    const y = yuva(0, boy + 0.32, renk)
    y.position.set(ucX, 0, z)
    g.add(y)
  }
  // 100 Ω, 1 W direnç: kahverengi, siyah, kahverengi, altın bantlar
  const govde = tuval(512, 32, (c, w, h) => {
    c.fillStyle = '#d9c298'
    c.fillRect(0, 0, w, h)
    ;([['#6b3a1c', 0.2], ['#15120f', 0.36], ['#6b3a1c', 0.52], ['#c79a3a', 0.78]] as const).forEach(([r, x]) => {
      c.fillStyle = r
      c.fillRect(x * w, 0, w * 0.075, h)
    })
  })
  govde.center.set(0.5, 0.5)
  govde.rotation = Math.PI / 2
  const profil = [[0, -0.62], [0.2, -0.61], [0.27, -0.52], [0.27, -0.34], [0.21, -0.24], [0.21, 0.24], [0.27, 0.34], [0.27, 0.52], [0.2, 0.61], [0, 0.62]].map(([r, y]) => new THREE.Vector2(r * 1.25, y * 1.35))
  const d = mesh(new THREE.LatheGeometry(profil, 28), new THREE.MeshPhysicalMaterial({ map: govde, roughness: 0.45, clearcoat: 0.5 }), -2.3, boy + 0.55, -ucZ)
  d.rotation.z = -Math.PI / 2
  const kalay = krom(0.3, '#c9cdd2')
  for (const s of [-1, 1]) {
    const t = new THREE.CatmullRomCurve3([[0.8, 0.55], [1.25, 0.55], [1.45, 0.45], [1.5, 0]].map(([x, y]) => new THREE.Vector3(-2.3 + s * x, boy + y, -ucZ)))
    g.add(new THREE.Mesh(new THREE.TubeGeometry(t, 16, 0.05, 8), kalay))
  }
  g.add(d)
  // LED'ler: 10 mm, krom yuvasında
  const isiklar = ([['#ff1408', '#7a0d0a'], ['#12d94a', '#0b5a22']] as const).map(([renk, koyu], i) => {
    const L = new THREE.Group()
    L.position.set(LX[i], boy, 0)
    const cukur = [[0.62, 0], [1.12, 0.05], [1.16, 0.55], [1.06, 0.62], [0.72, 0.18], [0.6, 0.14]].map(([x, y]) => new THREE.Vector2(x, y))
    L.add(new THREE.Mesh(new THREE.LatheGeometry(cukur, 44), krom(0.16)))
    const cam = new THREE.MeshPhysicalMaterial({ color: koyu, emissive: renk, emissiveIntensity: 0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.93 })
    const k = [[0, 0], [0.66, 0], [0.66, 0.16], [0.56, 0.18], [0.56, 0.95], [0.5, 1.22], [0.34, 1.42], [0.15, 1.5], [0, 1.51]].map(([x, y]) => new THREE.Vector2(x, y))
    L.add(new THREE.Mesh(new THREE.LatheGeometry(k, 40), cam))
    const hale = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, map: tuval(128, 128, (c) => {
      const y = c.createRadialGradient(64, 64, 2, 64, 64, 64)
      y.addColorStop(0, i ? 'rgba(120,255,160,.75)' : 'rgba(255,90,60,.75)')
      y.addColorStop(0.22, i ? 'rgba(30,220,90,.42)' : 'rgba(255,30,14,.46)')
      y.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = y
      c.fillRect(0, 0, 128, 128)
    }) }))
    hale.position.y = 0.95
    hale.scale.setScalar(6)
    L.add(hale)
    const iz = mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: hale.material.map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.03, 0)
    L.add(iz)
    g.add(L)
    return (x: number) => {
      cam.emissiveIntensity = x > 0 ? 0.55 + 1.15 * x : 0
      hale.visible = iz.visible = x > 0
      hale.material.opacity = 0.35 + 0.65 * x
      ;(iz.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.3 * x
    }
  })
  for (const x of [-en / 2 + 1, en / 2 - 1]) for (const z of [-3.2, 3.2]) g.add(silY(0.4, 0.24, plastik('#0c0f13', 0.9, 0), x, 0.12, z))
  g.add(golge(en * 1.35, derinlik * 1.55, 0.6, 0.45))
  golgeli(g)
  return { grup: g, yak: (a: number, b: number) => { isiklar[0](a); isiklar[1](b) } }
}
