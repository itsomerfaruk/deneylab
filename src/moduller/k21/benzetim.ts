import { ORNEKLER, type Ornek, type OrnekId } from './baslangic'
import { BURET, durum, esDegerlik, hacimeOturt, sonrakiHacim, yuvarla, type Durum, type Musluk } from './fizik'
import type { Deneme } from './veri'

/** Akışın ve ardından karışmanın süresi (s) */
const AKIS: Record<Musluk, number> = { damla: 0.42, yavas: 0.9, hizli: 2 }
const KARISMA = { olagan: 0.4, yakin: 0.95 }
/** Arka arkaya basılan düğme en çok bu kadar sırada bekler */
const EN_COK_SIRA = 5

export interface Adim {
  ornek: OrnekId
  v: number
  /** Renk bu adımda kalıcı olarak değiştiyse nasıl bulunduğu */
  donum: Deneme['tur'] | null
}

/** Titrasyon düzeneğinin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  ornekId: OrnekId = 'g1'
  /** Musluk kapalıyken büretten okunan hacim (mL) */
  eklenen = 0
  /** O anda akmış olan hacim; göstergeler ve renk bununla değişir */
  akan = 0
  /** Akan veya karışan adım */
  adim: { musluk: Musluk; ilk: number; son: number; t: number } | null = null
  private sira: Musluk[] = []
  /** Rengin kalıcı değiştiği adım */
  donum: { v: number; tur: Deneme['tur'] } | null = null
  /** Damlanın düştüğü yerde beliren geçici renk, 0-1 */
  bulut = 0
  /** Kaçıncı örnek; sahne ve tanecikler yeni kabı buradan anlar */
  sayac = 0
  zaman = 0
  oynuyor = true
  /** Bütün düzenek mi, erlenmayerin yakını mı? */
  uzak = false
  altBosluk = 0
  /** Musluk kapanıp renk ve göstergeler yerleşince çağrılır */
  bildir: (a: Adim) => void = () => {}

  hazirla(id: OrnekId) {
    this.ornekId = id
    this.eklenen = this.akan = this.bulut = 0
    this.adim = this.donum = null
    this.sira = []
    this.sayac++
  }
  get ornek(): Ornek {
    return ORNEKLER[this.ornekId]
  }
  get durum(): Durum {
    return durum(this.ornek, this.akan)
  }
  get mesgul() {
    return this.adim !== null
  }
  get akiyor() {
    return !!this.adim && this.adim.t < AKIS[this.adim.musluk]
  }
  /** Düşen damlanın yolu: 0 uçta, 1 sıvı yüzeyinde */
  get damla() {
    const a = this.adim
    return a?.musluk === 'damla' && this.akiyor ? a.t / AKIS.damla : null
  }
  get bosaldi() {
    return this.eklenen >= BURET
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }

  ac(m: Musluk) {
    if (this.bosaldi || this.sira.length >= EN_COK_SIRA) return
    this.sira.push(m)
    if (!this.adim) this.siradaki()
  }
  private siradaki() {
    const m = this.sira.shift()
    if (!m || this.bosaldi) return
    this.adim = { musluk: m, ilk: this.eklenen, son: sonrakiHacim(this.eklenen, m), t: 0 }
  }
  /** Eş değerlik noktasına yaklaştıkça geçici renk daha geç dağılır */
  private get karisma() {
    const uzaklik = Math.abs(esDegerlik(this.ornek) - this.eklenen)
    return uzaklik < 1.5 ? KARISMA.yakin : KARISMA.olagan
  }

  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    const a = this.adim
    if (!a) return
    a.t += dt
    const s = AKIS[a.musluk]
    const oran = Math.min(1, a.t / s)
    // Damla ancak yüzeye varınca çözeltiye katılır
    this.akan = a.musluk === 'damla' ? (oran < 1 ? a.ilk : a.son) : a.ilk + (a.son - a.ilk) * oran
    const sonra = Math.max(0, a.t - s)
    this.bulut = oran < 1 ? (a.musluk === 'damla' ? 0 : Math.min(1, a.t * 4)) : Math.max(0, 1 - sonra / this.karisma)
    if (oran < 1 || sonra < this.karisma) return
    this.bitir(a)
  }
  private bitir({ musluk, ilk, son }: NonNullable<Benzetim['adim']>) {
    this.adim = null
    this.bulut = 0
    this.eklenen = this.akan = hacimeOturt(son)
    let donum: Adim['donum'] = null
    if (!this.donum && this.renkDondu(this.eklenen)) {
      // Nokta, ancak son adım bir damlaysa kesin bulunmuş olur
      const fark = yuvarla(son - ilk, 2)
      donum = musluk === 'damla' ? 'tam' : fark <= 0.5 ? 'kaba' : 'kacti'
      this.donum = { v: this.eklenen, tur: donum }
      // Art arda basılmış damlalar, rengin döndüğü noktayı geçmesin
      if (donum === 'tam') this.sira = []
    }
    this.bildir({ ornek: this.ornekId, v: this.eklenen, donum })
    this.siradaki()
  }
  private renkDondu(v: number) {
    const pembe = (x: number) => durum(this.ornek, x).renk !== 'renksiz'
    return pembe(v) !== pembe(0)
  }
  oynat(x: boolean) {
    this.oynuyor = x
  }
}
