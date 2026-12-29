import * as THREE from 'three'
import { inceCidar } from '@/sahne3b/cam'
import { golge } from '@/sahne3b/dokular'
import { SIRA, Sivi, camKap, hacimOlcegi } from '@/sahne3b/kap'
import { Bugu, Kabarciklar } from '@/sahne3b/kaynama'
import { egriBoru, masaOlceri } from '@/sahne3b/labAletleri'
import { golgeli, kose, krom, kutu, mesh, plastik, silY } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import { kapHacmi } from '@/kutuphane/kapHacmi'
import type { DuzenId } from '../baslangic'
import type { Benzetim } from '../benzetim'
import { YUKSEKLIKLER, demlenme, havaBasinci, kaynamaSicakligi } from '../fizik'
import { basincOlcer, dudukluYap, elPompasi, kapEtiketi, ocakYap } from './aletler'
import { manzaraYap } from './manzara'
import { BARDAK, BEHER, CAY, DUDUKLU, OCAK_UST, SISE } from './yerlesim'

type Kur = (keskin: THREE.CubeTexture) => Duzen<Benzetim>
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const olcer = () => masaOlceri('SU · HAVA', '°C', { en: 11, ikinci: 'kPa' })

const caydanlik: Kur = (keskin) => {
  const grup = new THREE.Group()
  const ocak = ocakYap()
  grup.add(ocak.grup)
  const kap = new THREE.Group()
  kap.position.y = OCAK_UST + 0.02
  const cam = camKap(keskin, { dis: CAY.dis, ic: CAY.ic, agiz: 0.2, kenar: 0.6, renk: '#86a3ae' })
  const su = new Sivi(CAY.ic, { kalinlik: 5 })
  su.boya('#d8eff5', 0.05)
  const yaricap = kapHacmi(CAY.ic).yaricap
  const kabarcik = new Kabarciklar(yaricap, 0.45, { adet: 130, boy: 0.86, kucukAdet: 320 })
  // Emzik: su düzeyinin üstünden çıkar
  const emzik = new THREE.CatmullRomCurve3([V(-6.4, 8.6, 0), V(-8.2, 9.3, 0), V(-9.6, 10.7, 0), V(-10.9, 12.6, 0)])
  const boru = new THREE.TubeGeometry(emzik, 40, 1.25, 28)
  const P = boru.attributes.position
  const o = new THREE.Vector3()
  for (let i = 0; i <= 40; i++) {
    emzik.getPointAt(i / 40, o)
    const k = 1.25 - 0.62 * (i / 40)
    for (let j = 0; j <= 28; j++) {
      const n = i * 29 + j
      P.setXYZ(n, o.x + (P.getX(n) - o.x) * k, o.y + (P.getY(n) - o.y) * k, o.z + (P.getZ(n) - o.z) * k)
    }
  }
  boru.computeVertexNormals()
  for (const [yuz, sira] of [['arka', SIRA.arka], ['on', SIRA.on]] as const) {
    const m = mesh(boru, inceCidar(keskin, yuz, { kenar: 0.6, renk: '#86a3ae' }))
    m.renderOrder = sira
    kap.add(m)
  }
  // Boyundaki çelik kuşak, siyah kulp, cam kapak
  const celik = krom(0.18, '#dfe3e7')
  const kulp = egriBoru([[4.4, 12.4, 0], [8.4, 13.6, 0], [12.2, 12, 0], [12.7, 7.6, 0], [10.6, 4.4, 0], [7.2, 3.3, 0]], 0.72, plastik('#191c21', 0.42, 0.5), 70)
  const kusak = silY(4.72, 1, celik, 0, 12.6, 0, 4.72, 72)
  const kapak = new THREE.Mesh(new THREE.LatheGeometry([[4.55, 0], [4.7, 0.12], [4.55, 0.35], [3, 0.95], [1, 1.25], [0.01, 1.3]].map(([r, y]) => new THREE.Vector2(r, y)), 64), celik)
  kapak.position.y = 13.05
  const topuz = mesh(new THREE.SphereGeometry(0.95, 32, 20), plastik('#191c21', 0.35, 0.6), 0, 15.1, 0)
  const opak = new THREE.Group()
  opak.add(kulp, kusak, kapak, topuz)
  // Termometrenin çelik ucu ve kablosu
  opak.add(silY(0.17, 12.6, celik, 2.1, 8.6, 0.6), silY(0.42, 1.6, plastik('#191c21', 0.5), 2.1, 15, 0.6))
  opak.add(egriBoru([[2.1, 15.8, 0.6], [2.8, 18, 1], [8, 18.4, 4], [14.6, 11, 9], [15.4, 1, 13], [8, -5.35, 17.4], [-2, -5.35, 17.8]], 0.15, plastik('#1a1e25', 0.6), 90))
  golgeli(opak)
  const yanGolge = golge(16, 15, 0.45, 0.55)
  yanGolge.position.y = 0.03
  kap.add(cam, su.mesh, kabarcik.grup, opak, yanGolge)
  grup.add(kap)
  const bugu = new Bugu({ yon: V(-0.55, 1, 0.1), boy: 13, en: 4.4 })
  bugu.grup.position.set(-11, OCAK_UST + 12.9, 0)
  grup.add(bugu.grup)

  const cihaz = olcer()
  cihaz.grup.position.set(-9.4, 0, 19.4)
  cihaz.grup.rotation.y = 0.1
  grup.add(cihaz.grup)

  // Üç yüksekliğin çay bardakları
  const bardaklar = YUKSEKLIKLER.map((h, i) => {
    const g = new THREE.Group()
    const tabak = new THREE.Mesh(new THREE.LatheGeometry([[0.01, 0.12], [2.4, 0.12], [2.6, 0.35], [3.5, 0.7], [3.6, 0.8], [3.4, 0.9], [2.5, 0.55], [2.3, 0.35], [0.01, 0.35]].map(([r, y]) => new THREE.Vector2(r, y)), 64), new THREE.MeshPhysicalMaterial({ color: '#fbfbf9', roughness: 0.2, clearcoat: 1 }))
    const serit = mesh(new THREE.TorusGeometry(3.52, 0.08, 8, 72).rotateX(Math.PI / 2), plastik('#c4192b', 0.3, 0.6), 0, 0.84, 0)
    golgeli(tabak)
    const c = camKap(keskin, { dis: BARDAK.dis, ic: BARDAK.ic, agiz: 0.13, kenar: 0.55, renk: '#7d8f98', parca: 56 })
    const cay = new Sivi(BARDAK.ic, { kalinlik: 2.2, parca: 48 })
    // Demlenme hızı yüksekse renk koyudur
    const hiz = demlenme(kaynamaSicakligi(havaBasinci(h)))
    cay.boya(h === 0 ? '#8a2306' : h === 2000 ? '#b2480f' : '#d17f2a', h === 0 ? 2.1 : hiz * (h === 2000 ? 1.5 : 1.15))
    const ic = new THREE.Group()
    ic.position.y = 0.36
    ic.add(c, cay.mesh)
    const etiket = mesh(new THREE.PlaneGeometry(4.6, 1.5), kapEtiketi(h ? `${h} m` : '0 m', 4.6, 1.5, 9).material as THREE.Material, 0, 0.8, 4)
    etiket.rotation.x = -0.35
    g.add(tabak, serit, ic, etiket, golge(8.8, 8.4, 0.5, 0.45))
    g.position.set(-0.4 + i * 7.3, 0, 21)
    grup.add(g)
    return { h, g, cay }
  })
  const manzaralar = new Map<number, THREE.Mesh>()
  const n = [...kose(-12, 13.4, 25, -3, 3, 0), ...kose(-14.2, 13, 6, 16, 24)]
  const cayli = [...kose(-12, 13.4, 24.5, -3, 3, 0), ...kose(-14.4, 18.4, 8.4, 17, 26)]
  return {
    grup,
    guncelle(b, { kamera }) {
      if (!manzaralar.has(b.yukseklik)) {
        const m = manzaraYap(b.yukseklik)
        manzaralar.set(b.yukseklik, m)
        grup.add(m)
      }
      for (const [h, m] of manzaralar) m.visible = h === b.yukseklik
      ocak.yaz(b.guc)
      su.yaz(b.su)
      kabarcik.yaz(su.duzey, b.kucukKabarcik, b.kayniyor ? 0.55 + 0.45 * (b.guc / 2000) : 0, b.zaman)
      bugu.yaz(b.kayniyor ? 0.55 + 0.45 * (b.guc / 2000) : 0, b.zaman, kamera)
      cihaz.yaz(b.sicaklik.toFixed(1), b.disBasinc.toFixed(1))
      for (const x of bardaklar) {
        x.g.visible = b.caylar.length > 0
        const hazir = b.caylar.includes(x.h)
        x.cay.yaz(hazir ? 92 * (x.h === b.yukseklik && b.demleme !== null ? b.demleme : 1) : 0)
      }
    },
    kadraj: (b, oran) => ({ n: b.caylar.length ? cayli : n, egim: oran < 1 ? 0.34 : 0.22 }),
    adlar: () => ({}),
  }
}

const sise: Kur = (keskin) => {
  const grup = new THREE.Group()
  // Isıtıcılı su banyosu: cam tekne, dibinde ısıtma levhası
  const [en, derin, boy] = [21, 15, 8.4]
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
  const banyo = mesh(new THREE.BoxGeometry(en - 0.2, 5.6, derin - 0.2), new THREE.MeshPhysicalMaterial({ color: '#9fd3e4', transparent: true, opacity: 0.32, roughness: 0.04, clearcoat: 1, depthWrite: false }), 0, A + 2.85, 0)
  banyo.renderOrder = SIRA.on
  grup.add(banyo)

  const kap = new THREE.Group()
  kap.position.set(0, A + 0.12, 0)
  const cam = camKap(keskin, { dis: SISE.dis, ic: SISE.ic, agiz: 0.22, kenar: 0.75, renk: '#7f9aa6' })
  const sivi = new Sivi(SISE.ic, { kalinlik: 3 })
  const kapak = new THREE.Group()
  kapak.add(silY(2.6, 1.9, plastik('#1f62c6', 0.42, 0.4), 0, 16.3, 0, 2.5, 48), silY(2.35, 0.3, plastik('#174a96', 0.42, 0.4), 0, 17.35, 0))
  golgeli(kapak)
  const olcek = hacimOlcegi(sivi.hesap, kapHacmi(SISE.dis).yaricap, { cizgiler: [100, 200, 300, 400], yazili: [100, 200, 300, 400], ust: 11, aci: 0.95, genis: 0.6, renk: '#ffffff' })
  const basinc = basincOlcer()
  basinc.grup.position.y = 17.3
  kap.add(cam, sivi.mesh, kapak, olcek, basinc.grup)
  const etiketler = { su: kapEtiketi('SU', 5.4, 2.6, 4.36), etanol: kapEtiketi('ETANOL', 5.4, 2.6, 4.36) }
  for (const e of Object.values(etiketler)) {
    e.position.y = 9.4
    e.rotation.y = -0.12
    e.renderOrder = SIRA.yazi
    kap.add(e)
  }
  grup.add(kap)
  const banyoOlcer = masaOlceri('BANYO', '°C', { en: 8.4 })
  banyoOlcer.grup.position.set(16.4, 0, 6)
  banyoOlcer.grup.rotation.y = -0.2
  const uc = egriBoru([[8.4, A + 1, 3], [8.4, A + boy + 1.4, 3], [10.4, A + boy + 3, 3.4], [15, 9, 1], [16.6, 2, 2.4]], 0.17, krom(0.35, '#b7bdc5'))
  uc.castShadow = true
  grup.add(banyoOlcer.grup, uc)
  const n = [...kose(-11.6, 12, 29.6, -4, 8.2, 0), ...kose(12, 21, 6, 3, 9)]
  return {
    grup,
    guncelle(b) {
      sivi.yaz(b.sise.miktar)
      for (const [k, e] of Object.entries(etiketler)) e.visible = k === b.sise.sivi
      basinc.yaz(b.siseBasinc)
      banyoOlcer.yaz(b.siseSicaklik.toFixed(1))
    },
    kadraj: (_b, oran) => ({ n, egim: oran < 1 ? 0.34 : 0.22 }),
    adlar: () => ({}),
  }
}

const vakum: Kur = (keskin) => {
  const grup = new THREE.Group()
  const R = 9.6
  const taban = new THREE.Group()
  taban.add(silY(12.4, 1.8, plastik('#262c35', 0.4, 0.4), 0, 1.3, 0, 12.2, 96), silY(R + 0.9, 0.35, plastik('#4a525e', 0.75, 0.1), 0, 2.35, 0, R + 0.9, 96))
  for (const a of [0.6, 2.6, 4.7]) taban.add(silY(1, 0.6, plastik('#101317', 0.9, 0), Math.cos(a) * 10, 0.3, Math.sin(a) * 10))
  golgeli(taban)
  grup.add(taban, golge(36, 33, 0.6, 0.5))
  const Y = 2.5
  // Fanus: dik cidar ve yarım küre tepe, topuzuyla
  const profil: [number, number][] = [[0, R + 0.7], [0.45, R + 0.7], [0.6, R], [13, R]]
  for (let i = 1; i <= 14; i++) {
    const a = (i / 14) * (Math.PI / 2)
    profil.push([13 + Math.sin(a) * 7.4, Math.max(0.01, Math.cos(a) * R)])
  }
  const fanus = camKap(keskin, { dis: profil, ic: profil.map(([y, r]) => [y * 0.985 + 0.01, Math.max(0.01, r - 0.55)] as [number, number]), kenar: 0.5, yansima: 1.1, parca: 120 })
  fanus.position.y = Y
  grup.add(fanus)
  const topuz = mesh(new THREE.SphereGeometry(1.2, 32, 20), new THREE.MeshPhysicalMaterial({ color: '#e4f1f4', roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1 }), 0, Y + 21.4, 0)
  topuz.renderOrder = SIRA.on
  grup.add(topuz)

  const kap = new THREE.Group()
  kap.position.y = Y + 0.05
  const cam = camKap(keskin, { dis: BEHER.dis, ic: BEHER.ic, agiz: 0.16, kenar: 0.6, renk: '#7f9aa6' })
  const su = new Sivi(BEHER.ic, { kalinlik: 3 })
  su.yaz(100)
  su.boya('#d8eff5', 0.05)
  const olcek = hacimOlcegi(su.hesap, kapHacmi(BEHER.dis).yaricap, { cizgiler: [50, 100, 150, 200, 250], yazili: [50, 100, 150, 200], ust: 8.8, aci: 0.62, genis: 0.7, renk: '#ffffff' })
  const kabarcik = new Kabarciklar(kapHacmi(BEHER.ic).yaricap, 0.25, { adet: 56, boy: 0.5, kucukAdet: 160 })
  kap.add(cam, su.mesh, olcek, kabarcik.grup, silY(0.15, 9.6, krom(0.2, '#d8dce1'), 1.5, 5.4, -1.2))
  grup.add(kap)
  const pompa = elPompasi()
  pompa.grup.position.set(16.4, 0, -1)
  grup.add(pompa.grup)
  const hortum = egriBoru([[11.8, 1.5, 3], [13.2, 1.2, 4.6], [15.6, 1.4, 4.4], [16.4, 2.4, 1]], 0.42, plastik('#b8322a', 0.6, 0.2))
  hortum.castShadow = true
  grup.add(hortum)
  const cihaz = olcer()
  cihaz.grup.position.set(14.6, 0, 16)
  cihaz.grup.rotation.y = -0.2
  grup.add(cihaz.grup)
  const n = [...kose(-12.4, 20.6, 24.4, -4, 4, 0), ...kose(-10, 20, 5, 13, 20)]
  return {
    grup,
    guncelle(b) {
      kabarcik.yaz(su.duzey, b.kucukKabarcik, b.kayniyor ? 1 : 0, b.zaman)
      pompa.yaz(b.pompa ? 0.5 - 0.5 * Math.cos(b.basinc ** 0.25 * 26) : 0)
      cihaz.yaz(b.vakumSu.toFixed(1), b.basinc.toFixed(1))
    },
    kadraj: (_b, oran) => ({ n, egim: oran < 1 ? 0.34 : 0.22 }),
    adlar: () => ({}),
  }
}

const duduklu: Kur = () => {
  const grup = new THREE.Group()
  const ocak = ocakYap(29, 27)
  const d = dudukluYap(DUDUKLU.r, DUDUKLU.boy)
  d.grup.position.y = OCAK_UST + 0.02
  grup.add(ocak.grup, d.grup)
  const cihaz = masaOlceri('TENCERENİN İÇİ', '°C', { en: 11, ikinci: 'kPa' })
  cihaz.grup.position.set(-7, 0, 20)
  grup.add(cihaz.grup)
  const kablo = egriBoru([[6, OCAK_UST + DUDUKLU.boy, 3], [8, OCAK_UST + DUDUKLU.boy + 2.4, 4.6], [15.4, 12, 8], [15.6, 1.4, 14.4], [6, 0.25, 19], [-1.6, 0.25, 18]], 0.16, plastik('#1a1e25', 0.6), 80)
  kablo.castShadow = true
  grup.add(kablo, silY(0.5, 1.4, krom(0.25, '#c9cdd3'), 6, OCAK_UST + DUDUKLU.boy, 3))
  const bugu = new Bugu({ yon: V(-0.15, 1, 0), boy: 11, en: 2.6, adet: 16 })
  bugu.grup.position.set(-5.6, OCAK_UST + DUDUKLU.boy + 2.9, 2.6)
  grup.add(bugu.grup)
  const n = [...kose(-15.6, 15.8, OCAK_UST + DUDUKLU.boy + 7, -8, 8, 0), ...kose(-13, 0, 6, 16, 24)]
  return {
    grup,
    guncelle(b, { kamera }) {
      ocak.yaz(b.guc)
      cihaz.yaz(b.sicaklik.toFixed(1), b.disBasinc.toFixed(1))
      d.valf.rotation.y = b.kayniyor ? b.zaman * 5 : 0
      d.valf.position.y = DUDUKLU.boy - 0.35 + (b.kayniyor ? 0.12 : 0)
      bugu.yaz(b.kayniyor ? 1 : 0, b.zaman, kamera)
    },
    kadraj: (_b, oran) => ({ n, egim: oran < 1 ? 0.36 : 0.24 }),
    adlar: () => ({}),
  }
}

const KURUCU: Record<DuzenId, Kur> = { sise, caydanlik, vakum, duduklu }
export const kaynamaDuzeni = (ad: string, keskin: THREE.CubeTexture) => KURUCU[ad as DuzenId](keskin)
