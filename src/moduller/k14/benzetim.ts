import { G1_DOKULEN, G2_TOPLAM, G3_KNO3, type Basinc, type G1Madde, type G2Madde, type GazSicaklik, type Sicaklik } from './baslangic'
import { ASETAT, asetatKristali, asetatOrani, asetatTepe, co2, cozunurluk, doygunluk, ILETIR, type MaddeId } from './fizik'

/** Ekrandaki hızlar (1/s): gerçekte saatler süren olaylar hızlandırılmıştır */
const HIZ = { karisirken: 1.5, dururken: 0.22, ezik: 2.6, kristal: 0.75, isi: 9, dokme: 1 / 1.1, suzme: 1 / 2.2, gaz: 0.95, gazCikis: 0.28 }
/** Kristal atılınca büyüme ve ardından soğuma (s) */
const ASETAT_SURE = { buyume: 5, soguma: 6 }
export type Olay = 'cozunuyor' | 'kristal' | 'doymus' | 'yok'
const TEPE = asetatTepe()

/** Beherin ve gazlı şişenin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  gorev = 'g1'
  oynuyor = true
  altBosluk = 0
  zaman = 0

  madde: MaddeId = 'kno3'
  /** Beherdeki toplam madde ve çözünmüş bölümü (g, 100 g suda). Asetatta susuz olarak yazılır. */
  toplam = 0
  cozunmus = 0
  sicaklik = 20
  hedefSicaklik = 20
  karisiyor = false
  ezik = false
  /** Dökülürken ve süzülürken 0-1, yoksa null */
  dokme: number | null = null
  suzme: number | null = null
  suzuldu = false
  /** "Daha uzun karıştır" sürerken 0-1 */
  uzun: number | null = null
  uzunBitti = false
  /** Sodyum asetat: kristal atıldıktan sonra geçen süre */
  tohum: number | null = null

  /** Gazlı şişe */
  atm: Basinc = 1
  gazSicaklik: GazSicaklik = 20
  gaz = co2(20, 1)
  suSicakligi = 20
  acik = false

  hazirla(gorev: string) {
    const { oynuyor, altBosluk } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, gorev })
    if (gorev === 'g2') this.beherSec('kno3')
    if (gorev === 'g3') Object.assign(this, { sicaklik: 60, hedefSicaklik: 60 })
    if (gorev === 'g4') Object.assign(this, { madde: 'asetat', toplam: ASETAT.susuz, cozunmus: ASETAT.susuz, sicaklik: 60, hedefSicaklik: 60 })
  }
  get sisede() {
    return this.gorev === 'g5'
  }

  /** Görev 1: temiz beher ve yeni 100 g su gelir */
  maddeSec(m: G1Madde) {
    Object.assign(this, { madde: m, toplam: 0, cozunmus: 0, karisiyor: false, ezik: false, dokme: null, suzme: null, suzuldu: false, uzun: null, uzunBitti: false })
  }
  /** Görev 2: dibinde katı duran doymuş çözelti, 20 °C */
  beherSec(m: G2Madde) {
    Object.assign(this, { madde: m, toplam: G2_TOPLAM[m], cozunmus: cozunurluk(m, 20), sicaklik: 20, hedefSicaklik: 20, karisiyor: true })
  }
  dok() {
    if (this.toplam || this.dokme !== null) return
    this.dokme = 0
  }
  karistir() {
    this.karisiyor = true
  }
  ez() {
    this.ezik = true
  }
  uzunKaristir() {
    if (this.dengede && this.karisiyor) this.uzun = 0
  }
  suzVeTart() {
    if (this.dengede && this.kati > 0 && !this.suzuldu) this.suzme = 0
  }
  isit(t: Sicaklik) {
    this.hedefSicaklik = t
  }
  kristalAt() {
    if (this.madde === 'asetat' && this.tohum === null && this.sicaklik === 20) this.tohum = 0
  }
  /** Beherdeki asetatın sulu kristali (g) */
  get suluKristal() {
    return this.kristalMol * ASETAT.molSulu
  }
  kristalMol = 0

  get kati() {
    return this.madde === 'asetat' ? this.suluKristal : Math.max(0, this.toplam - this.cozunmus)
  }
  get cozunurluk() {
    return cozunurluk(this.madde, this.sicaklik)
  }
  /** 100 g suda çözünmüş madde (asetatta kalan suya göre) */
  get derisim() {
    return this.madde === 'asetat' ? asetatOrani(this.kristalMol) : this.cozunmus
  }
  get doygunluk() {
    return doygunluk(this.madde, this.derisim, this.sicaklik)
  }
  get iletiyor() {
    return ILETIR[this.madde] && this.derisim > 0.5
  }
  private get hedefCozunmus() {
    return Math.min(this.toplam, this.cozunurluk)
  }
  /** Sıcaklık ve dipteki katı artık değişmiyor mu? */
  get dengede() {
    if (this.sisede) return Math.abs(this.gaz - this.gazHedef) < 1e-9 && this.suSicakligi === this.gazSicaklik
    if (this.dokme !== null || this.suzme !== null || this.uzun !== null || this.sicaklik !== this.hedefSicaklik) return false
    if (this.madde === 'asetat') return this.tohum === null || this.tohum >= ASETAT_SURE.buyume + ASETAT_SURE.soguma
    return this.cozunmus === this.hedefCozunmus && this.toplam > 0
  }
  /** Denklemdeki okun yönünü belirleyen olay */
  get olay(): Olay {
    if (this.sisede) return this.acik ? 'kristal' : this.dengede ? 'doymus' : this.gaz < this.gazHedef ? 'cozunuyor' : 'kristal'
    if (this.madde === 'asetat') return this.tohum === null ? 'yok' : this.dengede ? 'doymus' : 'kristal'
    if (this.suzuldu || this.toplam === 0) return 'yok'
    if (this.cozunmus < this.hedefCozunmus) return 'cozunuyor'
    if (this.cozunmus > this.hedefCozunmus) return 'kristal'
    return this.kati > 0 ? 'doymus' : 'yok'
  }

  get gazHedef() {
    // Kapak açılınca üstteki CO₂ havaya karışır; suda neredeyse gaz kalmaz
    return this.acik ? co2(this.suSicakligi, 0.12) : co2(this.suSicakligi, this.atm)
  }
  gazAyarla(a: { atm?: Basinc; gazSicaklik?: GazSicaklik }) {
    if (this.acik) return
    Object.assign(this, a)
  }
  kapagiAc() {
    this.acik = true
  }
  /** Yeni, kapalı şişe: 20 °C, 1 atm */
  yeniSise() {
    Object.assign(this, { atm: 1, gazSicaklik: 20, suSicakligi: 20, gaz: co2(20, 1), acik: false })
  }

  get mesgul() {
    return !this.dengede && (this.sisede || this.toplam > 0 || this.dokme !== null || this.sicaklik !== this.hedefSicaklik)
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }

  private yaklas(x: number, hedef: number, hiz: number, dt: number, son: number) {
    const y = x + (hedef - x) * (1 - Math.exp(-hiz * dt))
    return Math.abs(hedef - y) < son ? hedef : y
  }
  private isin(x: number, hedef: number, dt: number) {
    const f = hedef - x
    return Math.abs(f) <= HIZ.isi * dt ? hedef : x + Math.sign(f) * HIZ.isi * dt
  }

  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    if (this.sisede) {
      this.suSicakligi = this.isin(this.suSicakligi, this.gazSicaklik, dt)
      this.gaz = this.yaklas(this.gaz, this.gazHedef, this.acik ? HIZ.gazCikis : HIZ.gaz, dt, 0.0015)
      return
    }
    if (this.dokme !== null) {
      this.dokme += dt * HIZ.dokme
      if (this.dokme < 1) return
      this.dokme = null
      this.toplam = this.gorev === 'g3' ? G3_KNO3 : G1_DOKULEN[this.madde as G1Madde]
    }
    if (this.uzun !== null) {
      this.uzun += dt / 2.4
      if (this.uzun >= 1) Object.assign(this, { uzun: null, uzunBitti: true })
    }
    if (this.suzme !== null) {
      this.suzme += dt * HIZ.suzme
      if (this.suzme >= 1) {
        this.suzme = null
        this.suzuldu = true
      }
      return
    }
    if (this.madde === 'asetat' && this.tohum !== null) return this.asetatIlerle(dt)
    this.sicaklik = this.isin(this.sicaklik, this.hedefSicaklik, dt)
    if (!this.toplam || this.suzuldu || this.madde === 'asetat') return
    const h = this.hedefCozunmus
    const hiz = this.cozunmus > h ? HIZ.kristal : !this.karisiyor ? HIZ.dururken : this.ezik ? HIZ.ezik : HIZ.karisirken
    this.cozunmus = this.yaklas(this.cozunmus, h, hiz, dt, 0.04)
  }
  /** Kristalleşme ısı verir: önce sıcaklık tepeye çıkar, sonra çözelti soğurken kristal biraz daha büyür */
  private asetatIlerle(dt: number) {
    const { buyume, soguma } = ASETAT_SURE
    const s = (this.tohum = Math.min(buyume + soguma, this.tohum! + dt))
    const n1 = asetatKristali(TEPE)
    if (s < buyume) {
      const p = s / buyume
      const oran = p * p * (3 - 2 * p)
      this.kristalMol = n1 * oran
      this.sicaklik = 20 + (TEPE - 20) * oran
    } else {
      const p = (s - buyume) / soguma
      this.sicaklik = s >= buyume + soguma ? 20 : TEPE + (20 - TEPE) * (1 - (1 - p) ** 2)
      this.kristalMol = asetatKristali(this.sicaklik)
    }
    this.cozunmus = ASETAT.susuz - this.kristalMol * ASETAT.molSusuz
  }
  /** Kristal atılalı beri görülen en yüksek sıcaklık */
  get tepeGoruldu() {
    return this.tohum !== null && this.tohum >= ASETAT_SURE.buyume
  }
}
export { TEPE as ASETAT_TEPE, ASETAT_SURE }
