import { molekul, type TanecikKutusu, type TurCizimi } from '@/kutuphane/tanecik'
import type { Benzetim } from './benzetim'
import { polarMi, type GazId } from './fizik'

const [H, C, N, O, CL] = [['#f4f6f8', 'H', '#111827'], ['#3b424d', 'C', '#fff'], ['#2f5fd0', 'N', '#fff'], ['#dd3b40', 'O', '#fff'], ['#2f9a4c', 'Cl', '#fff']] as const
type A = readonly [string, string, string]
const at = (x: number, y: number, r: number, [renk, s, yazi]: A): [number, number, number, string, string, string] => [x, y, r, renk, s, yazi]
/** Polar moleküller, kısmen eksi ucu yukarı bakacak biçimde çizilir */
export const TURLER: Record<GazId, TurCizimi> = {
  n2: { r: 5.6, renk: N[0], ciz: molekul([at(-0.42, 0, 0.52, N), at(0.42, 0, 0.52, N)]) },
  co2: { r: 6.6, renk: C[0], ciz: molekul([at(-0.76, 0, 0.42, O), at(0.76, 0, 0.42, O), at(0, 0, 0.44, C)]) },
  ch4: { r: 6.4, renk: C[0], ciz: molekul([at(0, -0.74, 0.32, H), at(-0.74, 0.1, 0.32, H), at(0.74, 0.1, 0.32, H), at(0, 0.66, 0.36, H), at(0, 0, 0.5, C)]) },
  nh3: { r: 6.2, renk: N[0], ciz: molekul([at(-0.7, 0.42, 0.34, H), at(0.7, 0.42, 0.34, H), at(0, -0.14, 0.54, N), at(0, 0.6, 0.38, H)]) },
  h2o: { r: 5.9, renk: O[0], ciz: molekul([at(-0.68, 0.44, 0.4, H), at(0.68, 0.44, 0.4, H), at(0, -0.14, 0.6, O)]) },
  ch3cl: { r: 7.2, renk: C[0], ciz: molekul([at(-0.6, 0.62, 0.28, H), at(0.6, 0.62, 0.28, H), at(0, -0.48, 0.52, CL), at(0, 0.3, 0.42, C), at(0, 0.78, 0.3, H)]) },
  hcl: { r: 6, renk: CL[0], ciz: molekul([at(0, 0.66, 0.36, H), at(0, -0.24, 0.6, CL)]) },
}
export const ADET = 10
/** Levhaların kutudaki kalınlığı (birim) */
export const LEVHA = 6
type Kutu = TanecikKutusu & { im?: string }

/** Polar moleküllerin alanda durduğu açı: kısmen eksi uç artı levhaya bakar */
export const alanAcisi = (b: Benzetim) => (b.ters ? Math.PI : 0)
const sar = (x: number) => Math.atan2(Math.sin(x), Math.cos(x))

export function esitle(kutu: TanecikKutusu, b: Benzetim, hemen: boolean, dt: number) {
  const k = kutu as Kutu
  const im = `${b.gaz}/${Math.round(k.boy)}`
  k.sinir = (t) => {
    const r = k.turler[t.tur].r
    if (t.x < r) (t.x = r), (t.vx = Math.abs(t.vx))
    if (t.x > k.en - r) (t.x = k.en - r), (t.vx = -Math.abs(t.vx))
    if (t.y < r + LEVHA) (t.y = r + LEVHA), (t.vy = Math.abs(t.vy))
    if (t.y > k.boy - r - LEVHA) (t.y = k.boy - r - LEVHA), (t.vy = -Math.abs(t.vy))
  }
  k.hiz = 0.8
  if (k.im !== im) {
    k.im = im
    k.l = []
  }
  const n = b.gaz ? Math.round(ADET * b.basinc) : 0
  while (k.l.length > n) k.l.pop()
  const ilk = k.l.length === 0 && n > 0
  for (let i = k.l.length; i < n; i++) {
    const t = k.ekle(b.gaz!, k.r() * k.en, LEVHA + k.r() * (k.boy - 2 * LEVHA), hemen ? 1 : 0)
    t.bas = t.aci
    t.sapma = (k.r() - 0.5) * 0.9
    t.don = (k.r() - 0.5) * 2.2
  }
  if (ilk && hemen) k.dagit(90)
  const polar = !!b.gaz && polarMi(b.gaz)
  for (const t of k.l) {
    if (!hemen) t.bas = sar((t.bas as number) + (t.don as number) * dt)
    // Isıl hareket sürer: yönelen moleküller de tam hizalanmaz
    const hedef = alanAcisi(b) + (t.sapma as number) * (hemen ? 1 : 0.6 + 0.4 * Math.sin(b.zaman * 2.4 + t.no))
    t.aci = polar ? (t.bas as number) + sar(hedef - (t.bas as number)) * b.yonelme : (t.bas as number)
  }
}
