import { ADIM, BASLANGIC, ilerlet, kurtsuz, type G4Sayi, type Orman, type Yagis } from './fizik'

/** Ekrandaki süreler (s): bir yıl; Görev 4'teki 100 yıllık izlemede bir yıl */
export const SURE = { yil: 0.5, hizli: 0.1 }
const EN_COK: Record<string, number> = { g1: 10, g3: 40, g4: 100 }

/** Ormanın yıllar içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  gorev = 'g1'
  oynuyor = true
  altBosluk = 0
  zaman = 0

  yagis: Yagis = 'olagan'
  kurt = true
  /** Görev 4: denemenin başındaki geyik sayısı */
  bas: G4Sayi | null = null
  o: Orman = { ...BASLANGIC }
  /** Her yılın başındaki değerler; ilki 0. yıl */
  gecmis: Orman[] = [{ ...BASLANGIC }]
  /** Geçen hesap adımı ve varılacak adım */
  adim = 0
  hedef = 0
  private artan = 0
  private hiz = SURE.yil
  /** Görev 2: izlenen ilişki; Görev 5: açık kayıt */
  iliski = 0
  kayit: number | null = null

  hazirla(gorev: string) {
    const { oynuyor, altBosluk, zaman } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, zaman, gorev })
    if (gorev === 'g4') this.basla(1000, true)
  }
  private sifirla(o: Orman) {
    Object.assign(this, { o, gecmis: [o], adim: 0, hedef: 0, artan: 0 })
  }
  /** Ayar değişince yeni deneme 0. yıldan başlar */
  yagisSec(y: Yagis) {
    if (y === this.yagis) return
    this.yagis = y
    if (this.gorev === 'g4') this.sifirla(kurtsuz(this.bas ?? 1000, y))
    else this.sifirla({ ...BASLANGIC, w: this.kurt ? BASLANGIC.w : 0 })
  }
  kurtlariCikar() {
    this.kurt = false
    this.sifirla({ ...BASLANGIC, w: 0 })
  }
  /** Görev 4: yeni deneme. sessiz: sayı henüz seçilmedi */
  basla(g: G4Sayi, sessiz?: boolean) {
    this.kurt = false
    this.bas = sessiz ? null : g
    this.sifirla(kurtsuz(g, this.yagis))
  }
  get enCok() {
    return EN_COK[this.gorev] ?? 0
  }
  get yil() {
    return this.adim / ADIM
  }
  yilIlerlet(n: number, hemen = false) {
    if (this.mesgul || this.yil >= this.enCok) return
    this.hedef = Math.min(this.enCok, Math.round(this.yil) + n) * ADIM
    this.hiz = n > 10 ? SURE.hizli : SURE.yil
    if (hemen) this.yuru(this.hedef - this.adim)
  }
  private yuru(n: number) {
    for (; n > 0; ) {
      const k = Math.min(n, ADIM - (this.adim % ADIM))
      this.o = ilerlet(this.o, this.yagis, k)
      this.adim += k
      n -= k
      if (this.adim % ADIM === 0) this.gecmis.push(this.o)
    }
  }
  get mesgul() {
    return this.adim < this.hedef
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }
  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    if (!this.mesgul) return
    this.artan += (dt / this.hiz) * ADIM
    const n = Math.min(Math.floor(this.artan), this.hedef - this.adim)
    this.artan = n < Math.floor(this.artan) ? 0 : this.artan - n
    this.yuru(n)
  }
}
