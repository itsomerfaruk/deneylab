import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BEHER, duzeydenBoy } from '../fizik'
import { TERAZI_X } from '../masa'
import { golge, tuval, YAZI } from '@/sahne3b/dokular'

const krom = () => new THREE.MeshStandardMaterial({ color: '#d9dde2', metalness: 1, roughness: 0.16 })
const plastik = (renk: string, r = 0.45) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: r, clearcoat: 0.25, clearcoatRoughness: 0.4 })
const sil = (r: number, h: number, m: THREE.Material, y = 0, r2 = r) => {
  const x = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 40), m)
  x.position.y = y
  return x
}
const golgeli = (g: THREE.Object3D) => {
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !((o as THREE.Mesh).material as THREE.Material).transparent) o.castShadow = o.receiveShadow = true
  })
  return g
}

/** Yaylı dinamometre, 0-10 N. y = 0 alt kancanın içi, yani ipin bağlandığı yer. */
export const DINAMO = { cmN: 0.6, tupAlt: 2.6, tupBoy: 9.3, boy: 14.5 }
const YAY_TUR = 26
export function dinamometreYap(tupMalzemesi: THREE.Material) {
  const g = new THREE.Group() // gövde: yük artınca yerinde kalır
  const { cmN, tupAlt, tupBoy } = DINAMO
  const R = 1.32
  const SIFIR = 2.35 // sıfır çizgisinin tüpün üstünden uzaklığı
  const turuncu = plastik('#ef7d1a', 0.4)
  // Saydam tüpün içinde ölçek kartı; önünde yay ve kırmızı gösterge
  const en = 2.36
  const kart = tuval(Math.round(en * 150), Math.round(tupBoy * 150), (c, w, h) => {
    c.fillStyle = '#fbfbf7'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(20,30,60,.05)'
    c.fillRect(w * 0.36, 0, w * 0.28, h)
    const px = h / tupBoy
    c.fillStyle = '#101830'
    c.textBaseline = 'middle'
    for (let i = 0; i <= 50; i++) {
      const y = (SIFIR + (i / 5) * cmN) * px
      const tam = i % 5 === 0
      const u = tam ? w * 0.13 : w * 0.075
      c.fillRect(w * 0.64, y - (tam ? 3 : 1.5), u, tam ? 6 : 3)
      c.fillRect(w * 0.36 - u, y - (tam ? 3 : 1.5), u, tam ? 6 : 3)
      if (tam && i % 10 === 0) {
        c.font = `700 78px ${YAZI}`
        c.textAlign = 'center'
        c.fillText(String(i / 5), i === 50 ? w * 0.885 : w * 0.88, y + 3)
        c.fillText(String(i / 5), i === 50 ? w * 0.115 : w * 0.12, y + 3)
      }
    }
    c.font = `800 100px ${YAZI}`
    c.textAlign = 'center'
    c.fillText('N', w * 0.86, 0.9 * px)
  })
  const kartMal = new THREE.MeshStandardMaterial({ map: kart, roughness: 0.6 })
  const orta = tupAlt + tupBoy / 2
  const levha = new THREE.Mesh(new THREE.BoxGeometry(en, tupBoy, 0.08), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? kartMal : plastik('#f4f4ef', 0.6))))
  levha.position.set(0, orta, -0.3)
  const tup = new THREE.Mesh(new THREE.CylinderGeometry(R, R, tupBoy, 56, 1, true), tupMalzemesi)
  tup.position.y = orta
  const ust = sil(R + 0.1, 1.0, turuncu, tupAlt + tupBoy + 0.35)
  const alt = sil(R + 0.1, 0.5, turuncu, tupAlt - 0.1)
  const boyun = sil(0.3, 0.45, krom(), tupAlt + tupBoy + 1.0)
  const halka = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.09, 12, 36), krom())
  halka.position.y = tupAlt + tupBoy + 1.62
  const yay = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#c3c9d1', metalness: 1, roughness: 0.22 }))
  g.add(levha, tup, ust, alt, boyun, halka, yay)
  // Yükle birlikte inen parça: kırmızı gösterge, çubuk ve kanca
  const inen = new THREE.Group()
  const kirmiziMal = new THREE.MeshStandardMaterial({ color: '#d1081f', roughness: 0.4 })
  const sifirY = tupAlt + tupBoy - SIFIR
  const gosterge = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 0.3), kirmiziMal)
  gosterge.position.set(0, sifirY, 0.05)
  const pul = sil(0.4, 0.2, kirmiziMal, sifirY - 0.02)
  pul.position.z = 0.15
  const cubuk = sil(0.1, sifirY - 0.9, krom(), (sifirY - 0.9) / 2 + 0.9)
  cubuk.position.z = 0.12
  const egri = new THREE.CatmullRomCurve3([[0, 1.0, 0.12], [0, 0.62, 0.05], [0.2, 0.42, 0], [0.32, 0.16, 0], [0.2, -0.1, 0], [0, -0.17, 0], [-0.22, -0.06, 0], [-0.3, 0.16, 0]].map((p) => new THREE.Vector3(...(p as [number, number, number]))))
  inen.add(gosterge, pul, cubuk, new THREE.Mesh(new THREE.TubeGeometry(egri, 40, 0.085, 10), krom()))
  g.add(inen)
  golgeli(g)
  tup.castShadow = false
  let son = -1
  /** Yayın telini, göstergenin indiği yere kadar uzatarak yeniden çizer */
  const uzat = (cm: number) => {
    inen.position.y = -cm
    if (Math.abs(cm - son) < 0.004) return
    son = cm
    const ustY = tupAlt + tupBoy
    const boy = SIFIR + cm - 0.1
    class Helis extends THREE.Curve<THREE.Vector3> {
      getPoint(t: number, h = new THREE.Vector3()) {
        const a = t * YAY_TUR * Math.PI * 2
        return h.set(Math.cos(a) * 0.27, ustY - t * boy, 0.15 + Math.sin(a) * 0.27)
      }
      getPointAt(t: number, h?: THREE.Vector3) {
        return this.getPoint(t, h)
      }
    }
    yay.geometry.dispose()
    yay.geometry = new THREE.TubeGeometry(new Helis(), YAY_TUR * 14, 0.034, 5)
  }
  uzat(0)
  return { grup: g, uzat }
}

/** Destek çubuğu, döküm taban, bağlama parçası ve yatay kol. Kol, dinamometreyle birlikte iner çıkar. */
export function destekYap() {
  const g = new THREE.Group()
  const X = -11.5
  const Z = -4.2
  const dokum = new THREE.MeshStandardMaterial({ color: '#2b3442', metalness: 0.35, roughness: 0.55 })
  const taban = new THREE.Mesh(new RoundedBoxGeometry(11, 1.3, 17, 4, 0.35), dokum)
  taban.position.set(X, 0.65, 0)
  const cubuk = sil(0.6, 74, krom(), 37 + 1.2)
  cubuk.position.x = X
  cubuk.position.z = Z
  const somun = sil(1.0, 0.8, dokum, 1.6)
  somun.position.x = X
  somun.position.z = Z
  const kol = new THREE.Group()
  const uzun = Math.hypot(X, Z) + 2.4
  const yatay = sil(0.42, uzun, krom())
  yatay.rotation.z = Math.PI / 2
  yatay.position.x = uzun / 2 - 2
  const parca = new THREE.Mesh(new RoundedBoxGeometry(2.5, 2.1, 2.5, 3, 0.35), dokum)
  const vida = sil(0.24, 2.2, krom())
  vida.rotation.x = Math.PI / 2
  vida.position.set(0, 0.1, 1.9)
  const topuz = sil(0.72, 0.6, plastik('#11161f', 0.5))
  topuz.rotation.x = Math.PI / 2
  topuz.position.set(0, 0.1, 3.1)
  const kanca = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 10, 24), krom())
  kol.add(yatay, parca, vida, topuz)
  kol.position.set(X, 0, Z)
  kol.rotation.y = Math.atan2(Z, -X)
  kanca.position.set(Math.hypot(X, Z), -0.62, 0)
  kol.add(kanca)
  const gl = golge(17, 23, 0.55, 0.45)
  gl.position.x = X
  g.add(taban, cubuk, somun, kol, gl)
  golgeli(g)
  return { grup: g, kol }
}

const YEDI = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg']
function rakam(c: CanvasRenderingContext2D, n: number, x: number, y: number, w: number, h: number, renk: string) {
  const k = w * 0.17
  const y2 = h / 2
  const s: Record<string, [number, number, number, number]> = {
    a: [k, 0, w - 2 * k, k], g: [k, y2 - k / 2, w - 2 * k, k], d: [k, h - k, w - 2 * k, k],
    f: [0, k, k, y2 - 1.4 * k], b: [w - k, k, k, y2 - 1.4 * k], e: [0, y2 + 0.4 * k, k, y2 - 1.4 * k], c: [w - k, y2 + 0.4 * k, k, y2 - 1.4 * k],
  }
  c.save()
  c.translate(x, y)
  c.transform(1, 0, -0.09, 1, h * 0.09, 0)
  c.fillStyle = renk
  for (const p of YEDI[n]) c.fillRect(...s[p])
  c.restore()
}

/** Dijital laboratuvar terazisi: çelik kefe, sıvı kristal ekran, düğmeler */
export const TERAZI = { x: TERAZI_X, kefeY: 3.35 }
export function teraziYap() {
  const g = new THREE.Group()
  const govde = new THREE.Mesh(new RoundedBoxGeometry(12, 2.3, 15.5, 5, 0.6), plastik('#e8ebef', 0.5))
  govde.position.set(0, 1.45, 1.2)
  const kefeAlt = sil(3.4, 0.5, plastik('#3a4454', 0.6), 2.75)
  const kefe = sil(4.7, 0.28, new THREE.MeshStandardMaterial({ color: '#d6dadf', metalness: 0.72, roughness: 0.42 }), 3.1)
  const kenar = new THREE.Mesh(new THREE.TorusGeometry(4.68, 0.1, 10, 80), krom())
  kenar.rotation.x = Math.PI / 2
  kenar.position.y = 3.22
  kefeAlt.position.z = kefe.position.z = kenar.position.z = 0
  const t = document.createElement('canvas')
  t.width = 640
  t.height = 176
  const ekranDoku = new THREE.CanvasTexture(t)
  ekranDoku.colorSpace = THREE.SRGBColorSpace
  ekranDoku.anisotropy = 8
  // Ön yüz: ekran ve düğmeler
  const cerceve = new THREE.Mesh(new RoundedBoxGeometry(6.9, 1.72, 0.2, 3, 0.09), plastik('#1d2532', 0.35))
  cerceve.position.set(-1.7, 1.45, 8.93)
  const ekran = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 1.42), new THREE.MeshStandardMaterial({ map: ekranDoku, emissiveMap: ekranDoku, emissive: '#ffffff', emissiveIntensity: 0.45, roughness: 0.25 }))
  ekran.position.set(-1.7, 1.45, 9.04)
  const dugme = (x: number, renk: string, yazi: string) => {
    const d = new THREE.Mesh(new RoundedBoxGeometry(1.55, 1.05, 0.2, 3, 0.09), plastik(renk, 0.45))
    d.position.set(x, 1.45, 8.95)
    const y = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ transparent: true, map: tuval(192, 96, (c, w, h) => {
      c.fillStyle = '#fff'
      c.font = `700 50px ${YAZI}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(yazi, w / 2, h / 2 + 3)
    }) }))
    y.position.set(x, 1.45, 9.07)
    g.add(d, y)
  }
  dugme(2.9, '#2563eb', 'DARA')
  dugme(4.7, '#4b5565', 'AÇ')
  for (const [x, z] of [[-5, -5.4], [5, -5.4], [-5, 7.6], [5, 7.6]]) {
    const a = sil(0.55, 0.4, plastik('#1b212b', 0.8), 0.2)
    a.position.x = x
    a.position.z = z
    g.add(a)
  }
  const gl = golge(19, 23, 0.6, 0.45)
  gl.position.z = 1.2
  g.add(govde, kefeAlt, kefe, kenar, cerceve, ekran, gl)
  golgeli(g)
  g.position.x = TERAZI.x
  let son = ''
  const yaz = (gram: number) => {
    const s = String(Math.round(gram))
    if (s === son) return false
    son = s
    const c = t.getContext('2d')!
    c.fillStyle = '#b7c9b4'
    c.fillRect(0, 0, 640, 176)
    for (let i = 0; i < 4; i++) {
      const x = 60 + i * 108
      rakam(c, 8, x, 24, 80, 128, 'rgba(20,40,30,.055)')
      const r = s[s.length - 4 + i]
      if (r !== undefined) rakam(c, +r, x, 24, 80, 128, '#14231c')
    }
    c.fillStyle = '#14231c'
    c.font = `700 84px ${YAZI}`
    c.fillText('g', 528, 146)
    ekranDoku.needsUpdate = true
    return true
  }
  yaz(0)
  return { grup: g, yaz }
}

/** Cama basılı beyaz ölçek; çizgilerin yeri hacimden hesaplanır. */
export function olcekYap(R: number, Ri: number, tb: number, H: number, enCok: number, aralik: number, yazili: number, aci: number, yayGenislik: number, not?: string) {
  const px = 72
  const w = Math.round(R * yayGenislik * px)
  const h = Math.round(H * px)
  const k = R / 4.75
  const d = tuval(w, h, (c) => {
    c.fillStyle = c.strokeStyle = 'rgba(255,255,255,.96)'
    c.textBaseline = 'middle'
    const y = (ml: number) => h - (tb + ml / (Math.PI * Ri * Ri)) * px
    for (let ml = aralik; ml <= enCok; ml += aralik) {
      const tam = ml % yazili === 0
      const u = (tam ? 1.25 : 0.7) * px * k
      c.fillRect(w * 0.12, y(ml) - 2.5 * k, u, 5 * k)
      if (tam) {
        c.font = `600 ${0.72 * px * k}px ${YAZI}`
        c.fillText(String(ml), w * 0.12 + 1.5 * px * k, y(ml) + 1)
      }
    }
    c.font = `600 ${0.62 * px * k}px ${YAZI}`
    c.fillText('mL', w * 0.12 + 1.5 * px * k, y(enCok) - 0.95 * px * k)
    if (not) {
      c.font = `600 ${0.5 * px * k}px ${YAZI}`
      c.fillText(not, w * 0.12, y(enCok) - 1.75 * px * k)
    }
  })
  const g = new THREE.CylinderGeometry(R + 0.012, R + 0.012, H, 48, 1, true, aci - yayGenislik / 2, yayGenislik)
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: d, transparent: true, depthWrite: false, toneMapped: false }))
  m.position.y = H / 2
  m.renderOrder = 6
  return m
}

/** Taşma borusu: beherin yan yüzünden çıkar, hafifçe aşağı iner. Alt kenarı 900 mL düzeyindedir. */
export const BORU = { r: 0.52, y: BEHER.taban + duzeydenBoy(BEHER.tasmaMl) + 0.42, son: new THREE.Vector3(9.95, 0, 0) }
export function boruYolu() {
  const { y } = BORU
  const e = new THREE.CatmullRomCurve3([new THREE.Vector3(4.62, y, 0), new THREE.Vector3(6.2, y - 0.08, 0), new THREE.Vector3(8.2, y - 0.62, 0), new THREE.Vector3(9.95, y - 1.35, 0)])
  BORU.son.set(9.95, y - 1.35, 0)
  return e
}
