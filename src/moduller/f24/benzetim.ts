import {
  MIKNATIS, aki, akiOrani, donen, hareketGerilimi, ledIsigi, ortalamaGerilim, tepe, trafo, yol,
  type Alan, type Durus, type Hiz, type MiknatisId, type Sarim2, type Sure, type Yuzey,
} from './fizik'

export type Duzenek = 'alan' | 'bobin' | 'uretec' | 'trafo'
export type Hareketli = 'miknatis' | 'bobin'
/** Grafiğe giren bir an: süre (s), tek sarımdan geçen akı (mWb), gerilim (V) */
export type Ornek = { t: number; aki: number; gerilim: number }
export interface OlcumSonucu {
  olay: 'gir' | 'dur' | 'cik' | 'bobin'
  sarim: 300 | 600
  miknatis: MiknatisId
  sure: Sure
  gerilim: number
}

/** Parçaların değişme süresi (s) */
export const GECIS = 0.9
/** Yavaş çekimde bir tur bu kadar sürer (s) */
export const YAVAS_TUR = 12
/** Hareketten önce ve sonra grafikte görünen durgun süre (s) */
const PAY = 0.1
const ADIM = 1 / 480
/** İbrenin en uca vardığı gerilim. Kadran sayısızdır; küçük gerilimlerde de kıpırdasın diye karekök ölçeklidir. */
const IBRE_TAM = 6
/** Beklet: durgun mıknatısla ölçüm süresi (s) */
const BEKLEME = 0.8

/** Düzeneğin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  duzenek: Duzenek
  /** 0: parça yeni değişti, 1: yerine oturdu */
  gecis = 1
  cizgiler = false
  yakin = false
  altBosluk = 0

  // Görev 1
  alan: Alan = 0.05
  yuzey: Yuzey = 50
  durus: Durus = 0
  /** Çerçevenin o andaki açısı (derece); Görev 1'de duruşa doğru, Görev 4'te sürekli döner */
  aci = 0

  // Görev 2 ve 3
  sarim: 300 | 600 = 600
  miknatis: MiknatisId = 'guclu'
  sure: Sure = 0.1
  /** Öbür mıknatıs da masada mı? (Görev 3) */
  ikiMiknatis = false
  hareketEden: Hareketli = 'miknatis'
  /** Yolun ne kadarı alındı: 0 dışarıda, 1 tam içeride */
  konum = 0
  iz: Ornek[] = []
  sonuc: OlcumSonucu | null = null
  private hareket: { yon: 1 | -1 | 0; t: number } | null = null
  /** Elle sürükleme sırasında: hedef konum */
  private el: number | null = null

  // Görev 4
  cerceveSarim: 100 | 200 = 200
  hiz: Hiz = 1
  donus: 'dur' | 'yavas' | 'gercek' = 'dur'
  /** Yavaş çekimde kalan yol (derece) */
  private kalan = 0

  // Görev 5
  sarim2: Sarim2 = 300
  kaynak: 'ac' | 'dc' = 'ac'
  acik = false
  /** Doğru akıma geçildiğinde ikinci göstergedeki kısa kıpırdama; yalnızca gösterilir, hesaplanmaz */
  kipirti = 0
  /** Transformatör göstergelerinin ibresi (V) */
  ibre1 = 0
  ibre2 = 0

  gerilim = 0
  /** Voltmetrenin ibresi: -1 en sol, 1 en sağ */
  ibre = 0

  constructor(duzenek: Duzenek) {
    this.duzenek = duzenek
  }

  /** Bir parça değişir: eskisi kalkar, yenisi iner */
  degistir(d: Partial<Pick<Benzetim, 'alan' | 'yuzey' | 'sarim' | 'miknatis' | 'cerceveSarim' | 'sarim2'>>) {
    if (Object.entries(d).every(([k, x]) => this[k as keyof typeof d] === x)) return
    Object.assign(this, d)
    this.gecis = 0
    if (this.duzenek === 'bobin') this.disariAl()
    if (this.duzenek === 'uretec') this.dur()
  }
  disariAl() {
    this.konum = this.gerilim = 0
    this.hareket = this.el = this.sonuc = null
    this.iz = []
  }

  get icerde() {
    return this.konum === 1 && !this.hareket
  }
  /** Mıknatısı sokar veya çıkarır; "bobin" verilirse mıknatıs durur, bobin ona gider */
  sok(eden: Hareketli = 'miknatis') {
    if (this.konum > 0 || this.gecis < 1) this.disariAl()
    this.hareketEden = eden
    this.basla(1)
  }
  cikar() {
    if (this.icerde) this.basla(-1)
  }
  beklet() {
    if (this.icerde) this.basla(0)
  }
  private basla(yon: 1 | -1 | 0) {
    this.el = this.sonuc = null
    this.iz = []
    this.hareket = { yon, t: -PAY }
  }
  /** Elle sürükleme: ibre kıpırdar, tabloya değer girmez */
  surukle(konum: number | null) {
    if (konum !== null && this.el === null) {
      this.hareket = this.sonuc = null
      this.iz = []
    }
    this.el = konum === null ? null : Math.min(1, Math.max(0, konum))
    if (konum === null) this.gerilim = 0
  }

  dondur(kip: 'dur' | 'yavas' | 'gercek') {
    if (kip === 'yavas') {
      this.aci = 0
      this.kalan = 360
    }
    this.donus = kip
  }
  /** Çerçeve alana dik duruşa döner */
  dur() {
    this.donus = 'dur'
    this.aci = this.kalan = 0
  }

  guc(d: { kaynak?: 'ac' | 'dc'; acik?: boolean }) {
    const once = this.dogruAkimVar
    Object.assign(this, d)
    if (this.dogruAkimVar && !once) this.kipirti = 1
  }
  private get dogruAkimVar() {
    return this.acik && this.kaynak === 'dc'
  }
  /** Kaynak açık ve bobin yerindeyken okunan değerler */
  get trafo() {
    return this.acik && this.gecis >= 1 ? trafo(this.sarim2, this.kaynak) : null
  }

  /** Çerçeveden veya tek sarımdan geçen akı (mWb) */
  get aki() {
    if (this.duzenek === 'alan') return aki(this.alan, this.yuzey, this.aci)
    if (this.duzenek === 'uretec') return donen(this.aci, this.cerceveSarim, this.hiz).aki
    return this.duzenek === 'bobin' ? MIKNATIS[this.miknatis] * akiOrani(this.konum) : 0
  }
  /** LED'lerin ışığı: A artı gerilimde, B eksi gerilimde yanar. Gerçek hızda ortalama gibi sabit durur, yanıp sönmez. */
  get ledler(): { a: number; b: number } {
    if (this.duzenek !== 'uretec' || this.donus === 'dur') return { a: 0, b: 0 }
    if (this.donus === 'gercek') {
      const x = ledIsigi(tepe(this.cerceveSarim, this.hiz))
      return { a: x, b: x }
    }
    return { a: ledIsigi(this.gerilim), b: ledIsigi(-this.gerilim) }
  }

  get hareketli() {
    const t = this.trafo
    return (
      this.gecis < 1 || this.hareket !== null || this.el !== null || this.donus !== 'dur' || this.kipirti > 0 ||
      (this.duzenek === 'alan' && this.aci !== this.durus) ||
      Math.abs(this.ibre - this.ibreHedef) > 0.004 ||
      (this.duzenek === 'trafo' && (Math.abs(this.ibre1 - (t?.volt1 ?? 0)) > 0.03 || Math.abs(this.ibre2 - (t?.volt2 ?? 0)) > 0.03))
    )
  }
  private get ibreHedef() {
    return Math.sign(this.gerilim) * Math.sqrt(Math.min(1, Math.abs(this.gerilim) / IBRE_TAM))
  }

  ilerle(dt: number) {
    if (this.gecis < 1) this.gecis = Math.min(1, this.gecis + dt / GECIS)
    // Adım sayısı sınırlıdır: yavaş cihazda ölçüm atlanmaz, yalnızca geç biter
    const n = Math.max(1, Math.min(480, Math.round(dt / ADIM)))
    for (let i = 0; i < n; i++) this.adim(dt / n)
  }

  private adim(dt: number) {
    if (this.duzenek === 'alan') {
      const f = this.durus - this.aci
      const h = Math.min(130, 12 + Math.abs(f) * 5) * dt
      this.aci = Math.abs(f) <= h ? this.durus : this.aci + Math.sign(f) * h
      return
    }
    if (this.duzenek === 'bobin' && this.gecis >= 1) this.bobinAdim(dt)
    if (this.duzenek === 'uretec') this.donusAdim(dt)
    if (this.duzenek === 'trafo') this.trafoAdim(dt)
    // İbre hızlı kalkar, yavaş döner; kısa süren gerilim de gözle görülür
    const h = this.ibreHedef
    const kalkis = Math.abs(h) > Math.abs(this.ibre) || h * this.ibre < 0
    this.ibre += (h - this.ibre) * Math.min(1, dt / (kalkis ? 0.018 : 0.22))
    if (h === 0 && Math.abs(this.ibre) < 0.003) this.ibre = 0
  }

  private bobinAdim(dt: number) {
    if (this.el !== null) {
      const eski = this.konum
      this.konum += (this.el - this.konum) * Math.min(1, dt / 0.04)
      if (Math.abs(this.el - this.konum) < 1e-4) this.konum = this.el
      this.gerilim = hareketGerilimi(this.sarim, this.miknatis, (eski + this.konum) / 2, (this.konum - eski) / dt)
      return
    }
    const h = this.hareket
    if (!h) return
    h.t += dt
    const sure = h.yon ? this.sure : BEKLEME - 2 * PAY
    if (h.yon) {
      const { k, hiz } = yol(h.t / sure)
      this.konum = h.yon > 0 ? k : 1 - k
      this.gerilim = h.yon * hareketGerilimi(this.sarim, this.miknatis, this.konum, hiz / sure)
    } else this.gerilim = 0
    this.iz.push({ t: h.t, aki: this.aki, gerilim: this.gerilim })
    if (h.t < sure + PAY) return
    this.hareket = null
    this.gerilim = 0
    this.konum = h.yon < 0 ? 0 : 1
    this.sonuc = {
      olay: h.yon === 0 ? 'dur' : h.yon < 0 ? 'cik' : this.hareketEden === 'bobin' ? 'bobin' : 'gir',
      sarim: this.sarim,
      miknatis: this.miknatis,
      sure: this.sure,
      gerilim: ortalamaGerilim(this.sarim, h.yon * MIKNATIS[this.miknatis], this.sure) || 0,
    }
  }

  private donusAdim(dt: number) {
    if (this.donus === 'yavas') {
      const a = Math.min(this.kalan, (360 / YAVAS_TUR) * dt)
      this.kalan -= a
      this.aci += a
      if (this.kalan <= 1e-9) this.dur()
    } else if (this.donus === 'gercek') this.aci = (this.aci + 360 * this.hiz * dt) % 360
    this.gerilim = this.donus === 'dur' ? 0 : donen(this.aci, this.cerceveSarim, this.hiz).gerilim
  }

  private trafoAdim(dt: number) {
    this.kipirti = Math.max(0, this.kipirti - dt / 0.7)
    const t = this.trafo
    this.ibre1 += ((t?.volt1 ?? 0) - this.ibre1) * Math.min(1, dt / 0.12)
    this.ibre2 += ((t?.volt2 ?? 0) + (this.kipirti > 0.6 ? 5 : 0) - this.ibre2) * Math.min(1, dt / 0.12)
  }
}
