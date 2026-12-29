/**
 * F13 "Devre Laboratuvarı" hesapları. Arayüzden bağımsızdır; fizik.test.ts ile denetlenir.
 * Birimler: potansiyel fark V, akım A, direnç Ω, süre saat. Kaynaklar: docs/senaryolar/f13.md, bölüm 9.
 *
 * Devre, eşdeğer direnç formülüyle değil, her bağlantı noktasının potansiyeli çözülerek hesaplanır.
 * Böylece yanlış bağlanan ölçü aletleri de ayrıca kural yazmadan gerçekteki gibi davranır.
 */
export const DIRENCLER = {
  r10a: { ad: '10 Ω', ohm: 10 },
  r10b: { ad: '10 Ω', ohm: 10 },
  r20: { ad: '20 Ω', ohm: 20 },
  r30: { ad: '30 Ω', ohm: 30 },
} as const
export type DirencId = keyof typeof DIRENCLER

export const PIL = { volt: 1.5, kapasiteAh: 1.5 } as const
/** Güç kaynağı bu akımın üstünde çıkışı keser */
export const KORUMA_A = 2
/**
 * Senaryoda kablo ve ampermetre direnci sıfır, voltmetreninki sonsuz, pilin iç direnci yoktur. Hesap yapılabilsin diye
 * bunların yerine sonucu ekranda değiştirmeyecek kadar küçük (veya büyük) değerler kullanılır.
 */
export const IDEAL = { kablo: 1e-6, ampermetre: 1e-6, guc: 1e-6, pil: 1e-3, voltmetre: 1e7 } as const

/** İki uç arasındaki öge. volt verilirse a ucu artıdır. */
export interface Oge {
  ad: string
  a: string
  b: string
  ohm: number
  volt?: number
}
/** akim: ögenin içinden a ucundan b ucuna geçen akım; volt: a ile b arasındaki potansiyel fark */
export type Cozum = Record<string, { akim: number; volt: number }>

/** Her bağlantı noktasına giren ve çıkan akımın eşit olmasından potansiyelleri bulur. */
export function coz(ogeler: Oge[]): Cozum {
  const noktalar = [...new Set(ogeler.flatMap((o) => [o.a, o.b]))]
  const n = noktalar.length
  const sira = new Map(noktalar.map((x, i) => [x, i]))
  const M = noktalar.map(() => new Float64Array(n + 1))
  for (const o of ogeler) {
    const [i, j, g] = [sira.get(o.a)!, sira.get(o.b)!, 1 / o.ohm]
    M[i][i] += g
    M[j][j] += g
    M[i][j] -= g
    M[j][i] -= g
    if (o.volt) {
      M[i][n] += o.volt * g
      M[j][n] -= o.volt * g
    }
  }
  // Birbirine bağlı her öbekte bir nokta sıfır kabul edilir
  const gorulen = new Set<string>()
  for (const ilk of noktalar) {
    if (gorulen.has(ilk)) continue
    const kuyruk = [ilk]
    gorulen.add(ilk)
    while (kuyruk.length) {
      const x = kuyruk.pop()!
      for (const o of ogeler) {
        const y = o.a === x ? o.b : o.b === x ? o.a : null
        if (y !== null && !gorulen.has(y)) {
          gorulen.add(y)
          kuyruk.push(y)
        }
      }
    }
    const i = sira.get(ilk)!
    M[i].fill(0)
    M[i][i] = 1
  }
  for (let k = 0; k < n; k++) {
    let p = k
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i
    ;[M[k], M[p]] = [M[p], M[k]]
    for (let i = k + 1; i < n; i++) {
      const f = M[i][k] / M[k][k]
      if (f) for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j]
    }
  }
  const V = new Float64Array(n)
  for (let i = n - 1; i >= 0; i--) {
    let t = M[i][n]
    for (let j = i + 1; j < n; j++) t -= M[i][j] * V[j]
    V[i] = t / M[i][i]
  }
  return Object.fromEntries(
    ogeler.map((o) => {
      const volt = V[sira.get(o.a)!] - V[sira.get(o.b)!]
      return [o.ad, { volt, akim: (volt - (o.volt ?? 0)) / o.ohm }]
    }),
  )
}

export const seri = (...r: number[]) => r.reduce((t, x) => t + x, 0)
export const paralel = (...r: number[]) => 1 / r.reduce((t, x) => t + 1 / x, 0)
/** Bir pilin, içinden geçen akımla kaç saatte biteceği; akım yoksa null */
export const tukenme = (pilAkimi: number) => (pilAkimi > 0.0005 ? PIL.kapasiteAh / pilAkimi : null)

/** Aletin ekranındaki basamağa yuvarlar: ampermetre 0,001 A, voltmetre 0,01 V */
export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  return Math.round(Math.abs(x) * k + 1e-6) / k === 0 ? 0 : (Math.sign(x) * Math.round(Math.abs(x) * k + 1e-6)) / k
}
