import * as THREE from 'three'
import { YAZI, golge } from '@/sahne3b/dokular'
import { golgeli, kose, kutu } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { ILCELER, ILCE_SIRASI, siddet, type IlceId, type Siddet } from '../fizik'
import { SIDDET_RENK } from '../renk'
import { Isaret, fbm, gurultu, karistir, pikselDoku, rozet, yumusak, type Renk } from './arazi'
import { hedef } from './duzenKesit'
import { HARITA, USSU, YON } from './yerlesim'

const { en, derin, kalin, olcek } = HARITA
/** İlçenin haritadaki yeri (cm) */
export const ilceYeri = (id: IlceId) => {
  const a = (YON[id] * Math.PI) / 180
  const r = ILCELER[id].km * olcek
  return { x: USSU.x + Math.cos(a) * r, z: USSU.z - Math.sin(a) * r }
}
/** Dokunulan yer: ilçe ile rozetinin arası */
export const ilceDokunma = (id: IlceId) => {
  const { x, z } = ilceYeri(id)
  return new THREE.Vector3(x, 2.5, z - 1.4)
}
const YERLER = ILCE_SIRASI.map((id) => ({ id, ...ilceYeri(id) }))

/** Irmağın yatağı: haritayı kuzeyden güneye geçer, güneydeki göle dökülür */
const irmak = (z: number) => 5 + 3.2 * Math.sin(z * 0.23 + 0.6) + 1.3 * Math.sin(z * 0.61)
const GOL = { x: 7.5, z: 15.6, rx: 7.5, rz: 3.4 }
const golUzakligi = (x: number, z: number) => Math.hypot((x - GOL.x) / GOL.rx, (z - GOL.z) / GOL.rz) + (fbm(x * 0.4, z * 0.4, 3) - 0.5) * 0.5
/** Arazinin yüksekliği, 0-1 */
function yukseklik(x: number, z: number) {
  const sirt = 1 - Math.abs(fbm(x * 0.075 + 11, z * 0.09 + 3, 5) * 2 - 1)
  let h = 0.1 + 0.16 * fbm(x * 0.12, z * 0.12 + 50, 4)
  h += 0.85 * yumusak(-4, -17, z + 3 * Math.sin(x * 0.12)) * sirt ** 1.6
  h += 0.5 * yumusak(9, 18, z + 0.18 * (x + 20)) * yumusak(-2, -16, x) * sirt ** 1.4
  h += 0.34 * yumusak(10, 18, x) * yumusak(6, 13, z) * sirt ** 1.3
  // Yerleşim yerleri düzlüktür
  for (const y of YERLER) h += (0.17 - h) * 0.9 * yumusak(4, 1.6, Math.hypot(x - y.x, z - y.z))
  const v = Math.abs(x - irmak(z))
  if (z < GOL.z) h -= (h - 0.06) * 0.85 * yumusak(1.7, 0.15, v)
  const g = golUzakligi(x, z)
  if (g < 1.25) h += (0.045 - h) * yumusak(1.25, 0.95, g)
  return Math.max(0.045, h)
}
const YUK = 3

function haritaDokusu() {
  const k = 27
  const [W, H] = [en * k, derin * k]
  return pikselDoku(W, H, (px, py) => {
    const x = (px + 0.5) / k - en / 2
    const z = (py + 0.5) / k - derin / 2
    const h = yukseklik(x, z)
    const n = fbm(x * 1.1, z * 1.1, 3)
    let r: Renk = karistir([122, 158, 84], [168, 182, 108], n)
    // Tarlalar ve ormanlar
    const [a, b] = [x * 0.75 + z * 0.12, z * 0.75 - x * 0.1]
    const t = gurultu(Math.floor(a) * 5.7 + 0.5, Math.floor(b) * 9.1 + 0.5)
    if (t > 0.5) r = karistir(r, t > 0.78 ? [208, 188, 120] : [178, 178, 104], 0.6 * yumusak(0.36, 0.24, h))
    r = karistir(r, [72, 112, 62], 0.85 * yumusak(0.52, 0.62, fbm(x * 0.35 + 70, z * 0.35, 4)) * yumusak(0.16, 0.24, h))
    r = karistir(r, [168, 146, 108], yumusak(0.4, 0.62, h))
    r = karistir(r, [206, 200, 188], yumusak(0.68, 0.92, h))
    const su = Math.max(z < GOL.z ? yumusak(0.34, 0.22, Math.abs(x - irmak(z))) : 0, yumusak(1.02, 0.97, golUzakligi(x, z)))
    r = karistir(r, [62, 134, 178], su)
    const g = 0.94 + gurultu(px * 0.7, py * 0.7) * 0.1
    return [r[0] * g, r[1] * g, r[2] * g]
  }, (c) => {
    const X = (x: number) => (x + en / 2) * k
    const Z = (z: number) => (z + derin / 2) * k
    // Yollar: ilçeleri birbirine bağlar
    const yol = () => {
      c.beginPath()
      const [ak, pi, ta, uz] = YERLER
      for (const [p, q, e] of [[ak, pi, 1.2], [ak, ta, -2], [ta, uz, 2.4]] as const) {
        c.moveTo(X(p.x), Z(p.z))
        c.quadraticCurveTo(X((p.x + q.x) / 2 + e), Z((p.z + q.z) / 2 + e), X(q.x), Z(q.z))
      }
      c.stroke()
    }
    c.lineCap = 'round'
    c.strokeStyle = 'rgba(92,72,48,.9)'
    c.lineWidth = 8
    yol()
    c.strokeStyle = '#f7ecc9'
    c.lineWidth = 4.5
    yol()
    // Merkez üssüne eşit uzaklıktaki yerler
    c.lineWidth = 4
    c.setLineDash([16, 12])
    for (const km of [20, 50, 100]) {
      c.strokeStyle = 'rgba(16,24,40,.72)'
      c.beginPath()
      c.arc(X(USSU.x), Z(USSU.z), km * olcek * k, 0, 7)
      c.stroke()
    }
    c.setLineDash([])
    // Ölçek çubuğu
    const [sx, sz] = [X(-en / 2 + 1.6), Z(derin / 2 - 1.5)]
    c.fillStyle = 'rgba(255,255,255,.88)'
    c.beginPath()
    c.roundRect(sx - 16, sz - 58, 50 * olcek * k * 0.8 + 96, 78, 12)
    c.fill()
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i % 2 ? '#ffffff' : '#10182a'
      c.fillRect(sx + i * 10 * olcek * k, sz - 6, 10 * olcek * k, 14)
      c.strokeStyle = '#10182a'
      c.lineWidth = 3
      c.strokeRect(sx + i * 10 * olcek * k, sz - 6, 10 * olcek * k, 14)
    }
    c.fillStyle = '#10182a'
    c.font = `700 32px ${YAZI}`
    c.fillText('0', sx - 6, sz - 16)
    c.textAlign = 'center'
    c.fillText('40 km', sx + 40 * olcek * k, sz - 16)
  })
}

/** Küçük, sağlam evlerden bir yerleşim */
function yerlesimYap(ev: number, tohum: number) {
  const g = new THREE.Group()
  const duvar = new THREE.MeshStandardMaterial({ color: '#f1eadb', roughness: 0.9 })
  const cati = new THREE.MeshStandardMaterial({ color: '#b5492e', roughness: 0.85 })
  const catiGeo = new THREE.CylinderGeometry(0.001, 0.62, 0.34, 4, 1).rotateY(Math.PI / 4)
  for (let i = 0; i < ev; i++) {
    const a = i * 2.39996 + tohum
    const r = 0.52 * Math.sqrt(i + 0.3)
    const w = 0.42 + 0.16 * gurultu(i * 3.1, tohum)
    const h = 0.34 + 0.2 * gurultu(i * 5.3, tohum + 4)
    const e = new THREE.Group()
    e.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, w * 0.85).translate(0, h / 2, 0), duvar))
    const k = new THREE.Mesh(catiGeo, cati)
    k.scale.set(w * 1.28, 1, w * 1.1)
    k.position.y = h + 0.17
    e.add(k)
    e.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.85)
    e.rotation.y = a * 0.2
    g.add(e)
  }
  return g
}

/** Görev 5: kurgu bölgenin kabartma haritası, masada */
export function haritaDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const cerceve = new THREE.MeshPhysicalMaterial({ color: '#5b3a22', roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 })
  grup.add(golgeli(kutu(en + 1.8, kalin, derin + 1.8, 0.3, cerceve, 0, kalin / 2, 0)), golge(en * 1.15, derin * 1.2, 0.6, 0.6))
  const geo = new THREE.PlaneGeometry(en, derin, 280, 190).rotateX(-Math.PI / 2)
  const p = geo.attributes.position
  const yuz = (x: number, z: number) => kalin + 0.02 + yukseklik(x, z) * YUK
  for (let i = 0; i < p.count; i++) p.setY(i, yuz(p.getX(i), p.getZ(i)))
  geo.computeVertexNormals()
  const arazi = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: haritaDokusu(), roughness: 0.86, envMapIntensity: 0.5 }))
  grup.add(golgeli(arazi))
  // Kabartmanın kesilen kenarları
  for (const [n, nokta] of [
    [280, (t: number) => [(t - 0.5) * en, derin / 2]], [190, (t: number) => [en / 2, (0.5 - t) * derin]],
    [280, (t: number) => [(0.5 - t) * en, -derin / 2]], [190, (t: number) => [-en / 2, (t - 0.5) * derin]],
  ] as const) {
    const [P, I] = [[] as number[], [] as number[]]
    for (let i = 0; i <= n; i++) {
      const [x, z] = nokta(i / n)
      P.push(x, kalin - 0.05, z, x, yuz(x, z), z)
      if (i) I.push(2 * i - 2, 2 * i, 2 * i - 1, 2 * i, 2 * i + 1, 2 * i - 1)
    }
    const e = new THREE.BufferGeometry()
    e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
    e.setIndex(I)
    e.computeVertexNormals()
    grup.add(new THREE.Mesh(e, new THREE.MeshStandardMaterial({ color: '#7a6146', roughness: 0.95 })))
  }

  const EV: Record<IlceId, number> = { akcaduz: 12, pinarli: 9, taskoy: 13, uzunova: 10 }
  const ilceler = YERLER.map((y, i) => {
    const e = golgeli(yerlesimYap(EV[y.id], i * 1.7))
    e.position.set(y.x, yuz(y.x, y.z) - 0.02, y.z)
    const r = new Isaret((c, ne) => {
      const [yazi, secili] = ne.split('/')
      if (secili) {
        c.beginPath()
        c.arc(96, 96, 95, 0, 7)
        c.fillStyle = '#0b1220'
        c.fill()
      }
      rozet(c, yazi, yazi === '?' ? '#ffffff' : SIDDET_RENK[yazi as Siddet])
    }, 3.7, 34)
    grup.add(e, r.o)
    return { ...y, r, taban: e.position.clone() }
  })
  const ussu = new Isaret(hedef, 1.7, 17, 9)
  ussu.o.position.set(USSU.x, yuz(USSU.x, USSU.z) + 0.3, USSU.z)
  grup.add(ussu.o)

  /** Rozetin yeri: ilçenin üstünde; merkez üssündekinde halkalı işaret görünür kalır */
  const v = new THREE.Vector3()
  const rozetYeri = (t: THREE.Vector3, r: number) => v.copy(t).add(new THREE.Vector3(0, 0.9 + r * 0.45, -0.6 - r * 0.5)).clone()
  /** Ad, yerleşimin altında yazar; Pınarlı'nınki merkez üssünün rozetine binmesin diye kendi rozetinin üstündedir */
  const adYeri = (i: (typeof ilceler)[number]) => (i.id === 'pinarli' ? rozetYeri(i.taban, boy).add(new THREE.Vector3(0, 0.3, -boy * 0.62)) : i.taban.clone().add(new THREE.Vector3(0, 0, 1.5 + adBoy)))
  const n = kose(-en / 2 - 0.9, en / 2 + 0.9, kalin, -derin / 2 - 0.9, derin / 2 + 0.9)
  let boy = 3.7
  /** Ad yazısının haritadaki yüksekliği (cm) */
  let adBoy = 1.7
  return {
    grup,
    guncelle(b, { pxCm }) {
      ussu.yaz('x', pxCm)
      if (pxCm) adBoy = 22 / pxCm
      for (const i of ilceler) {
        i.r.yaz(`${b.okunan.includes(i.id) ? siddet(i.id, b.buyukluk) : '?'}${b.ilce === i.id ? '/s' : ''}`, pxCm)
        boy = i.r.o.scale.x
        i.r.o.position.copy(rozetYeri(i.taban, boy))
      }
    },
    kadraj: () => ({ n, egim: 1.18 }),
    adlar: () => Object.fromEntries(ilceler.map((i) => [`${i.id === 'akcaduz' ? 'Merkez üssü: ' : ''}${ILCELER[i.id].ad}, ${ILCELER[i.id].km} km`, adYeri(i)])),
  }
}
