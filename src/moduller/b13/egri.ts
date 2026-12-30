import kasVerisi from './sahne/b13-kas.json'

/** Kasın başları: eksen eğrisi (cm; yukarıdan aşağı, 24 nokta) ve kesit payı. Eksenler: x öne, y yukarı, z dışarı. */
export type BasId = keyof typeof kasVerisi
export const EKSEN = kasVerisi as Record<BasId, { eksen: number[][]; alan: number[] }>
export const NOKTA = 24
/** Modelin alındığı duruşta dirseğin bükülmesi (derece) */
export const ILK_ACI = 13
const PAZI = (b: BasId) => b.startsWith('pazi')

export interface Egri {
  /** Yeni eksen noktaları, yüzeyin dönmesi (radyan) ve kalınlaşma */
  yer: [number, number, number][]
  donus: number[]
  kalin: number[]
  boy: number
}
const uzun = (l: number[][]) => {
  const s = [0]
  for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(...l[i].map((x, k) => x - l[i - 1][k])))
  return s
}
const ara = (l: number[][], s: number[], x: number) => {
  let i = 1
  while (i < s.length - 1 && s[i] < x) i++
  const t = Math.min(1, Math.max(0, (x - s[i - 1]) / (s[i] - s[i - 1] || 1)))
  return l[i].map((b, k) => l[i - 1][k] + (b - l[i - 1][k]) * t) as [number, number, number]
}
export const dondur = ([x, y, z]: readonly number[], a: number): [number, number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]

type Nokta = [number, number, number]
/** Pazı: üst uç ile tutunma yeri arasındaki doğrudan sapma, modelin alındığı duruştaki gibi kalır; dirseğin önünden geçer */
function paziYolu(E: number[][], s0: number[], uc: Nokta, d: number): Nokta[] {
  const [ust, son, S] = [E[0], E[NOKTA - 1], s0[NOKTA - 1]]
  return E.map((e, i) => {
    const t = s0[i] / S
    const p = e.map((x, k) => ust[k] + (uc[k] - ust[k]) * t + (x - ust[k] - (son[k] - ust[k]) * t) * (k < 2 ? 1 - 0.25 * Math.min(1, Math.abs(d)) * t : 1)) as Nokta
    // Kemiğin ve eklemin içinden geçmez; modelin alındığı duruşta ne kadar yakınsa o kadar yaklaşabilir
    const [r, R] = [Math.hypot(p[0], p[1]), Math.min(2.5, Math.hypot(e[0], e[1]))]
    if (i < NOKTA - 1 && r < R && p[0] > -1) {
      const k = 1 + (R / Math.max(0.4, r) - 1) * Math.min(1, (NOKTA - 1 - i) / 2)
      p[0] *= k
      p[1] *= k
    }
    return p
  })
}
/** Üç başlı: üst bölümü yerinde durur; dirseğin arkasında gergin bir ip gibi eklemi dolanıp dirsek çıkıntısına varır */
function ucYolu(E: number[][], uc: Nokta): Nokta[] {
  const R = 2.5
  const n = E.findIndex((p) => p[1] < 7)
  const l = E.slice(0, n).map((p) => [...p] as Nokta)
  const A = l[n - 1]
  const rA = Math.hypot(A[0], A[1])
  const fA = Math.atan2(A[1], A[0])
  let fU = Math.atan2(uc[1], uc[0])
  while (fU < fA) fU += 2 * Math.PI
  const rU = Math.hypot(uc[0], uc[1])
  // Teğetin değdiği yer; tutunma yeri ondan önceyse doğru iner
  const fT = Math.min(fU, fA + Math.acos(Math.min(1, R / rA)))
  const T: Nokta = fT < fU ? [R * Math.cos(fT), R * Math.sin(fT), 0] : uc
  const M = 14
  for (let i = 1; i <= M; i++) {
    const t = i / M
    const L1 = Math.hypot(T[0] - A[0], T[1] - A[1])
    const L2 = (fU - fT) * R
    const s = t * (L1 + L2)
    const z = A[2] + (uc[2] - A[2]) * t
    if (s <= L1 || !L2) l.push([A[0] + ((T[0] - A[0]) * s) / L1, A[1] + ((T[1] - A[1]) * s) / L1, z])
    else {
      const u = (s - L1) / L2
      const [f, r] = [fT + (fU - fT) * u, R + (rU - R) * u]
      l.push([r * Math.cos(f), r * Math.sin(f), z])
    }
  }
  return l
}

/**
 * Bir kas başının verilen açıdaki biçimi. Üst ucu omuzda durur, alt ucu önkolla birlikte döner; kirişin boyu değişmez,
 * bütün boy değişimi kasın etli bölümündedir. Kısalan bölüm hacmi korunacak kadar kalınlaşır.
 * gevsek: kirişin sarkması 0-1; kopuk: kiriş kemiğe bağlı değilse geri çekilme 0-1
 */
export function kasEgrisi(bas: BasId, aci: number, o: { kasili?: number; gevsek?: number; kopuk?: number } = {}): Egri {
  const { eksen: E, alan } = EKSEN[bas]
  const d = ((aci - ILK_ACI) * Math.PI) / 180
  const son = E[NOKTA - 1]
  let uc = dondur(son, d)
  if (bas === 'pazi-kisa') {
    // Kısa başın kirişi uzun başınkiyle birleşir; aynı yere gider
    const u = kasEgrisi('pazi-uzun', aci, { ...o, gevsek: 0 })
    const eski = EKSEN['pazi-uzun'].eksen
    const i = eski.findIndex((p) => p[1] <= son[1])
    uc = u.yer[i].map((x, k) => x + (son[k] - eski[i][k]) * (k === 2 ? 1 : 0.5)) as [number, number, number]
  } else if (o.kopuk) uc = [uc[0] + 0.4 * o.kopuk, uc[1] + 5.2 * o.kopuk, uc[2]]
  const s0 = uzun(E)
  const S = s0[NOKTA - 1]
  const ham = PAZI(bas) ? paziYolu(E, s0, uc, d) : ucYolu(E, uc)
  const s1 = uzun(ham)
  const boy = s1[ham.length - 1]
  // Etli bölüm: kesiti kiriş kadar ince olmayan aralık
  const b0 = alan.findIndex((a, i) => a > 0.2 && i > 2)
  // Üç başlının altı geniş ve yassı bir kiriştir
  const b1 = PAZI(bas) ? NOKTA - 1 - [...alan].reverse().findIndex((a) => a > 0.2) : E.findIndex((p) => p[1] < 5)
  // Kısalma ortada en çok, uçlarda azdır; kiriş ile et arasında basamak oluşmaz
  const pay = E.map((_, i) => {
    const u = (i - b0 + 3) / (b1 - b0 + 5)
    return u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 0.5 : 0
  })
  const bolum = (i: number) => ((pay[i - 1] + pay[i]) / 2) * (s0[i] - s0[i - 1])
  const topla = E.slice(1).reduce((t, _, i) => t + bolum(i + 1), 0)
  const kat = Math.max(-0.68 * (topla / Math.max(...pay)), boy - S) / topla
  const yeniS = [0]
  for (let i = 1; i < NOKTA; i++) yeniS.push(yeniS[i - 1] + (s0[i] - s0[i - 1]) + kat * bolum(i))
  const kasili = o.kasili ?? 0
  const yer: Egri['yer'] = []
  const kalin: number[] = []
  for (let i = 0; i < NOKTA; i++) {
    const p = ara(ham, s1, yeniS[i])
    const yassi = !PAZI(bas) && i > b1 ? 1 - 0.45 * Math.min(1, (i - b1) / 3) * Math.min(1, Math.max(0, d) / 0.8) : 1
    kalin.push(((1 + (1 / Math.sqrt(Math.max(0.3, 1 + kat * pay[i])) - 1) * 0.72 * pay[i] + 0.05 * kasili * pay[i])) * yassi)
    if (o.gevsek && bas === 'pazi-uzun') {
      // Gevşek kiriş ip gibi sarkar
      const orta = Math.round((b0 + b1) / 2)
      const v = Math.min(1, Math.max(0, (i - orta) / (NOKTA - 1 - orta)))
      p[0] += o.gevsek * 0.55 * Math.sin(Math.PI * v) ** 2
    }
    yer.push(p)
  }
  const aciBul = (l: number[][], i: number) => {
    const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(NOKTA - 1, i + 1)]]
    return Math.atan2(b[1] - a[1], b[0] - a[0])
  }
  const donus = yer.map((_, i) => {
    let x = aciBul(yer, i) - aciBul(E, i)
    if (x > Math.PI) x -= 2 * Math.PI
    if (x < -Math.PI) x += 2 * Math.PI
    return x
  })
  return { yer, donus, kalin, boy }
}
