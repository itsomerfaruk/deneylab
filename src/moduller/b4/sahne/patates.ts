import * as THREE from 'three'
import { dipKosesi, type Profil } from '@/kutuphane/kapHacmi'
import { golge, rastgele, tuval } from '@/sahne3b/dokular'
import { SIRA, camKap, hacimOlcegi } from '@/sahne3b/kap'
import { kapHacmi } from '@/kutuphane/kapHacmi'
import { kapEtiketi, teraziYap } from '@/sahne3b/labAletleri'
import { golgeli, kose, kutu, mesh, plastik } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import { SURE, type Benzetim } from '../benzetim'
import { PATATES } from '../fizik'
import { sayi } from '../bicim'

/** 100 mL beher: 5 × 7 cm */
const DIS: Profil = [[0, 0.01], ...dipKosesi(2.5, 0.45), [6.6, 2.5], [6.85, 2.54], [7, 2.66]]
const IC: Profil = [[0.2, 0.01], ...dipKosesi(2.34, 0.36, 0.2), [6.7, 2.34]]
const SU_ML = 70
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const yer = (i: number) => V(-11.6 + (i % 4) * 6.1, 0, i < 4 ? -3 : 4.6)
const TERAZI = V(17.5, 0, 0)
const yumusak = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }

/** Görev 5: sekiz çözelti, sekiz patates parçası, terazi ve kâğıt havlu */
export function patatesDuzeni(keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const r = rastgele(31)
  const hesap = kapHacmi(IC)
  const duzey = hesap.yukseklik(SU_ML)
  const suG = new THREE.LatheGeometry([new THREE.Vector2(0.001, 0.22), ...IC.filter(([y]) => y < duzey).map(([y, x]) => new THREE.Vector2(x - 0.01, y)), new THREE.Vector2(2.33, duzey), new THREE.Vector2(0.001, duzey)], 48)
  const suM = new THREE.MeshPhysicalMaterial({ color: '#cfe8ef', transparent: true, opacity: 0.34, roughness: 0.03, clearcoat: 1, depthWrite: false, envMapIntensity: 0.8 })
  // Taze patates: soluk krem, ıslak, içinde ince nişasta benekleri
  const doku = tuval(512, 512, (c, w, h) => {
    c.fillStyle = '#efe6c0'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 46; i++) {
      const [x, y, k] = [r() * w, r() * h, 30 + r() * 70]
      const g = c.createRadialGradient(x, y, 2, x, y, k)
      g.addColorStop(0, r() > 0.5 ? 'rgba(222,205,150,.45)' : 'rgba(255,252,232,.5)')
      g.addColorStop(1, 'rgba(230,214,160,0)')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,254,244,.55)' : 'rgba(196,176,118,.22)'
      c.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 2.4)
    }
  })
  const patatesM = new THREE.MeshPhysicalMaterial({ map: doku, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.35 })
  const parcalar = PATATES.map(([m], i) => {
    const kap = new THREE.Group()
    kap.position.copy(yer(i))
    kap.add(camKap(keskin, { dis: DIS, ic: IC, agiz: 0.09, parca: 56 }), hacimOlcegi(hesap, () => 2.5, { cizgiler: [20, 40, 60, 80], yazili: [40, 80], aci: 1.15, genis: 0.7, ust: 6 }))
    const su = mesh(suG, suM)
    su.renderOrder = SIRA.sivi + 1
    const e = kapEtiketi(`${sayi(m, 1)} M`, 3.5, 1.8, 2.54)
    e.position.y = 1.7
    kap.add(su, e, golge(7.4, 7, 0.45, 0.5))
    grup.add(kap)
    // Mantar deliciyle çıkarılmış silindir parça (çapı 1,8 cm); boyu kütlesiyle orantılıdır
    const o = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1, 36), patatesM)
    o.castShadow = o.receiveShadow = true
    o.renderOrder = SIRA.icinde
    grup.add(o)
    return { o, aci: r() * 1.2 - 0.6 }
  })
  const terazi = teraziYap()
  terazi.grup.position.copy(TERAZI)
  terazi.grup.rotation.y = -0.28
  grup.add(terazi.grup)
  // Tepsi ve katlanmış kâğıt havlu
  const tepsi = new THREE.Group()
  tepsi.add(kutu(24.6, 0.5, 4.2, 0.2, plastik('#dfe5ea', 0.4, 0.4), -2.4, 0.26, 11.6))
  golgeli(tepsi)
  const havlu = mesh(new THREE.BoxGeometry(23.4, 0.16, 3.3), new THREE.MeshStandardMaterial({ roughness: 0.95, map: tuval(512, 96, (c, w, h) => {
    c.fillStyle = '#fbfbf8'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(150,160,175,.35)'
    for (let x = 4; x < w; x += 9) for (let y = 4; y < h; y += 9) c.fillRect(x, y, 2, 2)
  }) }), -2.4, 0.58, 11.6)
  havlu.receiveShadow = true
  grup.add(tepsi, havlu)
  // Parçaların çıkarıldığı patates: kahverengi kabuklu, bir yanı kesik
  const kabuk = new THREE.IcosahedronGeometry(1, 12)
  const p = kabuk.attributes.position as THREE.BufferAttribute
  const n = V(0, 0, 0)
  for (let i = 0; i < p.count; i++) {
    n.fromBufferAttribute(p, i)
    const d = 1 + 0.07 * Math.sin(n.x * 3 + 1) + 0.05 * Math.sin(n.y * 5 + n.z * 3)
    p.setXYZ(i, Math.min(n.x * d * 4.1, 2.5), n.y * d * 2.5, n.z * d * 2.9)
  }
  kabuk.computeVertexNormals()
  const patates = new THREE.Mesh(kabuk, new THREE.MeshPhysicalMaterial({ roughness: 0.82, map: tuval(512, 256, (c, w, h) => {
    c.fillStyle = '#b58a55'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(120,82,44,.35)' : 'rgba(214,178,122,.4)'
      c.beginPath()
      c.ellipse(r() * w, r() * h, 1 + r() * 5, 1 + r() * 2.4, r() * 3, 0, 7)
      c.fill()
    }
  }) }))
  patates.position.set(24.4, 2.2, 10.2)
  patates.rotation.y = 0.75
  patates.castShadow = true
  const kesik = mesh(new THREE.CircleGeometry(1, 48), patatesM, 2.53, 0, 0)
  kesik.scale.set(2.35, 2.02, 1)
  kesik.rotation.y = Math.PI / 2
  patates.add(kesik)
  const yerGolgesi = golge(11, 8, 0.5, 0.4)
  yerGolgesi.position.set(24.4, 0.02, 10.2)
  grup.add(patates, yerGolgesi)
  const q = V(0, 0, 0)

  return {
    grup,
    guncelle(b) {
      const cozeltide = ['cozeltide', 'bekliyor'].includes(b.asama)
      parcalar.forEach(({ o, aci }, i) => {
        const [, ilk, son] = PATATES[i]
        const kutle = b.asama === 'yenidenTartiliyor' || b.asama === 'son' || b.asama === 'bitti' ? son : ilk + (son - ilk) * b.emilim
        const boy = kutle / 1.09 / (Math.PI * 0.81)
        // Parça yatarken boyu x yönündedir
        const tepside = q.set(-12.6 + i * 2.9, 1.56, 11.6)
        const k = yer(i)
        const icinde = cozeltide ? 1 : b.asama === 'konuyor' ? yumusak((b.asamaT / SURE.koy) * 1.6 - (i / 8) * 0.6) : b.asama === 'bitti' ? 1 : 0
        const kalkis = Math.sin(Math.PI * icinde) * 8
        o.position.set(tepside.x + (k.x - tepside.x) * icinde, tepside.y + (0.3 + boy / 2 - tepside.y) * icinde + kalkis, tepside.z + (k.z - tepside.z) * icinde)
        o.scale.set(1, boy, 1)
        o.rotation.set((1 - icinde) * (Math.PI / 2), 0, 0)
        o.rotation.z = icinde * aci * 0.22
        if (b.tartilan === i) {
          o.position.set(TERAZI.x - 0.4, 6.05, TERAZI.z - 1.6)
          o.rotation.set(Math.PI / 2, 0, 0.5)
        }
      })
      terazi.yaz(b.terazi)
    },
    kadraj: (_b, oran) => ({ n: oran < 1 ? kose(-14.8, 27.6, 8.4, -5, 13) : kose(-14.8, 28, 8.4, -5, 13), egim: 0.5 }),
    adlar: () => ({}),
  }
}
