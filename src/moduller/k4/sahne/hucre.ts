import * as THREE from 'three'
import { YAZI, golge, tuval } from '@/sahne3b/dokular'
import { SIRA, camKap } from '@/sahne3b/kap'
import { basincOlcer, egriBoru, masaOlceri } from '@/sahne3b/labAletleri'
import { golgeli, kose, krom, kutu, mesh, plastik, silY, silZ } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import type { GazId } from '../fizik'
import { MOLEKULLER } from '../molekuller'

/** Hücrenin ölçüleri (cm): docs/senaryolar/k4.md, bölüm 6 */
export const HUCRE = { icCap: 16, boy: 12, levhaCap: 12 }
const TABAN = 5.4
const TUPLER: { id: GazId; renk: string }[] = [
  { id: 'n2', renk: '#4b5563' }, { id: 'co2', renk: '#7d868f' }, { id: 'ch4', renk: '#b3402f' }, { id: 'nh3', renk: '#c9a227' }, { id: 'hcl', renk: '#5f7f9f' }, { id: 'ch3cl', renk: '#8a5a9a' },
]

function tupYap(ad: string, renk: string) {
  const g = new THREE.Group()
  const m = new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.34, metalness: 0.3, clearcoat: 0.6 })
  g.add(silY(2.5, 25, m, 0, 12.7, 0, 2.5, 48), mesh(new THREE.SphereGeometry(2.5, 40, 20, 0, 7, 0, Math.PI / 2), m, 0, 25.2, 0), silY(0.7, 2.4, krom(0.3, '#d6c08a'), 0, 28.4, 0), silY(1.1, 0.6, plastik('#20262e', 0.5), 0, 29.8, 0, 1.1, 8))
  const e = new THREE.Mesh(new THREE.CylinderGeometry(2.53, 2.53, 4.6, 32, 1, true, -0.95, 1.9), new THREE.MeshStandardMaterial({ roughness: 0.55, map: tuval(512, 480, (c, w, h) => {
    c.fillStyle = '#fbfaf4'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#12233b'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    let p = 210
    do c.font = `800 ${p--}px ${YAZI}`
    while (c.measureText(ad).width > w * 0.84)
    c.fillText(ad, w / 2, h / 2 + 8)
  }) }))
  e.position.y = 21.6
  g.add(e)
  golgeli(g)
  g.add(golge(8, 7.5, 0.55, 0.5))
  return g
}

export function hucreDuzeni(keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const R = HUCRE.icCap / 2
  const celik = krom(0.24, '#cfd5dc')
  // Isıtmalı taban ve elektrikli ceket
  const govde = new THREE.Group()
  govde.add(silY(11, 3.6, plastik('#2a303a', 0.45, 0.35), 0, 1.9, 0, 10.8, 96), silY(R + 1.6, 1.2, celik, 0, 4.4, 0, R + 1.6, 96), silY(R + 1, 0.4, plastik('#11151b', 0.8, 0), 0, TABAN - 0.2, 0, R + 1, 96))
  const isi = new THREE.MeshBasicMaterial({ color: '#ff7a2f', toneMapped: false })
  govde.add(silZ(0.35, 0.2, isi, -7.6, 1.9, 7.9))
  const ustKapak = new THREE.Group()
  const ustY = TABAN + HUCRE.boy
  ustKapak.add(silY(R + 1, 0.4, plastik('#11151b', 0.8, 0), 0, ustY + 0.2, 0, R + 1, 96), silY(R + 1.6, 1.2, celik, 0, ustY + 1, 0, R + 1.6, 96))
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    ustKapak.add(silY(0.32, HUCRE.boy + 2.6, celik, Math.cos(a) * (R + 1.15), TABAN + HUCRE.boy / 2 + 0.2, Math.sin(a) * (R + 1.15)), silY(0.6, 0.6, celik, Math.cos(a) * (R + 1.15), ustY + 1.9, Math.sin(a) * (R + 1.15), 0.6, 6))
  }
  golgeli(govde)
  golgeli(ustKapak)
  grup.add(govde, ustKapak, golge(33, 31, 0.6, 0.5))
  // Isıya dayanıklı cam silindir
  const cam = camKap(keskin, { dis: [[0, R + 0.45], [HUCRE.boy, R + 0.45]], ic: [[0, R], [HUCRE.boy, R]], kenar: 0.55, yansima: 0.8, renk: '#86a3ae', parca: 120 })
  cam.position.y = TABAN
  grup.add(cam)
  // Altın kaplı iki yuvarlak levha; aradaki açıklık 1 mm
  const altin = new THREE.MeshStandardMaterial({ color: '#f3bd45', metalness: 0.72, roughness: 0.36, envMapIntensity: 1.35 })
  const levhaY = TABAN + 5.6
  const levhalar = new THREE.Group()
  for (const [s, y] of [[1, levhaY + 0.35], [-1, levhaY - 0.35]] as const) {
    levhalar.add(silY(HUCRE.levhaCap / 2, 0.6, altin, 0, y, 0, HUCRE.levhaCap / 2, 96), silY(0.55, 4.9, celik, 0, y + s * 2.7, 0), silY(1.2, 0.7, plastik('#f3f0e6', 0.6, 0.2), 0, y + s * 0.62, 0))
  }
  golgeli(levhalar)
  grup.add(levhalar)
  // Alan açıkken levhaların yanındaki yük işaretleri
  const isaret = (yazi: string, renk: string) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ depthWrite: false, toneMapped: false, map: tuval(128, 128, (c) => {
      c.fillStyle = renk
      c.beginPath()
      c.arc(64, 64, 58, 0, 7)
      c.fill()
      c.fillStyle = '#fff'
      c.font = `800 104px ${YAZI}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(yazi, 64, 68)
    }) }))
    m.scale.setScalar(1.7)
    m.renderOrder = SIRA.on + 1
    grup.add(m)
    return m
  }
  const arti = isaret('+', '#c4192b')
  const eksi = isaret('−', '#1f55c4')

  const olcer = masaOlceri('SIĞAÖLÇER', 'pF', { en: 12 })
  olcer.grup.position.set(-5.2, 0, 19)
  olcer.grup.rotation.y = 0.08
  const basinc = basincOlcer('atm')
  basinc.grup.position.set(6.6, ustY + 1.5, 0)
  basinc.grup.scale.setScalar(0.86)
  grup.add(olcer.grup, basinc.grup)
  // Alan anahtarı: kol yukarıdayken açık
  const anahtar = new THREE.Group()
  anahtar.add(kutu(6.4, 3.4, 5.4, 0.5, plastik('#e9ebee', 0.45, 0.35), 0, 1.9, 0))
  const kol = new THREE.Group()
  kol.add(silY(0.42, 2.6, krom(0.18), 0, 1.3, 0), mesh(new THREE.SphereGeometry(0.72, 28, 18), plastik('#c4192b', 0.35, 0.7), 0, 2.7, 0))
  kol.position.set(0, 3.6, 0)
  const lamba = new THREE.MeshBasicMaterial({ color: '#26302a', toneMapped: false })
  anahtar.add(kol, silZ(0.4, 0.2, lamba, 2.2, 2.3, 2.75))
  golgeli(anahtar)
  const yazi = mesh(new THREE.PlaneGeometry(3.6, 1.1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(360, 110, (c, w, h) => {
    c.fillStyle = '#12233b'
    c.font = `800 92px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('ALAN', w / 2, h / 2 + 5)
  }) }), -0.9, 1.3, 2.72)
  anahtar.add(yazi, golge(10, 9, 0.5, 0.45))
  anahtar.position.set(8, 0, 19)
  grup.add(anahtar)
  const kirmizi = plastik('#c4162a', 0.5, 0.3)
  const siyah = plastik('#15181d', 0.5, 0.3)
  const kablo = (l: [number, number, number][], m: THREE.Material) => {
    const o = egriBoru(l, 0.2, m, 80)
    o.castShadow = true
    grup.add(o)
  }
  kablo([[0, ustY + 1.4, 0], [0, ustY + 4, 1], [6, ustY + 2.6, 7], [12.4, 9, 12], [10.6, 0.4, 17.4], [9, 1.4, 17]], kirmizi)
  kablo([[-9.4, 2, 5], [-13, 0.5, 9], [-10.6, 0.3, 15], [-6.4, 1.2, 16.4]], siyah)

  // Gaz tüpleri arkada sıralı; açık olanın vanası yeşil yanar
  const tupler = TUPLER.map(({ id, renk }, i) => {
    const t = tupYap(MOLEKULLER[id].formul, renk)
    t.position.set(-14.4 + i * 5.75, 0, -16)
    t.scale.setScalar(0.94)
    const isik = new THREE.MeshBasicMaterial({ color: '#39424d', toneMapped: false })
    const l = mesh(new THREE.SphereGeometry(0.62, 20, 14), isik, -14.4 + i * 5.75, 26.8, -15.2)
    grup.add(t, l)
    return { id, isik }
  })
  // Su, küçük bir enjektörle verilir
  const enjektor = new THREE.Group()
  const govdeM = new THREE.MeshPhysicalMaterial({ color: '#dfeef2', roughness: 0.06, transparent: true, opacity: 0.45, clearcoat: 1 })
  enjektor.add(silY(0.75, 5, govdeM, 0, 4.4, 0), silY(0.66, 1.4, new THREE.MeshPhysicalMaterial({ color: '#bfe3f0', transparent: true, opacity: 0.8, roughness: 0.05 }), 0, 2.8, 0), silY(0.12, 2.6, celik, 0, 0.6, 0), silY(0.3, 4, plastik('#f3f5f7', 0.5), 0, 7.4, 0), silY(1.1, 0.25, plastik('#f3f5f7', 0.5), 0, 9.4, 0))
  enjektor.position.set(-5.4, ustY + 1.2, 2.4)
  enjektor.rotation.z = 0.12
  grup.add(enjektor)

  const n = [...kose(-11.6, 12.4, 27.4, -8, 8, 0), ...kose(-12, 11.8, 6.4, 14, 22)]
  const p = new THREE.Vector3()
  return {
    grup,
    guncelle(b) {
      olcer.yaz(b.gosterge.toFixed(2))
      basinc.yaz(b.basinc)
      kol.rotation.x = b.alan ? -0.5 : 0.5
      lamba.color.set(b.alan ? '#39e27c' : '#26302a')
      arti.visible = eksi.visible = b.alan
      const s = b.ters ? -1 : 1
      arti.position.set(-HUCRE.levhaCap / 2 - 0.2, levhaY + 1.6 * s, 3.6)
      eksi.position.set(-HUCRE.levhaCap / 2 - 0.2, levhaY - 1.6 * s, 3.6)
      const akan = b.sirada
      for (const t of tupler) t.isik.color.set(t.id === akan ? '#39e27c' : t.id === b.gaz ? '#f7c531' : '#39424d')
      enjektor.visible = akan === 'h2o' || b.gaz === 'h2o'
    },
    kadraj: (_b, oran) => ({ n, egim: oran < 1 ? 0.28 : 0.22 }),
    adlar(b) {
      const l: Record<string, THREE.Vector3> = {}
      const g = b.sirada ?? b.gaz
      l[g ? `Hücrede: ${MOLEKULLER[g].formul}${b.sirada ? ' (doluyor)' : ''}` : 'Hücre boş'] = p.set(2.4, TABAN + 2, R).clone()
      return l
    },
  }
}
