/**
 * F16 "Deprem ve Rezonans" hesapları. Arayüzden bağımsızdır; fizik.test.ts ile denetlenir.
 * Birimler: yatay hareket mm, boy cm, frekans Hz, uzaklık km.
 * Kaynaklar ve sadeleştirmeler: docs/senaryolar/f16.md, bölüm 9 ve 10. Hiçbir bağıntı ekranda gösterilmez.
 */
/** Tablanın genliği her frekansta aynıdır (mm) */
export const TABLA_GENLIK = 2
export const FREKANS = { enAz: 1, enCok: 7 } as const
export const FREKANSLAR = [1, 2, 3, 4, 5, 6, 7] as const

export interface Yapi {
  ad: string
  /** Şeridin boyu (cm) */
  boy: number
  /** Doğal frekans (Hz) ve sönüm oranı */
  dogal: number
  sonum: number
}
export const MODELLER = {
  yuksek: { ad: 'Yüksek', boy: 31, dogal: 2, sonum: 0.05 },
  orta: { ad: 'Orta', boy: 21, dogal: 4, sonum: 0.05 },
  alcak: { ad: 'Alçak', boy: 16, dogal: 6, sonum: 0.05 },
  izolatorlu: { ad: 'İzolatörlü', boy: 21, dogal: 1, sonum: 0.1 },
  sonumleyicili: { ad: 'Sönümleyicili', boy: 21, dogal: 4, sonum: 0.25 },
} as const satisfies Record<string, Yapi>
export type ModelId = keyof typeof MODELLER
export const UC_MODEL = ['yuksek', 'orta', 'alcak'] as const satisfies readonly ModelId[]

export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  const y = Math.round(Math.abs(x) * k + 1e-9) / k
  return y === 0 ? 0 : Math.sign(x) * y
}
export const frekansSinirla = (f: number) => Math.min(FREKANS.enCok, Math.max(FREKANS.enAz, Math.round(f)))

/** Kararlı salınımda tepenin tablaya göre büyütmesi: gerçek ve sanal kısım (tabanı sallanan, sönümlü tek kütle) */
export function yanit(m: Yapi, f: number): [number, number] {
  const r = f / m.dogal
  const s = 2 * m.sonum * r
  const a = 1 - r * r
  const payda = a * a + s * s
  return [(a + s * s) / payda, (s * a - s) / payda]
}
/** Kararlı salınımda tepenin yere göre genliği (mm) */
export const genlik = (m: Yapi, f: number) => TABLA_GENLIK * Math.hypot(...yanit(m, f))

/** Tepenin ivmesi (mm/s²): x, v tepenin; y, vy tablanın yeri ve hızı */
export function ivme(m: Yapi, x: number, v: number, y: number, vy: number) {
  const w = 2 * Math.PI * m.dogal
  return -2 * m.sonum * w * (v - vy) - w * w * (x - y)
}

/** Şerit ve tepe plakası: SI birimleri */
export const SERIT = { E: 200e9, en: 0.025, kalin: 0.001, ozkutle: 7850 } as const
export const TEPE_KUTLE = 0.2
/**
 * Ucunda kütle taşıyan dik çelik şeridin doğal frekansı (Hz). Şeridin kendi kütlesi ve ağırlıkların şeridi
 * yatırmaya çalışması hesaba katılır. Modellerin boyu bununla bulundu; simülasyonda 2, 4 ve 6 Hz alınır.
 */
export function seritFrekansi(boyCm: number) {
  const L = boyCm / 100
  const I = (SERIT.en * SERIT.kalin ** 3) / 12
  const mu = SERIT.ozkutle * SERIT.en * SERIT.kalin
  const N = 2000
  let k = 0
  let kutle = TEPE_KUTLE
  for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) * L) / N
    const d = L / N
    const v = (3 * x * x * L - x ** 3) / (2 * L ** 3)
    const egim = (6 * x * L - 3 * x * x) / (2 * L ** 3)
    const bukum = (6 * L - 6 * x) / (2 * L ** 3)
    k += (SERIT.E * I * bukum ** 2 - (TEPE_KUTLE + mu * (L - x)) * 9.81 * egim ** 2) * d
    kutle += mu * v * v * d
  }
  return Math.sqrt(k / kutle) / (2 * Math.PI)
}
/** İzolatörlü modelde tablaya göre kaymanın altlıkta olan payı; kalanı şeridin eğilmesidir (art arda bağlı iki yay) */
export const ALTLIK_PAYI = 1 - (MODELLER.izolatorlu.dogal / MODELLER.orta.dogal) ** 2

export interface Egri {
  /** Dipten tepeye noktalar: yana kayma, yükseklik ve şeridin düşeyle açısı (radyan) */
  x: Float64Array
  y: Float64Array
  aci: Float64Array
}
/** Dibi sabit, ucu yana kaymış şeridin biçimi. Şeridin boyu değişmez: eğilince tepe biraz alçalır. */
export function seritEgrisi(boy: number, kayma: number, parca = 32): Egri {
  const hedef = Math.min(0.92, Math.abs(kayma) / boy)
  const ciz = (uc: number) => {
    const e: Egri = { x: new Float64Array(parca + 1), y: new Float64Array(parca + 1), aci: new Float64Array(parca + 1) }
    const d = boy / parca
    for (let i = 1; i <= parca; i++) {
      const [u, o] = [i / parca, (i - 0.5) / parca]
      e.aci[i] = uc * (2 * u - u * u)
      const a = uc * (2 * o - o * o)
      e.x[i] = e.x[i - 1] + Math.sin(a) * d
      e.y[i] = e.y[i - 1] + Math.cos(a) * d
    }
    return e
  }
  let [alt, ust] = [0, 2]
  for (let i = 0; i < 26; i++) {
    const orta = (alt + ust) / 2
    if (ciz(orta).x[parca] / boy < hedef) alt = orta
    else ust = orta
  }
  return ciz(Math.sign(kayma) * ((alt + ust) / 2))
}

/** Kurgu bölge: merkez üssüne uzaklık (km) */
export const ILCELER = {
  akcaduz: { ad: 'Akçadüz', km: 0 },
  pinarli: { ad: 'Pınarlı', km: 20 },
  taskoy: { ad: 'Taşköy', km: 50 },
  uzunova: { ad: 'Uzunova', km: 100 },
} as const
export type IlceId = keyof typeof ILCELER
export const ILCE_SIRASI = Object.keys(ILCELER) as IlceId[]
export const BUYUKLUKLER = [6, 5] as const
export type Buyukluk = (typeof BUYUKLUKLER)[number]
/** Odak derinliği (km) */
export const ODAK_KM = 10

/** Yuvarlanmamış şiddet (MMI): Allen, Wald ve Worden (2012). uzaklik: odağa olan uzaklık (km) */
export const siddetDegeri = (buyukluk: number, uzaklik: number) =>
  3.95 + 0.913 * buyukluk - 1.107 * Math.log(Math.hypot(uzaklik, 1 + 0.813 * Math.exp(buyukluk - 5)))
const ROMA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'] as const
export type Siddet = 'III' | 'IV' | 'V' | 'VI' | 'VII'
/** Bir ilçedeki şiddet, Roma rakamıyla */
export const siddet = (ilce: IlceId, buyukluk: Buyukluk) => ROMA[Math.round(siddetDegeri(buyukluk, Math.hypot(ILCELER[ilce].km, ODAK_KM)))] as Siddet
