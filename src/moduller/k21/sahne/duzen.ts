import * as THREE from 'three'
import { kapHacmi } from '@/kutuphane/kapHacmi'
import { YAZI, tuval } from '@/sahne3b/dokular'
import { SIRA, Sivi, camKap, hacimOlcegi, yuzeyBaski } from '@/sahne3b/kap'
import { balikYap, egriBoru, elektrotYap, karistiriciYap, kiskacYap, masaOlceri, statifYap } from '@/sahne3b/labAletleri'
import { golgeli, kose, kutu, mesh, plastik } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { BURET } from '../fizik'
import { BURET_ALT, BURET_OLCU, BURET_X, ELEKTROT_X, ERLEN, ERLEN_DIS, ERLEN_IC, KAP_Y, MUSLUK_Y, OLCER, STATIF, UC_Y } from './yerlesim'

const PEMBE = '#f0379b'

/** Büret: cam boru, 0,1 mL bölmeleri, teflon musluk ve ince uç */
function buretYap(keskin: THREE.CubeTexture) {
  const g = new THREE.Group()
  const { ic, dis, bolmeli } = BURET_OLCU
  const alt = BURET_ALT - 1.6
  const ust = BURET_ALT + bolmeli + 4
  const boru = camKap(keskin, { dis: [[MUSLUK_Y + 0.55, 0.28], [alt - 0.5, 0.4], [alt, dis], [ust, dis]], agiz: 0.11, kenar: 0.5, parca: 40 })
  const sivi = new Sivi([[MUSLUK_Y + 0.6, 0.14], [alt - 0.4, 0.26], [alt + 0.1, ic], [ust, ic]], { kalinlik: 0.6, parca: 28 })
  const Y = (v: number) => BURET_ALT + ((BURET - v) / BURET) * bolmeli
  const olcek = yuzeyBaski(() => dis, { y0: BURET_ALT - 0.6, y1: BURET_ALT + bolmeli + 1, aci: 0.12, genis: 2.1, px: 76 }, (c, W, _H, y) => {
    c.fillStyle = '#ffffff'
    c.font = `800 46px ${YAZI}`
    for (let i = 0; i <= BURET * 10; i++) {
      const v = i / 10
      const k = i % 10 === 0 ? 0.42 : i % 5 === 0 ? 0.3 : 0.2
      c.globalAlpha = i % 10 === 0 ? 1 : i % 5 === 0 ? 0.85 : 0.55
      c.fillRect(W * 0.08, y(Y(v)) - 1.5, W * k, 3)
      c.globalAlpha = 1
      if (i % 50 === 0) c.fillText(String(v), W * 0.55, y(Y(v)))
    }
  })
  // Musluk: beyaz teflon tapa, mavi kol
  const govde = new THREE.MeshPhysicalMaterial({ color: '#e8f0f2', roughness: 0.1, transparent: true, opacity: 0.75, clearcoat: 1 })
  const yuva = mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.9, 32), govde, 0, MUSLUK_Y, 0)
  yuva.rotation.x = Math.PI / 2
  const kol = new THREE.Group()
  const tapa = mesh(new THREE.CylinderGeometry(0.4, 0.44, 2.5, 28), plastik('#f7f8f8', 0.4, 0.3), 0, 0, 0)
  tapa.rotation.x = Math.PI / 2
  kol.add(tapa, kutu(0.62, 3, 0.42, 0.2, plastik('#1f62c6', 0.35, 0.6), 0, 0, 1.4), mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.35, 28).rotateX(Math.PI / 2), plastik('#1f62c6', 0.35, 0.6), 0, 0, 1.4))
  kol.position.set(0, MUSLUK_Y, 0)
  // İnce uç
  const uc = camKap(keskin, { dis: [[UC_Y, 0.11], [UC_Y + 1.3, 0.22], [UC_Y + 2.2, 0.36], [MUSLUK_Y - 0.5, 0.36]], kenar: 0.75, parca: 28 })
  const ucSivi = new Sivi([[UC_Y, 0.05], [UC_Y + 1.3, 0.1], [MUSLUK_Y - 0.4, 0.13]], { kalinlik: 0.2, parca: 16 })
  ucSivi.yaz(0.2)
  g.add(boru, sivi.mesh, olcek, yuva, kol, uc, ucSivi.mesh)
  // Kaptaki hacim → iç borudaki yükseklik: ölçü çizgisiyle aynı bağıntı
  const olu = kapHacmi([[MUSLUK_Y + 0.6, 0.14], [alt - 0.4, 0.26], [alt + 0.1, ic], [ust, ic]]).hacim(BURET_ALT)
  return { grup: g, kol, yaz: (v: number) => sivi.yaz(olu + BURET - v), Y }
}

/** Damlanın düştüğü yerde beliren ve dağılan renk */
function bulutYap() {
  const doku = tuval(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 62)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.4, 'rgba(255,255,255,.55)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const g = new THREE.Group()
  const m = new THREE.MeshBasicMaterial({ map: doku, transparent: true, depthWrite: false, color: PEMBE })
  const l = Array.from({ length: 9 }, () => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m)
    o.rotation.x = -Math.PI / 2
    o.renderOrder = SIRA.icinde
    g.add(o)
    return o
  })
  return { grup: g, l, m }
}

export function titrasyonDuzeni(_: string, keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const statif = statifYap(STATIF.boy, [14, 17], 4)
  statif.position.set(STATIF.x, 0, STATIF.z)
  grup.add(statif)
  for (const y of [BURET_ALT + 8, BURET_ALT + 34]) {
    const k = kiskacYap(BURET_X - STATIF.x, -STATIF.z, BURET_OLCU.dis)
    k.position.set(STATIF.x, y, STATIF.z)
    grup.add(k)
  }
  const karistirici = karistiriciYap()
  karistirici.grup.position.set(0, 0, 0.4)
  grup.add(karistirici.grup)
  // Erlenmayerin altındaki beyaz kâğıt ve arkasındaki beyaz kart: renk değişimi iyi seçilsin
  const kagit = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, emissive: '#ffffff', emissiveIntensity: 0.16 })
  const altlik = mesh(new THREE.BoxGeometry(11.6, 0.03, 11.6), kagit, 0, KAP_Y - 0.03, 0)
  altlik.receiveShadow = true
  altlik.rotation.y = 0.05
  const kart = kutu(15, 19, 0.25, 0.1, kagit, 0.6, 12.6, -8.6)
  kart.castShadow = kart.receiveShadow = true
  grup.add(altlik, kart)

  // Erlenmayer ve içindekiler
  const kap = new THREE.Group()
  kap.position.y = KAP_Y
  const cam = camKap(keskin, { dis: ERLEN_DIS, ic: ERLEN_IC, agiz: 0.2, kenar: 0.62, renk: '#7f9aa6', yansima: 0.9 })
  const cozelti = new Sivi(ERLEN_IC, { kalinlik: 2.4 })
  const olcek = hacimOlcegi(cozelti.hesap, kapHacmi(ERLEN_DIS).yaricap, { cizgiler: [50, 75, 100, 125, 150, 175, 200], yazili: [50, 100, 150, 200], ust: 9.4, aci: -0.5, genis: 0.62, renk: '#3a5670' })
  const balik = balikYap(2.6, 0.3)
  balik.position.y = ERLEN.taban + 0.32
  const bulut = bulutYap()
  kap.add(cam, cozelti.mesh, olcek, balik, bulut.grup)
  grup.add(kap)

  const buret = buretYap(keskin)
  buret.grup.position.x = BURET_X
  grup.add(buret.grup)

  // Düşen damla ve akan ince su
  const su = new THREE.MeshPhysicalMaterial({ color: '#f4fbff', roughness: 0.03, transparent: true, opacity: 0.86, clearcoat: 1, envMapIntensity: 2 })
  const damla = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.23], [0.13, -0.2], [0.22, -0.07], [0.22, 0.03], [0.13, 0.17], [0.05, 0.3], [0, 0.38]].map(([r, y]) => new THREE.Vector2(r, y)), 24), su)
  const akan = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 1, 12), su)
  for (const o of [damla, akan]) o.renderOrder = SIRA.on + 1
  grup.add(damla, akan)

  // Ölçü aletleri: aynı yerde, göreve göre biri
  const aletler = (['ph', 'iletkenlik'] as const).map((tur) => {
    const g = new THREE.Group()
    const olcer = masaOlceri(tur === 'ph' ? 'pH METRE' : 'İLETKENLİK ÖLÇER', tur === 'ph' ? 'pH' : 'mS/cm', { en: 9.8 })
    olcer.grup.position.set(OLCER.x, 0, OLCER.z)
    olcer.grup.rotation.y = -0.16
    const e = elektrotYap(tur, 14.6)
    e.position.set(ELEKTROT_X - 0.35, KAP_Y + ERLEN.taban + 0.12, 0)
    e.rotation.z = -0.075
    const ucu = new THREE.Vector3(0, 18.7, 0).applyEuler(e.rotation).add(e.position)
    const kablo = egriBoru([[ucu.x, ucu.y, 0], [ucu.x + 0.5, ucu.y + 2, -0.2], [ucu.x + 4, ucu.y + 0.6, -2], [10, 15, -4.6], [12, 5, -5.4], [OLCER.x, 2.2, OLCER.z - 3.6]], 0.17, plastik('#1a1e25', 0.6))
    kablo.castShadow = true
    // Elektrodu tutan ince kol, statiften uzanır
    const kol = kiskacYap(ucu.x - 0.35 - STATIF.x, -STATIF.z, 0.72)
    kol.position.set(STATIF.x, ucu.y - 3.2, STATIF.z)
    g.add(olcer.grup, e, kablo, kol)
    grup.add(g)
    return { tur, g, olcer }
  })
  golgeli(altlik)

  const yakinN = [...kose(-7.6, 7.8, 15, -4, 8, 0), ...kose(-3, 3, MUSLUK_Y + 1.6, -1, 1, 20)]
  const uzakN = [...kose(-9, 9, STATIF.boy + 1.2, -4, 4, 0)]
  const p = new THREE.Vector3()

  return {
    grup,
    guncelle(b, { pxCm }) {
      const d = b.durum
      const azHareket = !b.oynuyor
      const donme = azHareket ? 0.5 : b.zaman * 13
      cozelti.yaz(d.hacim, azHareket ? 0 : 0.14)
      cozelti.boya(PEMBE, d.pembe ** 1.8 * 3.4)
      balik.rotation.y = donme
      buret.yaz(b.akan)
      const hedef = b.akiyor ? (b.adim!.musluk === 'hizli' ? Math.PI / 2 : b.adim!.musluk === 'yavas' ? Math.PI / 4 : 0.3) : 0
      // Kol akış yönüne (dik) gelince musluk açıktır; kapalıyken yataydır
      buret.kol.rotation.z = Math.PI / 2 - hedef

      const yuzey = KAP_Y + cozelti.duzey
      damla.visible = b.damla !== null
      if (b.damla !== null) {
        const t = b.damla
        // Uçta büyür, sonra kopup düşer
        const buyume = Math.min(1, t / 0.45)
        const dusme = Math.max(0, (t - 0.45) / 0.55)
        const boy = Math.max(1, Math.min(1.7, 9 / Math.max(6, pxCm)))
        damla.scale.setScalar((0.35 + 0.65 * buyume) * boy)
        damla.position.set(BURET_X, UC_Y - 0.3 - (UC_Y - 0.3 - yuzey) * dusme * dusme, 0)
      }
      akan.visible = b.akiyor && b.adim!.musluk !== 'damla'
      if (akan.visible) {
        const boy = UC_Y - yuzey
        const kalin = b.adim!.musluk === 'hizli' ? 1.7 : 0.9
        akan.scale.set(kalin, boy, kalin)
        akan.position.set(BURET_X, yuzey + boy / 2, 0)
      }

      const g = b.bulut
      bulut.grup.visible = g > 0.01
      if (g > 0.01) {
        const asitli = b.ornek.kapta === 'asit'
        bulut.m.color.set(asitli ? PEMBE : '#ffffff')
        bulut.m.opacity = Math.min(0.8, g * 1.1) * (asitli ? 1 - d.pembe * 0.7 : d.pembe * 0.6)
        bulut.l.forEach((o, i) => {
          // Balığın çevirdiği sıvıyla dönerek açılır
          const yay = (1 - g) * 3.4 + 0.25
          const a = Math.PI + (1 - g) * 2.6 + i * 0.32 * yay
          const r = 0.62 + (1 - g) * 1.7 + (i % 3) * 0.4 * yay * 0.6
          o.position.set(Math.cos(a) * r, cozelti.duzey + 0.03 + i * 0.002, Math.sin(a) * r)
          o.scale.setScalar(0.9 + (1 - g) * 2.6 + (i % 2) * 0.5)
        })
      }
      for (const x of aletler) {
        x.g.visible = b.ornek.alet === x.tur
        if (x.g.visible) x.olcer.yaz(x.tur === 'ph' ? d.ph.toFixed(2) : d.iletkenlik.toFixed(1))
      }
    },
    kadraj: (b, oran) => {
      if (b.uzak) return { n: uzakN, egim: 0.12 }
      const n = b.ornek.alet === 'yok' ? yakinN : [...yakinN, ...kose(OLCER.x - 5, OLCER.x + 5, 7, OLCER.z - 3, OLCER.z + 3.6)]
      return { n: oran > 1.15 ? [...n, p.set(0, 0, 0).clone()] : n, egim: 0.33 }
    },
    adlar(b) {
      const l: Record<string, THREE.Vector3> = {}
      if (b.uzak) {
        l['Büret'] = new THREE.Vector3(BURET_X + 5, buret.Y(20), 0)
        l['Erlenmayer'] = new THREE.Vector3(9, KAP_Y + 6, 0)
      }
      return l
    },
  }
}
