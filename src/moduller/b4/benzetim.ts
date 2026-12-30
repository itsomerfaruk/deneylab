import { PATATES, SAYIM_DAKIKALARI, alyuvarHacmi, alyuvarPatlar, enerjiIster, gecen, sayim, soganHacmi, suGecisi, type MaddeId, type Sekerli, type Tuzlu } from './fizik'

/** Ekrandaki süreler (s) */
export const SURE = { dakika: 4, hizli: 0.32, izle: 5, gozlem: 5, hucre: 3.2, tartim: 0.55, koy: 1.6, bekle: 6 }
export type Asama = 'hazir' | 'tartiliyor' | 'tartildi' | 'konuyor' | 'cozeltide' | 'bekliyor' | 'bitti' | 'yenidenTartiliyor' | 'son'
const yumusak = (x: number) => x * x * (3 - 2 * x)

/** Zar deneylerinin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  gorev = 'g1'
  oynuyor = true
  altBosluk = 0
  zaman = 0

  /** Görev 1: geçen dakika; süren dakikanın payı (0-1); hızlı ilerleyişin hedefi */
  dk = 0
  pay: number | null = null
  hedef: number | null = null
  /** Sayılan son dakika */
  sayilan: number | null = null
  isaretli = false
  izleme = 0

  /** Görev 2 */
  madde: MaddeId | null = null
  enerji = true
  gozlem = 0

  /** Görev 3 ve 4 */
  tuzlu: Tuzlu = 0.9
  sekerli: Sekerli = 0.3
  /** Çözelti değişince hücrenin yeni hacme ulaşması 0-1 */
  gecis = 1
  degisti = false
  sayac: 'su' | 'tuz' = 'su'

  /** Görev 5 */
  asama: Asama = 'hazir'
  asamaT = 0
  beher = 0

  hazirla(gorev: string) {
    const { oynuyor, altBosluk, zaman } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, zaman, gorev })
  }

  // Görev 1
  dakikaIzle() {
    if (this.pay === null && this.hedef === null) Object.assign(this, { pay: 0, sayilan: null })
  }
  hizlandir() {
    if (this.pay === null && this.dk >= 5 && this.dk < 20) Object.assign(this, { hedef: 20, sayilan: null })
  }
  isaretle() {
    Object.assign(this, { isaretli: true, izleme: 0 })
  }
  /** O anda iki yanda duran ve bu dakikada geçmiş olan tanecikler */
  get sayilar() {
    const s = sayim(this.dk)
    const p = this.pay ?? 0
    const [saga, sola] = [Math.round(s.saga * p), Math.round(s.sola * p)]
    return { sol: s.sol - saga + sola, sag: s.sag + saga - sola, saga, sola }
  }

  // Görev 2
  maddeSec(m: MaddeId) {
    Object.assign(this, { madde: m, gozlem: 0 })
  }
  enerjiAyarla(x: boolean) {
    Object.assign(this, { enerji: x, gozlem: 0 })
  }
  get gozlendi() {
    return this.madde !== null && this.gozlem >= SURE.gozlem
  }
  get gecenler(): [number, number] {
    return this.madde ? gecen(this.madde, this.gozlem, this.enerji) : [0, 0]
  }
  get geciyor() {
    return this.madde !== null && (this.enerji || !enerjiIster(this.madde))
  }

  // Görev 3 ve 4
  cozeltiSec(x: number) {
    Object.assign(this, this.gorev === 'g3' ? { tuzlu: x } : { sekerli: x }, { gecis: 0, degisti: true })
  }
  get yerlesti() {
    return this.gecis >= 1
  }
  get patlar() {
    return this.gorev === 'g3' && alyuvarPatlar(this.tuzlu)
  }
  /** Dengedeki hacim (%); patlayan alyuvarda zarın yırtıldığı an */
  get hedefHacim() {
    return this.gorev === 'g4' ? soganHacmi(this.sekerli) : this.patlar ? 160 : alyuvarHacmi(this.tuzlu)
  }
  /** Patlayan alyuvar yolun üçte ikisinde yırtılır */
  get patladi() {
    return this.patlar && this.gecis >= 0.66
  }
  get hacim() {
    const p = this.patlar ? Math.min(1, this.gecis / 0.66) : this.gecis
    return 100 + (this.hedefHacim - 100) * yumusak(p)
  }
  /** Hücre yeni çözeltiye konunca zardan geçen su: içeri ve dışarı */
  get suSayaci(): [number, number] {
    const [i, d] = suGecisi(this.hedefHacim)
    const p = this.patlar ? Math.min(1, this.gecis / 0.66) : this.gecis
    return [Math.round(i * p), Math.round(d * p)]
  }

  // Görev 5
  private gec(asama: Asama) {
    Object.assign(this, { asama, asamaT: 0 })
  }
  tart() {
    if (this.asama === 'hazir') this.gec('tartiliyor')
    else if (this.asama === 'bitti') this.gec('yenidenTartiliyor')
  }
  koy() {
    if (this.asama === 'tartildi') this.gec('konuyor')
  }
  bekle() {
    if (this.asama === 'cozeltide') this.gec('bekliyor')
  }
  /** Terazinin üstündeki parça; yoksa null */
  get tartilan() {
    const t = this.asama === 'tartiliyor' || this.asama === 'yenidenTartiliyor'
    return t ? Math.min(PATATES.length - 1, Math.floor(this.asamaT / SURE.tartim)) : null
  }
  get terazi() {
    const i = this.tartilan
    return i === null ? 0 : PATATES[i][this.asama === 'tartiliyor' ? 1 : 2]
  }
  /** Çözeltide geçen süre (dakika) */
  get sureDk() {
    return this.asama === 'bekliyor' ? Math.min(30, (30 * this.asamaT) / SURE.bekle) : ['bitti', 'yenidenTartiliyor', 'son'].includes(this.asama) ? 30 : 0
  }
  /** Kütledeki değişimin tamamlanan payı 0-1 */
  get emilim() {
    return this.sureDk / 30
  }

  get mesgul() {
    if (this.gorev === 'g1') return this.pay !== null || this.hedef !== null || (this.isaretli && this.izleme < SURE.izle)
    if (this.gorev === 'g2') return this.madde !== null && this.gozlem < SURE.gozlem
    if (this.gorev === 'g5') return ['tartiliyor', 'konuyor', 'bekliyor', 'yenidenTartiliyor'].includes(this.asama)
    return !this.yerlesti
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }
  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    if (this.pay !== null) {
      this.pay += dt / SURE.dakika
      if (this.pay >= 1) Object.assign(this, { pay: null, sayilan: this.dk, dk: this.dk + 1 })
    }
    if (this.hedef !== null) {
      this.izleme += dt / SURE.hizli
      while (this.izleme >= 1 && this.dk < this.hedef) {
        this.izleme--
        this.dk++
      }
      if (this.dk >= this.hedef) Object.assign(this, { hedef: null, izleme: 0 })
    } else if (this.isaretli && this.izleme < SURE.izle) this.izleme += dt
    if (this.madde && (this.gozlem < SURE.gozlem || this.oynuyor)) this.gozlem += dt
    if (this.gecis < 1) this.gecis = Math.min(1, this.gecis + dt / SURE.hucre)
    if (this.gorev === 'g5' && this.mesgul) {
      this.asamaT += dt
      const n = PATATES.length * SURE.tartim
      if (this.asama === 'tartiliyor' && this.asamaT >= n) this.gec('tartildi')
      else if (this.asama === 'konuyor' && this.asamaT >= SURE.koy) this.gec('cozeltide')
      else if (this.asama === 'bekliyor' && this.asamaT >= SURE.bekle) this.gec('bitti')
      else if (this.asama === 'yenidenTartiliyor' && this.asamaT >= n) this.gec('son')
    }
  }
  /** Görev 1'de sıradaki kaydedilecek dakika mı? */
  get sayimDakikasi() {
    return (SAYIM_DAKIKALARI as readonly number[]).includes(this.dk)
  }
}
