import * as THREE from 'three'
import { YAZI, golge, rastgele, tuval } from '@/sahne3b/dokular'
import { yuva } from '@/sahne3b/baglanti'
import { canliEkran, golgeli, krom, kutu, mesh, plastik, silZ } from '@/sahne3b/parca'
import { SARIMLAR2, trafo } from '../fizik'
import { BOBIN, bobinYap } from './bobin'
import { takas } from './duzenKutu'
import { EKRAN_ZEMIN, LACIVERT, Tel, baski, kose, onYuva, sayi, silY, ucYap, yatir, yaziBaski, type Duzen } from './ortak'

/** Demir çekirdek (cm): 3 × 3 cm kesit, bacakların arası bobinlere göre */
const C = { x: 1.5, z: 9, kesit: 3.1, ara: 9.6, taban: 1.3, bacak: 7.5 }
const BOBIN_Y = C.taban + C.kesit + BOBIN.uzun / 2 + 0.2
const UST_Y = C.taban + C.kesit + C.bacak
const PSU = { x: -21.5, z: 1, en: 15, boy: 12.5, derinlik: 13, ucY: 2.6, ucX: 2.2 }
const OLCER = { en: 14.5, boy: 11.6, kalin: 3.4, egim: 0.44, ucY: 1.45, ucX: [-5.4, -3, 3, 5.4] }
const YUK = { x: 20.5, z: 12, en: 11, derinlik: 5, boy: 1.2, uc: 4.5 }

/** İnce saclardan çekirdek: sacların kenarı çizgi çizgi görünür. Sac yığını z yönündedir. */
function sacMalzemeleri() {
  const r = rastgele(17)
  const cizgili = (yatay: boolean) => {
    const d = tuval(256, 256, (c) => {
      const n = 32
      for (let i = 0; i < n; i++) {
        const k = 70 + r() * 34
        c.fillStyle = `rgb(${k},${k + 4},${k + 11})`
        const p = (i * 256) / n
        if (yatay) c.fillRect(0, p, 256, 256 / n)
        else c.fillRect(p, 0, 256 / n, 256)
        c.fillStyle = 'rgba(12,14,18,.72)'
        if (yatay) c.fillRect(0, p, 256, 2)
        else c.fillRect(p, 0, 2, 256)
      }
    })
    return new THREE.MeshStandardMaterial({ map: d, metalness: 0.7, roughness: 0.48 })
  }
  const duz = new THREE.MeshPhysicalMaterial({ color: '#5a616c', metalness: 0.7, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.4, map: tuval(256, 256, (c) => {
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 700; i++) {
      const k = 200 + r() * 55
      c.fillStyle = `rgba(${k},${k},${k + 6},.35)`
      c.fillRect(r() * 256, r() * 256, 10 + r() * 60, 1)
    }
  }) })
  const [yan, ust] = [cizgili(false), cizgili(true)]
  return [yan, yan, ust, ust, duz, duz]
}

export function guckaynagiYap() {
  const g = new THREE.Group()
  const { en, boy, derinlik, ucY, ucX } = PSU
  const Y0 = 0.5
  const H = boy - Y0
  const orta = Y0 + H / 2
  const sac = (w: number, h: number, ciz: (c: CanvasRenderingContext2D) => void) =>
    new THREE.MeshPhysicalMaterial({ roughness: 0.55, metalness: 0.25, clearcoat: 0.15, clearcoatRoughness: 0.5, map: tuval(w, h, (c) => { c.fillStyle = '#39414e'; c.fillRect(0, 0, w, h); ciz(c) }) })
  const yarik = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    c.fillStyle = '#10141a'
    c.beginPath()
    c.roundRect(x, y, w, h, Math.min(w, h) / 2)
    c.fill()
    c.fillStyle = 'rgba(255,255,255,.14)'
    c.fillRect(x + 4, y + h, w - 8, 2)
  }
  const yan = sac(520, 480, (c) => { for (let i = 0; i < 6; i++) yarik(c, 180 + i * 40, 110, 16, 250) })
  const ust = sac(600, 520, (c) => { for (let i = 0; i < 7; i++) yarik(c, 120, 140 + i * 40, 360, 16) })
  const duz = sac(8, 8, () => {})
  g.add(mesh(new THREE.BoxGeometry(en - 0.2, H - 0.2, derinlik - 1.2), [yan, yan, ust, duz, duz, duz], 0, orta, -derinlik / 2 - 0.3))
  g.add(kutu(en, H, 1.3, 0.4, plastik('#262c36', 0.5), 0, orta, -0.62))
  const [pw, ph] = [en - 0.8, H - 0.8]
  // Seçici düğmenin iki konumu
  const DX = 3.6
  const DY = 6.6
  const panel = baski(pw, ph, (c, w, h) => {
    const P = w / pw
    const X = (v: number) => w / 2 + v * P
    const Y = (v: number) => h / 2 - (v - orta) * P
    c.fillStyle = '#dfe2e6'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#c9ced5'
    c.beginPath()
    c.roundRect(X(-6.6), Y(4.5), 8.4 * P, 3.4 * P, 24)
    c.fill()
    c.fillStyle = '#1c2430'
    c.font = `800 48px ${YAZI}`
    c.fillText('GÜÇ KAYNAĞI', X(-2.4), Y(11.35))
    c.font = `700 46px ${YAZI}`
    c.fillText('~ 6 V', X(DX - 1.1), Y(DY + 2.55))
    c.fillText('= 0,50 A', X(DX + 1.1), Y(DY - 2.6))
    c.lineWidth = 6
    c.strokeStyle = '#1c2430'
    for (const a of [-0.6, 2.54]) {
      c.beginPath()
      c.moveTo(X(DX + Math.sin(a) * 1.55), Y(DY + Math.cos(a) * 1.55))
      c.lineTo(X(DX + Math.sin(a) * 1.95), Y(DY + Math.cos(a) * 1.95))
      c.stroke()
    }
  })
  panel.position.set(0, orta, 0.045)
  g.add(panel)
  const [ew, eh] = [7.6, 3.4]
  g.add(kutu(ew + 0.4, eh + 0.4, 0.3, 0.14, plastik('#0b0d11', 0.18, 1), -2.4, 8.6, 0.06))
  const { c, doku } = canliEkran(760, 340)
  g.add(mesh(new THREE.PlaneGeometry(ew, eh), new THREE.MeshPhysicalMaterial({ color: '#101216', emissiveMap: doku, emissive: '#ffffff', emissiveIntensity: 1.2, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.06 }), -2.4, 8.6, 0.22))
  const topuz = new THREE.Group()
  topuz.add(silZ(1.3, 0.9, plastik('#1c212a', 0.5), 0, 0, 0.5, 1.2, 48), silZ(1.02, 0.06, krom(0.34, '#c4c9d0'), 0, 0, 0.98, 1.02, 48), kutu(0.2, 1.0, 0.06, 0.03, plastik('#c21020', 0.5), 0, 0.5, 1.03))
  topuz.position.set(DX, DY, 0.05)
  g.add(topuz)
  // Açma düğmesi
  const acmaMal = plastik('#4a5361', 0.4, 0.4)
  g.add(kutu(2.4, 1.3, 0.35, 0.14, plastik('#0d1014', 0.5), 4.6, 2.55, 0.12), kutu(2.0, 0.95, 0.42, 0.14, acmaMal, 4.6, 2.55, 0.26))
  const acma = yaziBaski('AÇ', 1.6, 0.7, '#ffffff', 800, 0.85)
  acma.position.set(4.6, 2.55, 0.485)
  g.add(acma)
  for (const [i, renk] of [[-1, '#14181e'], [1, '#c4162a']] as const) g.add(onYuva(-2.4 + i * ucX, ucY, 0.05, renk))
  for (const X of [-6, 6]) for (const Z of [-2, -derinlik + 2.4]) g.add(silY(0.7, 0.55, plastik('#0e1115', 0.85, 0), X, 0.28, Z, 0.62, 24))
  const gl = golge(en * 1.45, derinlik * 1.35, 0.62, 0.42)
  gl.position.z = -derinlik / 2
  g.add(gl)
  golgeli(g)
  g.position.set(PSU.x, 0, PSU.z)
  g.rotation.y = 0.12
  let son = ''
  const yaz = (kaynak: 'ac' | 'dc', acik: boolean) => {
    const a = `${kaynak}${acik}`
    if (a === son) return
    son = a
    topuz.rotation.z = kaynak === 'ac' ? 0.6 : -2.54
    acmaMal.color.set(acik ? '#1fa257' : '#4a5361')
    acmaMal.emissive.set(acik ? '#0f7a3c' : '#000000')
    c.fillStyle = '#050608'
    c.fillRect(0, 0, 760, 340)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = acik ? '#ffb347' : 'rgba(255,179,71,.28)'
    c.font = `800 150px ${YAZI}`
    c.fillText(acik ? (kaynak === 'ac' ? '6 V' : '0,50 A') : 'KAPALI', 380, 128)
    c.font = `700 54px ${YAZI}`
    c.fillText(kaynak === 'ac' ? 'ALTERNATİF AKIM' : 'DOĞRU AKIM', 380, 272)
    doku.needsUpdate = true
  }
  return { grup: g, yaz }
}

/** Bir bobinin gerilimini, akımını ve gücünü gösteren ölçer; üstünde ekranda çizilen ibresi vardır */
function olcerYap(ad: string, renk: string) {
  const g = new THREE.Group()
  const { en, boy, kalin, ucY } = OLCER
  const z = kalin / 2
  g.add(kutu(en, boy, kalin, 0.65, plastik('#2b323d', 0.6, 0.1), 0, boy / 2, 0))
  g.add(kutu(en - 0.9, boy - 0.9, 0.3, 0.14, plastik('#d9dde3', 0.55, 0.15), 0, boy / 2, z))
  const [w, h] = [12.6, 7.5]
  g.add(kutu(w + 0.5, h + 0.5, 0.34, 0.16, plastik('#10141b', 0.35, 0.6), 0, 6.85, z + 0.14))
  const { c, doku } = canliEkran(1260, 750)
  g.add(mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ color: '#0c0f14', emissive: '#ffffff', emissiveMap: doku, emissiveIntensity: 1.15, roughness: 0.2, clearcoat: 0.15, clearcoatRoughness: 0.2 }), 0, 6.85, z + 0.32))
  OLCER.ucX.forEach((x, i) => g.add(onYuva(x, ucY, z + 0.12, i % 2 ? '#c4162a' : '#14181e')))
  const y = yaziBaski(ad, 3.4, 0.9, '#1c2430', 800, 0.86)
  y.position.set(0, ucY, z + 0.16)
  g.add(y)
  golgeli(g)
  g.add(golge(en * 1.25, kalin * 3.6, 0.55, 0.45))
  let son = ''
  const yaz = (ibre: number, d: { volt: number | null; amper: number; guc: number | null } | null) => {
    const satir = [
      ['V', d ? (d.volt === null ? '–' : sayi(d.volt, d.volt % 1 ? 1 : 0)) : '', 'Gerilim'],
      ['A', d ? (d.amper === 0 ? '0' : sayi(d.amper, d.amper < 0.05 ? (d.amper < 0.02 ? 4 : 3) : 2)) : '', 'Akım'],
      ['W', d ? (d.guc === null ? '–' : d.guc === 0 ? '0' : sayi(d.guc, d.guc < 0.1 ? 3 : 2)) : '', 'Güç'],
    ]
    const a = `${ibre.toFixed(1)}|${satir.map((s) => s[1]).join()}`
    if (a === son) return
    son = a
    c.fillStyle = EKRAN_ZEMIN
    c.fillRect(0, 0, 1260, 750)
    // İbre: 0-30 V
    const [ox, oy, R] = [330, 560, 380]
    const A = 0.68
    c.strokeStyle = 'rgba(225,235,255,.85)'
    c.fillStyle = '#dbe6fb'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineWidth = 6
    c.beginPath()
    c.arc(ox, oy, R, -Math.PI / 2 - A, -Math.PI / 2 + A)
    c.stroke()
    for (let i = 0; i <= 6; i++) {
      const t = -A + (i / 6) * 2 * A
      c.beginPath()
      c.moveTo(ox + Math.sin(t) * R, oy - Math.cos(t) * R)
      c.lineTo(ox + Math.sin(t) * (R + (i % 2 ? 24 : 40)), oy - Math.cos(t) * (R + (i % 2 ? 24 : 40)))
      c.stroke()
      if (i % 2 === 0) {
        c.font = `600 50px ${YAZI}`
        c.fillText(`${i * 5}`, ox + Math.sin(t) * (R + 84), oy - Math.cos(t) * (R + 78))
      }
    }
    c.font = `800 84px ${YAZI}`
    c.fillText('V', ox, oy - 140)
    const t = -A + (Math.min(30, Math.max(0, ibre)) / 30) * 2 * A
    c.strokeStyle = '#ff5b4a'
    c.lineWidth = 13
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(ox, oy)
    c.lineTo(ox + Math.sin(t) * (R - 14), oy - Math.cos(t) * (R - 14))
    c.stroke()
    c.fillStyle = '#ff5b4a'
    c.beginPath()
    c.arc(ox, oy, 26, 0, 7)
    c.fill()
    c.fillStyle = renk
    c.font = `800 62px ${YAZI}`
    c.fillText(ad, ox, 680)
    // Sayılar
    c.strokeStyle = 'rgba(140,170,220,.3)'
    c.lineWidth = 3
    satir.forEach(([birim, s, isim], i) => {
      const Y = 40 + i * 232
      if (i) {
        c.beginPath()
        c.moveTo(700, Y - 14)
        c.lineTo(1220, Y - 14)
        c.stroke()
      }
      c.textAlign = 'left'
      c.fillStyle = '#a9bbdd'
      c.font = `600 46px ${YAZI}`
      c.fillText(isim, 700, Y + 30)
      c.textAlign = 'right'
      c.fillStyle = '#ffffff'
      c.font = `800 120px ${YAZI}`
      c.fillText(s, 1110, Y + 130)
      c.fillStyle = '#a9bbdd'
      c.font = `700 84px ${YAZI}`
      c.fillText(birim, 1222, Y + 136)
    })
    doku.needsUpdate = true
  }
  return { grup: g, yaz }
}

/** 120 Ω, 10 W: yeşil emayeli tel sarımlı direnç, seramik ayaklarda */
function yukYap() {
  const g = new THREE.Group()
  const { en, derinlik, boy, uc } = YUK
  g.add(kutu(en, boy - 0.2, derinlik, 0.28, plastik(LACIVERT, 0.5, 0.25), 0, (boy - 0.2) / 2 + 0.2, 0))
  const Y = boy + 1.35
  const emaye = tuval(1024, 512, (c, w, h) => {
    c.fillStyle = '#3d6b4c'
    c.fillRect(0, 0, w, h)
    const r = rastgele(9)
    // Emayenin altındaki telin izi
    for (let x = 60; x < w - 60; x += 17) {
      c.fillStyle = `rgba(20,46,30,${0.3 + r() * 0.12})`
      c.fillRect(x, 0, 5, h)
      c.fillStyle = 'rgba(190,225,200,.1)'
      c.fillRect(x + 7, 0, 4, h)
    }
    c.fillStyle = '#f4f6f2'
    c.font = `800 104px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const v of [0.25, 0.75]) c.fillText('120 Ω  10 W', w / 2, v * h)
  })
  // Silindirin çevresi v yönünde olacak biçimde doku çevrilir
  emaye.center.set(0.5, 0.5)
  emaye.rotation = -Math.PI / 2
  const sil = new THREE.CylinderGeometry(0.85, 0.85, 5.4, 56, 1, true)
  const govde = mesh(sil, new THREE.MeshPhysicalMaterial({ map: emaye, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.15, side: THREE.DoubleSide }), 0, Y, 0)
  govde.rotation.z = Math.PI / 2
  g.add(govde)
  const seramik = new THREE.MeshStandardMaterial({ color: '#ece8dd', roughness: 0.75 })
  const kalay = krom(0.3, '#c9cdd2')
  for (const s of [-1, 1]) {
    const halka = mesh(new THREE.TorusGeometry(0.7, 0.16, 10, 40), seramik, s * 2.68, Y, 0)
    halka.rotation.y = Math.PI / 2
    const kelepce = mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.32, 48), kalay, s * 2.1, Y, 0)
    kelepce.rotation.z = Math.PI / 2
    g.add(halka, kelepce, kutu(0.28, 1.5, 0.7, 0.08, seramik, s * 2.95, boy + 0.7, 0))
    const tel = new THREE.CatmullRomCurve3([[2.1, Y - 0.85], [2.5, boy + 0.25], [3.4, boy + 0.1], [uc, boy + 0.1]].map(([x, y]) => new THREE.Vector3(s * x, y, 0.35 * (1 - (x - 2.1) / 2.4))))
    g.add(new THREE.Mesh(new THREE.TubeGeometry(tel, 24, 0.07, 8), kalay))
    const y = yuva(0, boy + 0.32, s < 0 ? '#14181e' : '#c4162a')
    y.position.x = s * uc
    g.add(y)
  }
  const y = yaziBaski('120 Ω', 3.2, 1, '#ffffff', 800, 0.95)
  y.rotation.x = -Math.PI / 2
  y.position.set(0, boy + 0.012, 1.75)
  g.add(y, golge(en * 1.4, derinlik * 1.8, 0.6, 0.45))
  golgeli(g)
  g.position.set(YUK.x, 0, YUK.z)
  return g
}

/** Görev 5: güç kaynağı, sökülebilir transformatör, iki ölçer ve yük */
export function trafoDuzeni(): Duzen {
  const grup = new THREE.Group()
  const tr = new THREE.Group()
  tr.position.set(C.x, 0, C.z)
  const sac = sacMalzemeleri()
  const uz = C.ara + C.kesit
  tr.add(kutu(uz + 5, C.taban - 0.2, 9.4, 0.3, plastik('#2a303a', 0.55, 0.15), 0, 0.2 + (C.taban - 0.2) / 2, 0))
  tr.add(mesh(new THREE.BoxGeometry(uz, C.kesit, C.kesit), sac, 0, C.taban + C.kesit / 2, 0))
  for (const s of [-1, 1]) tr.add(mesh(new THREE.BoxGeometry(C.kesit, C.bacak, C.kesit), sac, (s * C.ara) / 2, C.taban + C.kesit + C.bacak / 2, 0))
  const boyunduruk = new THREE.Group()
  boyunduruk.add(mesh(new THREE.BoxGeometry(uz, C.kesit, C.kesit), sac, 0, UST_Y + C.kesit / 2 + 0.01, 0))
  const celik = krom(0.3, '#c9ced6')
  for (const s of [-1, 1]) {
    // Üst parçayı sıkıştıran köprü ve kelebek somun
    boyunduruk.add(kutu(1.1, 0.3, C.kesit + 0.9, 0.1, celik, (s * C.ara) / 2, UST_Y + C.kesit + 0.2, 0), silY(0.5, 0.4, celik, (s * C.ara) / 2, UST_Y + C.kesit + 0.55, 0, 0.55, 28))
    boyunduruk.add(kutu(1.5, 0.55, 0.18, 0.08, celik, (s * C.ara) / 2, UST_Y + C.kesit + 0.9, 0))
  }
  tr.add(boyunduruk, golge(uz * 1.9, 17, 0.6, 0.45))
  const birinci = new THREE.Group()
  birinci.add(bobinYap(300, -90))
  birinci.rotation.z = Math.PI / 2
  birinci.position.set(-C.ara / 2, BOBIN_Y, 0)
  const ikinciler = SARIMLAR2.map((n) => {
    const o = new THREE.Group()
    const ic = bobinYap(n, 90)
    ic.rotation.z = -Math.PI / 2
    o.add(ic)
    o.position.set(C.ara / 2, BOBIN_Y, 0)
    return [n, o] as [number, THREE.Object3D]
  })
  tr.add(birinci, ...ikinciler.map((x) => x[1]))
  golgeli(tr)
  const guc = guckaynagiYap()
  const o1 = olcerYap('1. bobin', '#8fd0ff')
  const o2 = olcerYap('2. bobin', '#ffd27a')
  yatir(o1.grup, -6.3, -7.5, OLCER.kalin, OLCER.egim)
  yatir(o2.grup, 9.9, -7.5, OLCER.kalin, OLCER.egim)
  const yuk = yukYap()
  const teller = Array.from({ length: 8 }, (_, i) => new Tel(i % 2 ? 'kirmizi' : 'siyah'))
  grup.add(tr, guc.grup, o1.grup, o2.grup, yuk, ...teller.map((t) => t.grup))

  const gU = [-1, 1].map((s) => ucYap(guc.grup, [-2.4 + s * PSU.ucX, PSU.ucY, 0.35], [0, 0, 1], [0.35, -1, 0]))
  const oU = (o: THREE.Object3D, i: number) => ucYap(o, [OLCER.ucX[i], OLCER.ucY, OLCER.kalin / 2 + 0.3], [0, 0, 1], [i < 2 ? -0.35 : 0.35, -1, 0])
  tr.updateWorldMatrix(true, true)
  // Bobin uçları yana bakar; kablolar aşağı iner. Sıra: eksi altta, artı üstte
  const b1 = [-1, 1].map((s) => ucYap(birinci, [s * BOBIN.ucX, BOBIN.ucY, 0], [0, 1, 0], [-1, 0, 0.25]))
  const b2 = (g: THREE.Object3D) => [1, -1].map((s) => ucYap(g.children[0], [s * BOBIN.ucX, BOBIN.ucY, 0], [0, 1, 0], [1, 0, 0.25]))
  const yU = [-1, 1].map((s) => ucYap(yuk, [s * YUK.uc, YUK.boy + 0.32, 0], [0, 1, 0], [s * 0.25, 0, -1]))
  const t2 = takas(ikinciler, 13)
  boyunduruk.userData.y0 = 0
  return {
    grup,
    guncelle(b) {
      const t = b.gecis
      t2.guncelle(b.sarim2, t)
      // Bobin değişirken üst demir kalkar, sonra yerine oturur
      const k = t < 0.25 ? t / 0.25 : t > 0.8 ? (1 - t) / 0.2 : 1
      boyunduruk.position.y = t < 1 ? 15 * k * k * (3 - 2 * k) : 0
      boyunduruk.visible = t >= 1 || boyunduruk.position.y < 14
      const g2 = ikinciler.find(([n]) => n === b.sarim2)![1]
      const u2 = b2(g2)
      teller[0].bagla(gU[0], oU(o1.grup, 0), [])
      teller[1].bagla(gU[1], oU(o1.grup, 1), [])
      teller[2].bagla(oU(o1.grup, 2), b1[0], [[-8.5, 5]])
      teller[3].bagla(oU(o1.grup, 3), b1[1], [[-9.8, 3.2]])
      teller[4].bagla(u2[0], oU(o2.grup, 0), [])
      teller[5].bagla(u2[1], oU(o2.grup, 1), [])
      teller[6].bagla(oU(o2.grup, 2), yU[0], [])
      teller[7].bagla(oU(o2.grup, 3), yU[1], [])
      guc.yaz(b.kaynak, b.acik && t >= 1)
      const d = b.trafo ? trafo(b.sarim2, b.kaynak) : null
      o1.yaz(b.ibre1, d && { volt: d.volt1, amper: d.amper1, guc: d.guc1 })
      o2.yaz(b.ibre2, d && { volt: d.volt2, amper: d.amper2, guc: d.guc2 })
    },
    kadraj(b) {
      if (b.yakin) return { n: kose(-12, 15, 15.5, C.z - 3, C.z + 5, 1), egim: 0.6 }
      const n = [...kose(PSU.x - 7.6, PSU.x + 7.6, PSU.boy, PSU.z - 10, PSU.z), ...kose(-9, 12, 16.5, C.z, C.z + 5), ...kose(YUK.x - 5.5, YUK.x + 5.5, 3, 10, 14.5)]
      for (const o of [o1, o2]) {
        o.grup.updateWorldMatrix(true, false)
        n.push(...kose(-7.2, 7.2, OLCER.boy + 0.5, 0, 0).map((p) => p.applyMatrix4(o.grup.matrixWorld)))
      }
      return { n, egim: 0.72 }
    },
    adlar: () => ({ '1. bobin': new THREE.Vector3(C.x - C.ara / 2, 0.2, C.z + 5.2), '2. bobin': new THREE.Vector3(C.x + C.ara / 2, 0.2, C.z + 5.2) }),
  }
}
