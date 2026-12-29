import * as THREE from 'three'
import { golge } from '@/sahne3b/dokular'
import { golgeli, kose, krom, kutu, plastik } from '@/sahne3b/parca'
import { Tel, ucYap } from '@/sahne3b/tel'
import type { Benzetim } from '../benzetim'
import { ALANLAR, YUZEYLER, donen, tepe, type Alan, type Yuzey } from '../fizik'
import { kutuCizgileri } from './cizgiler'
import { K, UC_YERI, aciKadraniYap, cerceveYap, govdeYap, kolektorYap, levhaYap, levhalarYap } from './kutu'
import { KART, ledKartiYap } from './ledKarti'
import { VOLTMETRE, voltmetreYap, yatir, type Duzen } from './ortak'

/** Eski parça yukarı kalkar, yenisi iner. t: 0-1 */
export class Takas<T extends string | number> {
  private son: T | null = null
  private eski: T | null = null
  constructor(private ogeler: Map<T, THREE.Object3D>, private boy: number) {}
  guncelle(yeni: T, t: number) {
    if (yeni !== this.son) {
      this.eski = this.son
      this.son = yeni
    }
    const kalkis = t < 0.5 && this.eski !== null
    const u = kalkis ? t * 2 : 2 - 2 * Math.max(0.5, t)
    const e = this.eski === null && t < 0.5 ? 1 : u * u * (3 - 2 * u)
    for (const [ad, o] of this.ogeler) {
      const bu = ad === (kalkis ? this.eski : this.son)
      o.visible = bu
      if (bu) o.position.y = o.userData.y0 + e * this.boy
    }
    if (t >= 1) this.eski = null
  }
}
export const takas = <T extends string | number>(l: [T, THREE.Object3D][], boy: number) => {
  for (const [, o] of l) o.userData.y0 = o.position.y
  return new Takas(new Map(l), boy)
}

const dunyada = (o: THREE.Object3D, n: THREE.Vector3[]) => {
  o.updateWorldMatrix(true, false)
  return n.map((p) => p.applyMatrix4(o.matrixWorld))
}

/** Görev 1: alan kutusu, açısı ayarlanan çerçeve; yanda bekleyen öbür çerçeve ve levha çifti */
export function alanDuzeni(): Duzen {
  const grup = new THREE.Group()
  const kutuG = new THREE.Group()
  kutuG.position.set(-4, 0, 1)
  kutuG.rotation.y = -0.44
  kutuG.add(govdeYap(false))
  const levhalar = ALANLAR.map((a) => [a, levhalarYap(a)] as [Alan, THREE.Object3D])
  const cerceveler = YUZEYLER.map((y) => {
    const o = new THREE.Group()
    o.position.y = K.eksen
    o.add(cerceveYap(y))
    return [y, o] as [Yuzey, THREE.Group]
  })
  const kadran = aciKadraniYap()
  kadran.grup.position.set(0, K.eksen, 9.2)
  const cizgi = kutuCizgileri()
  kutuG.add(...levhalar.map((x) => x[1]), ...cerceveler.map((x) => x[1]), kadran.grup)
  golgeli(kutuG)
  kutuG.add(cizgi.grup)
  // Bekleyen parçalar: levhalar arasında tahta takozlarla üst üste, çerçeve sehpasında
  const raf = new THREE.Group()
  raf.position.set(18.5, 0, -5)
  raf.rotation.y = -0.3
  const agac = new THREE.MeshPhysicalMaterial({ color: '#a8713f', roughness: 0.55, clearcoat: 0.25 })
  for (const x of [-4.2, 4.2]) raf.add(kutu(1.6, 1.1, 11, 0.2, agac, x, 0.55, 0), kutu(1.6, 1.1, 11, 0.2, agac, x, 1.1 + K.kalin + 0.55, 0))
  raf.add(golge(18, 18, 0.55, 0.45))
  const bekleyen = new Map(ALANLAR.map((a) => {
    const g = new THREE.Group()
    const govde = a === 0.1 ? krom(0.24, '#cfd3d8') : new THREE.MeshStandardMaterial({ color: '#3b3d42', roughness: 0.8 })
    ;(['N', 'S'] as const).forEach((ad, i) => {
      const l = levhaYap(ad, a, govde)
      l.position.y = i ? 1.1 + K.kalin / 2 : 2.2 + K.kalin * 1.5
      l.rotation.x = i ? Math.PI / 2 : -Math.PI / 2
      g.add(l)
    })
    raf.add(g)
    return [a, g] as const
  }))
  golgeli(raf)
  const sehpa = new THREE.Group()
  sehpa.position.set(17, 0, 9.5)
  sehpa.rotation.y = -0.3
  sehpa.add(kutu(8.5, 0.8, 3.4, 0.25, plastik('#2a303a', 0.55), 0, 0.4, 0), golge(15, 7, 0.55, 0.45))
  const bekleyenC = new Map(YUZEYLER.map((y) => {
    const g = new THREE.Group()
    g.position.y = 0.8 + y / 20 + 0.45
    const c = cerceveYap(y, 0.55, null)
    c.rotation.y = Math.PI / 2
    g.add(c)
    sehpa.add(g)
    return [y, g] as const
  }))
  golgeli(sehpa)
  grup.add(kutuG, raf, sehpa)
  const tL = takas(levhalar, 15)
  const tC = takas(cerceveler, 15)
  let eskiL: Alan | null = null
  let eskiC: Yuzey | null = null
  let oynayan: 'l' | 'c' | null = null
  return {
    grup,
    guncelle(b) {
      if (b.alan !== eskiL) oynayan = 'l'
      if (b.yuzey !== eskiC) oynayan = 'c'
      eskiL = b.alan
      eskiC = b.yuzey
      tL.guncelle(b.alan, oynayan === 'l' ? b.gecis : 1)
      tC.guncelle(b.yuzey, oynayan === 'c' ? b.gecis : 1)
      for (const [, o] of cerceveler) o.rotation.z = (-b.aci * Math.PI) / 180
      kadran.ibre.rotation.z = (-b.aci * Math.PI) / 180
      for (const [a, o] of bekleyen) o.visible = a !== b.alan
      for (const [y, o] of bekleyenC) o.visible = y !== b.yuzey
      cizgi.grup.visible = b.cizgiler && b.gecis >= 1
      if (cizgi.grup.visible) cizgi.guncelle(b.alan, b.yuzey, b.aci)
    },
    kadraj(b) {
      const n = dunyada(kutuG, b.yakin ? kose(-9, 9, 17, -7, 12, 4) : kose(-11.5, 11.5, 16, -8, 12.4))
      return b.yakin ? { n, egim: 0.8 } : { n: [...n, ...kose(12, 25, 5, -8, -4), ...kose(12, 22.5, 11, 9.5, 9.5)], egim: 0.7 }
    },
    adlar: () => ({}),
  }
}

/** Görev 4: elle çevrilen üreteç, LED kartı ve voltmetre */
export function uretecDuzeni(): Duzen {
  const grup = new THREE.Group()
  const kutuG = new THREE.Group()
  kutuG.position.set(-12.5, 0, 0)
  kutuG.rotation.y = -0.46
  kutuG.add(govdeYap(true), levhalarYap(0.1))
  const mil = new THREE.Group()
  mil.position.y = K.eksen
  const cerceveler = ([[100, 0.5], [200, 0.95]] as const).map(([n, kalin]) => [n, cerceveYap(100, kalin, [-9.4, 15.6])] as [100 | 200, THREE.Object3D])
  const kol = kolektorYap()
  mil.add(...cerceveler.map((x) => x[1]), kol.donen)
  kutuG.add(mil, kol.sabit)
  golgeli(kutuG)
  const cizgi = kutuCizgileri()
  kutuG.add(cizgi.grup)
  const kart = ledKartiYap()
  kart.grup.position.set(11, 0, 12.5)
  const volt = voltmetreYap()
  yatir(volt.grup, 13, -4, VOLTMETRE.kalin, VOLTMETRE.egim)
  const teller = [new Tel('siyah'), new Tel('kirmizi'), new Tel('siyah'), new Tel('kirmizi')]
  grup.add(kutuG, kart.grup, volt.grup, ...teller.map((t) => t.grup))
  const u = UC_YERI.map(([x, y, z]) => ucYap(kutuG, [x, y, z], [0, 1, 0], [0.75, 0, 0.65]))
  const kU = [1, -1].map((s) => ucYap(kart.grup, [KART.ucX, KART.boy + 0.32, s * KART.ucZ], [0, 1, 0], [-1, 0, s * 0.25]))
  const kU2 = [1, -1].map((s) => ucYap(kart.grup, [KART.ucX, KART.boy + 0.32 + 1.75, s * KART.ucZ], [0, 1, 0], [s > 0 ? -0.75 : 0.2, 0, -1]))
  const vU = [-1, 1].map((s) => ucYap(volt.grup, [s * VOLTMETRE.ucX, VOLTMETRE.ucY, VOLTMETRE.kalin / 2 + 0.3], [0, 0, 1], [s * 0.2, -1, 0]))
  teller[0].bagla(u[0], kU[0], [])
  teller[1].bagla(u[1], kU[1], [])
  teller[2].bagla(kU2[0], vU[0], [[1.6, 9.5]])
  teller[3].bagla(kU2[1], vU[1], [])
  return {
    grup,
    guncelle(b) {
      for (const [n, o] of cerceveler) o.visible = n === b.cerceveSarim
      mil.rotation.z = (-b.aci * Math.PI) / 180
      const { a, b: B } = b.ledler
      kart.yak(a, B)
      cizgi.grup.visible = b.cizgiler
      if (cizgi.grup.visible) cizgi.guncelle(0.1, 100, b.aci)
      const { iz, anahtar, sure } = donusIzi(b)
      volt.yaz(b.donus === 'gercek' ? 0 : b.ibre, iz, tepe(b.cerceveSarim, b.hiz) > 2.4 ? 4 : 2, sure, anahtar)
    },
    kadraj(b) {
      if (b.yakin) return { n: [...dunyada(kutuG, kose(-9, 9, 17, -7, 13, 4))], egim: 0.72 }
      return { n: [...dunyada(kutuG, kose(-11.5, 11.5, 16, -8, 15)), ...dunyada(kutuG, kose(-4, 4, 5, 18, 19)), ...dunyada(volt.grup, kose(-11, 11, VOLTMETRE.boy, 0, 0)), ...kose(3, 19, 2.5, 10, 17)], egim: 0.68 }
    },
    adlar: () => ({ Voltmetre: dunyada(volt.grup, [new THREE.Vector3(0, VOLTMETRE.boy + 0.3, 0)])[0] }),
  }
}
/** Yavaş çekimde çizgi çerçeveyle birlikte ilerler; gerçek hızda bir saniyelik bölüm durağan çizilir */
function donusIzi(b: Benzetim) {
  if (b.donus === 'dur') return { iz: [] as [number, number][], anahtar: `dur|${b.hiz}|${b.cerceveSarim}`, sure: 'Zaman' }
  const son = b.donus === 'gercek' ? 360 * b.hiz : b.aci
  const tam = b.donus === 'gercek' ? 360 * b.hiz : 360
  const iz: [number, number][] = []
  for (let d = 0; d <= son; d += 3) iz.push([d / tam, donen(d, b.cerceveSarim, b.hiz).gerilim])
  return { iz, anahtar: `${b.donus}|${iz.length}|${b.hiz}|${b.cerceveSarim}`, sure: b.donus === 'gercek' ? '1 saniye' : '1 tur' }
}
