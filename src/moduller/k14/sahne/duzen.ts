import * as THREE from 'three'
import { kapHacmi } from '@/kutuphane/kapHacmi'
import { YAZI, golge, rastgele, tuval } from '@/sahne3b/dokular'
import { SIRA, Sivi, camKap, hacimOlcegi } from '@/sahne3b/kap'
import { Kabarciklar } from '@/sahne3b/kaynama'
import { KARISTIRICI, balikYap, basincOlcer, egriBoru, karistiriciYap, masaOlceri, suBanyosu } from '@/sahne3b/labAletleri'
import { canliEkran, golgeli, kose, krom, kutu, mesh, plastik, sayiYaz, silY } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import { G1_DOKULEN, G3_KNO3, MADDE, type G1Madde } from '../baslangic'
import type { Benzetim } from '../benzetim'
import type { MaddeId } from '../fizik'
import { CubukBahcesi, IgneDemeti, Yigin } from './kristaller'
import { BEHER, KEFE_Y, PET } from './yerlesim'

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const etiketYap = (yazi: string, en: number, boy: number) => {
  const m = mesh(new THREE.PlaneGeometry(en, boy), new THREE.MeshStandardMaterial({ roughness: 0.6, map: tuval(Math.round(en * 90), Math.round(boy * 90), (c, w, h) => {
    c.fillStyle = '#fbfaf4'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#12233b'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    let p = h * 0.72
    do c.font = `800 ${p--}px ${YAZI}`
    while (c.measureText(yazi).width > w * 0.92)
    c.fillText(yazi, w / 2, h / 2 + 3)
  }) }))
  return m
}

/** 0,1 g duyarlı terazi */
function teraziYap() {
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

/** Çözeltinin iletip iletmediğini gösteren lambalı kutu */
function iletkenlikKutusu() {
  const g = new THREE.Group()
  g.add(kutu(6.6, 4.6, 4.4, 0.5, plastik('#2f3945', 0.45, 0.35), 0, 2.5, 0))
  const cam = new THREE.MeshPhysicalMaterial({ color: '#35522f', roughness: 0.15, clearcoat: 1, emissive: '#4dff7a', emissiveIntensity: 0 })
  g.add(mesh(new THREE.SphereGeometry(1.05, 32, 20), cam, 0, 4.9, 0), silY(1.2, 0.4, krom(0.25), 0, 4.75, 0))
  golgeli(g)
  const ad = etiketYap('İLETKENLİK', 5.6, 1.1)
  ad.position.set(0, 2.9, 2.22)
  g.add(ad, golge(10, 8, 0.55, 0.45))
  return { grup: g, yaz: (yan: boolean) => void ((cam.emissiveIntensity = yan ? 2.4 : 0), cam.color.set(yan ? '#8dffa6' : '#35522f')) }
}

/** Tartı kabındaki katı; dökülürken beherin üstüne gelip eğilir */
function tartiKabi() {
  const g = new THREE.Group()
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.35, clearcoat: 0.4, side: THREE.DoubleSide })
  g.add(new THREE.Mesh(new THREE.LatheGeometry([[0.01, 0], [2.9, 0], [3.3, 0.25], [4.1, 1.9], [4.25, 1.95], [4.2, 2.02], [4, 1.98], [3.2, 0.35], [2.8, 0.12], [0.01, 0.12]].map(([r, y]) => new THREE.Vector2(r, y)), 6), m))
  g.traverse((o) => ((o as THREE.Mesh).castShadow = true))
  return g
}

function beherDuzeni(keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const kar = karistiriciYap({ isitici: true, levha: '#23272e' })
  grup.add(kar.grup)
  const Y = KARISTIRICI.boy + 0.02
  const kap = new THREE.Group()
  kap.position.y = Y
  const cam = camKap(keskin, { dis: BEHER.dis, ic: BEHER.ic, agiz: 0.13, kenar: 0.55, yansima: 0.72, renk: '#7f9aa6' })
  const cozelti = new Sivi(BEHER.ic, { kalinlik: 2.6 })
  cozelti.boya('#e3f2f6', 0.03)
  const olcek = hacimOlcegi(cozelti.hesap, kapHacmi(BEHER.dis).yaricap, { cizgiler: [50, 100, 150, 200, 250, 300, 350], yazili: [100, 200, 300], baslik: '400 mL', ust: 10.2, aci: -0.62, genis: 0.72, renk: '#eef4fa' })
  const balik = balikYap(2.4, 0.3)
  const R = 3.5
  const yiginlar = new Map<MaddeId, Yigin>()
  const bahce = new CubukBahcesi(R)
  const igne = new IgneDemeti(R, 3.4, 2600)
  bahce.mesh.position.y = igne.mesh.position.y = 0
  kap.add(cam, cozelti.mesh, olcek, balik, bahce.mesh, igne.mesh)
  // Sarsmadan soğutulan çözeltinin saat camı kapağı
  const kapak = new THREE.Mesh(new THREE.SphereGeometry(9, 48, 12, 0, 7, 0, 0.52), new THREE.MeshPhysicalMaterial({ color: '#dcebf0', roughness: 0.04, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }))
  kapak.rotation.x = Math.PI
  kapak.position.y = 11 + 8.05
  kapak.renderOrder = SIRA.on + 1
  kap.add(kapak)
  // Termometre ve iletkenlik ucu
  const celik = krom(0.2, '#d8dce1')
  const uclar = new THREE.Group()
  uclar.add(silY(0.15, 12.6, celik, -2.3, 7.4, 1.3), silY(0.36, 1.2, plastik('#1b2027', 0.5), -2.3, 14, 1.3))
  uclar.add(egriBoru([[-2.3, 14.6, 1.3], [-3.4, 16.6, 2], [-8.8, 14, 6], [-12, 4, 10], [-10.4, -5.4, 13.6]], 0.15, plastik('#1a1e25', 0.6), 80))
  const ucIlet = new THREE.Group()
  for (const x of [1.5, 2.2]) ucIlet.add(silY(0.2, 11, plastik('#23282f', 0.55, 0.1), x, 6.6, 1.7), silY(0.14, 1.4, new THREE.MeshStandardMaterial({ color: '#4a4d52', roughness: 0.7, metalness: 0.4 }), x, 1.2, 1.7))
  ucIlet.add(kutu(1.6, 1, 0.9, 0.2, plastik('#23282f', 0.5), 1.85, 12.2, 1.7), egriBoru([[1.85, 12.6, 1.7], [2.6, 14.6, 2.4], [5.6, 11, 7], [4.4, 1, 12.6], [2, -5.6, 14], [0.6, -5, 14.6]], 0.16, plastik('#b0202c', 0.6), 80))
  golgeli(uclar)
  golgeli(ucIlet)
  kap.add(uclar, ucIlet)
  grup.add(kap)

  const olcer = masaOlceri('TERMOMETRE', '°C', { en: 8.6 })
  olcer.grup.position.set(-9.4, 0, 17)
  olcer.grup.rotation.y = 0.12
  const ilet = iletkenlikKutusu()
  ilet.grup.position.set(-0.6, 0, 17.4)
  grup.add(olcer.grup, ilet.grup)
  // Terazi ve üstündeki kurutulmuş katı
  const terazi = teraziYap()
  terazi.grup.position.set(11.6, 0, 14)
  terazi.grup.rotation.y = -0.1
  const cam2 = new THREE.Mesh(new THREE.SphereGeometry(9, 48, 10, 0, 7, 0, 0.5), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide }))
  cam2.rotation.x = Math.PI
  cam2.position.set(0, KEFE_Y + 8.85, -1.6)
  cam2.castShadow = true
  terazi.grup.add(cam2)
  grup.add(terazi.grup)
  // Huni, süzgeç kâğıdı ve altındaki erlenmayer
  const suzme = new THREE.Group()
  const erlen = camKap(keskin, { dis: [[0, 0.01], [0, 3.6], [0.6, 4.1], [8.4, 1.8], [9.4, 1.6], [12, 1.6], [12.3, 1.8]], agiz: 0.18, kenar: 0.6, renk: '#7f9aa6' })
  const huni = camKap(keskin, { dis: [[7.4, 0.42], [12.4, 0.5], [13, 0.8], [17.6, 4.7]], agiz: 0.16, kenar: 0.6, renk: '#7f9aa6' })
  const kagit = mesh(new THREE.ConeGeometry(4.2, 4.3, 40, 1, true).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: '#fdfdfb', roughness: 0.95, side: THREE.DoubleSide }), 0, 15.35, 0)
  kagit.castShadow = true
  const suzuntu = new Sivi([[0.2, 0.01], [0.25, 3.4], [0.7, 3.9], [8.3, 1.65]], { kalinlik: 2 })
  suzme.add(erlen, huni, kagit, suzuntu.mesh, golge(12, 11, 0.5, 0.45))
  suzme.position.set(13, 0, -5)
  grup.add(suzme)

  const tabak = tartiKabi()
  grup.add(tabak)
  const tabakYigin = new Map<string, Yigin>()
  const r = rastgele(5)
  const dusen = Array.from({ length: 150 }, () => [r(), r(), r()])
  const dusenMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }), 150)
  dusenMesh.frustumCulled = false
  grup.add(dusenMesh)
  const tabakEtiket = new Map<string, THREE.Mesh>()
  const atilan = mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, clearcoat: 1 }), 0, 0, 0)
  kap.add(atilan)

  const g1N = [...kose(-9, 9, 19.6, -4, 6, 0), ...kose(-13.6, 18, 6.6, 14, 21)]
  const yakinN = kose(-5.6, 5.6, Y + 12.6, -2, 4, Y - 2.2)
  const M = new THREE.Matrix4()
  const yakin = (ad: string) => {
    let y = yiginlar.get(ad as MaddeId)
    if (!y) {
      y = new Yigin(ad as MaddeId, R, 950)
      yiginlar.set(ad as MaddeId, y)
      kap.add(y.mesh)
    }
    return y
  }
  return {
    grup,
    guncelle(b) {
      const g1 = b.gorev === 'g1'
      const g3 = b.gorev === 'g3'
      const asetat = b.madde === 'asetat'
      suzme.visible = g1
      const bekliyor = (g1 || g3) && b.toplam === 0
      terazi.grup.visible = g1 || (g3 && bekliyor)
      olcer.grup.visible = g1 || (g3 && bekliyor)
      ilet.grup.visible = ucIlet.visible = g1
      kapak.visible = !g1 && !(asetat && b.tohum !== null && b.tohum < 1.2)
      uclar.visible = true
      cozelti.yaz(100 + Math.min(120, b.cozunmus * 0.42) * (b.suzuldu ? 0.98 : 1), b.karisiyor && b.oynuyor && !b.suzuldu ? 0.28 : 0)
      balik.visible = !asetat
      const [taban, duzey] = [0.27, cozelti.duzey]
      const kati = b.suzuldu || b.dokme !== null ? 0 : b.kati * (b.suzme !== null ? 1 - b.suzme : 1)
      balik.position.y = 0.6
      balik.rotation.y = b.karisiyor && b.oynuyor ? b.zaman * 12 : 0.6

      for (const [ad, y] of yiginlar) y.mesh.visible = ad === b.madde && !g3 && !asetat && kati > 0.05
      if (!g3 && !asetat && kati > 0.05) yakin(b.madde).yaz(kati, taban, b.ezik ? 0.5 : 1)
      // Görev 3: önce dökülen toz çözünür, soğurken dipten çubuklar büyür
      bahce.mesh.visible = g3 && b.sicaklik < 40 && kati > 0.05
      if (bahce.mesh.visible) bahce.yaz(kati / (G3_KNO3 - 31.6), taban)
      if (g3 && b.sicaklik >= 40 && kati > 0.05) {
        const y = yakin('kno3')
        y.mesh.visible = true
        y.yaz(kati, taban)
      }
      igne.mesh.visible = asetat && b.tohum !== null
      if (igne.mesh.visible) igne.yaz(Math.min(1, b.kristalMol / 0.55), taban, duzey - taban)
      atilan.visible = asetat && b.tohum !== null && b.tohum < 0.6
      if (atilan.visible) atilan.position.set(0.3, 13 - (13 - duzey * 0.5) * Math.min(1, b.tohum! / 0.45) ** 2, 0.4)

      olcer.yaz(b.sicaklik.toFixed(1))
      ilet.yaz(g1 && b.iletiyor)
      if (g1) {
        // Terazide kurutulmuş kalan katı
        const m = b.madde as G1Madde
        const kalan = b.suzuldu ? b.kati : 0
        cam2.visible = b.suzuldu
        let y = tabakYigin.get(`t${m}`)
        if (!y) {
          y = new Yigin(m, 3.4, 420)
          y.mesh.position.set(0, KEFE_Y + 0.1, -1.6)
          terazi.grup.add(y.mesh)
          tabakYigin.set(`t${m}`, y)
        }
        for (const [k, x] of tabakYigin) if (k.startsWith('t')) x.mesh.visible = k === `t${m}` && b.suzuldu
        if (b.suzuldu) y.yaz(kalan)
        suzuntu.yaz(b.suzuldu ? 60 : b.suzme !== null ? 60 * b.suzme : 0)
      }
      // Tartılmış katı: dökülene kadar beherin yanında durur
      tabak.visible = bekliyor
      dusenMesh.visible = b.dokme !== null && b.dokme > 0.35
      const ad = `d${b.madde}`
      if (bekliyor) {
        const gram = g3 ? G3_KNO3 : G1_DOKULEN[b.madde as G1Madde]
        let y = tabakYigin.get(ad)
        if (!y) {
          y = new Yigin(b.madde, 2.9, 760)
          tabak.add(y.mesh)
          tabakYigin.set(ad, y)
          const e = etiketYap(`${MADDE[b.madde].kisa} ${gram.toFixed(1).replace('.', ',')} g`, 6, 1.2)
          e.position.set(0, 0.9, 4.2)
          e.rotation.x = -0.4
          tabak.add(e)
          tabakEtiket.set(ad, e)
        }
        const t = b.dokme ?? 0
        const kalk = Math.min(1, t / 0.35)
        const eg = Math.max(0, Math.min(1, (t - 0.3) / 0.25))
        const x0 = V(11.4, KEFE_Y - 0.2, 12.6)
        tabak.position.lerpVectors(x0, V(6.4, Y + 14.2, 0.5), kalk * kalk * (3 - 2 * kalk))
        tabak.rotation.z = eg * 1.05
        terazi.yaz(t > 0 ? 0 : gram)
        y.yaz(gram * (1 - Math.max(0, (t - 0.45) / 0.55)), 0.1)
      }
      else if (g1) terazi.yaz(b.suzuldu ? b.kati : 0)
      for (const [k, x] of tabakYigin) if (k.startsWith('d')) x.mesh.visible = bekliyor && k === ad
      for (const [k, x] of tabakEtiket) x.visible = bekliyor && k === ad && b.dokme === null
      if (dusenMesh.visible) {
        const t = (b.dokme! - 0.35) / 0.65
        dusen.forEach(([p, q, s], i) => {
          const f = (p + t * 4) % 1
          const y = Y + 13.6 - (13.6 - cozelti.duzey) * f * f
          dusenMesh.setMatrixAt(i, M.makeRotationFromEuler(new THREE.Euler(q * 6, s * 6, t * 9)).setPosition(1.6 - f * 1.3 + (q - 0.5) * 1.6, y, 0.4 + (s - 0.5) * 1.8))
        })
        dusenMesh.count = 150
        dusenMesh.instanceMatrix.needsUpdate = true
      }
    },
    kadraj: (b, oran) => ({ n: b.gorev === 'g1' || (b.gorev === 'g3' && b.toplam === 0) ? g1N : yakinN, egim: oran < 1 ? 0.33 : 0.27 }),
    adlar: () => ({}),
  }
}

function siseDuzeni(keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const banyo = suBanyosu(keskin, [15.4, 12, 8], 5)
  grup.add(banyo.grup)
  const kap = new THREE.Group()
  kap.position.y = banyo.taban
  const cam = camKap(keskin, { dis: PET.dis, kenar: 0.5, yansima: 1.25, renk: '#8fb1c2', parca: 90 })
  const su = new Sivi(PET.ic, { kalinlik: 3.4 })
  su.boya('#dff1f6', 0.03)
  su.yaz(500)
  su.mesh.material.envMapIntensity = 0.25
  const yaricap = kapHacmi(PET.ic).yaricap
  const kopuk = new Kabarciklar(yaricap, 1.1, { adet: 420, boy: 0.3, kucukAdet: 420 })
  const baslik = new THREE.Group()
  baslik.add(silY(1.72, 1.9, plastik('#c4192b', 0.42, 0.5), 0, 25.9, 0, 1.68, 40), silY(1.25, 0.8, krom(0.25), 0, 27.2, 0))
  golgeli(baslik)
  const basinc = basincOlcer('atm')
  basinc.grup.position.y = 27.4
  const kol = new THREE.Group()
  kol.add(silY(0.32, 3.4, krom(0.25), 1.7, 27.3, 0))
  kol.children[0].rotation.z = Math.PI / 2
  baslik.add(basinc.grup, kol)
  kap.add(cam, su.mesh, kopuk.grup, baslik)
  // Banyoda kaldırma kuvvetine karşı şişeyi tutan halka
  const halka = mesh(new THREE.TorusGeometry(4.35, 0.16, 10, 72).rotateX(Math.PI / 2), krom(0.3), 0, 10, 0)
  kap.add(halka)
  grup.add(kap)
  // CO₂ tüpü ve hortumu
  const tup = new THREE.Group()
  const gri = new THREE.MeshPhysicalMaterial({ color: '#7d868f', roughness: 0.35, metalness: 0.35, clearcoat: 0.6 })
  tup.add(silY(4.2, 25, gri, 0, 12.7, 0, 4.2, 64), mesh(new THREE.SphereGeometry(4.2, 48, 24, 0, 7, 0, Math.PI / 2), gri, 0, 25.2, 0), silY(1, 2.6, krom(0.3, '#d6c08a'), 0, 30, 0), mesh(new THREE.TorusGeometry(1.3, 0.3, 10, 32).rotateX(Math.PI / 2), plastik('#20262e', 0.5), 0, 31.8, 0), silY(0.3, 1.2, krom(0.3), 0, 31.4, 0))
  const yazi = new THREE.Mesh(new THREE.CylinderGeometry(4.23, 4.23, 6, 40, 1, true, -0.7, 1.4), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.5, map: tuval(512, 512, (c, w, h) => {
    c.fillStyle = '#ffffff'
    c.font = `800 190px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('CO₂', w / 2, h / 2)
  }) }))
  yazi.position.y = 15
  tup.add(yazi)
  golgeli(tup)
  tup.add(golge(13, 12, 0.6, 0.5))
  tup.position.set(13.2, 0, -7.5)
  tup.scale.setScalar(0.92)
  grup.add(tup)
  const hortum = egriBoru([[3.4, banyo.taban + 27.3, 0], [6, banyo.taban + 27.6, -1.2], [8.6, 27, -4], [11, 27.8, -6.8], [12.4, 27.9, -7.5]], 0.3, plastik('#20262e', 0.6))
  hortum.castShadow = true
  grup.add(hortum)
  const n = [...kose(-9, 15.6, 39.6, -4, 4, 0), ...kose(9, 17.4, 6, 3, 9)]
  // Kapak açılınca kabarcıkların yükseldiği bölüm yakından görünür
  const acikN = kose(-5.6, 5.6, banyo.taban + 18, -3, 3, banyo.taban - 0.4)
  return {
    grup,
    guncelle(b) {
      banyo.yaz(b.suSicakligi)
      basinc.yaz(b.acik ? 1 : b.atm)
      const cikis = b.acik ? Math.max(0, Math.min(1, (b.gaz - b.gazHedef) / 0.5)) : 0
      kopuk.yaz(su.duzey, b.acik ? 0 : b.olay === 'kristal' ? 0.35 : 0, cikis > 0.01 ? 0.15 + 0.85 * cikis ** 0.6 : 0, b.zaman)
      // Kapak kalkar, yana alınır
      baslik.visible = true
      baslik.position.set(b.acik ? -13 : 0, b.acik ? -banyo.taban - 24.9 : 0, b.acik ? 11 : 0)
      hortum.visible = !b.acik
    },
    kadraj: (b, oran) => ({ n: b.acik ? acikN : n, egim: oran < 1 ? 0.24 : 0.18 }),
    adlar: () => ({}),
  }
}
export const cozeltiDuzeni = (ad: string, keskin: THREE.CubeTexture) => (ad === 'sise' ? siseDuzeni(keskin) : beherDuzeni(keskin))
