import { BASLANGIC, GUNDE_NESIL, GUNLER, KOPYA, SINIR, nesil, virus, type Topluluk } from './fizik'

/** Ekrandaki süreler (s): bir nesil, antibiyotiğin etkisi, bir kopya, kopyadaki kolonilerin büyümesi */
export const SURE = { nesil: 0.7, etki: 4, kopya: 5.2, buyume: 2.4 }
type Asama = 'hazir' | 'bekle' | 'yeniden'

/** Kapların zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  gorev = 'g1'
  oynuyor = true
  altBosluk = 0
  zaman = 0

  /** Görev 1: antibiyotik verildikten sonra geçen süre; mikroskopta seçili bakteri */
  verildi = false
  etki = 0
  secili: string | null = null

  /** Görev 2: biten kopya sayısı; süren kopyanın süresi; yakından bakılan kap (0 ana kap) ve koloni */
  kopya = 0
  kopyaT: number | null = null
  kap = 0
  koloni: number | null = null

  /** Görev 3-5: antibiyotikli ve antibiyotiksiz kap */
  antibiyotik = false
  a: Topluluk = BASLANGIC
  y: Topluluk = BASLANGIC
  gecmisA: Topluluk[] = [BASLANGIC]
  gecmisY: Topluluk[] = [BASLANGIC]
  nesil = 0
  hedef = 0
  /** Süren neslin payı 0-1 */
  pay = 0
  /** Görev 4'ün bölümü */
  asama: Asama = 'hazir'
  /** Mikroskopla bakılan kap: antibiyotikli mi? */
  bakilanA = true

  hazirla(gorev: string) {
    const { oynuyor, altBosluk, zaman } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, zaman, gorev })
    if (gorev === 'g4') {
      this.antibiyotik = true
      this.sifirla({ duyarli: 0, direncli: SINIR })
    }
  }
  private sifirla(t: Topluluk) {
    Object.assign(this, { a: t, y: t, gecmisA: [t], gecmisY: [t], nesil: 0, hedef: 0, pay: 0 })
  }

  // Görev 1
  antibiyotikVer() {
    Object.assign(this, { verildi: true, etki: 0, secili: null })
  }

  // Görev 2
  kopyala() {
    if (this.kopyaT === null && this.kopya < KOPYA) this.kopyaT = 0
  }
  /** Bu kopyadaki kolonilerin büyüklüğü 0-1 */
  buyume(k: number) {
    if (k < this.kopya) return 1
    return k === this.kopya && this.kopyaT !== null ? Math.max(0, (this.kopyaT - SURE.kopya) / SURE.buyume) : 0
  }

  // Görev 3-5
  /** Ortam değişince yeni deneme 0. nesilden başlar */
  ortamSec(x: boolean) {
    if (this.gorev === 'g4') {
      if (this.asama === 'hazir' && !x) this.asama = 'bekle'
      else if (this.asama === 'bekle' && x) this.asama = 'yeniden'
      else return
      this.antibiyotik = x
      this.sifirla(this.a)
      return
    }
    this.antibiyotik = x
    this.sifirla(BASLANGIC)
  }
  get enCok() {
    return this.gorev === 'g5' ? GUNLER.at(-1)! * GUNDE_NESIL : 20
  }
  get gun() {
    return (this.nesil + this.pay) / GUNDE_NESIL
  }
  get virus() {
    return virus(this.gun)
  }
  ilerlet(n: number, hemen = false) {
    if (this.mesgul || this.nesil >= this.enCok) return
    this.hedef = Math.min(this.enCok, this.nesil + n)
    if (hemen) while (this.nesil < this.hedef) this.birNesil()
  }
  private birNesil() {
    this.a = nesil(this.a, this.antibiyotik)
    this.y = nesil(this.y, false)
    this.gecmisA = [...this.gecmisA, this.a]
    this.gecmisY = [...this.gecmisY, this.y]
    this.nesil++
    this.pay = 0
  }

  get mesgul() {
    if (this.gorev === 'g1') return this.verildi && this.etki < SURE.etki
    if (this.gorev === 'g2') return this.kopyaT !== null
    return this.nesil < this.hedef
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }
  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    if (this.verildi && this.etki < SURE.etki) this.etki = Math.min(SURE.etki, this.etki + dt)
    if (this.kopyaT !== null) {
      this.kopyaT += dt
      if (this.kopyaT >= SURE.kopya + SURE.buyume) Object.assign(this, { kopyaT: null, kopya: this.kopya + 1, kap: this.kopya + 1 })
    }
    if (this.nesil < this.hedef) {
      this.pay += dt / SURE.nesil
      if (this.pay >= 1) this.birNesil()
    }
  }
}
