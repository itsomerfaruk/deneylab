import * as THREE from 'three'
import { YAZI, firca, golge, tuval } from '@/sahne3b/dokular'
import { canliEkran, golgeli, krom, kutu, mesh, plastik, sayiYaz, silY, silZ } from '@/sahne3b/parca'

/** Tek gözlü elektrikli ocak: cam seramik yüzey, altında kızaran halka */
export function ocakYap(en = 28, derin = 27) {
  const g = new THREE.Group()
  g.add(kutu(en, 3.9, derin, 0.7, plastik('#2a2f37', 0.42, 0.4), 0, 2.95, 0))
  g.add(kutu(en - 0.8, 0.45, derin - 0.8, 0.2, new THREE.MeshPhysicalMaterial({ color: '#101317', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), 0, 5.35, 0))
  const halka = (r0: number, r1: number) => new THREE.Mesh(new THREE.RingGeometry(r0, r1, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff3b10', transparent: true, opacity: 0, toneMapped: false, depthWrite: false }))
  const l = [halka(2.2, 3.4), halka(4, 5.2), halka(5.8, 7), halka(7.5, 8.5)]
  l.forEach((o) => {
    o.position.y = 5.585
    g.add(o)
  })
  const cerceve = mesh(new THREE.RingGeometry(9.2, 9.35, 80).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8b939e' }), 0, 5.582, 0)
  g.add(cerceve)
  const dugme = new THREE.Group()
  dugme.add(silZ(1.35, 0.9, plastik('#d9dde2', 0.35, 0.6), 0, 0, 0.4, 1.22, 48), kutu(0.2, 0.9, 0.1, 0.04, plastik('#c4192b', 0.4), 0, 0.62, 0.88))
  dugme.position.set(0, 3, derin / 2)
  g.add(dugme)
  const etiket = mesh(new THREE.PlaneGeometry(9, 2.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(720, 208, (c, w, h) => {
    c.fillStyle = '#eef2f7'
    c.font = `700 44px ${YAZI}`
    c.textAlign = 'center'
    c.fillText('0', w / 2, 40)
    c.fillText('1000 W', 118, h - 60)
    c.fillText('2000 W', w - 118, h - 60)
  }) }), 0, 3.2, derin / 2 + 0.02)
  g.add(etiket)
  for (const x of [-en / 2 + 2, en / 2 - 2]) for (const z of [-derin / 2 + 2, derin / 2 - 2]) g.add(silY(0.9, 1, plastik('#101317', 0.9, 0), x, 0.5, z))
  golgeli(g)
  g.add(golge(en * 1.35, derin * 1.35, 0.62, 0.5))
  return {
    grup: g,
    yaz(guc: number) {
      const k = guc / 2000
      l.forEach((o, i) => ((o.material as THREE.MeshBasicMaterial).opacity = guc ? 0.32 + 0.62 * k - (i % 2) * 0.06 : 0))
      dugme.rotation.z = guc === 0 ? 0 : guc === 1000 ? 1.15 : -1.15
    },
  }
}

/** Yuvarlak sayısal basınçölçer; alt ucu bağlantı rakorudur */
export function basincOlcer(birim = 'kPa') {
  const g = new THREE.Group()
  g.add(silY(0.62, 1.6, krom(0.28, '#d6c08a'), 0, 0.8, 0), silY(0.95, 0.7, krom(0.28, '#d6c08a'), 0, 0.9, 0, 0.95, 6))
  const y = 4.9
  g.add(silZ(3.7, 2.2, krom(0.2, '#ccd2d9'), 0, y, 0, 3.7, 72), silZ(3.4, 0.2, plastik('#1c222b', 0.45, 0.4), 0, y, 1.12, 3.3, 72))
  const [W, H] = [640, 330]
  const { c, doku } = canliEkran(W, H)
  g.add(kutu(5.2, 2.75, 0.14, 0.05, plastik('#07090c', 0.2, 1), 0, y + 0.25, 1.2))
  g.add(mesh(new THREE.PlaneGeometry(4.95, 2.55), new THREE.MeshPhysicalMaterial({ map: doku, emissiveMap: doku, emissive: '#ffffff', emissiveIntensity: 0.62, roughness: 0.25 }), 0, y + 0.25, 1.29))
  const ad = mesh(new THREE.PlaneGeometry(3.2, 0.7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(384, 84, (k, w, h) => {
    k.fillStyle = '#eef2f7'
    k.font = `800 60px ${YAZI}`
    k.textAlign = 'center'
    k.textBaseline = 'middle'
    k.fillText('BASINÇ', w / 2, h / 2 + 3)
  }) }), 0, y - 1.85, 1.24)
  g.add(ad)
  golgeli(g)
  let son = ''
  return {
    grup: g,
    yaz(p: number) {
      const s = p.toFixed(1)
      if (s === son) return
      son = s
      c.fillStyle = '#b9c9b4'
      c.fillRect(0, 0, W, H)
      const bw = s.length > 4 ? 92 : 110
      sayiYaz(c, s, W - 150 - s.replace('.', '').length * bw * 1.3, 62, bw, 206, '#141d18', '')
      c.fillStyle = '#141d18'
      c.font = `800 66px ${YAZI}`
      c.textAlign = 'right'
      c.textBaseline = 'alphabetic'
      c.fillText(birim, W - 14, 268)
      doku.needsUpdate = true
    },
  }
}

/** Kabın üstüne yapıştırılmış, sıvının adını yazan etiket */
export function kapEtiketi(yazi: string, en: number, boy: number, r: number) {
  const aci = en / r
  return new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, boy, 32, 1, true, -aci / 2, aci),
    new THREE.MeshStandardMaterial({ roughness: 0.6, map: tuval(512, Math.round((512 * boy) / en), (c, w, h) => {
      c.fillStyle = '#fbfaf4'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#1d4f91'
      c.lineWidth = 10
      c.strokeRect(12, 12, w - 24, h - 24)
      c.fillStyle = '#12233b'
      c.font = `800 ${yazi.length > 4 ? 96 : 130}px ${YAZI}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(yazi, w / 2, h / 2 + 6)
    }) }),
  )
}

/** Çelik düdüklü tencere: kapak kolu, ayar valfi ve basınç göstergesi */
export function dudukluYap(r: number, boy: number) {
  const g = new THREE.Group()
  const celik = firca('#d2d6db', 0.3, 5)
  const parlak = krom(0.14, '#e4e8ec')
  const koyu = plastik('#16191e', 0.45, 0.4)
  const p = [[0.01, 0], [r - 1.2, 0], [r - 0.3, 0.25], [r, 1], [r, boy - 3.2], [r + 0.45, boy - 2.9], [r + 0.45, boy - 2.5], [r, boy - 2.3]].map(([x, y]) => new THREE.Vector2(x, y))
  g.add(new THREE.Mesh(new THREE.LatheGeometry(p, 96), celik))
  const k = [[r + 0.55, boy - 2.6], [r + 0.55, boy - 1.6], [r + 0.1, boy - 1.15], [r - 3, boy - 0.35], [r - 7, boy], [0.01, boy + 0.1]].map(([x, y]) => new THREE.Vector2(x, y))
  g.add(new THREE.Mesh(new THREE.LatheGeometry(k, 96), parlak))
  g.add(silY(r + 0.12, 1.4, parlak, 0, 0.75, 0, r + 0.12, 96))
  // Tencerenin iki kulpu ve kapağı kilitleyen kol
  for (const s of [-1, 1]) g.add(kutu(4.6, 1.3, 3.4, 0.55, koyu, s * (r + 2), boy - 4.2, 0), kutu(1.2, 1.7, 2.4, 0.3, parlak, s * (r + 0.2), boy - 4.2, 0))
  g.add(kutu(r * 2 + 1.6, 1.15, 2.6, 0.5, koyu, 0, boy + 0.75, 0), silY(1.75, 1.5, koyu, 0, boy + 1.5, 0, 1.6, 48), silY(1.3, 0.3, plastik('#c4192b', 0.4, 0.5), 0, boy + 2.35, 0))
  // Ayar valfi
  const valf = new THREE.Group()
  valf.add(silY(0.5, 1.6, parlak, 0, 0.8, 0), silY(0.95, 1.5, krom(0.25, '#c9cdd3'), 0, 1.9, 0), silY(0.4, 0.6, koyu, 0, 2.9, 0))
  valf.position.set(-5.6, boy - 0.35, 2.6)
  g.add(valf)
  golgeli(g)
  return { grup: g, valf }
}

/** Vakum pompası: elle çekilen kollu silindir. oran: kolun yeri 0-1 */
export function elPompasi() {
  const g = new THREE.Group()
  const celik = krom(0.24, '#cfd5dc')
  g.add(kutu(9, 0.9, 5.4, 0.3, plastik('#2b323d', 0.5, 0.2), 0, 0.5, 0), silY(1.6, 9.5, celik, 0, 5.6, 0), silY(1.85, 0.8, plastik('#1f62c6', 0.4, 0.5), 0, 1.4, 0), silY(1.85, 0.9, plastik('#1f62c6', 0.4, 0.5), 0, 10.4, 0))
  const kol = new THREE.Group()
  kol.add(silY(0.34, 9, krom(0.15, '#e3e7eb'), 0, 0, 0))
  const tut = mesh(new THREE.CapsuleGeometry(0.72, 4.2, 8, 24).rotateZ(Math.PI / 2), plastik('#14171c', 0.5, 0.3), 0, 4.6, 0)
  kol.add(tut)
  g.add(kol)
  golgeli(g)
  g.add(golge(13, 9, 0.55, 0.45))
  return { grup: g, yaz: (o: number) => void (kol.position.y = 7.4 + o * 5.6) }
}
