import * as THREE from 'three'
import { inceCidar } from '@/sahne3b/cam'
import { YAZI, rastgele, tuval } from '@/sahne3b/dokular'
import { golgeli, krom, kutu, mesh, plastik, silY } from '@/sahne3b/parca'
import type { MetalId } from '../fizik'
import { DONUK, EKSEN, HALKA, METAL, TABAN, TUP } from './yerlesim'

/** Metallerin temiz yüzeydeki görünüşü: sezyum soluk altın sarısı, ötekiler gümüş renginin tonları */
const GORUNUM: Record<string, { renk: string; puruz: number }> = {
  sezyum: { renk: '#e3bf6d', puruz: 0.24 },
  potasyum: { renk: '#b9c3d6', puruz: 0.32 },
  kalsiyum: { renk: '#a9a59a', puruz: 0.52 },
  magnezyum: { renk: '#e6eaee', puruz: 0.2 },
}
const nikel = () => krom(0.3, '#b9b8b3')

/** Kaplanmış metalin hafif bulutlu yüzeyi */
function metalYuzey(id: MetalId) {
  const { renk, puruz } = GORUNUM[id]
  const r = rastgele(id.length * 37 + 5)
  const d = tuval(256, 256, (c) => {
    c.fillStyle = '#8c8c8c'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 90; i++) {
      const [x, y, R] = [r() * 256, r() * 256, 14 + r() * 46]
      const g = c.createRadialGradient(x, y, 0, x, y, R)
      const k = r() > 0.5 ? 190 : 70
      g.addColorStop(0, `rgba(${k},${k},${k},.3)`)
      g.addColorStop(1, `rgba(${k},${k},${k},0)`)
      c.fillStyle = g
      c.fillRect(0, 0, 256, 256)
    }
  }, false)
  return new THREE.MeshStandardMaterial({ color: renk, metalness: 1, roughness: puruz * 1.7, roughnessMap: d, envMapIntensity: 2.4 })
}
const tel = (n: [number, number, number][], r: number, m: THREE.Material) =>
  new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), 48, r, 10), m)
/** Ekseni x olan dönel yüzey: [x, r] noktaları */
function donelX(n: [number, number][], parca = 96) {
  const g = new THREE.LatheGeometry(n.map(([x, r]) => new THREE.Vector2(r, x)), parca)
  return g.rotateZ(-Math.PI / 2)
}
const silX = (r: number, h: number, m: THREE.Material, x: number, r2 = r, parca = 64) => {
  const o = mesh(new THREE.CylinderGeometry(r2, r, h, parca), m, x, EKSEN, 0)
  o.rotation.z = -Math.PI / 2
  return o
}

/** Fotosel: havası boşaltılmış cam tüp, kuvars pencere, metal yüzey ve halka biçimli toplayıcı uç. Tasarım bizimdir. */
export function tupYap(id: MetalId, ad: string, keskin: THREE.CubeTexture) {
  const g = new THREE.Group()
  const opak = new THREE.Group()
  // Taşıyıcı blok: tüple birlikte kalkar, önünde metalin adı yazar
  const T = TABAN.boy
  opak.add(kutu(12.2, 1.35, 4.6, 0.16, plastik('#242a33', 0.5, 0.25), 2.2, T + 0.68, 0))
  const etiket = mesh(new THREE.PlaneGeometry(7.4, 1.12), new THREE.MeshStandardMaterial({ roughness: 0.55, map: tuval(888, 134, (c, w, h) => {
    c.fillStyle = '#f4f1e6'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#1b222c'
    c.lineWidth = 6
    c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#141a22'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    let p = 100
    do c.font = `800 ${p--}px ${YAZI}`
    while (c.measureText(ad).width > w - 50)
    c.fillText(ad, w / 2, h / 2 + 6)
  }) }), 2.2, T + 0.69, 2.305)
  opak.add(etiket)
  // Tüpü tutan iki yatak ve yaylı kelepçe
  const siyah = plastik('#171b21', 0.55, 0.2)
  for (const x of [TUP.bas + 1.15, 6.15]) {
    opak.add(kutu(0.62, EKSEN - TUP.r - T - 0.9, 1.7, 0.1, siyah, x, (EKSEN - TUP.r + T + 1.1) / 2, 0))
    const yatak = mesh(new THREE.TorusGeometry(TUP.r + 0.13, 0.16, 12, 60, Math.PI * 0.86), siyah, x, EKSEN, 0)
    yatak.scale.z = 2
    yatak.rotation.set(0, Math.PI / 2, 0)
    yatak.rotateZ(Math.PI * 1.07)
    const kelepce = mesh(new THREE.TorusGeometry(TUP.r + 0.05, 0.035, 8, 90), krom(0.25, '#cfd4da'), x, EKSEN, 0)
    kelepce.scale.z = 3.4
    kelepce.rotation.y = Math.PI / 2
    opak.add(yatak, kelepce)
  }
  // Pencerenin cama kaynaştığı metal halka
  const bilezik = new THREE.Mesh(donelX([[-0.32, TUP.r - 0.12], [-0.32, TUP.r + 0.07], [-0.24, TUP.r + 0.12], [0.24, TUP.r + 0.12], [0.32, TUP.r + 0.07], [0.32, TUP.r - 0.12]]), krom(0.26, '#c3c7cc'))
  bilezik.position.set(TUP.bas + 0.34, EKSEN, 0)
  opak.add(bilezik)

  // Metal yüzey: nikel çanağın içinde, ışığa ve öne dönük
  const ni = nikel()
  const canak = new THREE.Group()
  const yuzey = metalYuzey(id)
  const x90 = (o: THREE.Mesh) => {
    o.rotation.z = Math.PI / 2
    return o
  }
  canak.add(
    x90(mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.3, 64, 1, true), ni, 0.05, 0, 0)),
    x90(mesh(new THREE.CylinderGeometry(1.02, 0.7, 0.16, 64), ni, 0.24, 0, 0)),
    x90(mesh(new THREE.CylinderGeometry(METAL.r, METAL.r, 0.05, 64), yuzey, 0, 0, 0)),
  )
  const yaka = mesh(new THREE.RingGeometry(METAL.r, 1.02, 64), krom(0.42, '#8f8e8a'), -0.028, 0, 0)
  yaka.rotation.y = -Math.PI / 2
  const kenar = mesh(new THREE.TorusGeometry(1.02, 0.045, 10, 64), ni, -0.09, 0, 0)
  kenar.rotation.y = Math.PI / 2
  canak.add(yaka, kenar)
  canak.position.set(METAL.x, EKSEN, 0)
  canak.rotation.y = DONUK
  // Halka biçimli toplayıcı uç: ışık ortasından geçer
  const halka = mesh(new THREE.TorusGeometry(HALKA.r, 0.075, 14, 90), krom(0.2, '#e2e2de'), HALKA.x, EKSEN, 0)
  halka.rotation.y = Math.PI / 2 + DONUK
  // Taşıyıcı teller ve cam ayak
  const E = EKSEN
  const alt = HALKA.r * Math.cos(0.15)
  opak.add(canak, halka)
  opak.add(tel([[HALKA.x, E - alt - 0.03, 0], [HALKA.x + 0.25, E - 1.42, 0], [HALKA.x + 1.4, E - 1.5, 0], [4.6, E - 1.5, 0], [6, E - 1.05, 0.1], [7.6, E - 0.45, 0.2]], 0.06, ni))
  opak.add(tel([[METAL.x + 0.3, E, -0.05], [METAL.x + 0.9, E, 0], [6.3, E + 0.1, 0], [7.6, E + 0.3, 0]], 0.085, ni))
  opak.add(tel([[METAL.x + 0.22, E + 0.62, -0.1], [METAL.x + 0.8, E + 0.6, 0], [6.3, E + 0.45, 0], [7.6, E + 0.4, 0]], 0.05, ni))
  // Siyah dip ve bağlantı başlığı
  opak.add(silX(1.62, 1.35, plastik('#14171c', 0.32, 0.7), TUP.son - 0.1, 1.55), silX(1.66, 0.16, plastik('#0f1216', 0.4, 0.5), TUP.son - 0.72))
  opak.add(kutu(1.5, EKSEN + 1.35 - T - 0.1, 3, 0.2, plastik('#2b323d', 0.5, 0.2), TUP.son + 1.2, (EKSEN + 1.35 + T) / 2, 0))
  golgeli(opak)

  // Cam: silindir gövde, dibe doğru daralan omuz, üstte havanın boşaltıldığı kapanmış uç
  const omuz: [number, number][] = []
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2)
    omuz.push([6.35 + Math.sin(a) * 0.95, 1.5 + Math.cos(a) * 0.5])
  }
  const profil: [number, number][] = [[TUP.bas + 0.6, TUP.r], [0, TUP.r], [3, TUP.r], ...omuz]
  const camG = donelX(profil, 128)
  const ayakG = donelX([[7.3, 0.95], [6.5, 0.86], [6.2, 0.62], [6.1, 0]], 48)
  const memeG = new THREE.LatheGeometry([[0.42, -0.08], [0.3, 0.06], [0.2, 0.28], [0.13, 0.5], [0.05, 0.62], [0, 0.64]].map(([r, y]) => new THREE.Vector2(r, y)), 32)
  const pencereG = new THREE.CircleGeometry(TUP.r - 0.02, 72).rotateY(-Math.PI / 2)
  const cam = new THREE.Group()
  const on = inceCidar(keskin, 'on', { yansima: 1.05, kenar: 0.42 })
  const arka = inceCidar(keskin, 'arka', { yansima: 0.6, kenar: 0.34 })
  const pencereM = inceCidar(keskin, 'on', { yansima: 0.7, kenar: 0.12 })
  pencereM.side = THREE.DoubleSide
  const ekle = (geo: THREE.BufferGeometry, m: THREE.Material, sira: number, x = 0, y = EKSEN, z = 0) => {
    const o = mesh(geo, m, x, y, z)
    o.renderOrder = sira
    cam.add(o)
  }
  ekle(camG, arka, 1)
  ekle(ayakG, arka, 1)
  ekle(ayakG, on, 2)
  ekle(pencereG, pencereM, 8, TUP.bas + 0.06)
  ekle(camG, on, 9)
  ekle(memeG, on, 9, 3.1, EKSEN + TUP.r - 0.04)
  g.add(opak, cam, silY(0.01, 0.01, ni))
  return { grup: g, yuzey }
}
