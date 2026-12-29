import { BEHER_KESIT, BEHER, CISIMLER, SIVILAR, batanHacim, boyu, dinamometre, duzey, hacim, kesit, type Bicim, type CisimId, type SiviId } from './fizik'

/** masada: rafta bekliyor · elde: sürükleniyor · terazide · serbest: suya bırakıldı · asili: dinamometreye bağlı */
export type Yer = 'masada' | 'elde' | 'terazide' | 'serbest' | 'asili'
export type Duzenek = 'birak' | 'olc'
export const BASLANGIC_ML: Record<Duzenek, number> = { birak: 700, olc: BEHER.tasmaMl }

/** Asılı cismin üst yüzü en çok bu derinliğe iner; tabana değmez. */
export const EN_DERIN = 8
/** Asılı cismin havadaki yüksekliği: alt yüzü kabın ağzının biraz üstünde */
export const HAVADA = BEHER.boy - BEHER.taban + 0.6
const TASMA = BEHER.tasmaMl / BEHER_KESIT
export const ORNEK_ML = 100
const ADIM = 1 / 480
/** Yer çekimi ivmesi: 10 m/s² = 1000 cm/s² */
const CM_G = 1000

/**
 * Deney düzeneğinin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir.
 * y: cismin en alt noktasının kabın iç tabanından yüksekliği (cm), v: düşey hızı (cm/s, yukarı +).
 */
export class Benzetim {
  duzenek: Duzenek
  sivi: SiviId = 'su'
  cisim: CisimId
  yer: Yer = 'masada'
  kutle: number
  y = HAVADA
  v = 0
  /** Asılı cismin gideceği yükseklik */
  hedef = HAVADA
  siviMl: number
  havadaMl = 0
  toplananMl = 0
  /** Taşma borusundaki anlık akış (mL/s) */
  akis = 0
  gosterge: number
  /** Sürüklenen cismin ortasının sahnedeki yeri (cm) */
  elX = 0
  elY = 0
  /** Terazide 100 cm³ su var mı? (Görev 2'deki karşılaştırma) */
  ornekSu = false
  /** Alt ve üst yüze etki eden kuvvet okları görünsün mü? */
  oklar = false
  /** Yüzeydeki dalganın büyüklüğü (cm) */
  dalga = 0
  zaman = 0
  private artan = 0

  constructor(duzenek: Duzenek, cisim: CisimId) {
    this.duzenek = duzenek
    this.cisim = cisim
    this.kutle = CISIMLER[cisim].kutle
    this.siviMl = BASLANGIC_ML[duzenek]
    this.gosterge = 0
    this.yeniDeneme({})
  }

  get bicim(): Bicim {
    return CISIMLER[this.cisim].bicim
  }
  get yogunluk() {
    return SIVILAR[this.sivi].yogunluk
  }
  get suda() {
    return this.yer === 'serbest' || this.yer === 'asili'
  }
  get duzey() {
    return duzey(this.siviMl, this.suda ? this.bicim : null, this.y)
  }
  get duzeyMl() {
    return this.duzey * BEHER_KESIT
  }
  get batan() {
    return this.suda ? batanHacim(this.bicim, this.duzey - this.y) : 0
  }
  /** Terazi boş kapla sıfırlandığı için yalnızca toplanan sıvının kütlesini gösterir */
  get terazi() {
    if (this.ornekSu) return ORNEK_ML * this.yogunluk
    return this.duzenek === 'olc' ? this.toplananMl * this.yogunluk : this.yer === 'terazide' ? this.kutle : 0
  }
  get kuvvet() {
    return this.yer === 'asili' ? dinamometre(this.kutle, this.batan, this.yogunluk) : 0
  }
  /** Cismin üst yüzünün sıvı yüzeyinden derinliği; dışarıdaysa eksi */
  get derinlik() {
    return this.duzey - this.y - boyu(this.bicim)
  }

  /** Kap yeniden dolar, toplama kabı boşalır, terazi sıfırlanır. */
  yeniDeneme(d: { duzenek?: Duzenek; cisim?: CisimId; sivi?: SiviId; kutle?: number }) {
    this.duzenek = d.duzenek ?? this.duzenek
    this.sivi = d.sivi ?? this.sivi
    if (d.cisim) this.cisim = d.cisim
    this.kutle = d.kutle ?? (d.cisim ? CISIMLER[d.cisim].kutle : this.kutle)
    this.siviMl = BASLANGIC_ML[this.duzenek]
    this.toplananMl = this.havadaMl = this.akis = this.v = 0
    this.y = this.hedef = HAVADA
    this.yer = this.duzenek === 'olc' ? 'asili' : 'masada'
    this.ornekSu = this.oklar = false
    this.gosterge = this.kuvvet
  }

  /** Cisim elle alınır; sudan çıkınca düzey eski yerine iner. */
  al(x: number, y: number) {
    this.yer = 'elde'
    this.v = 0
    this.elX = x
    this.elY = y
  }

  masayaKoy() {
    this.yer = 'masada'
    this.v = 0
  }

  /** 100 cm³ suyu tartar; cisim masaya döner. */
  suTart() {
    this.masayaKoy()
    this.ornekSu = true
  }

  tart() {
    this.ornekSu = false
    this.yer = 'terazide'
    this.v = 0
  }

  /** Cisim elle suya konup durgun bırakılır: alt noktası yüzeyde veya verilen derinlikte. */
  birak(altDerinlik = 0) {
    this.ornekSu = false
    this.yer = 'serbest'
    this.v = 0
    const L = this.siviMl / BEHER_KESIT
    this.y = Math.max(0, L - altDerinlik)
    if (altDerinlik > 0) this.y = Math.max(0, duzey(this.siviMl, this.bicim, this.y) - altDerinlik)
    this.dalga = Math.max(this.dalga, 0.05)
  }

  /** Asılı cismi üst yüzü verilen derinliğe gelecek biçimde indirir (kap taşma düzeyinde doludur). */
  derinligeIndir(ustDerinlik: number) {
    this.hedef = Math.min(HAVADA, TASMA - Math.min(ustDerinlik, EN_DERIN) - boyu(this.bicim))
  }

  get hareketli() {
    return (
      (this.yer === 'asili' && (Math.abs(this.hedef - this.y) > 1e-4 || Math.abs(this.gosterge - this.kuvvet) > 5e-4)) ||
      (this.yer === 'serbest' && !this.dengede) ||
      this.havadaMl > 0 ||
      this.akis > 0 ||
      this.duzey > TASMA + 1e-6 ||
      this.dalga > 0.002
    )
  }
  private get dengede() {
    if (Math.abs(this.v) > 0.02) return false
    const net = this.kutle - this.batan * this.yogunluk
    return Math.abs(net) < 0.02 || (net > 0 && this.y <= 0)
  }

  ilerle(dt: number) {
    this.artan = Math.min(this.artan + dt, 0.1)
    while (this.artan >= ADIM) {
      this.adim(ADIM)
      this.artan -= ADIM
    }
  }

  private adim(dt: number) {
    this.zaman += dt
    if (this.yer === 'asili') this.asiliAdim(dt)
    if (this.yer === 'serbest') this.serbestAdim(dt)
    this.tasmaAdim(dt)
    this.gosterge += (this.kuvvet - this.gosterge) * Math.min(1, dt / 0.09)
    const suyaGiren = this.batan > 0 && this.batan < hacim(this.bicim) - 1e-6
    if (suyaGiren) this.dalga = Math.max(this.dalga, Math.min(0.09, Math.abs(this.v) * 0.008))
    this.dalga *= Math.exp(-dt / 0.7)
  }

  /** Bağlama parçası yavaş kalkar ve yavaş durur; suda daha yavaştır */
  private asiliAdim(dt: number) {
    const enHizli = this.batan > 0 ? 3 : 9
    const istenen = Math.max(-enHizli, Math.min(enHizli, (this.hedef - this.y) * 5))
    this.v += (istenen - this.v) * Math.min(1, dt / 0.08)
    this.y += this.v * dt
    if (Math.abs(this.hedef - this.y) < 0.002 && Math.abs(this.v) < 0.05) {
      this.y = this.hedef
      this.v = 0
    }
  }

  /** Ağırlık, kaldırma kuvveti ve sıvının direnci (g·cm/s² ile). Direnç yüzeydeki salınımı söndürür. */
  private serbestAdim(dt: number) {
    const b = this.bicim
    const ro = this.yogunluk
    const batan = this.batan
    const g = CM_G
    const alan = b.tur === 'prizma' ? b.en * b.derinlik : kesit(b.yaricap)
    const oran = batan / hacim(b)
    const suruklenen = this.kutle + 0.5 * ro * batan // cisimle birlikte hareket eden sıvı
    const hizli = 0.5 * ro * 1.0 * alan * Math.abs(this.v)
    const yavas = 0.5 * Math.sqrt(ro * g * alan * suruklenen)
    const surtunme = oran * (hizli + (oran < 0.999 ? yavas : 0.4 * yavas))
    const net = (batan * ro - this.kutle) * g
    this.v = (this.v + (net / suruklenen) * dt) / (1 + (surtunme / suruklenen) * dt)
    this.y += this.v * dt
    if (this.y < 0) {
      this.y = 0
      this.v = 0
    }
  }

  /** Taşma borusunun üstünde kalan sıvı akar, kısa bir düşüşten sonra toplama kabına ulaşır. */
  private tasmaAdim(dt: number) {
    this.akis = 0
    if (this.duzenek === 'olc') {
      const fazla = Math.min(this.siviMl, this.duzey * BEHER_KESIT - BEHER.tasmaMl)
      if (fazla > 1e-9) {
        // Cisim yüzeydeyken fazla hacmin bir bölümünü kendisi kaplar; küçük adımlarla akıtmak yeterlidir
        const akan = Math.min(fazla, Math.max(fazla / 0.35, 3) * dt)
        this.siviMl -= akan
        this.havadaMl += akan
        this.akis = akan / dt
      }
    }
    if (this.havadaMl > 0) {
      const dusen = Math.min(this.havadaMl, Math.max(this.havadaMl / 0.18, 3) * dt)
      this.havadaMl -= dusen
      this.toplananMl += dusen
      if (this.havadaMl < 1e-9) this.havadaMl = 0
    }
  }
}

