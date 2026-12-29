import * as THREE from 'three'
import { kapHacmi, type Profil } from '@/kutuphane/kapHacmi'
import { inceCidar } from './cam'
import { YAZI, tuval } from './dokular'
import { mesh } from './parca'

/** Kimya sahnelerinin cam kapları ve sıvıları. Ölçüler cm; kabın alt merkezi (0, 0, 0)'dadır. */
const donel = (p: Profil, parca = 96) => new THREE.LatheGeometry(p.map(([y, r]) => new THREE.Vector2(Math.max(0, r), y)), parca)

/** Kalın cam kenarı (ağız) */
export const agizCami = () => new THREE.MeshPhysicalMaterial({ color: '#dfeef2', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.55, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 })

/** Çizim sırası: arka cidar, sıvı ve içindekiler, ön cidar */
export const SIRA = { arka: 1, sivi: 2, icinde: 4, on: 9, yazi: 10 }

/** Boş cam kap: dış ve iç yüzü, kalın ağzı */
export function camKap(keskin: THREE.CubeTexture, o: { dis: Profil; ic?: Profil; agiz?: number; kenar?: number; yansima?: number; renk?: string; parca?: number }) {
  const g = new THREE.Group()
  const ekle = (p: Profil, yuz: 'on' | 'arka', guc: number) => {
    const m = mesh(donel(p, o.parca), inceCidar(keskin, yuz, { yansima: (o.yansima ?? 1) * (yuz === 'on' ? 1 : 0.55) * guc, kenar: (o.kenar ?? 0.42) * guc, renk: o.renk }))
    m.renderOrder = yuz === 'on' ? SIRA.on : SIRA.arka
    g.add(m)
  }
  ekle(o.dis, 'arka', 1)
  ekle(o.dis, 'on', 1)
  if (o.ic) ekle(o.ic, 'arka', 0.7)
  if (o.agiz) {
    const [y, r] = o.dis[o.dis.length - 1]
    const h = mesh(new THREE.TorusGeometry(r - o.agiz * 0.4, o.agiz, 12, 80), agizCami(), 0, y, 0)
    h.rotation.x = Math.PI / 2
    h.renderOrder = SIRA.on
    g.add(h)
  }
  return g
}

/** Kabın içindeki sıvı. Hacmi mL olarak verilir; düzey kabın iç biçiminden hesaplanır. */
export class Sivi {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>
  readonly hesap: ReturnType<typeof kapHacmi>
  /** Yüzeyin yüksekliği (cm, kabın altından) */
  duzey = 0
  private son = ''
  constructor(private ic: Profil, ayar: { kalinlik?: number; ior?: number; parca?: number } = {}) {
    this.hesap = kapHacmi(ic)
    this.parca = ayar.parca ?? 72
    this.mesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff', transmission: 1, roughness: 0.02, ior: ayar.ior ?? 1.33, thickness: ayar.kalinlik ?? 3,
        attenuationColor: new THREE.Color('#ffffff'), attenuationDistance: 40, envMapIntensity: 0.9, specularIntensity: 0.9, depthWrite: false,
      }),
    )
    this.mesh.renderOrder = SIRA.sivi
  }
  private parca: number
  /** girdap: karıştırılan sıvının ortasındaki çukur (cm) */
  yaz(ml: number, girdap = 0) {
    this.mesh.visible = ml > 0.01
    const im = `${ml.toFixed(3)}/${girdap.toFixed(2)}`
    if (im === this.son) return
    this.son = im
    const y = (this.duzey = this.hesap.yukseklik(ml))
    if (!this.mesh.visible) return
    const p: Profil = [[this.ic[0][0], 0.001], ...this.ic.filter(([k]) => k < y - 1e-4)]
    const R = this.hesap.yaricap(y)
    // Sıvı cam kenarda biraz tırmanır (menisküs)
    const t = Math.min(0.1, R * 0.22)
    p.push([y + t * 0.75, R - 0.004], [y + t * 0.25, R - t * 0.35], [y, R - t])
    for (let i = 1; i <= 8; i++) {
      const r = (R - t) * (1 - i / 8)
      p.push([y - girdap * Math.exp(-((r / (R * 0.32)) ** 2)), r])
    }
    this.mesh.geometry.dispose()
    this.mesh.geometry = donel(p, this.parca)
  }
  /** Işığın 1 cm'de aldığı renk; guc 0: renksiz */
  boya(renk: string, guc: number) {
    const m = this.mesh.material
    m.attenuationColor.set(renk)
    m.attenuationDistance = guc > 0.001 ? 1.6 / guc : 1e4
  }
}

/** Kabın dış yüzüne basılı ölçek: yarıçapı değişen kapta da yüzeye yapışır */
export function yuzeyBaski(yaricap: (y: number) => number, o: { y0: number; y1: number; aci: number; genis: number; px?: number }, ciz: (c: CanvasRenderingContext2D, W: number, H: number, Y: (y: number) => number) => void) {
  const { y0, y1, aci, genis } = o
  const [N, M] = [28, 28]
  const P: number[] = []
  const U: number[] = []
  const I: number[] = []
  for (let j = 0; j <= M; j++)
    for (let i = 0; i <= N; i++) {
      const y = y0 + ((y1 - y0) * j) / M
      const a = aci + (i / N - 0.5) * genis
      const r = yaricap(y) + 0.02
      P.push(Math.sin(a) * r, y, Math.cos(a) * r)
      U.push(i / N, j / M)
      if (i < N && j < M) {
        const k = j * (N + 1) + i
        I.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1)
      }
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2))
  g.setIndex(I)
  g.computeVertexNormals()
  const px = o.px ?? 60
  const ro = yaricap((y0 + y1) / 2)
  const doku = tuval(Math.min(2048, Math.round(genis * ro * px)), Math.min(4096, Math.round((y1 - y0) * px)), (c, W, H) => {
    c.textBaseline = 'middle'
    ciz(c, W, H, (y) => H - ((y - y0) / (y1 - y0)) * H)
  })
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: doku, transparent: true, depthWrite: false, roughness: 0.6 }))
  m.renderOrder = SIRA.yazi
  return m
}

/** Beher ve erlenmayer ölçeği: çizgilerin yeri hacimden hesaplanır */
export function hacimOlcegi(hesap: ReturnType<typeof kapHacmi>, disYaricap: (y: number) => number, o: { cizgiler: number[]; yazili: number[]; baslik?: string; aci?: number; genis?: number; renk?: string; ust: number }) {
  const y0 = hesap.yukseklik(Math.min(...o.cizgiler)) - 0.6
  return yuzeyBaski(disYaricap, { y0, y1: o.ust, aci: o.aci ?? 0.45, genis: o.genis ?? 0.75, px: 90 }, (c, W, _H, Y) => {
    c.fillStyle = o.renk ?? '#ffffff'
    c.strokeStyle = 'rgba(20,40,70,.45)'
    c.lineWidth = 3
    c.font = `700 50px ${YAZI}`
    for (const v of o.cizgiler) {
      const y = Y(hesap.yukseklik(v))
      const yazili = o.yazili.includes(v)
      c.fillRect(W * 0.08, y - 3, W * (yazili ? 0.4 : 0.24), 6)
      if (yazili) {
        c.strokeText(String(v), W * 0.53, y)
        c.fillText(String(v), W * 0.53, y)
      }
    }
    if (o.baslik) {
      c.font = `800 58px ${YAZI}`
      c.strokeText(o.baslik, W * 0.08, 46)
      c.fillText(o.baslik, W * 0.08, 46)
    }
  })
}
