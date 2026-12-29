import * as THREE from 'three'
import { YAZI, firca, golge, tuval } from '@/sahne3b/dokular'
import { baski, canliEkran, golgeli, krom, kutu, mesh, plastik, silZ } from '@/sahne3b/parca'
import { GOVDE, TABLA } from './yerlesim'

const PX = 56
/** Tablanın üst yüzü: fırçalanmış alüminyum, 5 cm aralıklı vida delikleri, ortada hareket yönünü gösteren ok */
function ustYuz() {
  return tuval(TABLA.en * PX * 0.6, TABLA.derin * PX * 0.6, (c, W, H) => {
    const k = W / TABLA.en
    c.fillStyle = '#c5cad1'
    c.fillRect(0, 0, W, H)
    for (let i = 0; i < 5200; i++) {
      const g = Math.sin(i * 91.7) * 43758.5
      const r = g - Math.floor(g)
      c.fillStyle = r > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(70,80,96,.09)'
      c.fillRect(((i * 0.618) % 1) * W * 1.2 - W * 0.2, ((i * 0.7548) % 1) * H, W * (0.08 + r * 0.25), 1)
    }
    for (let x = 2.5; x < TABLA.en; x += 5)
      for (let y = 2.5; y < TABLA.derin; y += 5) {
        c.fillStyle = '#eef1f4'
        c.beginPath()
        c.arc(x * k, y * k + k * 0.05, k * 0.44, 0, 7)
        c.fill()
        c.fillStyle = '#8b939e'
        c.beginPath()
        c.arc(x * k, y * k, k * 0.41, 0, 7)
        c.fill()
        c.fillStyle = '#1b2027'
        c.beginPath()
        c.arc(x * k, y * k, k * 0.29, 0, 7)
        c.fill()
      }
  })
}

/** Sarsma tablası: masada duran gövde ve onun üstünde, iki krom mil üzerinde yatay kayan 60 × 40 cm'lik tabla */
export function tablaYap() {
  const sabit = new THREE.Group()
  const hareketli = new THREE.Group()
  const sac = new THREE.MeshPhysicalMaterial({ color: '#2c333e', metalness: 0.4, roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.4 })
  const boy = GOVDE.ust - GOVDE.alt
  sabit.add(kutu(GOVDE.en, boy, GOVDE.derin, 0.5, sac, 0, GOVDE.alt + boy / 2, 0))
  for (const x of [-1, 1]) for (const z of [-1, 1]) sabit.add(mesh(new THREE.CylinderGeometry(1.7, 1.5, GOVDE.alt + 0.1, 32), plastik('#0e1115', 0.9, 0), x * (GOVDE.en / 2 - 4), GOVDE.alt / 2, z * (GOVDE.derin / 2 - 4)))

  // Ön yüz: ad, frekans ekranı, çalıştırma düğmesi
  const on = GOVDE.derin / 2
  const orta = GOVDE.alt + boy / 2
  sabit.add(kutu(GOVDE.en - 2.4, boy - 1, 0.3, 0.14, new THREE.MeshPhysicalMaterial({ color: '#d9dde2', metalness: 0.35, roughness: 0.45 }), 0, orta, on))
  const ad = baski(25, 3.2, (c, _W, H) => {
    c.fillStyle = '#18202c'
    c.textAlign = 'left'
    c.font = `800 ${H * 0.62}px ${YAZI}`
    c.fillText('SARSMA TABLASI', 6, H * 0.54)
  }, 44)
  ad.position.set(-13.5, orta, on + 0.17)
  sabit.add(ad)
  const [ew, eh] = [16.5, 3.4]
  sabit.add(kutu(ew + 0.5, eh + 0.4, 0.3, 0.14, plastik('#0b0d11', 0.25, 0.8), 11.4, orta, on + 0.08))
  const { c, doku } = canliEkran(1000, Math.round((1000 * eh) / ew))
  sabit.add(mesh(new THREE.PlaneGeometry(ew, eh), new THREE.MeshPhysicalMaterial({ color: '#08090c', emissive: '#ffffff', emissiveMap: doku, emissiveIntensity: 1.2, roughness: 0.25, clearcoat: 0.3 }), 11.4, orta, on + 0.24))
  const dugme = new THREE.MeshPhysicalMaterial({ color: '#1f7a46', roughness: 0.35, clearcoat: 0.6, emissive: '#1dd66f', emissiveIntensity: 0 })
  sabit.add(silZ(1.35, 0.35, krom(0.3, '#c4cad2'), 24.6, orta, on + 0.2), silZ(1.05, 0.6, dugme, 24.6, orta, on + 0.35, 0.98))

  // Kızaklar: gövdeye bağlı krom miller, tablaya bağlı yataklar
  const mil = krom(0.12, '#e6eaef')
  const alu = krom(0.38, '#b9c0c9')
  const milY = (GOVDE.ust + TABLA.ust - TABLA.kalin) / 2
  for (const z of [-13.5, 13.5]) {
    const m = mesh(new THREE.CylinderGeometry(0.55, 0.55, GOVDE.en - 3, 24), mil, 0, milY, z)
    m.rotation.z = Math.PI / 2
    sabit.add(m)
    for (const x of [-1, 1]) {
      sabit.add(kutu(2.2, 1.7, 2.8, 0.15, alu, x * (GOVDE.en / 2 - 2.6), GOVDE.ust + 0.7, z))
      hareketli.add(kutu(5, 1.6, 3.4, 0.2, plastik('#20262f', 0.5), x * 15, milY + 0.1, z))
    }
  }

  // Hareketli tabla
  const kenar = firca('#dfe3e8', 0.34, 11)
  kenar.metalness = 0.85
  hareketli.add(kutu(TABLA.en, TABLA.kalin, TABLA.derin, 0.14, kenar, 0, TABLA.ust - TABLA.kalin / 2, 0))
  const ust = mesh(new THREE.PlaneGeometry(TABLA.en - 0.3, TABLA.derin - 0.3), new THREE.MeshPhysicalMaterial({ map: ustYuz(), metalness: 0.5, roughness: 0.36, envMapIntensity: 1.15 }), 0, TABLA.ust + 0.012, 0)
  ust.rotation.x = -Math.PI / 2
  hareketli.add(ust)
  // Hareket yönü: tablanın ön kenarında iki uçlu ok
  const ok = baski(16, 2.6, (o, W, H) => {
    o.strokeStyle = o.fillStyle = '#c81e2e'
    o.lineWidth = H * 0.2
    o.beginPath()
    o.moveTo(H * 0.8, H / 2)
    o.lineTo(W - H * 0.8, H / 2)
    o.stroke()
    for (const [u, t] of [[4, H], [W - 4, W - H]]) {
      o.beginPath()
      o.moveTo(u, H / 2)
      o.lineTo(t, H * 0.06)
      o.lineTo(t, H * 0.94)
      o.fill()
    }
  }, 30)
  ok.rotation.x = -Math.PI / 2
  ok.position.set(0, TABLA.ust + 0.03, TABLA.derin / 2 - 5)
  hareketli.add(ok)
  golgeli(sabit)
  golgeli(hareketli)
  ust.castShadow = false
  sabit.add(golge(GOVDE.en * 1.2, GOVDE.derin * 1.35, 0.6, 0.55))

  let son = ''
  return {
    sabit,
    hareketli,
    yaz(frekans: number, acik: boolean) {
      const im = `${frekans}${acik}`
      if (im === son) return
      son = im
      dugme.emissiveIntensity = acik ? 0.9 : 0
      const [w, h] = [c.canvas.width, c.canvas.height]
      c.fillStyle = '#060a08'
      c.fillRect(0, 0, w, h)
      c.fillStyle = acik ? '#58f29a' : '#9fb0a8'
      c.textBaseline = 'middle'
      c.textAlign = 'left'
      c.font = `800 ${h * 0.82}px ${YAZI}`
      c.fillText(`${frekans} Hz`, 34, h * 0.55)
      c.textAlign = 'right'
      c.font = `700 ${h * 0.5}px ${YAZI}`
      c.fillText('± 2 mm', w - 34, h * 0.55)
      doku.needsUpdate = true
    },
  }
}
