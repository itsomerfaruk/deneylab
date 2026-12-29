import * as THREE from 'three'
import { YAZI } from '@/sahne3b/dokular'
import { canliEkran, golgeli, krom, kutu, mesh, plastik, silY } from '@/sahne3b/parca'
import { ISIKLAR, PARLAKLIKLAR, type IsikId } from '../fizik'
import { EKSEN, MERCEK, TABAN } from './yerlesim'

/** Işıkların ekrandaki renkleri. Morötesi görünmez: beyaza yakın, çizgili gösterim. */
export const RENK: Record<IsikId, string> = { kirmizi: '#ff4326', 'mavi-yesil': '#12d9c4', mor: '#a45cff', morotesi1: '#e9ecf5', morotesi2: '#e9ecf5' }

/** Tek renkli ışık kaynağı: soğutma dilimli gövde, öne uzanan mercek borusu, yanında rengi ve dalga boyunu yazan ekran */
export function lambaYap() {
  const g = new THREE.Group()
  const govdeM = new THREE.MeshPhysicalMaterial({ color: '#2a3039', metalness: 0.55, roughness: 0.42, clearcoat: 0.15 })
  const [x0, x1] = [-17.6, -11]
  const [en, orta] = [x1 - x0, (x0 + x1) / 2]
  g.add(kutu(en, 5, 5.2, 0.3, govdeM, orta, EKSEN, 0))
  for (let i = 0; i < 13; i++) g.add(kutu(0.2, 0.85, 4.8, 0.06, govdeM, x0 + 0.55 + i * 0.46, EKSEN + 2.8, 0))
  // Mercek borusu: basamaklı, tırtıklı bilezikli
  const boru = (r: number, h: number, x: number, m: THREE.Material, r2 = r) => {
    const o = mesh(new THREE.CylinderGeometry(r2, r, h, 72, 1, false), m, x, EKSEN, 0)
    o.rotation.z = Math.PI / 2
    g.add(o)
  }
  const alu = krom(0.34, '#aeb4bc')
  boru(1.75, 0.5, -10.8, alu)
  boru(1.45, 1.5, -10, govdeM)
  boru(1.6, 0.42, -9.55, alu)
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    g.add(kutu(0.4, 0.09, 0.09, 0.03, alu, -9.55, EKSEN + Math.sin(a) * 1.61, Math.cos(a) * 1.61))
  }
  const agiz = mesh(new THREE.TorusGeometry(1.2, 0.2, 14, 64), govdeM, MERCEK - 0.32, EKSEN, 0)
  agiz.rotation.y = Math.PI / 2
  g.add(agiz)
  const mercekM = new THREE.MeshPhysicalMaterial({ color: '#0b0f16', roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, emissive: '#000000' })
  const mercek = mesh(new THREE.SphereGeometry(2.2, 48, 16, 0, Math.PI * 2, 0, 0.55), mercekM, MERCEK - 2.28, EKSEN, 0)
  mercek.rotation.z = -Math.PI / 2
  g.add(mercek)
  // Ayak
  g.add(silY(0.55, EKSEN - 2.4 - TABAN.boy, krom(0.25, '#c9ced5'), orta, (EKSEN - 2.5 + TABAN.boy) / 2, 0), kutu(3.4, 0.5, 3.4, 0.14, plastik('#1a1e25', 0.5), orta, TABAN.boy + 0.25, 0))
  // Yan ekran
  const [ew, eh] = [6, 3.7]
  g.add(kutu(ew + 0.3, eh + 0.3, 0.2, 0.09, plastik('#0b0d11', 0.25, 0.9), orta, EKSEN, 2.62))
  const { c, doku } = canliEkran(900, 555)
  g.add(mesh(new THREE.PlaneGeometry(ew, eh), new THREE.MeshPhysicalMaterial({ color: '#0c0f14', emissive: '#ffffff', emissiveMap: doku, emissiveIntensity: 1.1, roughness: 0.25, clearcoat: 0.2 }), orta, EKSEN, 2.73))
  golgeli(g)
  let son = ''
  const yaz = (isik: IsikId, parlaklik: number, acik: boolean) => {
    const im = `${isik}${parlaklik}${acik}`
    if (im === son) return
    son = im
    const { ad, nm } = ISIKLAR[isik]
    const [w, h] = [900, 555]
    c.fillStyle = '#0a0e15'
    c.fillRect(0, 0, w, h)
    c.fillStyle = acik ? RENK[isik] : '#556071'
    c.fillRect(0, 0, w, 26)
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.fillStyle = acik ? '#ffffff' : '#a9b3c4'
    const yazi = ad.toLocaleUpperCase('tr')
    let p = 150
    do c.font = `800 ${p--}px ${YAZI}`
    while (c.measureText(yazi).width > w - 50)
    c.fillText(yazi, w / 2, 122)
    c.font = `700 150px ${YAZI}`
    c.fillText(acik ? `${nm} nm` : 'KAPALI', w / 2, 282)
    // Parlaklık basamakları
    PARLAKLIKLAR.forEach((k, i) => {
      const x = 75 + i * 260
      const yanik = acik && parlaklik >= k
      c.fillStyle = yanik ? '#ffd65a' : '#27303d'
      c.beginPath()
      c.roundRect(x, 400, 230, 118, 18)
      c.fill()
      c.fillStyle = yanik ? '#141a22' : '#93a0b4'
      c.font = `800 96px ${YAZI}`
      c.fillText(String(k), x + 115, 464)
    })
    doku.needsUpdate = true
    mercekM.emissive.set(!acik ? '#000000' : ISIKLAR[isik].nm < 380 ? '#1c2030' : RENK[isik])
    mercekM.emissiveIntensity = 0.5 + parlaklik * 0.35
  }
  return { grup: g, yaz }
}
