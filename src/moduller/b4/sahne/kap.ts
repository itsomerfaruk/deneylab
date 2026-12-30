import * as THREE from 'three'
import { inceCidar } from '@/sahne3b/cam'
import { golge } from '@/sahne3b/dokular'
import { SIRA } from '@/sahne3b/kap'
import { golgeli, kose, krom, kutu, mesh, plastik, silZ } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { TANECIK } from '../fizik'

/** Bölmeli cam kap (cm) */
const [EN, BOY, DERIN, SU] = [26, 13, 9, 10.2]

/** Görev 1: ortasında zar olan cam kap; iki yandaki boyanın koyuluğu tanecik sayısıyla orantılıdır */
export function kapDuzeni(keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const taban = new THREE.Group()
  taban.add(kutu(EN + 2, 0.9, DERIN + 2, 0.3, plastik('#2b323d', 0.45, 0.35), 0, 0.46, 0))
  golgeli(taban)
  grup.add(taban, golge(EN * 1.5, DERIN * 2.1, 0.6, 0.5))
  const A = 0.95
  const cam = (w: number, x: number, z: number, d: number) => {
    for (const yuz of ['arka', 'on'] as const) {
      const m = mesh(new THREE.PlaneGeometry(w, BOY), inceCidar(keskin, yuz, { yansima: 0.95, kenar: 0.4 }), x, A + BOY / 2, z)
      m.rotation.y = d
      m.renderOrder = z > 0 || Math.abs(x) > 1 ? SIRA.on : SIRA.arka
      grup.add(m)
    }
  }
  cam(EN, 0, DERIN / 2, 0)
  cam(EN, 0, -DERIN / 2, Math.PI)
  cam(DERIN, -EN / 2, 0, -Math.PI / 2)
  cam(DERIN, EN / 2, 0, Math.PI / 2)
  const kenar = new THREE.MeshPhysicalMaterial({ color: '#d7ebf0', roughness: 0.05, transparent: true, opacity: 0.6, clearcoat: 1, envMapIntensity: 1.5 })
  for (const z of [-1, 1]) grup.add(kutu(EN + 0.3, 0.28, 0.34, 0.1, kenar, 0, A + BOY, (z * DERIN) / 2))
  for (const x of [-1, 1]) {
    grup.add(kutu(0.34, 0.28, DERIN + 0.3, 0.1, kenar, (x * EN) / 2, A + BOY, 0))
    for (const z of [-1, 1]) grup.add(kutu(0.3, BOY, 0.3, 0.1, kenar, (x * EN) / 2, A + BOY / 2, (z * DERIN) / 2))
  }
  // Boyalı su: iki bölme ayrı ayrı boyanır
  const [acik, koyu] = [new THREE.Color('#e9f4f7'), new THREE.Color('#b0125b')]
  const suYap = (yon: 1 | -1) => {
    const w = EN / 2 - 0.35
    const m = new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.4, roughness: 0.03, clearcoat: 1, depthWrite: false, envMapIntensity: 0.7 })
    const g = mesh(new THREE.BoxGeometry(w, SU, DERIN - 0.25), m, yon * (w / 2 + 0.2), A + SU / 2, 0)
    g.renderOrder = SIRA.sivi
    const yuzey = mesh(new THREE.PlaneGeometry(w, DERIN - 0.25), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.45, roughness: 0.02, clearcoat: 1, depthWrite: false }), yon * (w / 2 + 0.2), A + SU + 0.02, 0)
    yuzey.rotation.x = -Math.PI / 2
    yuzey.renderOrder = SIRA.sivi + 1
    grup.add(g, yuzey)
    return { m, y: yuzey.material as THREE.MeshPhysicalMaterial }
  }
  const [sol, sag] = [suYap(-1), suYap(1)]

  // Zar: vidalı çerçeveye gerilmiş ince, yarı saydam yaprak
  const cerceve = plastik('#e9edf1', 0.4, 0.4)
  const bolme = new THREE.Group()
  for (const z of [-1, 1]) bolme.add(kutu(0.62, BOY + 1.1, 0.7, 0.14, cerceve, 0, A + BOY / 2 + 0.3, z * (DERIN / 2 - 0.45)))
  for (const y of [0.4, BOY + 0.4]) bolme.add(kutu(0.62, 0.8, DERIN - 0.4, 0.14, cerceve, 0, A + y, 0))
  for (const y of [1, 5, 9, 12.6]) bolme.add(silZ(0.2, 0.14, krom(0.25), 0, A + y, DERIN / 2 - 0.06))
  golgeli(bolme)
  grup.add(bolme)
  const yaprak = new THREE.PlaneGeometry(DERIN - 1.4, BOY - 0.6, 30, 34)
  const p = yaprak.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * Math.sin(p.getX(i) * 2.1 + p.getY(i) * 0.7) + 0.05 * Math.sin(p.getY(i) * 1.9))
  yaprak.computeVertexNormals()
  const zar = mesh(yaprak, new THREE.MeshPhysicalMaterial({ color: '#f6ead0', transparent: true, opacity: 0.62, roughness: 0.42, clearcoat: 0.5, side: THREE.DoubleSide }), 0, A + BOY / 2 + 0.2, 0)
  zar.rotation.y = Math.PI / 2
  zar.renderOrder = SIRA.icinde
  grup.add(zar)

  const boya = (x: ReturnType<typeof suYap>, n: number) => {
    const k = n / TANECIK
    for (const m of [x.m, x.y]) {
      m.color.copy(acik).lerp(koyu, Math.min(1, k * 1.25) ** 0.62)
      m.opacity = 0.22 + 0.56 * Math.min(1, k * 1.5)
    }
  }
  return {
    grup,
    guncelle(b) {
      const s = b.sayilar
      boya(sol, s.sol)
      boya(sag, s.sag)
    },
    kadraj: () => ({ n: kose(-EN / 2 - 1, EN / 2 + 1, A + BOY + 3.4, -DERIN / 2, DERIN / 2 + 1), egim: 0.24 }),
    adlar: () => ({ Sol: new THREE.Vector3(-EN / 4 - 1, A + BOY + 0.6, DERIN / 2), Zar: new THREE.Vector3(0, A + BOY + 1.6, 0), Sağ: new THREE.Vector3(EN / 4 + 1, A + BOY + 0.6, DERIN / 2) }),
  }
}
