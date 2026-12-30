import { ACI, DURUMLAR, paziKuvveti, type KasId, type Yuk } from './fizik'

/** Dönme hızı (derece/s), kasılma ve gevşeme süresi (s), yükün inişi (s), yakınlaşma ve kayma süresi (s) */
export const SURE = { hiz: 48, gecis: 0.45, inis: 5, yakin: 1.1, kayma: 1.6, deneme: 2.6 }
/** Görev 3'te kapatılan parça: PARCALAR sırası */
export const PARCA = { yok: 0, sinyal: 1, kiris: 2, eklem: 3, kemik: 4 } as const
const BASLANGIC: Record<string, number> = { g1: 45, g2: 90, g3: 45, g4: 90, g5: 45 }
const git = (x: number, hedef: number, adim: number) => (Math.abs(hedef - x) <= adim ? hedef : x + Math.sign(hedef - x) * adim)

/** Kolun ve sarkomerin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  gorev = 'g1'
  oynuyor = true
  altBosluk = 0
  zaman = 0

  /** Dirseğin bükülmesi (derece) */
  aci = 45
  /** Basılı sinyaller */
  sinyal: Record<KasId, boolean> = { pazi: false, uc: false }
  /** Kasılma 0-1; sinyali biraz geriden izler */
  kasili: Record<KasId, number> = { pazi: 0, uc: 0 }
  /** Önkol elle tutuluyor veya dayanıyor: kas çekse de dönmez */
  tutulan = false
  /** Elle (sürgüyle) istenen açı */
  istenen: number | null = null

  /** Görev 2: süren deneme ve süresi */
  deneme: number | null = null
  denemeT = 0
  itildi = false
  /** Görev 3 */
  parca = 0
  denendi = false
  /** Görev 4 */
  yuk: Yuk = 0
  iniyor = false
  /** Görev 5 */
  duzey = 0
  yakin = 1
  durum = 0
  boy: number = DURUMLAR[0].boy
  /** Cetvelde ölçü çizgisi duran uzunluk */
  olculen: string | null = null

  hazirla(gorev: string) {
    const { oynuyor, altBosluk, zaman } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, zaman, gorev, aci: BASLANGIC[gorev] ?? 45 })
    if (gorev === 'g2' || gorev === 'g4') {
      this.sinyal = { pazi: true, uc: false }
      this.kasili = { pazi: 1, uc: 0 }
      this.tutulan = gorev === 'g2'
    }
  }

  // Görev 1
  sinyalVer(k: KasId, x: boolean) {
    this.sinyal = { ...this.sinyal, [k]: x }
    this.istenen = null
  }
  /** Önkolu elle bir açıya getirmek; sinyaller kesilir */
  getir(aci: number) {
    this.sinyal = { pazi: false, uc: false }
    this.istenen = Math.min(ACI.enCok, Math.max(ACI.enAz, aci))
  }
  get ikisiBirden() {
    return this.sinyal.pazi && this.sinyal.uc
  }

  // Görev 2: her deneme 90°'den başlar
  dene(i: number) {
    Object.assign(this, { aci: 90, deneme: i, denemeT: 0, tutulan: false, istenen: null, itildi: false, sinyal: { pazi: i === 0, uc: i === 2 }, kasili: { pazi: 1, uc: 0 } })
    if (i === 2) this.kasili = { pazi: 0, uc: 0 }
  }
  /** Gevşek kasla önkolu elle biraz açmak */
  it() {
    if (this.deneme === 1 && !this.mesgul) Object.assign(this, { istenen: 78, itildi: true })
  }

  // Görev 3
  parcaKapat(i: number) {
    Object.assign(this, { parca: i, denendi: false, aci: 45, sinyal: { pazi: false, uc: false }, kasili: { pazi: 0, uc: 0 }, denemeT: 0 })
  }
  parcaDene() {
    Object.assign(this, { denendi: true, denemeT: 0, aci: 45, sinyal: { pazi: true, uc: false }, kasili: { pazi: 0, uc: 0 } })
  }
  /** Kas ile kemik arasındaki bağ kopuksa kas ne kadar geri çekildi 0-1 */
  get geriCekilme() {
    return this.gorev === 'g3' && this.parca === PARCA.kiris ? this.kasili.pazi : 0
  }
  /** Kemik sert değilse önkolun eğrilmesi 0-1 */
  get egrilme() {
    return this.gorev === 'g3' && this.parca === PARCA.kemik ? this.kasili.pazi : 0
  }

  // Görev 4
  yukKoy(y: Yuk) {
    Object.assign(this, { yuk: y, aci: 90, iniyor: false })
  }
  indir() {
    Object.assign(this, { yuk: 2, aci: 90, iniyor: true })
  }

  // Görev 5
  duzeyAc(i: number) {
    Object.assign(this, { duzey: i, yakin: 0 })
  }
  durumSec(i: number) {
    this.durum = i
  }

  /** Pazı kirişindeki kuvvet yazısı için: kas çekiyor mu? */
  ceken(k: KasId) {
    return this.kasili[k] > 0.5
  }
  get kuvvet() {
    return this.gorev === 'g4' && !this.iniyor && this.aci === 90 ? paziKuvveti(this.yuk) : null
  }
  /** Açının gideceği yer; dönmüyorsa null */
  private get hedef(): number | null {
    if (this.istenen !== null) return this.istenen
    if (this.tutulan || this.ikisiBirden) return null
    if (this.gorev === 'g3') return this.kasili.pazi > 0.4 && this.parca === PARCA.yok ? 110 : null
    if (this.gorev === 'g4') return this.iniyor ? 45 : null
    if (this.gorev === 'g2') return this.kasili.pazi > 0.4 && this.sinyal.pazi ? 120 : this.kasili.uc > 0.4 ? 0 : null
    if (this.gorev === 'g1') return this.kasili.pazi > 0.4 && this.sinyal.pazi ? ACI.enCok : this.kasili.uc > 0.4 && this.sinyal.uc ? ACI.enAz : null
    return null
  }
  get mesgul() {
    if (this.gorev === 'g5') return this.yakin < 1 || this.boy !== DURUMLAR[this.durum].boy
    const h = this.hedef
    if (h !== null && h !== this.aci) return true
    if ((['pazi', 'uc'] as const).some((k) => this.kasili[k] !== +this.sinyalVar(k))) return true
    return (this.deneme !== null || this.denendi) && this.denemeT < SURE.deneme
  }
  private sinyalVar(k: KasId) {
    return this.sinyal[k] && !(this.gorev === 'g3' && this.parca === PARCA.sinyal)
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }
  /** Durağan görüntüde bir durumdan ötekine doğrudan geçilir */
  atla() {
    for (let i = 0; i < 400 && this.mesgul; i++) this.ilerle(0.05)
  }
  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    this.denemeT += dt
    for (const k of ['pazi', 'uc'] as const) this.kasili[k] = git(this.kasili[k], +this.sinyalVar(k), dt / SURE.gecis)
    const h = this.hedef
    if (h !== null) {
      this.aci = git(this.aci, h, dt * (this.gorev === 'g4' ? 45 / SURE.inis : SURE.hiz))
      if (this.aci === this.istenen) this.istenen = null
    }
    if (this.gorev === 'g5') {
      this.yakin = Math.min(1, this.yakin + dt / SURE.yakin)
      this.boy = git(this.boy, DURUMLAR[this.durum].boy, (dt * 0.8) / SURE.kayma)
    }
  }
}
