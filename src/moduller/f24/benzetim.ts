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
/** Yeni ölçümden önce parçanın başlangıç yerine dönmesi (s, bütün yol) */
const GERI = 0.45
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
  /** geri: ölçüm başlamadan önce parça başlangıç yerine dönüyor */
  private hareket: { yon: 1 | -1 | 0; t: number; eden: Hareketli; geri: boolean } | null = null
  /** Elle sürükleme sırasında: hedef konum ve sürüklemenin başladığı uç */
  private el: number | null = null
  private elBas = 0

  // Görev 4
  cerceveSarim: 100 | 200 = 200
  hiz: Hiz = 1
  /** bekle: yavaş çekim bir konumda donduruldu; değerler o anındır */
  donus: 'dur' | 'yavas' | 'gercek' | 'bekle' = 'dur'
  /** Yavaş çekimde okunan işaretli konumlar (derece) */
  gecilen: number[] = []
  /** Gerçek hızda ne kadar döndü (s) */
  gercekSure = 0
  /** Yavaş çekimde kalan yol (derece) */
  private kalan = 0
  private sonra: 'dur' | 'bekle' = 'dur'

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

  /** Görevin başlangıç durumu; ayarlar ve görüntü seçimleri dışında her şey sıfırlanır */
  hazirla(duzenek: Duzenek, d: Partial<Benzetim> = {}) {
    const { yakin, cizgiler, altBosluk } = this
    Object.assign(this, new Benzetim(duzenek), { yakin, cizgiler, altBosluk }, d)
  }

  /** Bir parça değişir: eskisi kalkar, yenisi iner */
  degistir(d: Partial<Pick<Benzetim, 'alan' | 'yuzey' | 'sarim' | 'miknatis' | 'cerceveSarim' | 'sarim2'>>) {
    if (Object.entries(d).every(([k, x]) => this[k as keyof typeof d] === x)) return
    Object.assign(this, d)
    if (this.duzenek === 'uretec') return this.dur()
    this.gecis = 0
    if (this.duzenek === 'bobin') {
      this.hareket = this.el = this.sonuc = null
      this.iz = []
    }
  }

  get icerde() {
    return this.konum === 1 && !this.hareket && this.hareketEden === 'miknatis'
  }
  /** Elle sürüklenip yolda bırakıldı */
  get yarida() {
    return this.konum > 0 && this.konum < 1 && !this.hareket && this.el === null && this.gecis >= 1
  }
  get suruklenebilir() {
    return this.duzenek === 'bobin' && !this.hareket && this.gecis >= 1 && (this.konum === 0 || this.hareketEden === 'miknatis')
  }
  /** Mıknatısı sokar; "bobin" verilirse mıknatıs durur, bobin ona gider. İçerideyse önce dışarı alınır. */
  sok(eden: Hareketli = 'miknatis') {
    this.basla(1, eden, this.konum > 0)
  }
  cikar() {
    if (this.icerde) this.basla(-1)
  }
  beklet() {
    if (this.icerde) this.basla(0)
  }
  private basla(yon: 1 | -1 | 0, eden: Hareketli = 'miknatis', geri = false) {
    this.el = this.sonuc = null
    this.iz = []
    this.hareket = { yon, t: -PAY, eden, geri }
    if (!geri) this.hareketEden = eden
  }
  /** Elle sürükleme: ibre kıpırdar, tabloya değer girmez */
  surukle(konum: number) {
    if (this.el === null) {
      if (!this.suruklenebilir) return
      this.elBas = this.konum
      this.hareketEden = 'miknatis'
      this.sonuc = null
      this.iz = []
    }
    this.el = Math.min(1, Math.max(0, konum))
  }
  /** Parmak kalkınca: yol tamamlandıysa ölçüm seçilen sürede baştan yapılır, tamamlanmadıysa mıknatıs yolda kalır */
  birak() {
    if (this.el === null) return
    this.konum = this.el
    this.el = null
    this.gerilim = 0
    if (this.konum > 0.85 && this.elBas < 0.5) this.basla(1, 'miknatis', true)
    else if (this.konum < 0.15 && this.elBas === 1) this.basla(-1, 'miknatis', true)
    else if (this.konum < 0.04) this.konum = 0
    else if (this.konum > 0.96) this.konum = 1
  }

  dondur(kip: 'yavas' | 'gercek') {
    this.gecilen = []
    this.gercekSure = 0
    this.aci = 0
    this.donus = kip
    if (kip === 'gercek') return
    this.gecilen.push(0)
    this.kalan = 360
    this.sonra = 'dur'
  }
  /** Yavaş çekimde işaretli konuma kadar döner ve görüntü orada durur */
  konumaGit(derece: number) {
    if (this.donus === 'gercek') this.aci = 0
    this.gecilen = []
    this.kalan = (derece - this.aci + 360) % 360
    this.sonra = 'bekle'
    this.donus = this.kalan ? 'yavas' : 'bekle'
    if (!this.kalan) this.gecilen.push(derece)
    this.gerilim = donen(this.aci, this.cerceveSarim, this.hiz).gerilim
  }
  hizSec(hiz: Hiz) {
    this.hiz = hiz
    this.gercekSure = 0
    if (this.donus === 'bekle') this.gerilim = donen(this.aci, this.cerceveSarim, hiz).gerilim
  }
  /** Çerçeve alana dik duruşa döner */
  dur() {
    this.donus = 'dur'
    this.aci = this.kalan = this.gerilim = 0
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
      this.gecis < 1 || this.hareket !== null || this.el !== null || this.donus === 'yavas' || this.donus === 'gercek' || this.kipirti > 0 ||
      (this.duzenek === 'alan' && this.aci !== this.durus) ||
      Math.abs(this.ibre - this.ibreHedef) > 0.004 ||
      (this.duzenek === 'trafo' && (Math.abs(this.ibre1 - (t?.volt1 ?? 0)) > 0.03 || Math.abs(this.ibre2 - (t?.volt2 ?? 0)) > 0.03))
    )
  }
  private get ibreHedef() {
    return Math.sign(this.gerilim) * Math.sqrt(Math.min(1, Math.abs(this.gerilim) / IBRE_TAM))
  }

  ilerle(dt: number) {
    if (this.gecis < 1) {
      // Bobin veya mıknatıs değişmeden önce mıknatıs dışarı alınır
      if (this.konum > 0) this.konum = Math.max(0, this.konum - dt / 0.25)
      else this.gecis = Math.min(1, this.gecis + dt / GECIS)
      if (this.gecis === 1 && this.dogruAkimVar) this.kipirti = 1
    }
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
    if (h.geri) {
      // Çıkarma ölçümünden önce içeri, sokma ölçümünden önce dışarı döner
      const bas = h.yon < 0 ? 1 : 0
      const eski = this.konum
      const f = bas - eski
      this.konum = Math.abs(f) <= dt / GERI ? bas : eski + (Math.sign(f) * dt) / GERI
      this.gerilim = hareketGerilimi(this.sarim, this.miknatis, (eski + this.konum) / 2, (this.konum - eski) / dt)
      if (this.konum === bas) {
        h.geri = false
        this.gerilim = 0
        this.hareketEden = h.eden
      }
      return
    }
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
      const eski = this.aci
      const a = Math.min(this.kalan, (360 / YAVAS_TUR) * dt)
      this.kalan -= a
      if (this.kalan < 1e-6) this.kalan = 0
      this.aci = eski + a
      for (const k of [90, 180, 270]) if (eski < k - 1e-6 && this.aci >= k - 1e-6) this.gecilen.push(k)
      if (!this.kalan) {
        if (this.sonra === 'dur') return this.dur()
        this.donus = 'bekle'
        this.aci = Math.round(this.aci) % 360
        if (!this.aci) this.gecilen.push(0)
      } else if (this.aci >= 360) this.aci -= 360
    } else if (this.donus === 'gercek') {
      this.aci = (this.aci + 360 * this.hiz * dt) % 360
      this.gercekSure += dt
    }
    this.gerilim = this.donus === 'dur' ? 0 : donen(this.aci, this.cerceveSarim, this.hiz).gerilim
  }

  private trafoAdim(dt: number) {
    this.kipirti = Math.max(0, this.kipirti - dt / 0.7)
    const t = this.trafo
    this.ibre1 += ((t?.volt1 ?? 0) - this.ibre1) * Math.min(1, dt / 0.12)
    this.ibre2 += ((t?.volt2 ?? 0) + (this.kipirti > 0.6 ? 5 : 0) - this.ibre2) * Math.min(1, dt / 0.12)
  }
}
