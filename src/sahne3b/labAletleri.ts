import * as THREE from 'three'
import { inceCidar } from './cam'
import { YAZI, golge, tuval } from './dokular'
import { SIRA } from './kap'
import { canliEkran, golgeli, krom, kutu, mesh, plastik, sayiYaz, silY, silZ } from './parca'

/** Kimya laboratuvarının ortak aletleri (cm). Tasarımlar bizimdir, marka taşımaz. */

const boru = (n: [number, number, number][], r: number, m: THREE.Material, parca = 60) =>
  new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), parca, r, 10), m)
export { boru as egriBoru }

/** Manyetik karıştırıcı. isitici: ayar düğmesi iki tanedir. Üst yüzün yüksekliği `ust`. */
export const KARISTIRICI = { en: 15, derin: 16, boy: 6.2 }
export function karistiriciYap(ayar: { isitici?: boolean; levha?: string } = {}) {
  const g = new THREE.Group()
  const { en, derin, boy } = KARISTIRICI
  const govde = new THREE.MeshPhysicalMaterial({ color: '#e9ebee', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 })
  const s = new THREE.Shape()
  // Yandan bakınca ön yüzü geriye yatık gövde
  s.moveTo(-derin / 2, 0.5)
  s.lineTo(derin / 2 + 0.6, 0.5)
  s.quadraticCurveTo(derin / 2 + 1, 0.6, derin / 2 + 0.9, 1.1)
  s.lineTo(derin / 2 - 0.3, boy - 1.2)
  s.lineTo(-derin / 2, boy - 1.2)
  s.closePath()
  const geo = new THREE.ExtrudeGeometry(s, { depth: en - 0.6, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 4 })
  geo.translate(0, 0, -(en - 0.6) / 2)
  geo.rotateY(-Math.PI / 2)
  g.add(new THREE.Mesh(geo, govde))
  // Isıya dayanıklı seramik üst levha
  g.add(kutu(en - 0.6, 0.35, derin - 1.4, 0.16, plastik('#2b3038', 0.6, 0.1), 0, boy - 0.95, -0.3))
  g.add(kutu(en - 0.2, 0.6, derin - 1, 0.28, new THREE.MeshPhysicalMaterial({ color: ayar.levha ?? '#f7f8f9', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1 }), 0, boy - 0.3, -0.3))
  const on = new THREE.Group()
  const egim = Math.atan2(1.2, boy - 2.3)
  on.position.set(0, 2.75, derin / 2 + 0.55)
  on.rotation.x = -egim
  const dugmeler = ayar.isitici ? [-3.6, 3.6] : [3.6]
  for (const x of dugmeler) {
    on.add(silZ(1.05, 0.9, plastik('#2f3640', 0.5), x, 0, 0.42, 0.95, 48), silZ(0.86, 0.05, krom(0.35, '#c5cad1'), x, 0, 0.9))
    on.add(kutu(0.13, 0.7, 0.05, 0.02, plastik('#f3f5f7', 0.5), x + 0.24, 0.45, 0.93))
  }
  const led = new THREE.MeshBasicMaterial({ color: '#38e07b' })
  on.add(silZ(0.16, 0.12, led, ayar.isitici ? 0 : -4.4, 0.2, 0.08))
  g.add(on)
  for (const x of [-en / 2 + 1.4, en / 2 - 1.4]) for (const z of [-derin / 2 + 1.4, derin / 2 - 1]) g.add(silY(0.75, 0.55, plastik('#14171c', 0.9, 0), x, 0.27, z))
  golgeli(g)
  const yer = golge(en * 1.5, derin * 1.45, 0.62, 0.5)
  g.add(yer)
  return { grup: g, on, led }
}
/** Karıştırıcı balık: iki ucu yuvarlak beyaz mıknatıs */
export const balikYap = (boy = 2.6, r = 0.32) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, boy - 2 * r, 8, 24).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#fbfbf8', roughness: 0.35, clearcoat: 0.4 }))
  const h = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.16, 8, 24).rotateY(Math.PI / 2), m.material)
  m.add(h)
  m.castShadow = true
  return m
}

/** Döküm tabanlı statif: çubuğun ekseni (0, z=0)'dadır, taban öne uzanır */
export function statifYap(boy: number, taban: [en: number, derin: number] = [13, 20], tabanZ = 7) {
  const g = new THREE.Group()
  g.add(kutu(taban[0], 1.3, taban[1], 0.35, new THREE.MeshPhysicalMaterial({ color: '#3b4452', roughness: 0.6, metalness: 0.3, clearcoat: 0.2 }), 0, 0.65, tabanZ))
  g.add(silY(0.6, boy, krom(0.22, '#d5dae0'), 0, boy / 2 + 0.6, 0), silY(0.95, 1.1, plastik('#1d232c', 0.5), 0, 1.6, 0), mesh(new THREE.SphereGeometry(0.6, 24, 12, 0, 7, 0, Math.PI / 2), krom(0.22, '#d5dae0'), 0, boy + 0.6, 0))
  golgeli(g)
  const yer = golge(taban[0] * 1.35, taban[1] * 1.25, 0.55, 0.5)
  yer.position.z = tabanZ
  g.add(yer)
  return g
}
/** Statif çubuğundan (0,0,0) verilen noktadaki kaba uzanan kıskaç; r: tutulan parçanın yarıçapı */
export function kiskacYap(x: number, z: number, r: number) {
  const g = new THREE.Group()
  const metal = krom(0.34, '#aeb5be')
  const L = Math.hypot(x, z)
  const kol = new THREE.Group()
  kol.rotation.y = -Math.atan2(z, x)
  kol.add(kutu(1.9, 1.9, 1.9, 0.25, plastik('#5a6472', 0.45, 0.3), 0, 0, 0), silZ(0.2, 1.7, metal, 0.05, 0, -1.6), silZ(0.62, 0.24, plastik('#20262e', 0.5), 0.05, 0, -2.4))
  const cubuk = mesh(new THREE.CylinderGeometry(0.34, 0.34, L - r - 1.4, 20), metal, (L - r - 1.4) / 2 + 0.6, 0, 0)
  cubuk.rotation.z = Math.PI / 2
  kol.add(cubuk, kutu(1.1, 1.1, 1.5, 0.22, metal, L - r - 1, 0, 0))
  // Mantar kaplı iki çene
  for (const s of [1, -1]) {
    const cene = mesh(new THREE.TorusGeometry(r + 0.32, 0.24, 10, 28, Math.PI * 0.78), metal, L, 0, 0)
    cene.rotation.set(Math.PI / 2, 0, s > 0 ? Math.PI * 0.98 - 0.02 : -Math.PI * 0.76)
    const mantar = mesh(new THREE.TorusGeometry(r + 0.11, 0.13, 8, 28, Math.PI * 0.62), plastik('#a8743e', 0.9, 0), L, 0, 0)
    mantar.rotation.copy(cene.rotation)
    mantar.rotation.z += s > 0 ? -0.12 : 0.28
    kol.add(cene, mantar)
  }
  g.add(kol)
  return golgeli(g)
}

/** Geriye yatık ekranlı küçük masa ölçeri. yaz: yedi parçalı rakamlarla gösterir. */
export function masaOlceri(ad: string, birim: string, o: { en?: number; /** Verilirse ekranda iki satır vardır; ikinci satırın birimi */ ikinci?: string } = {}) {
  const en = o.en ?? 9.4
  const g = new THREE.Group()
  const [boy, derin] = [6.6, 6.5]
  const s = new THREE.Shape()
  s.moveTo(-derin / 2, 0.35)
  s.lineTo(derin / 2, 0.35)
  s.lineTo(derin / 2, 1.1)
  s.lineTo(-derin / 2 + 2.4, boy)
  s.lineTo(-derin / 2, boy)
  s.closePath()
  const geo = new THREE.ExtrudeGeometry(s, { depth: en - 0.7, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 5 })
  geo.translate(0, 0, -(en - 0.7) / 2)
  geo.rotateY(-Math.PI / 2)
  g.add(new THREE.Mesh(geo, plastik('#f0f2f4', 0.42, 0.35)))
  const on = new THREE.Group()
  const dz = derin - 2.4
  const dy = boy - 1.1
  on.position.set(0, (boy + 1.1) / 2, (derin / 2 - derin / 2 + 2.4) / 2)
  on.rotation.x = -Math.atan2(dz, dy)
  const yuzBoy = Math.hypot(dz, dy)
  const kalin = 0.36
  on.add(kutu(en - 0.5, yuzBoy - 0.3, 0.12, 0.06, plastik('#26303d', 0.5, 0.3), 0, 0, kalin))
  const [ew, eh] = [en - 1.3, o.ikinci ? 3.9 : 3.1]
  const ekranY = o.ikinci ? 0.62 : 0.7
  const [W, H] = [900, Math.round((900 * eh) / ew)]
  const { c, doku } = canliEkran(W, H)
  on.add(kutu(ew + 0.25, eh + 0.25, 0.12, 0.05, plastik('#0c0f13', 0.25, 0.9), 0, ekranY, kalin + 0.05))
  on.add(mesh(new THREE.PlaneGeometry(ew, eh), new THREE.MeshPhysicalMaterial({ map: doku, emissiveMap: doku, emissive: '#ffffff', emissiveIntensity: 0.62, roughness: 0.25, clearcoat: 0.4 }), 0, ekranY, kalin + 0.125))
  const adY = -yuzBoy / 2 + 0.95
  const etiket = mesh(new THREE.PlaneGeometry(en - 1.3, 0.95), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(810, 95, (k, w, h) => {
    k.fillStyle = '#f2f6fb'
    k.textAlign = 'center'
    k.textBaseline = 'middle'
    let p = 84
    do k.font = `800 ${p--}px ${YAZI}`
    while (k.measureText(ad).width > w * 0.96)
    k.fillText(ad, w / 2, h / 2 + 4)
  }) }), 0, adY, kalin + 0.075)
  on.add(etiket)
  g.add(on)
  golgeli(g)
  g.add(golge(en * 1.5, derin * 1.6, 0.6, 0.45))
  let son = ''
  return {
    grup: g,
    /** null: ekran boş */
    yaz(metin: string | null, alt?: string) {
      const im = `${metin}/${alt}`
      if (im === son) return
      son = im
      c.fillStyle = '#b9c9b4'
      c.fillRect(0, 0, W, H)
      const satir = (m: string, br: string, y0: number, boy: number, yaziPx: number) => {
        const [bw, bh] = [boy * 0.62, boy * 0.72]
        const n = m.replace(/[.]/, '').length
        c.font = `800 ${yaziPx}px ${YAZI}`
        const birimEn = c.measureText(br).width
        const k = Math.min(1, (W - 90 - birimEn) / (n * bw * 1.3))
        const y = y0 + (boy - bh) / 2
        const son = o.ikinci ? W - 60 - birimEn - n * bw * k * 1.3 : 46
        sayiYaz(c, m, son, y, bw * k, bh, '#141d18', 'rgba(20,29,24,.06)')
        c.fillStyle = '#141d18'
        c.textAlign = 'right'
        c.textBaseline = 'alphabetic'
        c.fillText(br, W - 34, y + bh)
      }
      if (metin !== null && o.ikinci) {
        satir(metin, birim, 0, H / 2, 82)
        satir(alt ?? '', o.ikinci, H / 2, H / 2, 82)
        c.fillStyle = 'rgba(20,29,24,.35)'
        c.fillRect(24, H / 2 - 2, W - 48, 4)
      } else if (metin !== null) satir(metin, birim, 0, Math.min(H, 380), 96)
      doku.needsUpdate = true
    },
  }
}

/** pH elektrodu veya iletkenlik ucu; alt ucu (0,0,0)'da, yukarı uzanır */
export function elektrotYap(tur: 'ph' | 'iletkenlik', boy = 13) {
  const g = new THREE.Group()
  if (tur === 'ph') {
    g.add(mesh(new THREE.SphereGeometry(0.44, 28, 18), new THREE.MeshPhysicalMaterial({ color: '#dff1f5', roughness: 0.05, transparent: true, opacity: 0.6, clearcoat: 1 }), 0, 0.44, 0))
    g.add(silY(0.5, boy - 0.8, new THREE.MeshPhysicalMaterial({ color: '#cfdde2', roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.72 }), 0, boy / 2 + 0.4, 0))
    g.add(silY(0.1, boy - 1, krom(0.3, '#9a8f7c'), 0, boy / 2 + 0.4, 0), silY(0.32, 0.5, plastik('#e8e2d2', 0.8, 0), 0, 1.4, 0))
  } else {
    g.add(silY(0.55, boy - 0.2, plastik('#20262e', 0.45, 0.3), 0, boy / 2 + 0.1, 0))
    // Uçtaki pencerede iki platin halka
    g.add(silY(0.4, 0.2, krom(0.5, '#6f7278'), 0, 0.05, 0))
    for (const y of [0.35, 0.75]) g.add(silY(0.57, 0.12, krom(0.2, '#d9dde2'), 0, y, 0))
  }
  g.add(silY(0.72, 3.2, plastik(tur === 'ph' ? '#1f5fbf' : '#8a2f3c', 0.4, 0.5), 0, boy + 1.4, 0, 0.62), silY(0.3, 1.3, plastik('#15191f', 0.6), 0, boy + 3.4, 0, 0.22))
  return golgeli(g)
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

/** Isıtıcılı su banyosu: cam tekne, içinde su, yanında sıcaklık göstergesi. Kabın duracağı yükseklik `taban`. */
export function suBanyosu(keskin: THREE.CubeTexture, [en, derin, boy]: [number, number, number] = [21, 15, 8.4], suBoy = 5.6) {
  const grup = new THREE.Group()
  const taban = new THREE.Group()
  taban.add(kutu(en + 1.6, 3.2, derin + 1.6, 0.5, plastik('#e8eaed', 0.4, 0.4), 0, 1.7, 0), kutu(en - 1, 0.3, derin - 1, 0.1, krom(0.4, '#b9bec5'), 0, 3.4, 0))
  golgeli(taban)
  grup.add(taban, golge(en * 1.4, derin * 1.5, 0.6, 0.5))
  const A = 3.5
  const duvar = (w: number, x: number, z: number, d: number) => {
    const m = mesh(new THREE.PlaneGeometry(w, boy), inceCidar(keskin, 'on', { yansima: 0.9, kenar: 0.35 }), x, A + boy / 2, z)
    ;(m.material as THREE.ShaderMaterial).side = THREE.DoubleSide
    m.rotation.y = d
    m.renderOrder = z > 0 ? SIRA.on + 1 : SIRA.arka
    grup.add(m)
  }
  duvar(en, 0, derin / 2, 0)
  duvar(en, 0, -derin / 2, 0)
  duvar(derin, -en / 2, 0, Math.PI / 2)
  duvar(derin, en / 2, 0, Math.PI / 2)
  const cerceve = plastik('#2b323d', 0.5, 0.2)
  for (const z of [-1, 1]) grup.add(kutu(en + 0.7, 0.5, 0.6, 0.2, cerceve, 0, A + boy, (z * derin) / 2))
  for (const x of [-1, 1]) grup.add(kutu(0.6, 0.5, derin, 0.2, cerceve, (x * en) / 2, A + boy, 0))
  const banyo = mesh(new THREE.BoxGeometry(en - 0.2, suBoy, derin - 0.2), new THREE.MeshPhysicalMaterial({ color: '#9fd3e4', transparent: true, opacity: 0.32, roughness: 0.04, clearcoat: 1, depthWrite: false }), 0, A + suBoy / 2 + 0.05, 0)
  banyo.renderOrder = SIRA.on
  grup.add(banyo)
  const olcer = masaOlceri('BANYO', '°C', { en: 8.4 })
  const x = en / 2 + 5.9
  olcer.grup.position.set(x, 0, 6)
  olcer.grup.rotation.y = -0.2
  const uc = boru([[en / 2 - 2.1, A + 1, 3], [en / 2 - 2.1, A + boy + 1.4, 3], [en / 2 - 0.1, A + boy + 3, 3.4], [x - 1.4, 9, 1], [x + 0.2, 2, 2.4]], 0.17, krom(0.35, '#b7bdc5'))
  uc.castShadow = true
  grup.add(olcer.grup, uc)
  return { grup, taban: A + 0.12, yaz: (t: number) => olcer.yaz(t.toFixed(1)) }
}

/** 0,1 g duyarlı terazi */
export function teraziYap() {
  const g = new THREE.Group()
  const [en, derin] = [13.5, 15.5]
  g.add(kutu(en, 3.6, derin, 0.7, plastik('#eceef1', 0.42, 0.4), 0, 2.2, 0), silY(1.4, 0.9, krom(0.3), 0, 4.4, -1.6), silY(5.6, 0.32, krom(0.16, '#e3e7eb'), 0, 5, -1.6, 5.6, 72))
  const on = new THREE.Group()
  on.position.set(0, 2.4, derin / 2)
  const [W, H] = [840, 230]
  const { c, doku } = canliEkran(W, H)
  on.add(kutu(9.2, 2.7, 0.3, 0.12, plastik('#20262e', 0.4, 0.4), 0, 0.05, 0.02), mesh(new THREE.PlaneGeometry(8.5, 2.25), new THREE.MeshPhysicalMaterial({ map: doku, emissiveMap: doku, emissive: '#ffffff', emissiveIntensity: 0.62, roughness: 0.25 }), 0, 0.05, 0.18))
  g.add(on)
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(silY(0.8, 0.5, plastik('#14171c', 0.9, 0), x * 5.4, 0.25, z * 6.2))
  golgeli(g)
  g.add(golge(en * 1.5, derin * 1.4, 0.6, 0.5))
  let son = ''
  return {
    grup: g,
    yaz(gram: number) {
      const s = gram.toFixed(1)
      if (s === son) return
      son = s
      c.fillStyle = '#b9c9b4'
      c.fillRect(0, 0, W, H)
      const n = s.replace('.', '').length
      sayiYaz(c, s, W - 130 - n * 98 * 1.3, 35, 98, 160, '#141d18', '')
      c.fillStyle = '#141d18'
      c.font = `800 88px ${YAZI}`
      c.textAlign = 'right'
      c.textBaseline = 'alphabetic'
      c.fillText('g', W - 36, 195)
      doku.needsUpdate = true
    },
  }
}
