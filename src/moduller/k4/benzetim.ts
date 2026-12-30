import { polarMi, siga, type GazId } from './fizik'
import { HIBRIT, MOLEKULLER, elektronGrubu, type MolekulId, type V3 } from './molekuller'

/** Birim dördey [x, y, z, w]: molekül modelinin duruşu */
export type Dordey = [number, number, number, number]
const carpD = ([ax, ay, az, aw]: Dordey, [bx, by, bz, bw]: Dordey): Dordey => [
  aw * bx + ax * bw + ay * bz - az * by,
  aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw,
  aw * bw - ax * bx - ay * by - az * bz,
]
const eksen = (v: V3, derece: number): Dordey => {
  const a = (derece * Math.PI) / 360
  return [v[0] * Math.sin(a), v[1] * Math.sin(a), v[2] * Math.sin(a), Math.cos(a)]
}
export function dondur([x, y, z, w]: Dordey, [a, b, c]: V3): V3 {
  const [tx, ty, tz] = [2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)]
  return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx]
}
const ILK: Dordey = carpD(eksen([1, 0, 0], 16), eksen([0, 1, 0], -28))

/** Orbital görevinde molekülün düzlemi yatık başlar; hibritleşmeyen p orbitali dik görünür */
const ORBITAL_ILK: Dordey = carpD(carpD(eksen([1, 0, 0], 17), eksen([0, 1, 0], -22)), eksen([1, 0, 0], -90))

const HIZ = { bosalt: 1 / 1.1, doldur: 1 / 1.1, yonelme: 1.7, birlesme: 1.25, cevir: 150 }
export type HibritId = 'c2h6' | 'c2h4' | 'c2h2'

/** Molekül modelinin ve gaz hücresinin zaman içindeki hâli. Çizimden bağımsızdır; benzetim.test.ts ile denetlenir. */
export class Benzetim {
  gorev = 'g1'
  sinif = 9
  oynuyor = true
  altBosluk = 0
  zaman = 0
  /** model: döndürülen molekül · hucre: metal levhalı gaz hücresi */
  duzen: 'model' | 'hucre' = 'model'

  molekul: MolekulId = 'h2o'
  durus: Dordey = ILK
  /** Öğrenci modele dokununca kendi kendine dönme durur */
  elde = false
  /** Atomlar bağlandı mı? Görev 1'de Lewis yapısı doğrulanınca bağlanır */
  bagli = true
  birlesme = 1
  cift = false
  aci = false
  oklar = false

  /** Hücre: içindeki gaz, basıncı (atm) ve sıradaki gaz */
  gaz: GazId | null = null
  sirada: GazId | null = null
  basinc = 0
  alan = false
  ters = false
  /** 0-1: polar moleküllerin alana göre dönmesi */
  yonelme = 0

  /** 12. sınıf Görev 4: hibrit orbital sayısı, σ ve π örtüşmesi (0-1), çevrilen uç (derece) */
  hibrit: number | null = null
  sigma = 0
  pi = 0
  sigmaAcik = false
  piAcik = false
  cevirme = 0
  cevirHedef = 0
  direndi = false

  hazirla(gorev: string, sinif: number) {
    const { oynuyor, altBosluk } = this
    Object.assign(this, new Benzetim(), { oynuyor, altBosluk, gorev, sinif })
    if (gorev === 'g1') Object.assign(this, { molekul: 'h2o', bagli: false, birlesme: 0 })
    if (gorev === 'g2') this.molekul = 'co2'
    if (gorev === 'g3') this.duzen = 'hucre'
    if (gorev === 'g4' && sinif === 9) this.molekul = 'ch4'
    if (gorev === 'g4' && sinif === 12) this.hibritMolekulu('c2h6')
    if (gorev === 'g5') this.molekul = 'beh2'
  }
  molekulSec(m: MolekulId, bagli = true) {
    Object.assign(this, { molekul: m, cift: false, aci: false, durus: ILK, elde: false, bagli, birlesme: bagli ? 1 : 0 })
  }
  bagla() {
    this.bagli = true
  }
  /** Ekrana göre döndürür (derece) */
  cevir(yatay: number, dusey: number) {
    this.elde = true
    const d = carpD(carpD(eksen([1, 0, 0], dusey), eksen([0, 1, 0], yatay)), this.durus)
    const b = Math.hypot(...d)
    this.durus = d.map((x) => x / b) as Dordey
  }

  // --- Gaz hücresi ---
  hucreyeGec() {
    this.duzen = 'hucre'
  }
  /** Hücre önce boşaltılır, sonra yeni gazla dolar; iki gaz karışmaz. Alan kapanır. */
  gazSec(g: GazId) {
    if (g === this.gaz && !this.sirada) return
    this.sirada = g
    this.alan = false
    this.oklar = false
  }
  alanAc(x: boolean) {
    if (this.dolu) this.alan = x
  }
  kutupDegistir() {
    this.ters = !this.ters
    if (this.alan && this.gaz && polarMi(this.gaz)) this.yonelme = 0
  }
  get dolu() {
    return this.gaz !== null && this.sirada === null && this.basinc === 1
  }
  /** Sığaölçerin göstergesi (pF). Ölçüm alanla yapılır; alan kapalıyken boş hücrenin değeri durur. */
  get gosterge() {
    return this.alan && this.dolu ? siga(this.gaz) : siga(null)
  }
  /** Moleküller alana göre döndü mü? */
  get yoneldi() {
    return !!this.gaz && polarMi(this.gaz) && this.alan && this.yonelme === 1
  }
  get olculur() {
    return this.alan && this.dolu && (!polarMi(this.gaz!) || this.yonelme === 1)
  }

  // --- Orbitaller ---
  hibritMolekulu(m: HibritId) {
    this.molekulSec(m)
    Object.assign(this, { durus: ORBITAL_ILK, hibrit: null, sigma: 0, pi: 0, sigmaAcik: false, piAcik: false, cevirme: 0, cevirHedef: 0, direndi: false })
  }
  get hibritAdi() {
    return this.hibrit ? HIBRIT[this.hibrit] : null
  }
  /** Bir karbonda hibritleşmeye girmeyen p orbitali */
  get kalanP() {
    return this.hibrit ? 4 - this.hibrit : 3
  }
  /** Elektron grubu kadar hibrit orbital seçildiyse kurulur */
  hibritlestir(n: number) {
    const dogru = n === elektronGrubu(MOLEKULLER[this.molekul])
    if (dogru) this.hibrit = n
    return dogru
  }
  ortustur(tur: 'sigma' | 'pi') {
    if (!this.hibrit) return
    if (tur === 'sigma') this.sigmaAcik = true
    else if (this.sigma === 1 && this.kalanP) this.piAcik = true
  }
  get orbitalBitti() {
    return this.hibrit !== null && this.sigma === 1 && (this.kalanP === 0 || this.pi === 1)
  }
  /** Tek bağ çevresinde uç döner; π bağı varsa birkaç derece esner ve geri gelir */
  ucuCevir() {
    if (!this.orbitalBitti) return
    this.direndi = this.kalanP > 0
    if (this.direndi) this.cevirme = 14
    else this.cevirHedef += 120
  }

  get mesgul() {
    if (this.duzen === 'hucre') return this.sirada !== null || (this.alan && !!this.gaz && polarMi(this.gaz) && this.yonelme < 1) || (!this.alan && this.yonelme > 0)
    return (this.bagli && this.birlesme < 1) || (this.sigmaAcik && this.sigma < 1) || (this.piAcik && this.pi < 1) || this.cevirme !== this.cevirHedef
  }
  get hareketli() {
    return this.oynuyor || this.mesgul
  }
  ilerle(dt: number) {
    if (this.oynuyor) this.zaman += dt
    const yaklas = (x: number, hiz: number) => Math.min(1, x + hiz * dt)
    if (this.duzen === 'hucre') {
      if (this.sirada) {
        if (this.gaz !== this.sirada && this.basinc > 0) this.basinc = Math.max(0, this.basinc - dt * HIZ.bosalt)
        else {
          this.gaz = this.sirada
          this.basinc = yaklas(this.basinc, HIZ.doldur)
          if (this.basinc === 1) this.sirada = null
        }
      }
      if (this.alan && this.gaz && polarMi(this.gaz)) this.yonelme = yaklas(this.yonelme, HIZ.yonelme)
      else this.yonelme = Math.max(0, this.yonelme - HIZ.yonelme * dt)
      return
    }
    if (this.oynuyor && !this.elde && this.bagli) {
      const e = this.elde
      this.cevir(dt * 14, 0)
      this.elde = e
    }
    if (this.bagli) this.birlesme = yaklas(this.birlesme, HIZ.birlesme)
    if (this.sigmaAcik) this.sigma = yaklas(this.sigma, HIZ.birlesme)
    if (this.piAcik) this.pi = yaklas(this.pi, HIZ.birlesme)
    const f = this.cevirHedef - this.cevirme
    if (f) this.cevirme = Math.abs(f) < HIZ.cevir * dt * (this.direndi ? 0.2 : 1) ? this.cevirHedef : this.cevirme + Math.sign(f) * HIZ.cevir * dt * (this.direndi ? 0.2 : 1)
  }
}
