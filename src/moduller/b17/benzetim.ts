import { DURUMLAR, OLCULER, TUTULAN_HIZ, birikme, type DurumId, type OlcuId } from './fizik'

export type Kapak = 'uclu' | 'akciger' | 'ikili' | 'aort'
export type Gorunum = 'govde' | 'kalp' | 'kilcal'
/** Ekrandaki süreler (s) */
const SURE = { durak: 1.5, algilayici: 0.9, gun: 9, kapak: 1.8, durum: 1.6 }
const yumusak = (x: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Kalbin, algılayıcının ve kılcal damarın zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  gorev = 'g1'
  oynuyor = true
  altBosluk = 0
  zaman = 0
  /** Kalp atışının neresindeyiz (0-1). 0: karıncıklar kasılmaya başlıyor */
  faz = 0.6
  atisHizi = DURUMLAR.dinlenme.hiz

  gorunum: Gorunum = 'govde'
  /** Gövdenin döndürüldüğü açı (derece) */
  aci = 0

  /** Görev 1: gidilecek ve şimdiki durak. 0: yola çıkmadan sağ karıncıkta, 10: yeniden orada */
  durak = 0
  yer = 0
  kapak: Kapak | null = null
  /** "Kanı geri it" denemesi 0-1; null: deneme yok */
  geri: number | null = null

  /** Görev 2 ve 3: algılayıcının yeri; oturunca değer okunur */
  olcu: OlcuId | null = null
  damar = 0
  otur = 1
  duvar = false
  sema = false
  /** Görev 2'de kaydedilen damarlar: gövdedeki damar kanının rengini alır */
  renkli = new Set<OlcuId>()
  /** Görev 3 ve 5'te öğrenci ilk seçimini yaptı mı? Tablo baştan boştur */
  secildi = false

  /** Görev 4 */
  nokta: number | null = null
  lenfKapali = false
  saat = 0
  saatAkiyor = false

  /** Görev 5 */
  durum: DurumId = 'dinlenme'
  tutuldu = false
  yerlesme = 1

  hazirla(gorev: string) {
    const { oynuyor, altBosluk, zaman, faz } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, zaman, faz, gorev, gorunum: gorev === 'g4' ? 'kilcal' : 'govde' })
  }
  cevir(derece: number) {
    this.aci = Math.max(-80, Math.min(80, this.aci + derece))
  }
  bak(g: Gorunum) {
    this.gorunum = g
    this.aci = 0
  }

  // Görev 1
  sonrakiDurak() {
    if (this.yer !== this.durak) return
    if (this.durak >= 10) Object.assign(this, { durak: 0, yer: 0 })
    this.durak++
    this.kapak = null
    this.geri = null
    this.aci = 0
  }
  bastan() {
    Object.assign(this, { durak: 0, yer: 0, kapak: null, geri: null })
  }
  kapakSec(k: Kapak) {
    Object.assign(this, { kapak: k, geri: null, gorunum: 'kalp', aci: 0 })
  }
  geriIt() {
    if (this.kapak) this.geri = 0
  }
  /** Alyuvar vücudun hangi bölümünde? Kamera buna göre yaklaşır. */
  get bolge(): 'kalp' | 'akciger' | 'kol' {
    return this.yer > 1.35 && this.yer < 2.9 ? 'akciger' : this.yer > 6.25 && this.yer < 8.15 ? 'kol' : 'kalp'
  }

  // Görev 2 ve 3
  olc(id: OlcuId) {
    Object.assign(this, { olcu: id, otur: 0, gorunum: 'govde', aci: 0 })
  }
  damarSec(i: number) {
    Object.assign(this, { damar: i, secildi: true, otur: 0, duvar: false, aci: 0, gorunum: i > 0 && i < 4 ? 'kilcal' : 'govde' })
  }
  get oturdu() {
    return this.otur >= 1
  }
  get olcum() {
    return this.oturdu ? OLCULER.find((o) => o.id === this.olcu) : undefined
  }

  // Görev 4
  lenf(kapali: boolean) {
    Object.assign(this, { lenfKapali: kapali, saat: 0, saatAkiyor: false })
  }
  zamaniBaslat() {
    if (this.saat >= 24) this.saat = 0
    this.saatAkiyor = true
  }
  get birikenSivi() {
    return birikme(this.saat, this.lenfKapali)
  }

  // Görev 5
  durumSec(d: DurumId) {
    Object.assign(this, { durum: d, secildi: true, tutuldu: false, yerlesme: 0 })
  }
  hiziTut(x: boolean) {
    Object.assign(this, { tutuldu: x, yerlesme: 0 })
  }
  get hedefHiz() {
    return this.tutuldu ? TUTULAN_HIZ : DURUMLAR[this.durum].hiz
  }
  get yerlesti() {
    return this.yerlesme >= 1
  }

  /** Karıncıkların kasılması 0-1 */
  get karincik() {
    return yumusak(this.faz, 0, 0.16) * (1 - yumusak(this.faz, 0.3, 0.5))
  }
  /** Kulakçıkların kasılması 0-1 */
  get kulakcik() {
    return yumusak(this.faz, 0.8, 0.9) * (1 - yumusak(this.faz, 0.93, 1))
  }
  /** Kapakçığın kapalılığı 0-1: karıncık kasılırken kulakçık-karıncık kapakçıkları, gevşerken atardamar kapakçıkları kapalıdır */
  kapali(k: Kapak) {
    if (k === this.kapak && this.geri !== null) return yumusak(this.geri, 0.25, 0.5)
    // Yolu izlenen alyuvar kapakçıktan geçerken kapakçık açıktır
    if (this.gorev === 'g1' && this.yer !== this.durak) return 0
    const kas = yumusak(this.faz, 0, 0.05) * (1 - yumusak(this.faz, 0.42, 0.5))
    const firlat = yumusak(this.faz, 0.05, 0.11) * (1 - yumusak(this.faz, 0.32, 0.38))
    return k === 'uclu' || k === 'ikili' ? kas : 1 - firlat
  }

  /** Öğrencinin başlattığı iş sürüyor mu? */
  get mesgul() {
    return this.yer !== this.durak || !this.oturdu || this.saatAkiyor || (this.geri !== null && this.geri < 1) || !this.yerlesti
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }
  ilerle(dt: number) {
    if (this.oynuyor) {
      this.zaman += dt
      this.faz = (this.faz + (this.atisHizi / 60) * dt) % 1
    }
    if (this.yer < this.durak) this.yer = Math.min(this.durak, this.yer + dt / SURE.durak)
    if (this.otur < 1) this.otur = Math.min(1, this.otur + dt / SURE.algilayici)
    if (this.geri !== null && this.geri < 1) this.geri = Math.min(1, this.geri + dt / SURE.kapak)
    if (this.saatAkiyor) {
      this.saat = Math.min(24, this.saat + (24 * dt) / SURE.gun)
      if (this.saat >= 24) this.saatAkiyor = false
    }
    if (this.yerlesme < 1) this.yerlesme = Math.min(1, this.yerlesme + dt / SURE.durum)
    this.atisHizi = this.yerlesti ? this.hedefHiz : this.atisHizi + (this.hedefHiz - this.atisHizi) * Math.min(1, dt * 3)
  }
}
