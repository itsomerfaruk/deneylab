import * as THREE from 'three'
import { rastgele } from '@/kutuphane/rastgele'
import { inceCidar } from '@/sahne3b/cam'
import { YAZI, golge, tuval } from '@/sahne3b/dokular'
import { SIRA } from '@/sahne3b/kap'
import { golgeli, kose, mesh, silY } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import { SURE, type Benzetim } from '../benzetim'
import { DIRENCLI_KOLONI, KOPYA, oran, say } from '../fizik'
import { KOLONI_YERI } from '../koloniler'
import { dolulukPayi, kapAdi } from '../Sema'

/** Kap (cm): 9 cm çap. Besi yerinin yarıçapı ve üst yüzeyinin yüksekliği */
const [R, IC, BESI, KAPAK] = [4.5, 4.25, 0.55, 1.55]
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const yum = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

const kesit = (r: number, h: number, kapak: boolean) => {
  // Alt kap: taban ve yan duvar; kapak: tavan ve biraz daha geniş yan duvar
  const n = kapak
    ? [[0, h], [r - 0.12, h], [r - 0.03, h - 0.03], [r, h - 0.12], [r, 0.42]]
    : [[0, 0.1], [r - 0.1, 0.1], [r, 0.2], [r, h]]
  return new THREE.LatheGeometry(n.map(([x, y]) => new THREE.Vector2(x, y)), 96)
}
/** Kapaklı yuvarlak cam kap ve içindeki besi yeri */
function petri(keskin: THREE.CubeTexture, serit?: string) {
  const g = new THREE.Group()
  const kenarCam = new THREE.MeshPhysicalMaterial({ color: '#dbeaf0', roughness: 0.06, transparent: true, opacity: 0.5, clearcoat: 1, envMapIntensity: 1.5 })
  const halka = (r: number, y: number, kalin: number) => { const m = mesh(new THREE.TorusGeometry(r, kalin, 10, 120), kenarCam, 0, y, 0); m.rotation.x = Math.PI / 2; m.renderOrder = SIRA.on; return m }
  g.add(golge(13.4, 13.4, 0.55, 0.62))
  for (const yuz of ['arka', 'on'] as const) {
    const m = mesh(kesit(R, 1.3, false), inceCidar(keskin, yuz, { yansima: 0.8, kenar: 0.5 }))
    m.renderOrder = yuz === 'on' ? SIRA.on : SIRA.arka
    g.add(m)
  }
  g.add(halka(R, 1.3, 0.045))
  // Besi yeri: kehribar renkli, yarı saydam jel; ışık kenarında toplanır
  const jel = new THREE.MeshPhysicalMaterial({ color: '#d8ae62', roughness: 0.16, clearcoat: 0.8, clearcoatRoughness: 0.12, transparent: true, opacity: 0.94, envMapIntensity: 0.6 })
  const b = silY(IC, BESI - 0.14, jel, 0, (BESI + 0.14) / 2, 0, IC, 96)
  b.receiveShadow = true
  b.renderOrder = SIRA.icinde - 1
  g.add(b)
  if (serit) {
    const s = mesh(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.5, 96, 1, true), new THREE.MeshStandardMaterial({ color: serit, roughness: 0.7 }), 0, 0.46, 0)
    g.add(s)
  }
  const kapak = new THREE.Group()
  for (const yuz of ['arka', 'on'] as const) {
    const m = mesh(kesit(R + 0.18, KAPAK, true), inceCidar(keskin, yuz, { yansima: 0.5, kenar: 0.42 }))
    m.renderOrder = SIRA.on + (yuz === 'on' ? 2 : 1)
    kapak.add(m)
  }
  kapak.add(halka(R + 0.18, 0.42, 0.04), halka(R + 0.09, KAPAK - 0.05, 0.05))
  g.add(kapak)
  return { g, kapak }
}

const koloniGeo = () => {
  // Basık kubbe: kenarı ince, ortası parlak
  const n = [[0, 0.34], [0.28, 0.33], [0.55, 0.27], [0.8, 0.16], [0.95, 0.06], [1, 0]]
  return new THREE.LatheGeometry(n.reverse().map(([x, y]) => new THREE.Vector2(x, y)), 18)
}
const KREM = new THREE.Color('#f3ead0')
const TURUNCU = new THREE.Color('#d9772c')
const koloniMal = () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.32, clearcoat: 0.65, clearcoatRoughness: 0.25, envMapIntensity: 0.6 })
/** Dirençlilerin çevresindeki işaret halkası */
const halkaMal = () => new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.6 })

/** Kap yüzeyindeki koloniler; ilk kaybolan en büyük sıralıdır */
class Koloniler {
  o: THREE.InstancedMesh
  h: THREE.InstancedMesh
  private m = new THREE.Matrix4()
  private q = new THREE.Quaternion()
  private s = new THREE.Vector3()
  private c = new THREE.Color()
  constructor(private yer: [number, number, number][], grup: THREE.Object3D) {
    this.o = new THREE.InstancedMesh(koloniGeo(), koloniMal(), yer.length)
    const t = new THREE.TorusGeometry(1.32, 0.13, 6, 26).rotateX(Math.PI / 2)
    this.h = new THREE.InstancedMesh(t, halkaMal(), yer.length)
    for (const x of [this.o, this.h]) {
      x.frustumCulled = false
      x.renderOrder = SIRA.icinde
      grup.add(x)
    }
    this.o.castShadow = this.o.receiveShadow = true
  }
  /** boy: 0-1 büyüklük; direncli: işaretli mi */
  yaz(f: (i: number) => { boy: number; direncli: boolean }) {
    this.yer.forEach(([x, z, r], i) => {
      const { boy, direncli } = f(i)
      const k = r * Math.max(0.0001, boy)
      this.o.setMatrixAt(i, this.m.compose(V(x, BESI, z), this.q, this.s.set(k, k, k)))
      this.o.setColorAt(i, this.c.copy(KREM).lerp(TURUNCU, direncli ? 0.8 : 0))
      const d = direncli ? k : 0.0001
      this.h.setMatrixAt(i, this.m.compose(V(x, BESI + 0.01, z), this.q, this.s.set(d, d, d)))
    })
    this.o.instanceMatrix.needsUpdate = this.h.instanceMatrix.needsUpdate = true
    if (this.o.instanceColor) this.o.instanceColor.needsUpdate = true
  }
}
/** Yüzeye dağılmış çok sayıda koloni (Görev 1, 3-5) */
function dagilim(n: number, tohum: number): [number, number, number][] {
  const r = rastgele(tohum)
  const l: [number, number, number][] = []
  for (let d = 0; l.length < n && d < 60000; d++) {
    const [a, u, k] = [r() * 6.283, Math.sqrt(r()) * (IC - 0.3), 0.085 + r() ** 2 * 0.13]
    const [x, z] = [Math.cos(a) * u, Math.sin(a) * u]
    if (l.every((p) => Math.hypot(p[0] - x, p[1] - z) > (p[2] + k) * 1.08)) l.push([x, z, k])
  }
  return l
}
const ADET = 300

export function kapDuzeni(gorev: string, keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const cift = gorev === 'g3' || gorev === 'g5'
  const kaplar = (cift ? [-5.7, 5.7] : [0]).map((x, i) => {
    const p = petri(keskin)
    p.g.position.x = x
    grup.add(p.g)
    return { x, a: i === 0, k: new Koloniler(dagilim(ADET, 13 + i), p.g) }
  })
  // Dirençlilerin yerleri baştan bellidir: sıranın başındakiler
  let onceki = ''
  return {
    grup,
    guncelle(b) {
      const p = b.pay
      const im = [b.gorev, b.nesil, p.toFixed(3), b.antibiyotik, b.asama, b.etki.toFixed(2), b.verildi].join()
      if (im === onceki) return
      onceki = im
      for (const { a, k } of kaplar) {
        if (gorev === 'g1') {
          // Duyarlılar kaybolur; C'nin yavrularından oluşan koloni kalır. İşaret, gen yeniden okunmadan verilmez.
          const e = b.verildi ? b.etki / SURE.etki : 0
          k.yaz((i) => ({ boy: i === 0 ? 1 + 0.5 * e : 1 - yum(e * 1.8 - (i / ADET) * 0.7), direncli: false }))
          continue
        }
        const [l, t] = [a ? b.gecmisA : b.gecmisY, a ? b.a : b.y]
        const s = say(t)
        const n0 = ADET * dolulukPayi(say(l[Math.max(0, l.length - 1)]).toplam)
        // Süren neslin sonuna doğru yumuşak geçiş
        const ileri = p > 0 && a && b.antibiyotik && s.duyarli > 0 ? ADET * dolulukPayi(s.duyarli * 0.1 + s.direncli * 2) : n0
        const n = n0 + (ileri - n0) * p
        const d = Math.round(n * (oran(t) / 100))
        k.yaz((i) => ({ boy: yum((n - i) / 6 + 0.5), direncli: i < d }))
      }
    },
    kadraj: () => ({ n: cift ? kose(-10.7, 10.7, 1.9, -4.8, 4.9) : kose(-5.4, 5.4, 1.9, -4.8, 4.9), egim: cift ? 0.72 : 0.78 }),
    adlar: (b): Record<string, THREE.Vector3> => {
      const y = V(0, 1.7, -4.4)
      if (!cift) return { [gorev === 'g1' ? (b.verildi ? 'Antibiyotikli' : 'Antibiyotiksiz') : b.antibiyotik ? 'Antibiyotikli kap' : 'Antibiyotiksiz kap']: y }
      const ek = gorev === 'g5' ? 'model' : 'kap'
      return { [b.antibiyotik ? `Antibiyotikli ${ek}` : `Birinci ${ek}`]: y.clone().setX(-5.7), [`Antibiyotiksiz ${ek}`]: y.clone().setX(5.7) }
    },
  }
}

/** Kadife damga: ahşap tutamak, altında kolonilerden iz alan kadife yüz */
function damgaYap() {
  const g = new THREE.Group()
  const kadife = new THREE.MeshPhysicalMaterial({ color: '#2f2350', roughness: 1, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#8f7fd0') })
  const ahsap = new THREE.MeshPhysicalMaterial({ color: '#b98a55', roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 })
  g.add(silY(3.95, 0.42, kadife, 0, 0.21, 0, 3.95, 80), silY(3.8, 1.5, ahsap, 0, 1.15, 0, 3.8, 80))
  const kol = new THREE.LatheGeometry([[0.0, 4.6], [0.75, 4.5], [1.05, 4.1], [0.85, 3.5], [0.62, 2.9], [0.8, 2.2], [1.3, 1.9]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 48)
  g.add(mesh(kol, ahsap))
  // Kadifenin havı: kenarda kısa tüyler
  const r = rastgele(3)
  const n = 700
  const tuy = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 0.16, 4), kadife, n)
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283
    q.setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2 - r() * 0.8)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -a))
    tuy.setMatrixAt(i, m.compose(V(Math.cos(a) * 3.97, 0.05 + r() * 0.34, Math.sin(a) * 3.97), q, V(1, 1, 1)))
  }
  g.add(tuy)
  return golgeli(g)
}
const numaralar = (soluk: boolean) => tuval(1024, 1024, (c, w) => {
  c.clearRect(0, 0, w, w)
  c.font = `700 ${w * 0.031}px ${YAZI}`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = soluk ? 'rgba(72,48,12,.42)' : 'rgba(56,36,8,.9)'
  KOLONI_YERI.forEach(([x, y], i) => c.fillText(String(i + 1), w / 2 + (x * 0.945 * w) / 2, w / 2 + (y * 0.945 * w) / 2 + w * 0.031))
})

/** Görev 2: ana kap ve üç kopya. Damga ana kaba, sonra aynı yönde kopyaya basılır. */
export function kopyaDuzeni(keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const YER: [number, number][] = [[-5.4, -6.1], [5.4, -6.1], [-5.4, 5.6], [5.4, 5.6]]
  const kaplar = YER.map(([x, z], k) => {
    const p = petri(keskin, k ? '#3b6fb5' : undefined)
    p.g.position.set(x, 0, z)
    const no = mesh(new THREE.PlaneGeometry(IC * 2, IC * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: numaralar(k > 0), transparent: true, depthWrite: false }), 0, BESI + 0.012, 0)
    no.renderOrder = SIRA.icinde
    p.g.add(no)
    grup.add(p.g)
    const l = KOLONI_YERI.map(([a, b]): [number, number, number] => [a * IC * 0.945, b * IC * 0.945 - 0.06, 0.18])
    return { ...p, x, z, k: new Koloniler(l, p.g) }
  })
  const damga = damgaYap()
  const EV = V(0, 0, 13.6)
  damga.position.copy(EV)
  grup.add(damga)
  const yer = new THREE.Vector3()
  return {
    grup,
    guncelle(b) {
      const t = b.kopyaT
      const k = b.kopya + 1
      const ac = [0, 0, 0, 0]
      yer.copy(EV)
      if (t !== null && k <= KOPYA) {
        // Ana kabın kapağı açılır, damga basılır; sonra kopyanın kapağı açılır, damga basılır
        const u = t / SURE.kopya
        ac[0] = yum(u / 0.12) * (1 - yum((u - 0.42) / 0.1))
        ac[k] = yum((u - 0.42) / 0.12) * (1 - yum((u - 0.88) / 0.12))
        const nokta: [number, THREE.Vector3][] = [
          [0, EV], [0.08, V(0, 7, 9)], [0.22, V(YER[0][0], 6, YER[0][1])], [0.29, V(YER[0][0], BESI + 0.04, YER[0][1])], [0.34, V(YER[0][0], BESI + 0.04, YER[0][1])], [0.42, V(YER[0][0], 6, YER[0][1])],
          [0.58, V(YER[k][0], 6, YER[k][1])], [0.65, V(YER[k][0], BESI + 0.04, YER[k][1])], [0.7, V(YER[k][0], BESI + 0.04, YER[k][1])], [0.79, V(YER[k][0], 6, YER[k][1])], [0.94, V(0, 6, 12)], [1, EV],
        ]
        const i = Math.max(1, nokta.findIndex(([a]) => a >= Math.min(1, u)))
        yer.copy(nokta[i - 1][1]).lerp(nokta[i][1], yum((Math.min(1, u) - nokta[i - 1][0]) / (nokta[i][0] - nokta[i - 1][0])))
      }
      damga.position.copy(yer)
      kaplar.forEach((p, i) => {
        // Kapak yana kayıp açılır
        p.kapak.position.set((p.x < 0 ? -1 : 1) * ac[i] * 6.4, ac[i] * 2.4, 0)
        p.kapak.rotation.z = (p.x < 0 ? 1 : -1) * ac[i] * 0.25
        p.k.yaz((n) => ({ boy: i === 0 ? 1 : DIRENCLI_KOLONI.includes(n + 1) ? b.buyume(i - 1) : 0, direncli: i > 0 && DIRENCLI_KOLONI.includes(n + 1) }))
      })
    },
    kadraj: () => ({ n: [...kose(-10.3, 10.3, 1.6, -10.8, 10.4), V(-3.4, 3, 14.8), V(3.4, 3, 14.8)], egim: 1.0 }),
    adlar: () => Object.fromEntries(kaplar.map((p, i) => [i ? `${kapAdi(i)}: antibiyotikli` : `${kapAdi(0)}: antibiyotiksiz`, V(p.x, 1.6, p.z - 4.5)])),
  }
}
