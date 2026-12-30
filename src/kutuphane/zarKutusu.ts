import { rastgele } from './rastgele'

/** Zarın iki yanında gezen tanecikler. Kutunun eni 100 birimdir, zar ortadadır. */
export interface ZarTanecigi {
  tur: string
  /** 0: sol, 1: sağ */
  yan: 0 | 1
  x: number
  y: number
  yon: number
  /** Zardan geçmesine izin verildi; gideceği yan */
  gec?: 0 | 1
  /** Az önce geçti; hemen geri dönmesin */
  dinlen: number
}

/**
 * Taneciklerin hızı hiç değişmez; yalnızca yönleri değişir. Kaçının geçeceği hesaptan gelir (gecir), hangisinin geçeceği rastgeledir.
 * Geçemeyen tanecik zardan geri döner.
 */
export class ZarKutusu {
  l: ZarTanecigi[] = []
  boy = 80
  /** Bir saniyede alınan yol (birim) */
  static readonly HIZ = 13
  r: () => number
  constructor(tohum: number, public zarKalinligi = 5, public yaricap = 1.2) {
    this.r = rastgele(tohum)
  }
  ekle(tur: string, yan: 0 | 1, n: number) {
    for (let i = 0; i < n; i++) this.l.push({ tur, yan, x: this.rx(yan), y: this.r() * this.boy, yon: this.r() * 6.283, dinlen: 0 })
  }
  private rx(yan: 0 | 1) {
    const k = this.zarKalinligi / 2 + this.yaricap
    return yan ? 50 + k + this.r() * (50 - k - this.yaricap) : this.yaricap + this.r() * (50 - k - this.yaricap)
  }
  /** Geçmekte olan tanecik, gittiği yanda sayılır */
  say(tur: string, yan: 0 | 1) {
    return this.l.reduce((n, t) => n + +(t.tur === tur && (t.gec ?? t.yan) === yan), 0)
  }
  /** Bu türden n taneciği karşıya yollar: zara en yakın olanlar seçilir */
  gecir(tur: string, hedef: 0 | 1, n: number, hemen = false) {
    if (n <= 0) return
    const aday = this.l.filter((t) => t.tur === tur && t.gec === undefined && t.yan !== hedef).sort((a, b) => a.dinlen - b.dinlen || Math.abs(a.x - 50) - Math.abs(b.x - 50))
    for (const t of aday.slice(0, n)) {
      if (hemen) {
        t.yan = hedef
        t.x = this.rx(hedef)
      } else t.gec = hedef
    }
  }
  /** Yarıda kalan geçişleri bitirir (durağan görüntü) */
  bitir() {
    for (const t of this.l) if (t.gec !== undefined) {
      t.yan = t.gec
      t.gec = undefined
      t.x = this.rx(t.yan)
    }
  }
  ilerle(dt: number) {
    const { boy, yaricap: r } = this
    const k = this.zarKalinligi / 2 + r
    const yol = ZarKutusu.HIZ * dt
    for (const t of this.l) {
      t.dinlen = Math.max(0, t.dinlen - dt)
      t.yon += (this.r() - 0.5) * 5 * Math.sqrt(dt)
      if (t.gec !== undefined) {
        // Zara yönelir, içinden dik geçer
        const h = t.gec ? 0 : Math.PI
        t.yon = Math.abs(t.x - 50) < k + 1 ? h : t.yon + Math.sin(h - t.yon) * Math.min(1, dt * 7)
      }
      t.x += Math.cos(t.yon) * yol
      t.y += Math.sin(t.yon) * yol
      if (t.gec !== undefined && (t.gec ? t.x > 50 + k : t.x < 50 - k)) {
        t.yan = t.gec
        t.gec = undefined
        t.dinlen = 1.6
      }
      const [x0, x1] = t.gec !== undefined ? [r, 100 - r] : t.yan ? [50 + k, 100 - r] : [r, 50 - k]
      if (t.x < x0) { t.x = x0; t.yon = Math.PI - t.yon }
      if (t.x > x1) { t.x = x1; t.yon = Math.PI - t.yon }
      if (t.y < r) { t.y = r; t.yon = -t.yon }
      if (t.y > boy - r) { t.y = boy - r; t.yon = -t.yon }
    }
  }
}
