import { MODELLER, TABLA_GENLIK, UC_MODEL, frekansSinirla, genlik, ivme, yanit, type Buyukluk, type IlceId, type ModelId } from './fizik'

/** Tablanın durgunken tam genliğe çıkma süresi (s) */
export const RAMPA = 1
/** Frekans değişince modellerin durdurulma süresi (s) */
export const FREN = 0.7
/** Sayacın süresi (s) */
export const SAYMA = 2
/** Elle çekilebilen en büyük uzaklık ve "Çek ve bırak" düğmesinin çekme süresi */
export const CEKME = { enCok: 20, sure: 0.5 }
const ADIM = 1 / 600
/** Konum algılayıcının kaydı: sarsmada hareket yerleşince 1 s, serbest titreşimde 2 s; ikisi de sonra durur */
export const KAYIT = { sarsma: 1, serbest: SAYMA, aralik: 1 / 120 }

interface Tepe {
  /** Tepenin yere göre yeri (mm) ve hızı (mm/s) */
  x: number
  v: number
}
export interface Kayit {
  tur: 'sarsma' | 'serbest'
  t: number
  bitti: boolean
  /** Her modelin tepesi: [zaman (s), yer (mm)] */
  iz: Partial<Record<ModelId, [number, number][]>>
}
interface Sayac {
  model: ModelId
  /** Bırakıldığı uzaklık (mm) */
  cekme: number
  t: number
  n: number
  bitti: boolean
}
/** Yer kesitinde etiket konabilen üç nokta */
export type Nokta = 'fay-cikisi' | 'ust' | 'odak'
export type DuzenAdi = 'tabla' | 'kesit' | 'harita'

/** Düzeneğin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  duzen: DuzenAdi = 'tabla'
  modeller: readonly ModelId[] = UC_MODEL
  frekans = 1
  acik = false
  /** Çizimin büyütmesi; hesaba ve ölçüme girmez */
  buyutme: 1 | 5 = 1
  /** false: hareket çizilmez, tepenin gidip geldiği aralık çizgiyle gösterilir */
  oynuyor = true
  yakin = false
  altBosluk = 0

  tepe: Partial<Record<ModelId, Tepe>> = {}
  /** Tablanın yeri (mm) */
  tabla = 0
  private hiz = 0
  /** Tablanın gücü (0-1) ve açısı (radyan) */
  private guc = 0
  faz = 0
  private fren = 0
  /** Elle veya düğmeyle çekilen model */
  cekilen: { model: ModelId; mm: number; hedef: number; birak: boolean } | null = null
  sayac: Sayac | null = null
  kayit: Kayit | null = null

  // Yer kesiti ve harita
  etiket: { odak?: Nokta; merkez?: Nokta } = {}
  /** Yerleştirilmek üzere seçilen etiket ve son denenen yer */
  seciliEtiket: 'odak' | 'merkez' = 'odak'
  sonEtiket: { e: 'odak' | 'merkez'; n: Nokta } | null = null
  buyukluk: Buyukluk = 6
  ilce: IlceId | null = null
  /** Şiddeti okunan ilçeler; ötekilerde soru işareti durur */
  okunan: readonly IlceId[] = []

  constructor() {
    this.durdur()
  }
  /** Görevin başlangıç durumu; görüntü seçimleri korunur */
  hazirla(a: Partial<Pick<Benzetim, 'duzen' | 'modeller' | 'frekans' | 'buyukluk' | 'okunan' | 'etiket' | 'seciliEtiket'>>) {
    const { oynuyor, yakin, altBosluk, buyutme } = this
    Object.assign(this, new Benzetim(), { oynuyor, yakin, altBosluk, buyutme }, a)
    this.durdur()
  }
  private durdur() {
    this.tepe = Object.fromEntries(this.modeller.map((m) => [m, { x: 0, v: 0 }]))
    this.tabla = this.hiz = this.guc = this.faz = this.fren = 0
    this.cekilen = this.sayac = this.kayit = null
  }
  /** Tabladaki model değişir; tabla kapanır */
  modelKoy(modeller: readonly ModelId[]) {
    this.modeller = modeller
    this.acik = false
    this.durdur()
  }
  /** Çalışırken frekans değişirse modeller önce durdurulur, sonra yeniden sallanır */
  frekansSec(f: number) {
    const y = frekansSinirla(f)
    if (y === this.frekans) return
    if (this.acik) this.fren = FREN
    this.frekans = y
    if (this.acik) this.kayit = null
  }
  calistir(acik: boolean) {
    if (acik === this.acik) return
    this.acik = acik
    this.cekilen = this.sayac = this.kayit = null
    if (acik && this.kipirdiyor) this.fren = FREN
  }

  /** Tabla dururken modelin tepesini tutup çeker (mm) */
  cek(model: ModelId, x: number) {
    if (this.acik) return
    const y = Math.max(-CEKME.enCok, Math.min(CEKME.enCok, x))
    this.sayac = this.kayit = null
    this.cekilen = { model, mm: y, hedef: y, birak: false }
    this.tepe[model] = { x: y, v: 0 }
  }
  birak() {
    const c = this.cekilen
    if (!c) return
    this.cekilen = null
    // Yağlı sönümleyici hareketi hemen durdurur; sayılacak titreşim kalmaz
    if (Math.abs(c.mm) < 1 || c.model === 'sonumleyicili') return
    this.kayit = { tur: 'serbest', t: 0, bitti: false, iz: { [c.model]: [[0, c.mm]] } }
    this.sayac = { model: c.model, cekme: c.mm, t: 0, n: 0, bitti: false }
  }
  /** Düğmeyle: yavaşça çeker, sonra bırakır */
  cekBirak(model: ModelId, x: number) {
    if (this.acik) return
    this.sayac = this.kayit = null
    this.tepe[model] = { x: 0, v: 0 }
    this.cekilen = { model, mm: 0, hedef: x, birak: true }
  }

  private get kipirdiyor() {
    return this.guc > 0 || Object.values(this.tepe).some((t) => Math.abs(t.x) > 0.02 || Math.abs(t.v) > 0.5)
  }
  /** Tabla tam genlikte ve bütün modeller kararlı salınımda: ölçüm okunabilir */
  get yerlesti() {
    if (!this.acik || this.fren > 0 || this.guc < 1) return false
    const w = 2 * Math.PI * this.frekans
    return this.modeller.every((id) => {
      const m = MODELLER[id]
      const [a, b] = yanit(m, this.frekans)
      const [s, c] = [Math.sin(this.faz), Math.cos(this.faz)]
      const t = this.tepe[id]!
      // Kararlı salınımdan geriye kalan fark: sönen serbest titreşim
      const dx = t.x - TABLA_GENLIK * (a * s + b * c)
      const dv = t.v - TABLA_GENLIK * w * (a * c - b * s)
      return Math.hypot(dx, dv / (2 * Math.PI * m.dogal)) < Math.max(0.05, 0.015 * genlik(m, this.frekans))
    })
  }
  /** Konum algılayıcının okuduğu genlik (mm); hareket yerleşene kadar null */
  olcum(m: ModelId) {
    return this.yerlesti ? genlik(MODELLER[m], this.frekans) : null
  }
  /** Tepenin gidip geldiği aralığın yarısı (mm): durağan görünümde çizgiyle gösterilir */
  aralik(m: ModelId) {
    if (this.acik) return this.olcum(m)
    if (this.cekilen?.model === m) return Math.abs(this.cekilen.mm)
    return this.sayac?.model === m ? Math.abs(this.sayac.cekme) : null
  }
  /** Göstergeleri değiştiren bir iş sürüyor mu? */
  get kosuyor() {
    return (this.acik && !this.kayit?.bitti) || !!this.cekilen?.birak || (!!this.sayac && !this.sayac.bitti)
  }
  get hareketli() {
    return this.duzen === 'tabla' && (this.kosuyor || (this.oynuyor && (this.acik || this.kipirdiyor)))
  }

  ilerle(dt: number) {
    if (this.duzen !== 'tabla') return
    const n = Math.max(1, Math.round(dt / ADIM))
    for (let i = 0; i < n; i++) {
      this.adim(dt / n)
      this.kaydet(dt / n)
    }
    if (this.acik && !this.kayit && this.yerlesti) this.kayit = { tur: 'sarsma', t: 0, bitti: false, iz: Object.fromEntries(this.modeller.map((m) => [m, [[0, this.tepe[m]!.x]]])) }
  }
  private kaydet(h: number) {
    const k = this.kayit
    if (!k || k.bitti) return
    k.t += h
    k.bitti = k.t >= KAYIT[k.tur] - 1e-9
    for (const [m, l] of Object.entries(k.iz) as [ModelId, [number, number][]][]) if (k.bitti || k.t - l.at(-1)![0] >= KAYIT.aralik - 1e-9) l.push([k.t, this.tepe[m]!.x])
  }
  /** Tablanın h saniye sonraki yeri ve hızı */
  private tablaYeri(h: number, yon: number): [number, number] {
    const w = 2 * Math.PI * this.frekans
    const g = Math.max(0, Math.min(1, this.guc + (yon * h) / RAMPA))
    const s = g * g * (3 - 2 * g)
    const ds = g > 0 && g < 1 ? (6 * g * (1 - g) * yon) / RAMPA : 0
    const f = this.faz + w * h
    return [TABLA_GENLIK * s * Math.sin(f), TABLA_GENLIK * (ds * Math.sin(f) + s * w * Math.cos(f))]
  }
  private adim(h: number) {
    const c = this.cekilen
    if (c?.birak) {
      const kalan = c.hedef - c.mm
      const d = (Math.abs(c.hedef) / CEKME.sure) * h
      c.mm = Math.abs(kalan) <= d ? c.hedef : c.mm + Math.sign(kalan) * d
      this.tepe[c.model] = { x: c.mm, v: 0 }
      if (c.mm === c.hedef) this.birak()
    }
    if (this.fren > 0) {
      // Modeller elle tutulur gibi yavaşça durur; sonra tabla baştan çalışır
      this.fren -= h
      const k = Math.exp(-h * 9)
      this.tabla *= k
      for (const t of Object.values(this.tepe)) {
        t.x *= k
        t.v = 0
      }
      if (this.fren <= 0) this.durdur()
      return
    }
    const yon = this.acik ? 1 : -3
    const a = [this.tabla, this.hiz] as const
    const o = this.tablaYeri(h / 2, yon)
    const b = this.tablaYeri(h, yon)
    for (const id of this.modeller) {
      if (this.cekilen?.model === id) continue
      const m = MODELLER[id]
      const t = this.tepe[id]!
      const eski = t.x
      // Dördüncü dereceden Runge-Kutta adımı
      const v1 = t.v, a1 = ivme(m, t.x, v1, ...a)
      const v2 = t.v + (a1 * h) / 2, a2 = ivme(m, t.x + (v1 * h) / 2, v2, ...o)
      const v3 = t.v + (a2 * h) / 2, a3 = ivme(m, t.x + (v2 * h) / 2, v3, ...o)
      const v4 = t.v + a3 * h, a4 = ivme(m, t.x + v3 * h, v4, ...b)
      t.x += (h / 6) * (v1 + 2 * v2 + 2 * v3 + v4)
      t.v += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4)
      const s = this.sayac
      if (s?.model === id && !s.bitti) {
        s.t += h
        // Her titreşimde tepe, denge konumundan çekildiği yönün tersine bir kez geçer
        if (eski * s.cekme > 0 && t.x * s.cekme <= 0) s.n++
        if (s.t >= SAYMA - 1e-9) s.bitti = true
      }
    }
    ;[this.tabla, this.hiz] = b
    this.guc = Math.max(0, Math.min(1, this.guc + (yon * h) / RAMPA))
    this.faz = this.guc > 0 ? (this.faz + 2 * Math.PI * this.frekans * h) % (2 * Math.PI) : 0
    if (this.guc === 0) this.tabla = this.hiz = 0
  }
}
