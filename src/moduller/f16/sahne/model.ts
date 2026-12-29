import * as THREE from 'three'
import { firca } from '@/sahne3b/dokular'
import { golgeli, krom, kutu, mesh, plastik } from '@/sahne3b/parca'
import { ALTLIK_PAYI, MODELLER, seritEgrisi, type Egri, type ModelId } from '../fizik'
import { AYAK, IZOLATOR, PLAKA, SERIT, SONUMLEYICI } from './yerlesim'

/** Modellerin rengi: kat plakasının boyalı ön kenarı ve grafikteki çizgi aynıdır; adı her zaman yanında yazar */
export const MODEL_RENK: Record<ModelId, string> = { yuksek: '#1d4ed8', orta: '#c2410c', alcak: '#0f766e', izolatorlu: '#7c3aed', sonumleyicili: '#a16207' }

/** Taşlanmış metal. Koyu duvarı yansıtınca siyah görünmesin diye bir bölümü mat yansıtır. */
const metal = (renk: string, puruz: number, tohum: number) => {
  const m = firca(renk, puruz, tohum)
  m.metalness = 0.62
  m.envMapIntensity = 1.35
  return m
}

const PARCA = 32
/** Eğilebilen çelik şerit: 25 mm geniş, 1 mm kalın; boyu değişmez */
export function seritYap(boy: number, m: THREE.Material) {
  const geo = new THREE.BoxGeometry(SERIT.kalin, boy, SERIT.en, 1, PARCA, 1)
  const ilk = geo.attributes.position.array.slice()
  const ilkN = geo.attributes.normal.array.slice()
  const o = new THREE.Mesh(geo, m)
  o.frustumCulled = false
  const eg = (e: Egri) => {
    const p = geo.attributes.position.array as Float32Array
    const n = geo.attributes.normal.array as Float32Array
    for (let i = 0; i < p.length; i += 3) {
      const k = Math.round(((ilk[i + 1] + boy / 2) / boy) * PARCA)
      const [c, s] = [Math.cos(e.aci[k]), Math.sin(e.aci[k])]
      p[i] = e.x[k] + ilk[i] * c
      p[i + 1] = e.y[k] - ilk[i] * s
      n[i] = ilkN[i] * c + ilkN[i + 1] * s
      n[i + 1] = -ilkN[i] * s + ilkN[i + 1] * c
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true
  }
  eg(seritEgrisi(boy, 0, PARCA))
  return { o, eg }
}
/** Parlak yay çeliği: hafif mavimsi, boyuna ince taşlama izli */
const celik = () => {
  const m = metal('#eef3f9', 0.24, 7)
  m.metalness = 0.6
  m.envMapIntensity = 1.7
  m.roughnessMap!.repeat.set(0.4, 0.4)
  m.bumpScale = 0.12
  return m
}
const civata = (x: number, y: number, z: number, m: THREE.Material, yan = false) => {
  const g = new THREE.Group()
  g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 24), m, 0, 0.03, 0), mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.3, 6), m, 0, 0.2, 0))
  g.position.set(x, y, z)
  if (yan) g.rotation.z = x > 0 ? -Math.PI / 2 : Math.PI / 2
  return g
}

/** Şeridi dipte sıkan ayak: tabana cıvatalı flanş ve iki çene */
function ayakYap() {
  const g = new THREE.Group()
  const alu = metal('#cfd5dc', 0.36, 23)
  const cv = krom(0.25, '#aeb6c0')
  g.add(kutu(AYAK.en, 0.5, AYAK.derin, 0.08, alu, 0, 0.25, 0))
  for (const s of [-1, 1]) {
    g.add(kutu(0.95, AYAK.boy - 0.5, 3.3, 0.1, alu, s * 0.53, (AYAK.boy + 0.5) / 2, 0))
    for (const z of [-0.85, 0.85]) g.add(civata(s * 1.0, 1.12, z, cv, true))
    for (const z of [-1.7, 1.7]) g.add(civata(s * 1.75, 0.5, z, cv))
  }
  return g
}

/** Bilyeli izolatör: alt levha tablaya bağlı, üst levha bilyelerin üstünde kayar, zayıf yaylar ortaya geri çeker */
function izolatorYap() {
  const g = new THREE.Group()
  const { en, boy } = IZOLATOR
  const L = 0.6
  const ara = boy - 2 * L
  const levha = metal('#b7bfca', 0.32, 31)
  const cv = krom(0.25, '#aeb6c0')
  g.add(kutu(en, L, en, 0.1, levha, 0, L / 2, 0))
  const ust = new THREE.Group()
  const mavi = new THREE.MeshPhysicalMaterial({ color: '#2c63c8', metalness: 0.65, roughness: 0.34, clearcoat: 0.5 })
  ust.add(kutu(en, L, en, 0.1, mavi, 0, boy - L / 2, 0))
  for (const x of [-1, 1]) for (const z of [-1, 1]) ust.add(civata(x * 4.2, boy, z * 4.2, cv))
  const bilyeler = new THREE.Group()
  const bilye = krom(0.06, '#f0f3f6')
  const r = ara / 2
  for (const x of [-2.6, 0, 2.6]) for (const z of [-3.3, 0, 3.3]) bilyeler.add(mesh(new THREE.SphereGeometry(r, 32, 20), bilye, x, L + r, z))
  const kafes = new THREE.MeshStandardMaterial({ color: '#c99a45', metalness: 1, roughness: 0.35 })
  for (const z of [-4.35, 4.35]) bilyeler.add(kutu(7, 0.16, 0.3, 0.05, kafes, 0, L + r, z))
  for (const x of [-3.5, 3.5]) bilyeler.add(kutu(0.3, 0.16, 9, 0.05, kafes, x, L + r, 0))
  // Yaylar ön ve arka kenarda: dıştaki pim alt levhaya, ortadaki pim üst levhaya bağlı
  class Sarmal extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, h = new THREE.Vector3()) {
      const a = t * Math.PI * 2 * 13
      return h.set(t, Math.sin(a) * 0.2, Math.cos(a) * 0.2)
    }
  }
  const yayGeo = new THREE.TubeGeometry(new Sarmal(), 300, 0.04, 6)
  const yaylar: { o: THREE.Mesh; s: number }[] = []
  for (const z of [-4.72, 4.72]) {
    ust.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, ara, 14), cv, 0, boy - L - ara / 2, z))
    for (const s of [-1, 1]) {
      g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, ara, 14), cv, s * 4.6, L + ara / 2, z))
      const o = new THREE.Mesh(yayGeo, bilye)
      o.position.set(s * 4.6, L + 0.32, z)
      g.add(o)
      yaylar.push({ o, s })
    }
  }
  g.add(ust, bilyeler)
  return {
    g,
    ust,
    kay(x: number) {
      ust.position.x = x
      bilyeler.position.x = x / 2
      for (const { o, s } of yaylar) o.scale.x = Math.sign(x - s * 4.6) * Math.max(0.6, Math.abs(x - s * 4.6))
    },
  }
}

const Y = new THREE.Vector3(0, 1, 0)
/** Yağlı sönümleyici: saydam silindir, içinde kehribar renkli yağ ve şeride bağlı piston */
function sonumleyiciYap() {
  const g = new THREE.Group()
  const { boy, r, yan } = SONUMLEYICI
  const alu = metal('#cfd5dc', 0.34, 41)
  const siyah = plastik('#1b2028', 0.45, 0.4)
  const cv = krom(0.15, '#e2e6eb')
  const dip = new THREE.Vector3(yan, 1.15, 0)
  g.add(kutu(3, 0.5, 3, 0.08, alu, yan, 0.25, 0), kutu(0.9, 1.3, 0.35, 0.08, alu, yan, 0.95, 0.75), kutu(0.9, 1.3, 0.35, 0.08, alu, yan, 0.95, -0.75))
  const pim = mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.2, 18), cv, yan, 1.15, 0)
  pim.rotation.x = Math.PI / 2
  g.add(pim)
  const govde = new THREE.Group()
  govde.position.copy(dip)
  const cyl = (R: number, h: number, m: THREE.Material, y: number, acik = false) => mesh(new THREE.CylinderGeometry(R, R, h, 40, 1, acik), m, 0, y, 0)
  govde.add(cyl(0.42, 0.7, alu, 0.1), cyl(r + 0.12, 0.75, siyah, 0.75), cyl(r + 0.12, 0.75, siyah, boy - 0.1))
  const yag = cyl(r * 0.86, boy - 2.2, new THREE.MeshPhysicalMaterial({ color: '#e07c00', roughness: 0.1, transparent: true, opacity: 0.72, clearcoat: 1, emissive: '#a04a00', emissiveIntensity: 0.45 }), (boy + 0.6) / 2 - 0.3)
  yag.renderOrder = 2
  const cam = cyl(r, boy - 1.4, new THREE.MeshPhysicalMaterial({ color: '#eef5ff', transparent: true, opacity: 0.12, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2, depthWrite: false }), (boy + 0.65) / 2, true)
  cam.renderOrder = 3
  const rod = new THREE.Group()
  rod.add(cyl(0.2, 7.4, cv, -3.7), cyl(r * 0.8, 0.45, siyah, -7.3), cyl(0.36, 0.7, alu, -0.2))
  govde.add(yag, cam, rod)
  g.add(govde)
  // Şeride sıkılan küçük kelepçe
  const kelepce = new THREE.Group()
  kelepce.add(kutu(0.9, 0.9, 3.1, 0.1, alu), kutu(1, 0.4, 0.5, 0.08, alu, 0.8, 0, 0))
  g.add(kelepce)
  const u = new THREE.Vector3()
  const d = new THREE.Vector3()
  return {
    g,
    tut(x: number, y: number, aci: number) {
      kelepce.position.set(x, y, 0)
      kelepce.rotation.z = -aci
      u.set(x + 1.2 * Math.cos(aci), y - 1.2 * Math.sin(aci), 0)
      d.subVectors(u, dip)
      rod.position.y = d.length()
      govde.quaternion.setFromUnitVectors(Y, d.normalize())
    },
  }
}

/** Şeridin dibinin, modelin oturduğu yüzeyden yüksekliği */
export const dipYukseklik = (id: ModelId) => AYAK.boy + (id === 'izolatorlu' ? IZOLATOR.boy : 0)

/** Bina modeli: ayak, şerit, tepede 200 g'lık çelik plaka; gerekirse izolatör veya sönümleyici */
export function modelYap(id: ModelId) {
  const { boy } = MODELLER[id]
  const g = new THREE.Group()
  const iz = id === 'izolatorlu' ? izolatorYap() : null
  const son = id === 'sonumleyicili' ? sonumleyiciYap() : null
  const govde = new THREE.Group()
  govde.position.y = iz ? IZOLATOR.boy : 0
  const serit = seritYap(boy, celik())
  serit.o.position.y = AYAK.boy
  const tepe = new THREE.Group()
  const plaka = metal('#bfc6cf', 0.24, 53)
  tepe.add(kutu(PLAKA.en, PLAKA.kalin, PLAKA.en, 0.07, plaka, 0, PLAKA.kalin / 2, 0))
  tepe.add(kutu(PLAKA.en - 0.3, PLAKA.kalin - 0.14, 0.06, 0.02, plastik(MODEL_RENK[id], 0.35, 0.6), 0, PLAKA.kalin / 2, PLAKA.en / 2 + 0.01))
  const alu = metal('#cfd5dc', 0.36, 61)
  const cv = krom(0.25, '#aeb6c0')
  // Şeridi plakaya bağlayan köşebentler ve üstteki cıvatalar
  for (const s of [-1, 1]) {
    tepe.add(kutu(0.5, 0.9, 2.9, 0.08, alu, s * 0.31, -0.45, 0))
    for (const z of [-0.8, 0.8]) tepe.add(civata(s * 1.1, PLAKA.kalin, z, cv))
  }
  govde.add(ayakYap(), serit.o, tepe)
  if (iz) {
    iz.ust.add(govde)
    g.add(iz.g)
  } else g.add(govde)
  if (son) govde.add(son.g)
  golgeli(g)
  return {
    g,
    /** goreli: tepenin tablaya göre yana kayması (cm, çizim ölçeğinde) */
    guncelle(goreli: number) {
      const alt = iz ? goreli * ALTLIK_PAYI : 0
      iz?.kay(alt)
      const e = seritEgrisi(boy, goreli - alt, PARCA)
      serit.eg(e)
      tepe.position.set(e.x[PARCA], AYAK.boy + e.y[PARCA], 0)
      tepe.rotation.z = -e.aci[PARCA]
      if (son) {
        const k = Math.round(SONUMLEYICI.tutus * PARCA)
        son.tut(e.x[k], AYAK.boy + e.y[k], e.aci[k])
      }
    },
  }
}
