import type { Ayar } from './baslangic'
import { BASLA } from './baslangic'
import { ISIKLAR, akim, gerilimSinirla, kinetik, type Parlaklik } from './fizik'

/** Fotonun mercekten metale, elektronun metalden toplayıcı uca aldığı yol (cm); sahnedeki yerleşimle aynıdır */
export const YOL = { foton: 14, elektron: 5.6 }
/** Tüpün değişme süresi ve "1 saat beklet" gösteriminin süresi (s) */
export const GECIS = 1.1
export const BEKLEME = 3
/** Modelde parlaklık 1 iken saniyede gönderilen foton. Eşik aşılıyorsa her iki fotondan biri elektron söker. */
export const FOTON_SANIYE = 1.8
const FOTON_HIZ = 10
/** 1 eV'luk elektronun ekrandaki hızı (cm/s) */
const ELEKTRON_HIZ = 3.6
/** Çok yavaş elektronlar ekranda takılı kalmasın diye en küçük enerji (eV) */
const EN_YAVAS = 0.05
const ADIM = 1 / 60
/** "Sıfır noktasını ara": her adımın büyüklüğü (V) ve süresi (s) */
const ARAMA = { adim: 0.1, sure: 0.3 }

export interface Foton {
  /** Mercekten uzaklık (cm) ve demetin içindeki yeri (-1..1) */
  s: number
  y: number
  z: number
}
export interface Elektron {
  /** Metalden uzaklık (cm) ve hız (cm/s); eksi hız metale geri dönüştür */
  d: number
  v: number
  y: number
  z: number
}

/** Düzeneğin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim implements Ayar {
  metal = BASLA.g1.metal
  gizli = false
  isik = BASLA.g1.isik
  parlaklik = BASLA.g1.parlaklik
  acik = false
  gerilim = 0

  /** 0: tüp yeni değişti, 1: yerine oturdu */
  gecis = 1
  /** "1 saat beklet" sürerken 0-1, yoksa null */
  bekleme: number | null = null
  /** Bir saatin tamamı geçtiyse hangi parlaklıkta beklendiği; ayar değişince silinir */
  beklendi: Parlaklik | null = null
  /** Yardım, gerilimi adım adım eksiye alıyor */
  araniyor = false
  private aramaSaati = 0
  /** Tanecikler hareket ediyor mu? Durunca görüntü o andaki hâliyle kalır. */
  oynuyor = true
  yakin = false
  altBosluk = 0

  fotonlar: Foton[] = []
  elektronlar: Elektron[] = []
  /** Karşı uca ulaşan elektron sayısı (testler için) */
  ulasan = 0
  private birikim = 0
  private sira = 0

  /** Görevin başlangıç durumu; görüntü seçimleri dışında her şey sıfırlanır */
  hazirla(a: Ayar) {
    const { oynuyor, yakin, altBosluk } = this
    Object.assign(this, new Benzetim(), { oynuyor, yakin, altBosluk }, a)
    this.tazele()
  }
  /** Tüp değişir: eskisi kalkar, yenisi iner; gerilim 0 V'a döner */
  metalSec(metal: Ayar['metal']) {
    if (metal === this.metal) return
    this.metal = metal
    this.kes()
    this.gerilim = this.gecis = 0
    this.bosalt()
  }
  /** Işığın rengi değişir; gerilim 0 V'a döner */
  isikSec(isik: Ayar['isik']) {
    if (isik === this.isik) return
    this.isik = isik
    this.kes()
    this.gerilim = 0
    this.bosalt()
    this.tazele()
  }
  degistir(a: Partial<Pick<Ayar, 'parlaklik' | 'acik' | 'gerilim'>>) {
    this.kes()
    this.ayarla(a)
  }
  private ayarla(a: Partial<Ayar>) {
    Object.assign(this, a)
    this.gerilim = gerilimSinirla(this.gerilim)
    if (!this.oynuyor) this.bosalt()
    this.tazele()
  }
  /** Süren bekletme ve arama, öğrenci bir ayara dokununca kesilir */
  private kes() {
    this.bekleme = this.beklendi = null
    this.araniyor = false
  }
  beklet() {
    if (!this.hazir) return
    this.kes()
    this.bekleme = 0
  }
  /** Gerilimi 0,10 V'luk adımlarla eksiye alır ve akım sıfırlanmadan önceki adımda durur; son adımı öğrenci yapar */
  ara() {
    if (this.akim === 0 && this.gerilim >= 0) return
    this.kes()
    if (this.gerilim > 0 || this.akim === 0) this.ayarla({ gerilim: 0 })
    this.araniyor = true
    this.aramaSaati = 0
  }
  private aramaAdimi(dt: number) {
    this.aramaSaati += dt
    if (this.aramaSaati < ARAMA.sure) return
    this.aramaSaati = 0
    const sonraki = gerilimSinirla(Math.ceil((this.gerilim - ARAMA.adim) * 10 - 1e-6) / 10)
    if (akim(this.metal, this.isik, this.parlaklik, sonraki) > 0) this.ayarla({ gerilim: sonraki })
    else this.araniyor = false
  }
  oynat(oynuyor: boolean) {
    this.oynuyor = oynuyor
    this.tazele()
  }

  /** Işık açık ve tüp yerinde: göstergeler okunabilir */
  get hazir() {
    return this.acik && this.gecis >= 1
  }
  /** Ampermetrenin okuduğu akım (nA) */
  get akim() {
    return this.hazir ? akim(this.metal, this.isik, this.parlaklik, this.gerilim) : 0
  }
  /** Göstergeleri değiştiren bir iş sürüyor mu? */
  get kosuyor() {
    return this.gecis < 1 || this.bekleme !== null || this.araniyor
  }
  get hareketli() {
    return this.kosuyor || (this.oynuyor && (this.acik || this.fotonlar.length + this.elektronlar.length > 0))
  }

  ilerle(dt: number) {
    if (this.gecis < 1) {
      this.gecis = Math.min(1, this.gecis + dt / GECIS)
      if (this.gecis === 1) this.tazele()
      return
    }
    if (this.bekleme !== null) {
      this.bekleme += dt / BEKLEME
      if (this.bekleme >= 1) {
        this.bekleme = null
        this.beklendi = this.parlaklik
      }
    }
    if (this.araniyor) this.aramaAdimi(dt)
    if (this.oynuyor) this.akit(dt)
  }

  private bosalt() {
    this.fotonlar = []
    this.elektronlar = []
    this.birikim = this.sira = 0
  }
  /** Animasyon durdurulmuşken ayar değişirse, görüntü yeni ayarın yerleşmiş hâline geçer */
  private tazele() {
    if (this.oynuyor || this.gecis < 1 || this.fotonlar.length + this.elektronlar.length) return
    this.akit(12)
  }
  private akit(sure: number) {
    const n = Math.max(1, Math.round(sure / ADIM))
    for (let i = 0; i < n; i++) this.adim(sure / n)
  }

  private adim(dt: number) {
    if (this.acik) {
      this.birikim += FOTON_SANIYE * this.parlaklik * dt
      while (this.birikim >= 1) {
        this.birikim--
        // Demetin içine eşit dağılan yerler
        const n = this.sira++
        const r = Math.sqrt(((n * 0.7548777) % 1) * 0.92)
        const a = n * 2.399963
        this.fotonlar.push({ s: 0, y: r * Math.sin(a), z: r * Math.cos(a) })
      }
    }
    const enCok = kinetik(this.metal, this.isik)
    this.fotonlar = this.fotonlar.filter((f) => {
      f.s += FOTON_HIZ * dt
      if (f.s < YOL.foton) return true
      const n = this.carpan++
      // Kinetik enerjiler 0 ile en büyük değer arasında eşit dağılır; akımın eksi gerilimde düzgün azalması bundandır
      if (enCok !== null && n % 2 === 0) this.elektronlar.push({ d: 0, v: ELEKTRON_HIZ * Math.sqrt(Math.max(EN_YAVAS, enCok * ((0.31 + (n / 2) * 0.6180339887) % 1))), y: f.y, z: f.z })
      return false
    })
    const ivme = (ELEKTRON_HIZ ** 2 * this.gerilim) / (2 * YOL.elektron)
    this.elektronlar = this.elektronlar.filter((e) => {
      e.d += e.v * dt + (ivme * dt * dt) / 2
      e.v += ivme * dt
      if (e.d >= YOL.elektron) {
        this.ulasan++
        return false
      }
      return e.d > 0
    })
  }
  private carpan = 0

  /** Ekran okuyucu ve şema için düzeneğin sözle anlatımı */
  get isikAdi() {
    return `${ISIKLAR[this.isik].ad}, ${ISIKLAR[this.isik].nm} nm`
  }
}
