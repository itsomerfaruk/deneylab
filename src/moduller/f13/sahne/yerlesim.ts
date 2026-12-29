/** Masadaki yerler (cm). x sağa, y yukarı, z öğrenciye doğru. Ölçüler gerçek aletlerin ölçüleridir (senaryo, bölüm 6). */
import * as THREE from 'three'
import { YUVA_SAYISI, kablolar, type Duzen, type Kurulum, type PilBag, type Uc } from '../devre'
import type { DirencId } from '../fizik'

export const DUVAR = -40
export const GUC = { x: -18.5, z: -5, en: 11, boy: 15.5, derinlik: 26, ucY: 2.5, ucAralik: 3, ucCikinti: 1.75 }
/** Multimetreler arkalarındaki ayakla geriye yaslanır */
export const METRE = { en: 9.1, boy: 18.3, kalin: 4.95, yatik: (37 * Math.PI) / 180, z: 0.4 }
export const ALTLIK = { en: 6, derinlik: 4, boy: 1.1, uc: 2.38, ucY: 1.42 }
export const PILLIK = { en: 9.6, derinlik: 2.9, uc: 4.1, ucY: 1.45 }
/** Fişin üst üste takılabilen gövdesi */
export const FIS = { boy: 1.75, r: 0.5, bilek: 1.25 }
export const KABLO_R = 0.19

type XZ = [number, number]
const YUVA: Record<Duzen, XZ[]> = {
  tek: [[-2.5, 12.6]],
  seri2: [[3.4, 13.4], [-7.6, 13.4]],
  paralel2: [[-2.5, 10.8], [-2.5, 17.4]],
  seri3: [[7.6, 13.4], [-2.5, 13.4], [-12.6, 13.4]],
  paralel3: [[-2.5, 10.4], [-2.5, 16.2], [-2.5, 22]],
  onceTek: [[4, 14.2], [-7, 11], [-7, 17.4]],
  yolIki: [[3, 11], [-7.6, 11], [-2.4, 17.8]],
}
/** Pillerle çalışırken masanın solu pillere kalır */
const PILLI: XZ = [3.4, 12]
export const yuvaYeri = (k: Pick<Kurulum, 'duzen' | 'uretec'>, i: number): XZ => (k.uretec.tur === 'pil' ? PILLI : YUVA[k.duzen][i])
/** Devrede olmayan dirençlerin bekleme yeri */
export const BEKLEME: Record<DirencId, XZ> = { r10a: [17.4, 7.4], r10b: [17.4, 19.4], r20: [17.4, 13.4], r30: [17.4, 19.4] }

const PILYERI: Record<PilBag, XZ[]> = {
  tek: [[-13.5, 12]],
  seri: [[-18.8, 12], [-7, 12]],
  'seri-ters': [[-18.8, 12], [-7, 12]],
  paralel: [[-13.5, 9.2], [-13.5, 15.6]],
  'paralel-ters': [[-13.5, 9.2], [-13.5, 15.6]],
}
/** Devrede olmayan ikinci pilin bekleme yeri */
export const PIL_BEKLEME: XZ = [14.6, 20]
export const pilYeri = (b: PilBag, i: number): XZ | null => PILYERI[b][i] ?? null

/** Bir ucun yeri, fişin takıldığı yön ve kablonun fişten çıkarken baktığı yön */
export interface UcYeri {
  p: THREE.Vector3
  n: THREE.Vector3
  tur: 'altlik' | 'metre' | 'guc'
}
const YUKARI = new THREE.Vector3(0, 1, 0)

/** Multimetrenin yerel koordinatından dünyaya. Yerel: x sağ, y yüz boyunca yukarı, z yüzden dışarı; başlangıç alt kenarın ortası. */
export const metreMatrisi = (hangi: 'A' | 'V', gucle: boolean) => {
  const x = hangi === 'A' ? (gucle ? -3.6 : -7.6) : gucle ? 8.6 : 5.4
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, METRE.kalin * 0.5 * Math.sin(METRE.yatik) + 0.25, METRE.z - METRE.kalin * 0.5),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -METRE.yatik),
    new THREE.Vector3(1, 1, 1),
  )
}
/** Yuvalar soldan sağa: A, mA, COM, VΩ */
export const METRE_UC = { y: 2.15, x: [-3.15, -1.05, 1.05, 3.15] }

export function ucYeri(uc: Uc, k: Kurulum): UcYeri {
  const gucle = k.uretec.tur === 'guc'
  if (uc.startsWith('guc')) return { p: new THREE.Vector3(GUC.x + (uc === 'guc+' ? 1 : -1) * GUC.ucAralik, GUC.ucY, GUC.z + GUC.ucCikinti), n: new THREE.Vector3(0, 0, 1), tur: 'guc' }
  if (uc[0] === 'A' || uc[0] === 'V') {
    const m = metreMatrisi(uc[0] as 'A' | 'V', gucle)
    const i = uc[1] === '-' ? 2 : uc[0] === 'A' ? 0 : 3
    const n = new THREE.Vector3(0, 0, 1).transformDirection(m)
    return { p: new THREE.Vector3(METRE_UC.x[i], METRE_UC.y, METRE.kalin / 2 + 0.05).applyMatrix4(m), n, tur: 'metre' }
  }
  const i = +uc[1]
  if (uc[0] === 'p') {
    const [x, z] = pilYeri((k.uretec as { bag: PilBag }).bag, i)!
    return { p: new THREE.Vector3(x + (uc[2] === 's' ? -1 : 1) * PILLIK.uc, PILLIK.ucY, z), n: YUKARI.clone(), tur: 'altlik' }
  }
  const [x, z] = yuvaYeri(k, i)
  return { p: new THREE.Vector3(x + (uc[2] === 'g' ? 1 : -1) * ALTLIK.uc, ALTLIK.ucY, z), n: YUKARI.clone(), tur: 'altlik' }
}

export interface FisYeri {
  /** Fişin alt ucu, ekseni ve kablonun çıktığı yön */
  p: THREE.Vector3
  n: THREE.Vector3
  e: THREE.Vector3
}
export interface KabloYolu {
  ad: string
  renk: 'kirmizi' | 'siyah'
  kisa: boolean
  isaret: '+' | '−' | null
  uclar: [FisYeri, FisYeri]
  /** Eşit aralıklı örnek noktalar */
  noktalar: THREE.Vector3[]
}
export const ORNEK = 64

interface Rota {
  /** Masadaki geçiş noktaları */
  ara: XZ[]
  /** Altlıktaki fişlerden çıkış yönü; verilmezse gideceği yere bakar */
  ea?: XZ
  eb?: XZ
}
/** Sağ uca arkadan gelen kablonun yönü; altlığın üstünden geçmesin diye sınırlıdır */
const arkadanSag = (nereden: THREE.Vector3, nereye: THREE.Vector3): XZ => [Math.max(-0.3, Math.min(0.7, (nereden.x - nereye.x) / 8)), -1]
const ARKA_SOL: XZ = [0.15, -1]
/** Kablolar altlıkların üstünden geçmez, ölçtüğü şeyin çevresinden dolanır. */
function rota(ad: string, a: Uc, b: Uc, A: UcYeri, B: UcYeri, k: Kurulum): Rota {
  const [x, z] = [B.p.x, B.p.z]
  const [ax, az] = [A.p.x, A.p.z]
  if (ad === 'volta' || ad === 'voltb') {
    if (k.volt === 'uretec' && b[0] === 'g') return ad === 'volta' ? { ara: [[5, 5], [-8, 5.4]] } : { ara: [[4.6, 6.6], [-10, 7.2], [-19.6, 4.8]] }
    // Önü kapalı olmayan tek veya öndeki dirençte önden, ötekilerde arkadan dolanır
    const i = k.volt as number
    const onden = k.duzen === 'tek' || (/paralel|onceTek|yolIki/.test(k.duzen) && i === YUVA_SAYISI[k.duzen] - 1) || (k.duzen === 'paralel3' && i === 1)
    if (ad === 'volta') return { ara: [], eb: onden || /paralel|onceTek/.test(k.duzen) ? [1, -0.3] : [0.7, -1] }
    if (!onden) return { ara: [[x + 7, z - 3.6], [x + 2, z - 3.4]], eb: [0, -1] }
    return { ara: k.duzen === 'onceTek' ? [[9.6, 14], [6, 19], [x + 6, z + 4.3], [x + 0.6, z + 4.3]] : [[x + 9.6, z + 2.8], [x + 5.6, z + 4.1], [x + 0.6, z + 4.3]], eb: [-0.75, 1] }
  }
  if (a[0] === 'g' && b[0] === 'A') return { ara: [[-12, 2.4]] }
  if (a[0] === 'g' && b[0] === 'V') return { ara: [[-8, 4.4], [5, 4.6]] }
  if (a[0] === 'g') return { ara: [[-10, 4.6], [x - 3, 5.8]], eb: arkadanSag(A.p, B.p) }
  if (a[0] === 'p' && b === 'A+') return { ara: [[ax + 0.6, 6], [ax + 5, 3.8]], ea: [-0.5, -1] }
  if (a[0] === 'p') return { ara: [[ax + 1, 6.4], [ax + 7, 4.2], [x - 3, 6]], ea: [-0.5, -1], eb: arkadanSag(A.p, B.p) }
  // Ölçülen direncin arkasında başka altlık varsa kablo sağdan dolanır
  const onunde = b[0] === 's' && b.endsWith('g') && Array.from({ length: YUVA_SAYISI[k.duzen] }, (_, i) => yuvaYeri(k, i)).some(([X, Z]) => Math.abs(X + ALTLIK.uc - x) < 4 && Z < z - 2)
  if (a[0] === 'A' && onunde) return a === 'A-' ? { ara: [[x + 5.4, z - 7.5], [x + 5.2, z - 2.6]], eb: [1, -0.5] } : { ara: [[x + 3, z - 10.5], [x + 7, z - 6.5], [x + 5.6, z - 1.6]], eb: [1, -0.1] }
  if (a === 'A-' && b[0] === 's') return b.endsWith('g') ? { ara: [], eb: arkadanSag(A.p, B.p) } : { ara: [], eb: ARKA_SOL }
  if (a === 'A+' && b[0] === 's') return b.endsWith('g') ? { ara: [[x - 1.6, z - 4.4]], eb: arkadanSag(A.p, B.p) } : { ara: [], eb: ARKA_SOL }
  if (a[0] === 's' && b === 'A+') return a.endsWith('g') ? { ara: [[ax + 2.4, 6.4]], ea: [1, -0.6] } : { ara: [], ea: ARKA_SOL }
  if (a === 'A-' && b === 'guc-') return { ara: [[-9, 3.8], [-19, 3]] }
  if (a === 'V-') return { ara: [], eb: arkadanSag(A.p, B.p) }
  if (b === 'V+') return a[0] === 'A' ? { ara: [[4.5, 4.2]] } : { ara: [[-10, 4.4], [5, 4.8]] }
  if (b === 'guc-') return { ara: [[Math.min(ax - 6, -12), az - 0.6], [-20.4, 4]], ea: [-1, -0.15] }
  return { ara: [] }
}

/** Uçları sabit tutup keskin dönüşleri yumuşatır; bükülmeye direnen gerçek kablo gibi */
function yumusat(n: THREE.Vector3[], tur: number, enAlt: number) {
  const SABIT = 3
  for (let t = 0; t < tur; t++)
    for (let i = SABIT; i < n.length - SABIT; i++) {
      const [o, p, s] = [n[i - 1], n[i], n[i + 1]]
      p.set(p.x + ((o.x + s.x) / 2 - p.x) * 0.6, Math.max(enAlt, p.y + ((o.y + s.y) / 2 - p.y) * 0.6 - 0.012), p.z + ((o.z + s.z) / 2 - p.z) * 0.6)
    }
}

export function yollar(k: Kurulum): KabloYolu[] {
  const l = kablolar(k)
  // Aynı uca takılan fişler üst üste biner: önce kısa kablolar, en üstte voltmetre
  const sirali = [...l].sort((x, y) => puan(x.ad) - puan(y.ad))
  const kat = new Map<string, number>()
  const yer = new Map<string, number>()
  for (const x of sirali)
    for (const u of [x.a, x.b]) {
      const i = kat.get(u) ?? 0
      kat.set(u, i + 1)
      yer.set(`${x.ad}|${u}`, i)
    }
  return l.map((x) => {
    const A = ucYeri(x.a, k)
    const B = ucYeri(x.b, k)
    const ia = yer.get(`${x.ad}|${x.a}`)!
    const ib = yer.get(`${x.ad}|${x.b}`)!
    const kisa = !!x.kisa || (A.tur === 'altlik' && B.tur === 'altlik' && A.p.distanceTo(B.p) < 6)
    const R: Rota = kisa ? { ara: [] } : rota(x.ad, x.a, x.b, A, B, k)
    const { ara } = R
    const ea = kisa ? kisaYon(A.p, B.p, x.a) : cikis(A, ara[0] ?? [B.p.x, B.p.z], R.ea)
    const eb = kisa ? kisaYon(B.p, A.p, x.b) : cikis(B, ara.at(-1) ?? [A.p.x, A.p.z], R.eb)
    const fis = (u: UcYeri, i: number, e: THREE.Vector3): FisYeri => ({ p: u.p.clone().addScaledVector(u.n, i * FIS.boy), n: u.n, e })
    const fa = fis(A, ia, ea)
    const fb = fis(B, ib, eb)
    const yerden = x.ad.startsWith('volt') ? KABLO_R * 3 + 0.06 : KABLO_R + 0.02
    const bas = (f: FisYeri, t: number) => f.p.clone().addScaledVector(f.n, FIS.boy * 0.52).addScaledVector(f.e, t)
    const n: THREE.Vector3[] = [bas(fa, 0.3), bas(fa, FIS.bilek)]
    if (kisa) {
      const m = bas(fa, 0).lerp(bas(fb, 0), 0.5)
      const uz = fa.p.distanceTo(fb.p)
      m.addScaledVector(ea.clone().add(eb).normalize(), 1.5 + uz * 0.16)
      m.y = Math.max(yerden, Math.min(fa.p.y, fb.p.y) - 0.2 + 0.9)
      n.push(m)
    } else {
      n.push(...inis(fa, yerden), ...ara.map(([X, Z]) => new THREE.Vector3(X, yerden, Z)), ...inis(fb, yerden).reverse())
    }
    n.push(bas(fb, FIS.bilek), bas(fb, 0.3))
    const egri = new THREE.CatmullRomCurve3(n, false, 'centripetal')
    egri.arcLengthDivisions = 300
    const noktalar = egri.getSpacedPoints(ORNEK)
    yumusat(noktalar, kisa ? 12 : 70, kisa ? KABLO_R + 0.02 : yerden)
    return { ad: x.ad, renk: x.renk, kisa, isaret: kisa ? null : x.renk === 'kirmizi' ? '+' : '−', uclar: [fa, fb], noktalar }
  })
}
const puan = (ad: string) => (ad.startsWith('bag') || ad.startsWith('pil') ? 0 : ad.startsWith('volt') ? 2 : 1)

/** Fişten çıkan kablo masaya iner */
function inis(f: FisYeri, yer: number): THREE.Vector3[] {
  const h = f.p.y + f.n.y * FIS.boy * 0.52
  const c = f.p.clone().addScaledVector(f.n, FIS.boy * 0.52)
  if (f.n.y > 0.9) {
    // Altlık: yatay çıkar, kavisle iner
    const uz = FIS.bilek + 0.9 + h * 0.75
    return [c.clone().addScaledVector(f.e, FIS.bilek + 0.75).setY(h * 0.86 + 0.1), c.clone().addScaledVector(f.e, uz).setY(yer + 0.1)]
  }
  // Dik yüz: aşağı çıkar, masada öne kıvrılır
  const p = c.clone().addScaledVector(f.e, FIS.bilek + 0.5)
  return [new THREE.Vector3(p.x + f.e.x * 1.6, yer, p.z + 1.5)]
}

/** Kablonun fişten çıkış yönü: altlıkta gideceği yere doğru yatay, dik yüzlerde aşağı */
function cikis(u: UcYeri, hedef: XZ, yon?: XZ): THREE.Vector3 {
  if (yon && u.tur === 'altlik') return new THREE.Vector3(yon[0], 0, yon[1]).normalize()
  const d = new THREE.Vector3(hedef[0] - u.p.x, 0, hedef[1] - u.p.z).normalize()
  if (u.tur === 'altlik') return d
  const asagi = u.tur === 'guc' ? new THREE.Vector3(0, -1, 0.1) : new THREE.Vector3(0, -Math.cos(METRE.yatik), Math.sin(METRE.yatik))
  return asagi.addScaledVector(new THREE.Vector3(1, 0, 0), d.x * 0.34).normalize()
}
/** Kısa kablo küçük bir kavis yapar: yan yana altlıklarda öne, arka arkaya duranlarda dışa doğru */
function kisaYon(a: THREE.Vector3, b: THREE.Vector3, uc: Uc): THREE.Vector3 {
  const d = b.clone().sub(a).setY(0).normalize()
  const sagda = uc.endsWith('g')
  const yan = Math.abs(d.x) > 0.7 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(sagda ? 1 : -1, 0, 0)
  return d.multiplyScalar(0.55).add(yan).normalize()
}
