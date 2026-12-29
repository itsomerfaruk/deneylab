import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { YAZI, golge, rakam, tuval } from '@/sahne3b/dokular'
import { GUC, METRE, METRE_UC, metreMatrisi } from './yerlesim'

export const plastik = (renk: string, r = 0.5, cila = 0.2) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: r, clearcoat: cila, clearcoatRoughness: 0.4 })
export const krom = (r = 0.18, renk = '#dfe3e8') => new THREE.MeshStandardMaterial({ color: renk, metalness: 1, roughness: r })
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  return o
}
export const kutu = (w: number, h: number, d: number, r: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z)
/** Ekseni z olan silindir (ön yüzlerdeki düğme ve uçlar için) */
export const silZ = (r: number, h: number, m: THREE.Material, x: number, y: number, z: number, r2 = r, parca = 40) => {
  const o = mesh(new THREE.CylinderGeometry(r2, r, h, parca), m, x, y, z)
  o.rotation.x = Math.PI / 2
  return o
}
export const golgeli = <T extends THREE.Object3D>(g: T) => {
  g.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh && ![m.material].flat().some((x) => x.transparent)) o.castShadow = o.receiveShadow = true
  })
  return g
}

/** Yedi parçalı sayı: "0.600" gibi. Nokta da çizilir. Dönen değer sayının bittiği yerdir. */
function sayiYaz(c: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, h: number, renk: string, sonuk: string) {
  for (const k of s) {
    if (k === '.') {
      c.fillStyle = renk
      c.beginPath()
      c.arc(x - w * 0.1, y + h - w * 0.09, w * 0.1, 0, 7)
      c.fill()
      x += w * 0.12
      continue
    }
    if (sonuk) rakam(c, 8, x, y, w, h, sonuk)
    if (k === '-') {
      c.fillStyle = renk
      c.fillRect(x + w * 0.2, y + h * 0.46, w * 0.6, w * 0.16)
    } else if (k !== ' ') rakam(c, +k, x, y, w, h, renk)
    x += w * 1.3
  }
  return x
}

function canliEkran(w: number, h: number) {
  const t = document.createElement('canvas')
  t.width = w
  t.height = h
  const doku = new THREE.CanvasTexture(t)
  doku.colorSpace = THREE.SRGBColorSpace
  doku.anisotropy = 8
  return { c: t.getContext('2d')!, doku }
}

/** Kademe düğmesinin durakları; açı yukarıdan saat yönünde */
const KADEME = [['KAPALI', -118], ['V~', -80], ['V=', -42], ['mV', 0], ['Ω', 42], ['mA', 80], ['A=', 118]] as const

/** Doğru akım işareti: düz çizgi, altında kesik çizgi */
function dogruAkim(c: CanvasRenderingContext2D, x: number, y: number, w: number) {
  const k = w * 0.13
  c.fillRect(x, y - k * 1.6, w, k)
  for (let i = 0; i < 3; i++) c.fillRect(x + i * w * 0.375, y + k * 0.6, w * 0.25, k)
}

/** Dijital multimetre, 18,3 × 9,1 × 4,95 cm. Yüz tasarımı bizimdir; marka taşımaz. */
export function metreYap(hangi: 'A' | 'V') {
  const g = new THREE.Group()
  const { en, boy, kalin } = METRE
  // Kauçuk kılıf: köşeleri dolgun, ortası hafif dar
  const s = new THREE.Shape()
  const [x, r] = [en / 2 - 0.35, 1.5]
  s.moveTo(-x + r, 0.35)
  s.lineTo(x - r, 0.35)
  s.quadraticCurveTo(x, 0.35, x, 0.35 + r)
  s.bezierCurveTo(x, 5, x - 0.42, 6, x - 0.42, 9)
  s.bezierCurveTo(x - 0.42, 12, x, 13, x, boy - 0.35 - r)
  s.quadraticCurveTo(x, boy - 0.35, x - r, boy - 0.35)
  s.lineTo(-x + r, boy - 0.35)
  s.quadraticCurveTo(-x, boy - 0.35, -x, boy - 0.35 - r)
  s.bezierCurveTo(-x, 13, -x + 0.42, 12, -x + 0.42, 9)
  s.bezierCurveTo(-x + 0.42, 6, -x, 5, -x, 0.35 + r)
  s.quadraticCurveTo(-x, 0.35, -x + r, 0.35)
  const kilifG = new THREE.ExtrudeGeometry(s, { depth: kalin - 1.1, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.42, bevelSegments: 5, curveSegments: 14 })
  kilifG.translate(0, 0, -(kalin - 1.1) / 2)
  const kilif = mesh(kilifG, plastik('#e2571c', 0.62, 0.08))
  // İçteki koyu gövde
  const on = kalin / 2
  const govde = kutu(en - 1.75, boy - 1.9, 1, 0.42, plastik('#2a2f38', 0.55, 0.15), 0, boy / 2, on - 0.42)
  const yuzZ = on + 0.09
  const PX = 110
  const [yw, yh] = [en - 1.95, boy - 2.1]
  const yuz = tuval(Math.round(yw * PX), Math.round(yh * PX), (c, w, h) => {
    c.clearRect(0, 0, w, h)
    const X = (v: number) => w / 2 + v * PX
    const Y = (v: number) => h - (v - 1.05) * PX
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    // Kademeler
    const M = [0, 7.1] as const
    for (const [ad, aci] of KADEME) {
      const a = (aci * Math.PI) / 180
      const [px, py] = [X(M[0] + Math.sin(a) * 2.55), Y(M[1] + Math.cos(a) * 2.4)]
      const secili = ad === `${hangi}=`
      c.fillStyle = secili ? '#ffffff' : '#c3cad6'
      c.font = `700 ${secili ? 62 : 50}px ${YAZI}`
      if (ad === 'KAPALI') {
        c.font = `700 30px ${YAZI}`
        c.fillText(ad, px + 14, py)
      } else if (ad.endsWith('=')) {
        c.fillText(ad[0], px - 24, py)
        dogruAkim(c, px + 6, py, 46)
      } else c.fillText(ad, px, py)
      c.strokeStyle = secili ? '#ffffff' : 'rgba(195,202,214,.6)'
      c.lineWidth = secili ? 9 : 5
      c.beginPath()
      c.moveTo(X(M[0] + Math.sin(a) * 1.72), Y(M[1] + Math.cos(a) * 1.72))
      c.lineTo(X(M[0] + Math.sin(a) * 1.95), Y(M[1] + Math.cos(a) * 1.95))
      c.stroke()
    }
    // Uçların adları
    ;['A', 'mA', 'COM', 'V Ω'].forEach((ad, i) => {
      c.fillStyle = i === 2 ? '#ffffff' : '#ff9a86'
      c.font = `700 44px ${YAZI}`
      c.fillText(ad, X(METRE_UC.x[i]), Y(METRE_UC.y + 1.28))
    })
    c.fillStyle = '#9aa4b4'
    c.font = `600 25px ${YAZI}`
    c.fillText('4 A en çok', X(-2.1), Y(METRE_UC.y - 1.0))
    c.fillText('40 V en çok', X(2.1), Y(METRE_UC.y - 1.0))
  })
  const baski = mesh(new THREE.PlaneGeometry(yw, yh), new THREE.MeshStandardMaterial({ map: yuz, transparent: true, depthWrite: false, roughness: 0.6 }), 0, 1.05 + yh / 2, yuzZ)
  g.add(kilif, govde, baski)
  // Ekran
  const [ew, eh] = [6.3, 3.0]
  const eY = 14.35
  g.add(kutu(ew + 0.6, eh + 0.6, 0.3, 0.14, plastik('#12161d', 0.25, 0.8), 0, eY, yuzZ - 0.02))
  const { c, doku } = canliEkran(840, 400)
  g.add(mesh(new THREE.PlaneGeometry(ew, eh), new THREE.MeshPhysicalMaterial({ map: doku, emissiveMap: doku, emissive: '#ffffff', emissiveIntensity: 0.42, roughness: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.12 }), 0, eY, yuzZ + 0.145))
  // Dört küçük düğme
  ;['TUT', 'ARALIK', 'EN ÇOK', 'IŞIK'].forEach((ad, i) => {
    const X = -2.55 + i * 1.7
    g.add(kutu(1.34, 0.72, 0.36, 0.16, plastik('#525b6a', 0.55), X, 11.65, yuzZ + 0.05))
    g.add(mesh(new THREE.PlaneGeometry(1.2, 0.5), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(180, 75, (k, w, h) => {
      k.fillStyle = '#eef1f6'
      k.font = `700 34px ${YAZI}`
      k.textAlign = 'center'
      k.textBaseline = 'middle'
      k.fillText(ad, w / 2, h / 2 + 2)
    }) }), X, 11.65, yuzZ + 0.235))
  })
  // Kademe düğmesi
  const topuz = new THREE.Group()
  topuz.add(silZ(1.55, 0.35, plastik('#171b22', 0.6), 0, 0, 0.1, 1.5, 64), silZ(1.32, 0.75, plastik('#343b47', 0.5), 0, 0, 0.5, 1.2, 64))
  topuz.add(kutu(0.62, 2.45, 0.55, 0.2, plastik('#454e5c', 0.45), 0, 0, 0.95))
  topuz.add(kutu(0.16, 0.85, 0.08, 0.03, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }), 0, 0.72, 1.23))
  topuz.position.set(0, 7.1, yuzZ - 0.05)
  topuz.rotation.z = -(KADEME.find(([ad]) => ad === `${hangi}=`)![1] * Math.PI) / 180
  g.add(topuz)
  // Uçlar
  METRE_UC.x.forEach((X, i) => {
    const halka = plastik(i === 2 ? '#0d1014' : '#c3172a', 0.4, 0.5)
    g.add(silZ(0.66, 0.3, halka, X, METRE_UC.y, yuzZ + 0.05, 0.6))
    g.add(silZ(0.36, 0.32, new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.9 }), X, METRE_UC.y, yuzZ + 0.06))
    const t = mesh(new THREE.TorusGeometry(0.33, 0.05, 8, 28), krom(0.3, '#d8b566'), X, METRE_UC.y, yuzZ + 0.21)
    g.add(t)
  })
  // Arka ayak
  const ayak = kutu(5.4, 12.2, 0.4, 0.18, plastik('#20252d', 0.6), 0, 6.1, 0)
  const ayakG = new THREE.Group()
  ayakG.add(ayak)
  ayakG.position.set(0, 12.6, -on + 0.1)
  ayakG.rotation.x = Math.PI + 0.98
  g.add(ayakG)
  golgeli(g)
  let son = ''
  /** deger null ise ekran kapalıdır */
  const yaz = (deger: number) => {
    const y = hangi === 'A' ? deger.toFixed(3) : deger.toFixed(2)
    if (y === son) return
    son = y
    const [w, h] = [840, 400]
    const z = c.createLinearGradient(0, 0, w * 0.4, h)
    z.addColorStop(0, '#c9d6c4')
    z.addColorStop(1, '#b4c4b0')
    c.fillStyle = z
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#141c18'
    c.font = `800 44px ${YAZI}`
    c.textBaseline = 'middle'
    c.textAlign = 'left'
    c.fillText('OTOMATİK', 40, 44)
    const basamak = hangi === 'A' ? 4 : 3
    const bas = 664 - basamak * 116 * 1.3 - 116 * 0.12
    const eksi = deger < 0
    if (eksi) c.fillRect(30, 216, 56, 20)
    sayiYaz(c, y.replace('-', '').padStart(basamak + 1), bas, 108, 116, 232, '#141c18', 'rgba(20,28,24,.05)')
    c.fillStyle = '#141c18'
    c.font = `800 118px ${YAZI}`
    c.fillText(hangi, 700, 292)
    dogruAkim(c, 700, 150, 92)
    doku.needsUpdate = true
  }
  return {
    grup: g,
    yaz,
    yerlestir: (gucle: boolean) => {
      metreMatrisi(hangi, gucle).decompose(g.position, g.quaternion, g.scale)
    },
  }
}

/** Ayarlı doğru akım güç kaynağı, 11 × 15,5 × 26 cm */
export function gucYap() {
  const g = new THREE.Group()
  const { en, boy, derinlik } = GUC
  const Y0 = 0.55
  const H = boy - Y0
  const orta = Y0 + H / 2
  // Gövde: kıvrılmış sac, yanlarında ve üstünde havalandırma yarıkları
  const sac = (w: number, h: number, ciz: (c: CanvasRenderingContext2D, w: number, h: number) => void) =>
    new THREE.MeshPhysicalMaterial({ map: tuval(w, h, (c) => { c.fillStyle = '#39414e'; c.fillRect(0, 0, w, h); ciz(c, w, h) }), roughness: 0.58, metalness: 0.25, clearcoat: 0.12, clearcoatRoughness: 0.5 })
  const yarik = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    c.fillStyle = '#10141a'
    c.beginPath()
    c.roundRect(x, y, w, h, Math.min(w, h) / 2)
    c.fill()
    c.fillStyle = 'rgba(255,255,255,.14)'
    c.fillRect(x + 4, y + h, w - 8, 2)
  }
  const yan = sac(1040, 600, (c) => { for (let i = 0; i < 14; i++) yarik(c, 250 + i * 40, 120, 16, 330) })
  const ust = sac(440, 1040, (c) => { for (let i = 0; i < 12; i++) yarik(c, 70, 180 + i * 42, 300, 16) })
  const duz = sac(8, 8, () => {})
  const govde = mesh(new THREE.BoxGeometry(en - 0.2, H - 0.2, derinlik - 1.2), [yan, yan, ust, duz, duz, duz], 0, orta, -derinlik / 2 - 0.3)
  g.add(govde)
  // Ön çerçeve ve panel
  g.add(kutu(en, H, 1.3, 0.4, plastik('#262c36', 0.5), 0, orta, -0.62))
  const PX = 96
  const [pw, ph] = [en - 0.8, H - 0.8]
  const panel = tuval(Math.round(pw * PX), Math.round(ph * PX), (c, w, h) => {
    c.fillStyle = '#dfe2e6'
    c.fillRect(0, 0, w, h)
    const X = (v: number) => w / 2 + v * PX
    const Y = (v: number) => h / 2 - (v - orta) * PX
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#1c2430'
    c.font = `700 36px ${YAZI}`
    c.fillText('DC GÜÇ KAYNAĞI', X(-1.75), Y(14.35))
    c.font = `600 30px ${YAZI}`
    c.fillText('0-30 V  0-5 A', X(3.05), Y(14.35))
    // Uçların zemini ve işaretleri
    c.fillStyle = '#c9ced5'
    c.beginPath()
    c.roundRect(X(-4.5), Y(4.65), 9 * PX, 3.45 * PX, 26)
    c.fill()
    c.fillStyle = '#101722'
    c.font = `800 84px ${YAZI}`
    c.fillText('−', X(-GUC.ucAralik), Y(4.05))
    c.fillStyle = '#c3172a'
    c.fillText('+', X(GUC.ucAralik), Y(4.05))
    c.fillStyle = '#17623a'
    c.font = `700 32px ${YAZI}`
    c.fillText('TOPRAK', X(0), Y(4.08))
    c.fillStyle = '#1c2430'
    c.font = `700 28px ${YAZI}`
    c.fillText('AYAR', X(3.1), Y(8.62))
    // Ayar düğmesinin çevresindeki çizgiler
    c.strokeStyle = '#5b6574'
    c.lineWidth = 4
    for (let i = 0; i <= 20; i++) {
      const a = ((-140 + i * 14) * Math.PI) / 180
      const [r1, r2] = [1.34, i % 5 ? 1.46 : 1.56]
      c.beginPath()
      c.moveTo(X(3.1 + Math.sin(a) * r1), Y(6.6 + Math.cos(a) * r1))
      c.lineTo(X(3.1 + Math.sin(a) * r2), Y(6.6 + Math.cos(a) * r2))
      c.stroke()
    }
  })
  g.add(mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshPhysicalMaterial({ map: panel, roughness: 0.55, clearcoat: 0.12 }), 0, orta, 0.045))
  // Işıklı gösterge
  const [ew, eh] = [9.1, 4.35]
  g.add(kutu(ew + 0.35, eh + 0.35, 0.3, 0.14, plastik('#0b0d11', 0.18, 1), 0, 11.55, 0.06))
  const { c, doku } = canliEkran(1000, 478)
  g.add(mesh(new THREE.PlaneGeometry(ew, eh), new THREE.MeshPhysicalMaterial({ color: '#101216', emissiveMap: doku, emissive: '#ffffff', emissiveIntensity: 1.25, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.06 }), 0, 11.55, 0.22))
  // Düğmeler
  const dugme = (ad: string, X: number, Y: number, renk = '#4a5361') => {
    const m = plastik(renk, 0.45)
    g.add(kutu(1.75, 0.86, 0.5, 0.18, m, X, Y, 0.18))
    g.add(mesh(new THREE.PlaneGeometry(1.65, 0.62), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(240, 90, (k, w, h) => {
      k.fillStyle = '#ffffff'
      k.font = `700 44px ${YAZI}`
      k.textAlign = 'center'
      k.textBaseline = 'middle'
      k.fillText(ad, w / 2, h / 2 + 3)
    }) }), X, Y, 0.44))
    return m
  }
  dugme('VOLT', -3.75, 8.1)
  dugme('AMPER', -1.6, 8.1)
  dugme('KİLİT', -3.75, 6.7)
  const cikisMal = dugme('ÇIKIŞ', -1.6, 6.7, '#1f7a46')
  // Açma anahtarı
  g.add(kutu(1.5, 0.95, 0.35, 0.12, plastik('#0d1014', 0.5), -3.75, 5.3, 0.12))
  const anahtar = kutu(1.12, 0.66, 0.4, 0.12, plastik('#191d24', 0.4), -3.75, 5.3, 0.24)
  anahtar.rotation.x = 0.2
  g.add(anahtar)
  // Ayar düğmesi: tırtıklı kenar, alüminyum kapak
  const ayar = new THREE.Group()
  ayar.add(silZ(1.18, 0.95, plastik('#1c212a', 0.5), 0, 0, 0.5, 1.1, 48))
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2
    const d = silZ(0.07, 0.86, plastik('#11151b', 0.5), Math.cos(a) * 1.13, Math.sin(a) * 1.13, 0.5, 0.07, 8)
    ayar.add(d)
  }
  ayar.add(silZ(0.92, 0.06, krom(0.34, '#c4c9d0'), 0, 0, 0.99, 0.92, 48))
  ayar.add(kutu(0.13, 0.5, 0.05, 0.02, new THREE.MeshStandardMaterial({ color: '#1a1f28' }), 0, 0.55, 1.03))
  ayar.position.set(3.1, 6.6, 0.05)
  g.add(ayar)
  // Kablo uçları
  for (const [i, renk] of [[-1, '#121519'], [0, '#1d7a45'], [1, '#c4162a']] as const) {
    const X = i * GUC.ucAralik
    const m = plastik(renk, 0.38, 0.5)
    g.add(silZ(0.78, 0.3, m, X, GUC.ucY, 0.15, 0.74, 6), silZ(0.3, 1.2, krom(0.25, '#d8b566'), X, GUC.ucY, 0.6))
    g.add(silZ(0.62, 1.15, m, X, GUC.ucY, 1.12, 0.62, 24))
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2
      g.add(silZ(0.06, 1.05, m, X + Math.cos(a) * 0.61, GUC.ucY + Math.sin(a) * 0.61, 1.12, 0.06, 6))
    }
    g.add(silZ(0.26, 0.05, new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.9 }), X, GUC.ucY, 1.7))
    g.add(mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 24), krom(0.3, '#d8b566'), X, GUC.ucY, 1.7))
  }
  // Ayaklar ve yer gölgesi
  for (const X of [-4.4, 4.4]) for (const Z of [-2, -derinlik + 2.4]) g.add(mesh(new THREE.CylinderGeometry(0.7, 0.62, 0.6, 24), plastik('#0e1115', 0.85, 0), X, 0.3, Z))
  const gl = golge(en * 1.55, derinlik * 1.3, 0.62, 0.42)
  gl.position.z = -derinlik / 2
  g.add(gl)
  golgeli(g)
  g.position.set(GUC.x, 0, GUC.z)
  let son = ''
  const yaz = (volt: number, amper: number, acik: boolean, koruma: boolean, ayarVolt: number) => {
    ayar.rotation.z = -(((-140 + (ayarVolt / 30) * 280) * Math.PI) / 180)
    const y = `${volt.toFixed(2)}|${amper.toFixed(3)}|${acik}|${koruma}`
    if (y === son) return
    son = y
    cikisMal.color.set(acik ? '#1fa257' : '#4a5361')
    cikisMal.emissive.set(acik ? '#0f7a3c' : '#000000')
    cikisMal.emissiveIntensity = 0.55
    c.fillStyle = '#050608'
    c.fillRect(0, 0, 1000, 478)
    const satir = (s: string, birim: string, Y: number, renk: string, sonuk: string) => {
      sayiYaz(c, s.padStart(birim === 'V' ? 6 : 5), birim === 'V' ? 90 : 236, Y, 110, 176, renk, sonuk)
      c.fillStyle = renk
      c.font = `800 92px ${YAZI}`
      c.textAlign = 'left'
      c.textBaseline = 'alphabetic'
      c.fillText(birim, 838, Y + 172)
    }
    const V = volt.toFixed(2)
    satir(V, 'V', 34, '#ff4a3a', 'rgba(255,74,58,.07)')
    satir(amper.toFixed(3), 'A', 262, '#39e07a', 'rgba(57,224,122,.07)')
    // Durum ışıkları
    c.font = `800 38px ${YAZI}`
    c.textAlign = 'left'
    const isik = (ad: string, Y: number, yanik: boolean, renk: string) => {
      c.fillStyle = yanik ? renk : 'rgba(255,255,255,.1)'
      c.beginPath()
      c.arc(40, Y, 15, 0, 7)
      c.fill()
      c.fillText(ad, 66, Y + 14)
    }
    if (koruma) {
      isik('AŞIRI', 330, true, '#ffb020')
      c.fillText('AKIM', 66, 390)
    } else isik(acik ? 'AÇIK' : 'KAPALI', 344, acik, '#39e07a')
    doku.needsUpdate = true
  }
  return { grup: g, yaz }
}
