import * as THREE from 'three'
import { YAZI, firca, golge, tuval } from '@/sahne3b/dokular'
import { golgeli, kose, krom, kutu, mesh, plastik, silZ } from '@/sahne3b/parca'
import { Tel, ucYap } from '@/sahne3b/tel'
import type { Benzetim } from '../benzetim'
import { gerilimUcu, type MiknatisId } from '../fizik'
import { BOBIN, bobinYap } from './bobin'
import { miknatisCizgileri } from './cizgiler'
import { takas } from './duzenKutu'
import { KUTUP, VOLTMETRE, akrilik, voltmetreYap, yatir, type Duzen } from './ortak'

/** Alüminyum ray boyunca kayan iki araba. Bobinin yeri ile mıknatısın dışarıdaki yeri arası (cm) */
const YOL = 16
const RAY = { x0: -17.5, x1: 19, z: 12.5, boy: 2.6 }
const BOBIN_X = 11
const EKSEN_Y = RAY.boy + 1.3 + BOBIN.en / 2

/** Silindir mıknatıs: çap 2 cm, boy 10 cm. N ucu +x yönündedir. */
export function miknatisYap(id: MiknatisId) {
  const g = new THREE.Group()
  const guclu = id === 'guclu'
  const uc = guclu ? krom(0.16, '#dfe2e6') : new THREE.MeshStandardMaterial({ color: '#34353a', roughness: 0.82 })
  // Gövde ve hafif pahlı uçlar
  const p = [[0, -5], [0.9, -5], [1, -4.9], [1, 4.9], [0.9, 5], [0, 5]].map(([x, y]) => new THREE.Vector2(x, y))
  const govde = new THREE.Mesh(new THREE.LatheGeometry(p, 56), uc)
  govde.rotation.z = -Math.PI / 2
  g.add(govde)
  for (const [s, ad] of [[-1, 'S'], [1, 'N']] as const) {
    const d = tuval(1024, 720, (c, w, h) => {
      // Zayıf mıknatısın boyası mattır ve daha soluktur; adı sahnenin üstünde de yazar
      c.fillStyle = guclu ? KUTUP[ad] : ad === 'N' ? '#b0474f' : '#4a6ba8'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `800 210px ${YAZI}`
      // Harf çevrede üç kez yazılır; biri öğrenciye bakar
      for (let i = 0; i < 3; i++) {
        c.save()
        c.translate(((i + 0.5) / 3) * w, h / 2)
        c.rotate(Math.PI / 2)
        c.fillText(ad, 0, 8)
        c.restore()
      }
    })
    const kilif = new THREE.MeshPhysicalMaterial({ map: d, roughness: guclu ? 0.24 : 0.55, clearcoat: guclu ? 0.9 : 0.1, clearcoatRoughness: 0.08 })
    const o = mesh(new THREE.CylinderGeometry(1.015, 1.015, 4.35, 56, 1, true), kilif, s * 2.42, 0, 0)
    o.rotation.set(0, 0, -Math.PI / 2)
    o.rotateY(0.62)
    g.add(o)
  }
  return g
}

function rayYap() {
  const g = new THREE.Group()
  const uz = RAY.x1 - RAY.x0
  // T kanallı alüminyum profilin kesiti
  const s = new THREE.Shape()
  const [a, h] = [2, RAY.boy - 0.5]
  ;([[-a, 0], [a, 0], [a, h * 0.36], [a - 0.42, h * 0.36], [a - 0.42, h * 0.64], [a, h * 0.64], [a, h], [0.42, h], [0.42, h - 0.42], [-0.42, h - 0.42], [-0.42, h], [-a, h], [-a, h * 0.64], [-a + 0.42, h * 0.64], [-a + 0.42, h * 0.36], [-a, h * 0.36]] as const)
    .forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  const al = firca('#e6e9ee', 0.4, 3)
  al.roughnessMap!.repeat.set(0.05, 0.05)
  al.metalness = 0.72
  const p = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: uz, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }), al)
  p.rotation.y = Math.PI / 2
  p.position.set(RAY.x0, 0.5, 0)
  g.add(p)
  for (const x of [RAY.x0 - 0.2, RAY.x1 + 0.2]) g.add(kutu(0.5, RAY.boy - 0.4, 4.1, 0.12, plastik('#171b22', 0.6), x, 0.5 + (RAY.boy - 0.5) / 2, 0))
  for (const x of [RAY.x0 + 3, RAY.x1 - 3]) g.add(kutu(2.4, 0.5, 6, 0.18, plastik('#171b22', 0.7), x, 0.25, 0))
  // Üst yüzün ön kenarında santimetre çizgileri
  const cetvel = new THREE.Mesh(new THREE.PlaneGeometry(uz, 1.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.7, map: tuval(4096, 136, (c, w, H) => {
    c.fillStyle = '#f2f3f0'
    c.fillRect(0, 0, w, H)
    c.fillStyle = '#1a1f27'
    c.font = `700 62px ${YAZI}`
    c.textAlign = 'center'
    for (let i = 0; i <= uz * 2; i++) {
      const x = (i / (uz * 2)) * w
      const tam = i % 2 === 0
      c.fillRect(x - 2.5, 0, 5, i % 10 === 0 ? 62 : tam ? 44 : 26)
      if (i % 10 === 0 && i && i < uz * 2 - 2) c.fillText(`${i / 2}`, x, 124)
    }
  }) }))
  cetvel.position.set((RAY.x0 + RAY.x1) / 2, RAY.boy + 0.045, 1.24)
  g.add(cetvel)
  g.add(golge(uz * 1.12, 9.5, 0.55, 0.5).translateX((RAY.x0 + RAY.x1) / 2))
  return g
}
function arabaYap(en: number) {
  const g = new THREE.Group()
  const m = plastik('#20262f', 0.45, 0.35)
  g.add(kutu(en, 0.95, 5.2, 0.2, m, 0, RAY.boy + 0.6, 0))
  for (const z of [-2.42, 2.42]) g.add(kutu(en, 1.5, 0.45, 0.14, m, 0, RAY.boy + 0.1, z))
  g.add(silZ(0.55, 0.7, krom(0.3, '#cfd4da'), en / 2 - 0.8, RAY.boy + 0.1, 2.9, 0.55, 24))
  return g
}

/** Görev 2 ve 3: ray üzerinde mıknatıs ile bobin, arkada voltmetre */
export function rayDuzeni(): Duzen {
  const grup = new THREE.Group()
  // Ray hafif çapraz durur: bobinin deliği ve içine giren mıknatıs görünür
  const hat = new THREE.Group()
  hat.position.set(0, 0, RAY.z)
  hat.rotation.y = 0.3
  // Mıknatıs arabası: mıknatısın arka ucunu tutan akrilik ayak
  const mA = new THREE.Group()
  mA.add(arabaYap(4.2).translateX(-7.4))
  const ayak = kutu(0.9, EKSEN_Y - RAY.boy + 0.6, 3, 0.18, akrilik('#dfeaff', 0.42), -6.7, (EKSEN_Y + RAY.boy + 2.6) / 2, 0)
  mA.add(ayak)
  const tutucu = new THREE.Group()
  const silX = (r: number, h: number, m: THREE.Material, x: number) => {
    const o = mesh(new THREE.CylinderGeometry(r, r, h, 40), m, x, EKSEN_Y, 0)
    o.rotation.z = Math.PI / 2
    return o
  }
  tutucu.add(silX(0.45, 2, krom(0.3, '#cfd4da'), -6.2), silX(1.22, 0.85, plastik('#1c222b', 0.45, 0.4), -4.95), silX(0.8, 0.5, krom(0.3, '#cfd4da'), -7.3))
  mA.add(tutucu)
  const miknatislar = (['guclu', 'zayif'] as const).map((id) => {
    const o = new THREE.Group()
    o.position.y = EKSEN_Y
    o.add(miknatisYap(id))
    mA.add(o)
    return [id, o] as [MiknatisId, THREE.Object3D]
  })
  golgeli(mA)
  const cizgiler = new Map((['guclu', 'zayif'] as const).map((id) => {
    const o = miknatisCizgileri(id)
    o.position.y = EKSEN_Y
    mA.add(o)
    return [id, o]
  }))
  // Bobin arabası
  const bA = new THREE.Group()
  bA.add(arabaYap(7.6), kutu(7.4, 0.5, 9, 0.15, plastik('#20262f', 0.45, 0.35), 0, RAY.boy + 1.1, 0))
  const bobinler = ([300, 600] as const).map((n) => {
    const o = new THREE.Group()
    o.position.y = EKSEN_Y
    o.add(bobinYap(n))
    bA.add(o)
    return [n, o] as [300 | 600, THREE.Object3D]
  })
  golgeli(bA)
  // Bekleyen öbür mıknatıs, yivli köpük yatağında
  const yatak = new THREE.Group()
  yatak.position.set(12, 0, 18)
  yatak.rotation.y = 0.3
  yatak.add(kutu(12.4, 1.5, 4, 0.25, new THREE.MeshStandardMaterial({ color: '#4a515c', roughness: 0.95 }), 0, 0.75, 0), golge(17, 7.5, 0.55, 0.45))
  const bekleyen = new Map((['guclu', 'zayif'] as const).map((id) => {
    const o = miknatisYap(id)
    o.position.y = 1.85
    yatak.add(o)
    return [id, o]
  }))
  golgeli(yatak)

  const volt = voltmetreYap()
  yatir(volt.grup, -5.5, -7.2, VOLTMETRE.kalin, VOLTMETRE.egim)
  const teller = [new Tel('siyah'), new Tel('kirmizi')]
  hat.add(rayYap(), mA, bA)
  grup.add(hat, yatak, volt.grup, ...teller.map((t) => t.grup))
  const tB = takas(bobinler, 14)
  const tM = takas(miknatislar, 14)
  let eskiB: number | null = null
  let eskiM: string | null = null
  let oynayan: 'b' | 'm' | null = null
  const uc = (s: number) => ucYap(volt.grup, [s * VOLTMETRE.ucX, VOLTMETRE.ucY, VOLTMETRE.kalin / 2 + 0.3], [0, 0, 1], [s * 0.35, -1, 0])
  const vU = [uc(-1), uc(1)]
  return {
    grup,
    guncelle(b) {
      const bobinGider = b.hareketEden === 'bobin' && b.konum > 0
      const x = bobinGider ? BOBIN_X - YOL * b.konum : BOBIN_X
      bA.position.x = x
      mA.position.x = bobinGider ? BOBIN_X - YOL : BOBIN_X - YOL * (1 - b.konum)
      if (b.sarim !== eskiB) oynayan = 'b'
      if (b.miknatis !== eskiM) oynayan = 'm'
      eskiB = b.sarim
      eskiM = b.miknatis
      tB.guncelle(b.sarim, oynayan === 'b' ? b.gecis : 1)
      tM.guncelle(b.miknatis, oynayan === 'm' ? b.gecis : 1)
      yatak.visible = b.ikiMiknatis
      for (const [id, o] of bekleyen) o.visible = id !== b.miknatis
      for (const [id, o] of cizgiler) o.visible = b.cizgiler && b.gecis >= 1 && id === b.miknatis
      const y = EKSEN_Y + (bobinler.find(([n]) => n === b.sarim)![1].position.y - EKSEN_Y)
      ;[-1, 1].forEach((s, i) => {
        const p = ucYap(bA, [s * BOBIN.ucX, y + BOBIN.ucY, 0], [0, 1, 0], [s * 0.2 - 0.1, 0, -1])
        teller[i].bagla(p, vU[i], [[p.p.x - 3.5 + i, p.p.z - 5 + i * 1.2]])
      })
      const { iz, tam, anahtar, sure } = hareketIzi(b)
      volt.yaz(b.ibre, iz, tam, sure, anahtar)
    },
    kadraj(b) {
      hat.updateWorldMatrix(true, false)
      const ray = (n: THREE.Vector3[]) => n.map((p) => p.applyMatrix4(hat.matrixWorld))
      if (b.yakin) return { n: ray(kose(-13, 16, 15, -3, 3, 2)), egim: 0.5 }
      const n = ray([...kose(RAY.x0 - 1.2, RAY.x1 + 1, 2, 0, 3), ...kose(BOBIN_X - 4, BOBIN_X + 4, 17, 0, 0)])
      volt.grup.updateWorldMatrix(true, false)
      n.push(...kose(-11, 11, VOLTMETRE.boy + 1.8, 0, 0).map((p) => p.applyMatrix4(volt.grup.matrixWorld)))
      if (b.ikiMiknatis) n.push(...kose(5, 19, 0.5, 17, 21.4))
      return { n, egim: 0.7 }
    },
    tutamak(b) {
      hat.updateWorldMatrix(true, false)
      const yer = (k: number) => new THREE.Vector3(BOBIN_X - YOL * (1 - k), EKSEN_Y, 0).applyMatrix4(hat.matrixWorld)
      return { yer: yer(b.hareketEden === 'miknatis' ? b.konum : 0), dis: yer(0), ic: yer(1) }
    },
    adlar(b) {
      const l: Record<string, THREE.Vector3> = { Voltmetre: new THREE.Vector3(0, VOLTMETRE.boy + 0.3, 0).applyMatrix4(volt.grup.matrixWorld) }
      if (!b.ikiMiknatis) return l
      const ad = { guclu: 'Güçlü mıknatıs', zayif: 'Zayıf mıknatıs' }
      mA.updateWorldMatrix(true, false)
      l[ad[b.miknatis === 'guclu' ? 'zayif' : 'guclu']] = new THREE.Vector3(12.8, 0.3, 22)
      if (b.konum < 0.3) l[ad[b.miknatis]] = new THREE.Vector3(-0.5, EKSEN_Y + 1.6, 0).applyMatrix4(mA.matrixWorld)
      return l
    },
  }
}
/** Ekrandaki eğri: hareketin başından o ana kadar. Düşey eksen, seçilen bobin ve mıknatıs için sabittir; süreler karşılaştırılabilir. */
function hareketIzi(b: Benzetim) {
  const tam = gerilimUcu(b.sarim, b.miknatis)
  const bas = b.iz[0]?.t ?? 0
  const uz = 0.8
  const adim = Math.max(1, Math.floor(b.iz.length / 220))
  const iz = b.iz.filter((_, i) => i % adim === 0 || i === b.iz.length - 1).map((o) => [Math.min(1, (o.t - bas) / uz), o.gerilim] as [number, number])
  return { iz, tam, anahtar: `${b.iz.length}|${tam}|${b.iz.at(-1)?.gerilim ?? 0}`, sure: '0,8 saniye' }
}
