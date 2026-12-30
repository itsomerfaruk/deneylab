import { DENEMELER, DERISIMLER, type DenemeId, type DerisimId, type KopruId } from './baslangic'
import { AKIM, DERISIM, DURAKLAR, METAL, OMUR, anot, katot, pilDurumu, tepkimeOlur, znCuGerilimi, type Metal } from './fizik'

/** Ekrandaki hızlar (1/s): gerçekte dakikalar ve günler süren olaylar hızlandırılmıştır */
const HIZ = { dal: 1 / 0.9, tepkime: 1 / 5.5, bekle: 1 / 2.6, kopru: 1 / 1.1, durak: 1 / 6, olay: 1 / 1.5, voltOlay: 1 / 3.6 }
/** Köprüden geçen tanecikler sayılırken en az bu kadar olay izlenir (bir olay: 2 elektron) */
export const SAYIM = 4
export interface YariHucre {
  metal: Metal | null
  /** Çözeltideki metal iyonu */
  iyon: Metal | null
}
const bos = (): YariHucre => ({ metal: null, iyon: null })
const dolu = (m: Metal): YariHucre => ({ metal: m, iyon: m })

/** Dört beherin ve pilin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  gorev = 'g1'
  oynuyor = true
  altBosluk = 0
  zaman = 0

  /** Görev 1: levhanın dalması ve tepkimenin ilerlemesi (0-1) */
  deneme: DenemeId = 'zn-cu'
  dalma: Partial<Record<DenemeId, number>> = {}
  ilerleme: Partial<Record<DenemeId, number>> = {}

  /** Pil */
  sol = bos()
  sag = bos()
  /** Levhanın kaba inişi (0-1) */
  dalis = { sol: 1, sag: 1 }
  oturmadi = false
  tel = false
  /** Voltmetrenin "−" ucu sağdaki levhaya mı bağlı? */
  ters = false
  /** Anot ile katodun adı öğrenildi mi? (lab.tsx yazar) */
  adiGorunur = false
  kopru: KopruId = 'yok'
  /** Takılı köprünün yerine oturması (0-1) */
  kopruY = 0
  /** Çıkarılmakta olan köprü */
  kalkan: KopruId | null = null
  alet: 'volt' | 'amper' = 'volt'
  /** Tamamlanan olay sayısı ve sürmekte olanın payı; bir olayda telden 2 elektron geçer */
  olay = 0
  olayP = 0
  /** Köprü değişeli beri geçen süre (0-1) */
  izleme = 0

  /** Görev 5: geçen süre (saat), varılacak durak ve karşılaştırma pili */
  saat = 0
  hedefSaat = 0
  derisim: DerisimId | null = null

  hazirla(gorev: string) {
    const { oynuyor, altBosluk } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, gorev })
    if (gorev === 'g3' || gorev === 'g5') Object.assign(this, { sol: dolu('zn'), sag: dolu('cu'), tel: true, kopru: 'kno3', kopruY: 1 })
    if (gorev === 'g3') this.alet = 'amper'
    if (gorev === 'g4') Object.assign(this, { tel: true, kopru: 'kno3', kopruY: 1 })
  }

  // --- Görev 1 ---
  denemeSec(id: DenemeId) {
    this.deneme = id
  }
  daldir() {
    this.dalma[this.deneme] ??= 0
  }
  get denemeBilgi() {
    return DENEMELER.find((d) => d.id === this.deneme)!
  }
  bitti(id: DenemeId) {
    return this.ilerleme[id] === 1
  }

  // --- Pil ---
  cozeltiKoy(yan: 'sol' | 'sag', iyon: Metal) {
    // Yeni çözelti gelince uymayan levha kaptan çıkar
    const eski = this[yan].metal
    this[yan] = { iyon, metal: eski === iyon ? eski : null }
    this.oturmadi = false
  }
  levhaKoy(yan: 'sol' | 'sag', metal: Metal) {
    this.oturmadi = this[yan].iyon !== metal
    if (this.oturmadi || this[yan].metal === metal) return
    this[yan] = { ...this[yan], metal }
    this.dalis = { ...this.dalis, [yan]: 0 }
  }
  /** Görev 4: metal kendi çözeltisiyle birlikte gelir */
  yariHucreSec(yan: 'sol' | 'sag', m: Metal) {
    if (this[yan === 'sol' ? 'sag' : 'sol'].metal === m) return
    this[yan] = dolu(m)
    this.sayacSifirla()
  }
  yerDegistir() {
    ;[this.sol, this.sag] = [this.sag, this.sol]
    this.sayacSifirla()
  }
  uclariDegistir() {
    this.ters = !this.ters
  }
  telBagla() {
    this.tel = true
  }
  kopruTak(k: KopruId) {
    if (k === this.kopru) return
    // Takılı köprü önce kalkar; kalkarken fikir değişirse yalnızca sıradaki köprü değişir
    if (!this.kalkan) {
      if (this.kopru !== 'yok') this.kalkan = this.kopru
      else this.kopruY = 0
    }
    this.kopru = k
    this.sayacSifirla()
  }
  private sayacSifirla() {
    Object.assign(this, { olay: 0, olayP: 0, izleme: 0 })
  }

  get kurulu() {
    return !!this.sol.metal && !!this.sag.metal && this.sol.metal !== this.sag.metal && this.dalis.sol === 1 && this.dalis.sag === 1
  }
  /** Devre kapalı mı? Köprüde iyon yoksa veya uçları çözeltide değilse kapanmaz */
  get kapali() {
    return this.kurulu && this.tel && this.kopru === 'kno3' && this.kopruY === 1 && !this.kalkan
  }
  get anot() {
    return this.kurulu ? anot(this.sol.metal!, this.sag.metal!) : null
  }
  get katot() {
    return this.kurulu ? katot(this.sol.metal!, this.sag.metal!) : null
  }
  /** Elektronlar telde sağa mı gidiyor? */
  get saga() {
    return this.anot !== null && this.sol.metal === this.anot
  }
  get derisimler() {
    if (this.gorev !== 'g5') return { zn: DERISIM, cu: DERISIM }
    if (this.derisim) return DERISIMLER.find((d) => d.id === this.derisim)!
    return pilDurumu(this.saat)
  }
  get tukendi() {
    return this.gorev === 'g5' && !this.derisim && this.saat >= OMUR - 1e-6
  }
  /** Pilin gerilimi (V), işaretsiz */
  get gerilim() {
    if (!this.kapali) return 0
    if (this.gorev === 'g5') {
      if (!this.derisim) return pilDurumu(this.saat).gerilim
      const d = this.derisimler
      return znCuGerilimi(d.zn, d.cu)
    }
    return METAL[this.katot!].e0 - METAL[this.anot!].e0
  }
  /** Voltmetrenin gösterdiği: "+" ucun bağlı olduğu levhanın ötekine göre gerilimi */
  get voltmetre() {
    const v = this.saga ? this.gerilim : -this.gerilim
    return this.ters ? -v : v
  }
  /** Ampermetrenin gösterdiği (mA) */
  get miliamper() {
    return this.alet === 'amper' && this.kapali && !this.tukendi ? AKIM * 1000 : 0
  }
  /** Tanecikler ilerliyor mu? Voltmetre elektriği neredeyse hiç geçirmez; ekranda çok yavaş görünür */
  get akiyor() {
    return this.kapali && !this.tukendi && (this.gorev !== 'g5' || this.saat < this.hedefSaat)
  }
  /** Görev 3: bu köprüyle akım okundu, geçen tanecikler sayıldı mı? */
  get sayildi() {
    if (this.kalkan || (this.kopru !== 'yok' && this.kopruY < 1)) return false
    return this.kopru === 'kno3' ? this.olay >= SAYIM : this.izleme === 1
  }

  // --- Görev 5 ---
  get durak() {
    return DURAKLAR.findIndex((d) => Math.min(d, OMUR) >= this.saat - 1e-6)
  }
  ilerlet() {
    if (this.derisim || this.saat < this.hedefSaat) return
    const s = DURAKLAR[this.durak + 1]
    if (s === undefined) return
    // Tablodaki 1072 saat, pilin ömrünün yuvarlanmış değeridir
    this.hedefSaat = s === 1072 ? OMUR : s
    this.alet = 'amper'
  }
  derisimSec(d: DerisimId | null) {
    this.derisim = d
    this.alet = 'volt'
    if (d === null) Object.assign(this, { saat: 0, hedefSaat: 0 })
  }

  get mesgul() {
    if (this.gorev === 'g1') return Object.keys(this.dalma).some((k) => !this.bitti(k as DenemeId))
    return this.dalis.sol < 1 || this.dalis.sag < 1 || this.kalkan !== null || (this.kopru !== 'yok' && this.kopruY < 1) || this.saat < this.hedefSaat || (this.gorev === 'g3' && !this.sayildi)
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }
  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    if (this.gorev === 'g1') {
      for (const { id, levha, iyon } of DENEMELER) {
        if (this.dalma[id] === undefined) continue
        this.dalma[id] = Math.min(1, this.dalma[id]! + dt * HIZ.dal)
        if (this.dalma[id]! < 1) continue
        this.ilerleme[id] = Math.min(1, (this.ilerleme[id] ?? 0) + dt * (tepkimeOlur(levha, iyon) ? HIZ.tepkime : HIZ.bekle))
      }
      return
    }
    if (this.dalis.sol < 1 || this.dalis.sag < 1) this.dalis = { sol: Math.min(1, this.dalis.sol + dt * HIZ.dal), sag: Math.min(1, this.dalis.sag + dt * HIZ.dal) }
    // Köprü: önce eskisi kalkar, sonra yenisi iner
    if (this.kalkan) {
      this.kopruY = Math.max(0, this.kopruY - dt * HIZ.kopru)
      if (this.kopruY === 0) this.kalkan = null
    } else if (this.kopru !== 'yok') this.kopruY = Math.min(1, this.kopruY + dt * HIZ.kopru)
    if (!this.kalkan && (this.kopru === 'yok' || this.kopruY === 1)) this.izleme = Math.min(1, this.izleme + dt * HIZ.bekle)

    if (this.saat < this.hedefSaat) {
      const once = [...DURAKLAR].reverse().find((d) => d < this.hedefSaat - 1e-6)!
      this.saat = Math.min(this.hedefSaat, this.saat + (this.hedefSaat - once) * dt * HIZ.durak)
      if (this.saat === this.hedefSaat) this.alet = 'volt'
    }
    if (this.akiyor && (this.oynuyor || (this.gorev === 'g3' && !this.sayildi))) {
      this.olayP += dt * (this.alet === 'amper' ? HIZ.olay : HIZ.voltOlay)
      if (this.olayP >= 1) {
        this.olayP -= 1
        this.olay++
      }
    }
  }
}
