/**
 * F24 "Elektriği Üret" hesapları. Arayüzden bağımsızdır; fizik.test.ts ile denetlenir.
 * Birimler: alan T, yüzey cm², akı mWb, gerilim V, süre s, akım A, güç W, açı derece.
 * Kaynaklar ve sadeleştirmeler: docs/senaryolar/f24.md, bölüm 9 ve 10.
 */
export const ALANLAR = [0.05, 0.1] as const
export const YUZEYLER = [50, 100] as const
/** Çerçevenin alana dik duruştan ne kadar döndürüldüğü */
export const DURUSLAR = [0, 60, 90] as const
export const SURELER = [0.1, 0.2, 0.5] as const
export const HIZLAR = [1, 2, 3] as const
export const SARIMLAR2 = [150, 300, 600, 1200] as const
export type Alan = (typeof ALANLAR)[number]
export type Yuzey = (typeof YUZEYLER)[number]
export type Durus = (typeof DURUSLAR)[number]
export type Sure = (typeof SURELER)[number]
export type Hiz = (typeof HIZLAR)[number]
export type Sarim2 = (typeof SARIMLAR2)[number]

/** Mıknatıs bobinin içindeyken bir sarımdan geçen akı (mWb) */
export const MIKNATIS = { guclu: 0.3, zayif: 0.1 } as const
export type MiknatisId = keyof typeof MIKNATIS
/** Görev 4'te değişmeyen alan ve çerçeve */
export const URETEC = { alan: 0.1, yuzey: 100 } as const
export const LED = { esik: 2, direnc: 100 } as const
export const TRAFO = { sarim1: 300, volt1: 6, yuk: 120, dogruAkim: 0.5 } as const

const RAD = Math.PI / 180

/** Kosinüsün 90°'deki 10⁻¹⁷'lik artığı sıfıra çekilir */
const kosinus = (derece: number) => {
  const c = Math.cos(derece * RAD)
  return Math.abs(c) < 1e-12 ? 0 : c
}

/** Bir çerçeveden veya tek sarımdan geçen akı (mWb). T × cm² = 10⁻⁴ Wb = 0,1 mWb */
export const aki = (alan: number, yuzey: number, derece = 0) => 0.1 * alan * yuzey * kosinus(derece)

/** Ortalama indüksiyon gerilimi (V). Akı artıyorsa artı, azalıyorsa eksi. */
export const ortalamaGerilim = (sarim: number, akiDegisimi: number, sure: number) => (sarim * akiDegisimi * 1e-3) / sure

/**
 * Mıknatısın yolu. t: geçen sürenin toplam süreye oranı (0-1). Yumuşak kalkar, sabit hızla gider, yumuşak durur.
 * Dönen değer: yolun ne kadarının alındığı ve o andaki hız (toplam süreye göre).
 */
const RAMPA = 0.2
export function yol(t: number): { k: number; hiz: number } {
  const x = Math.min(1, Math.max(0, t))
  const v = 1 / (1 - RAMPA)
  if (x < RAMPA) return { k: (v * x * x) / (2 * RAMPA), hiz: (v * x) / RAMPA }
  if (x > 1 - RAMPA) return { k: 1 - (v * (1 - x) ** 2) / (2 * RAMPA), hiz: (v * (1 - x)) / RAMPA }
  return { k: v * (x - RAMPA / 2), hiz: v }
}
/** Mıknatıs yolun k kadarını aldığında (0: dışarıda, 1: tam içeride) akının en büyük değerine oranı ve k'ya göre artışı */
export const akiOrani = (k: number) => k * k * (3 - 2 * k)
export const akiArtisi = (k: number) => 6 * k * (1 - k)

/** Mıknatıs verilen hızla (yol/s) giderken bobinin uçlarındaki anlık gerilim */
export const hareketGerilimi = (sarim: number, m: MiknatisId, k: number, hiz: number) => sarim * MIKNATIS[m] * 1e-3 * akiArtisi(k) * hiz

/** Seçilen bobin ve mıknatısın en kısa süredeki tepesini içine alan yuvarlak eksen ucu; süre değişince eksen değişmez */
export const gerilimUcu = (sarim: number, m: MiknatisId) => [0.5, 1, 2, 4].find((x) => x >= hareketGerilimi(sarim, m, 0.5, yol(0.5).hiz / SURELER[0])) ?? 4

/** Dönen çerçeve: derece, alana dik duruştan başlayarak dönülen açı. Gerilim, akının zamanla değişiminden gelir. */
export function donen(derece: number, sarim: number, hiz: number) {
  const s = Math.sin(derece * RAD)
  return { aki: aki(URETEC.alan, URETEC.yuzey, derece), gerilim: Math.abs(s) < 1e-12 ? 0 : -s * tepe(sarim, hiz) }
}
export const tepe = (sarim: number, hiz: number) => 2 * Math.PI * hiz * sarim * aki(URETEC.alan, URETEC.yuzey) * 1e-3

/** Bir yöndeki LED'in o andaki parlaklığı (0-1): eşiğin üstündeki gerilimin dirençten geçirdiği akımla orantılı, 20 mA'de tam */
export const ledIsigi = (gerilim: number) => Math.min(1, Math.max(0, (gerilim - LED.esik) / LED.direnc / 0.02))
export type LedDurumu = 'yanmaz' | 'sonuk' | 'parlak'
export const ledDurumu = (enBuyuk: number): LedDurumu => (enBuyuk <= LED.esik ? 'yanmaz' : ledIsigi(enBuyuk) < 0.5 ? 'sonuk' : 'parlak')

/** Kayıpsız transformatör ve 120 Ω'luk yük. Doğru akımda çekirdekteki akı değişmez, ikinci bobinde gerilim oluşmaz. */
export function trafo(sarim2: number, kaynak: 'ac' | 'dc') {
  if (kaynak === 'dc') return { volt1: null, volt2: 0, amper2: 0, amper1: TRAFO.dogruAkim, guc1: null, guc2: 0 }
  const volt2 = (TRAFO.volt1 * sarim2) / TRAFO.sarim1
  const amper2 = volt2 / TRAFO.yuk
  const guc2 = volt2 * amper2
  return { volt1: TRAFO.volt1, volt2, amper2, amper1: guc2 / TRAFO.volt1, guc1: guc2, guc2 }
}

export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  const y = Math.round(Math.abs(x) * k + 1e-6) / k
  return y === 0 ? 0 : Math.sign(x) * y
}
