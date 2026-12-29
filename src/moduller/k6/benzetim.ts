import { GOREV_DUZENI, type DuzenId, type SiseAyari } from './baslangic'
import { DENIZ, DUDUKLU_FARK, SU_KUTLE, buharBasinci, buharlasma, havaBasinci, isinmaHizi, kaynamaSicakligi, type Yukseklik } from './fizik'

/** Ekrandaki 1 saniyede geçen ders zamanı (s): ısınırken hızlı, kaynarken yavaş */
export const HIZ = { isinma: 40, kaynama: 3, demleme: 100 }
export const DEMLEME = 300
/** Kapta bu kadar su kalınca azalma çizimi durur (g) */
const EN_AZ_SU = 600
const SISE_YERLESME = 2.2
export type Guc = 0 | 1000 | 2000

/** Dört düzeneğin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  duzen: DuzenId = 'sise'
  oynuyor = true
  altBosluk = 0
  zaman = 0

  /** Şişe: istenen ayar ve göstergenin yerleşmesi (0-1) */
  sise: SiseAyari = { sivi: 'su', miktar: 50, sicaklik: 25 }
  siseSicaklik = 25
  siseBasinc = 0

  /** Çaydanlık ve düdüklü */
  yukseklik: Yukseklik = 0
  guc: Guc = 0
  sicaklik = 20
  su = SU_KUTLE
  /** Suyun ısınmaya başlamasından bu yana geçen ders zamanı; kaynayınca durur */
  sure = 0
  /** Bütün ısınma boyunca güç hiç değişmediyse o güç */
  tekGuc: Guc | null = null
  /** Çay demlenirken 0-1, demlenmediyse null */
  demleme: number | null = null

  /** Bardağa konan çayların yüksekliği; demlenmekte olan da buradadır */
  caylar: Yukseklik[] = []

  /** Vakum kabı: içindeki suyun sıcaklığı, kabın basıncı ve pompa */
  vakumSu: 60 | 20 = 60
  basinc = DENIZ
  pompa = false

  hazirla(gorev: string) {
    const { oynuyor, altBosluk } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, duzen: GOREV_DUZENI[gorev] })
    if (this.duzen === 'sise') this.siseBasinc = this.siseHedef
    // Görev 3'te kıyıdaki çay hazırdır; öteki iki bardak onunla karşılaştırılır
    if (gorev === 'g3') this.caylar = [0]
    // Görev 5: kaynayan çaydanlık, kanıt kartlarının yanında durur
    if (gorev === 'g5') Object.assign(this, { guc: 1000, sicaklik: this.kaynama })
  }

  get disBasinc() {
    if (this.duzen === 'vakum') return this.basinc
    if (this.duzen === 'duduklu') return Math.min(DENIZ + DUDUKLU_FARK, Math.max(DENIZ, buharBasinci('su', this.sicaklik)))
    return havaBasinci(this.yukseklik)
  }
  /** Bu kapta suyun kaynayacağı sıcaklık */
  get kaynama() {
    return kaynamaSicakligi(this.duzen === 'duduklu' ? DENIZ + DUDUKLU_FARK : this.disBasinc)
  }
  get suSicakligi() {
    return this.duzen === 'sise' ? this.siseSicaklik : this.duzen === 'vakum' ? this.vakumSu : this.sicaklik
  }
  get buhar() {
    if (this.duzen === 'sise') return this.siseBasinc
    return buharBasinci('su', this.suSicakligi)
  }
  get kayniyor() {
    if (this.duzen === 'sise') return false
    if (this.duzen === 'vakum') return this.basinc <= buharBasinci('su', this.vakumSu) + 1e-6
    return this.guc > 0 && this.sicaklik >= this.kaynama - 1e-6
  }
  /** 0-1: ısınan suyun dibinde ve çeperinde beliren küçük kabarcıklar */
  get kucukKabarcik() {
    if (this.duzen === 'sise' || this.kayniyor) return 0
    if (this.duzen === 'vakum') return Math.max(0, Math.min(1, (60 - this.basinc) / 45))
    return this.guc ? Math.max(0, Math.min(1, (this.sicaklik - 45) / 40)) : 0
  }
  get siseHedef() {
    return buharBasinci(this.sise.sivi, this.sise.sicaklik)
  }
  /** Şişenin göstergesi sabitlendi mi? */
  get siseYerlesti() {
    return Math.abs(this.siseBasinc - this.siseHedef) < 0.02 && Math.abs(this.siseSicaklik - this.sise.sicaklik) < 0.1
  }
  get mesgul() {
    if (this.duzen === 'sise') return !this.siseYerlesti
    if (this.duzen === 'vakum') return this.pompa
    return (this.guc > 0 && !this.kayniyor) || (this.demleme !== null && this.demleme < 1)
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }

  siseAyarla(a: Partial<SiseAyari>) {
    // Sıvı veya miktar değişince şişe yeniden doldurulur, havası alınır
    if ((a.sivi && a.sivi !== this.sise.sivi) || (a.miktar && a.miktar !== this.sise.miktar)) this.siseBasinc = 0
    this.sise = { ...this.sise, ...a }
  }
  gucSec(g: Guc) {
    if (this.sure === 0) this.tekGuc = g || null
    else if (g !== this.guc && !this.kayniyor) this.tekGuc = null
    this.guc = g
  }
  /** Çaydanlık boşalır, 20 °C'ta 1,0 kg yeni su gelir */
  suyuYenile() {
    Object.assign(this, { sicaklik: 20, su: SU_KUTLE, sure: 0, guc: 0, tekGuc: null, demleme: null })
  }
  yukseklikSec(h: Yukseklik) {
    if (h === this.yukseklik) return
    this.yukseklik = h
    this.suyuYenile()
  }
  demle() {
    if (!this.kayniyor || this.demleme !== null) return
    this.demleme = 0
    if (!this.caylar.includes(this.yukseklik)) this.caylar = [...this.caylar, this.yukseklik]
  }
  vakumSec(t: 60 | 20) {
    this.duzen = 'vakum'
    this.vakumSu = t
    this.basinc = DENIZ
    this.pompa = false
  }
  /** Pompa, su kaynayana kadar havayı çeker */
  havayiCek() {
    if (this.duzen === 'vakum' && !this.kayniyor) this.pompa = true
  }
  dudukluCalistir() {
    this.duzen = 'duduklu'
    this.suyuYenile()
    this.pompa = false
    this.guc = 2000
  }

  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    if (this.duzen === 'sise') {
      const k = Math.min(1, dt * (5 / SISE_YERLESME))
      this.siseSicaklik += (this.sise.sicaklik - this.siseSicaklik) * k
      this.siseBasinc += (this.siseHedef - this.siseBasinc) * k
      if (this.siseYerlesti) {
        this.siseBasinc = this.siseHedef
        this.siseSicaklik = this.sise.sicaklik
      }
      return
    }
    if (this.duzen === 'vakum') {
      if (!this.pompa) return
      const hedef = buharBasinci('su', this.vakumSu)
      // Her pompa hareketi kalan havanın bir bölümünü alır; kaynama başlayınca basınç orada durur
      this.basinc = Math.max(hedef, this.basinc * Math.exp(-dt * 0.95))
      if (this.basinc <= hedef) this.pompa = false
      return
    }
    if (!this.guc) return
    if (!this.kayniyor) {
      const t = dt * HIZ.isinma
      const eski = this.sicaklik
      this.sicaklik = Math.min(this.kaynama, eski + isinmaHizi(this.guc) * t)
      this.sure += (this.sicaklik - eski) / isinmaHizi(this.guc)
      return
    }
    this.su = Math.max(EN_AZ_SU, this.su - (buharlasma(this.guc) / 60) * dt * HIZ.kaynama)
    if (this.demleme !== null) this.demleme = Math.min(1, this.demleme + (dt * HIZ.demleme) / DEMLEME)
  }
}
