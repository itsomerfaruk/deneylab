import { rastgele } from '@/kutuphane/rastgele'

export interface Bakteri {
  x: number
  y: number
  aci: number
  direncli: boolean
  /** Bölünme 0-1; bölünmüyorsa undefined */
  bol?: number
  /** Ölüm 0-1; soluklaşarak kaybolur */
  olum?: number
  ad?: string
  faz: number
}
/** Bakterinin boyu ve eni (alanın eni 100) */
export const BOY = 13
export const EN = 5
const SURE = { bol: 0.75, olum: 1.5 }

/** Mikroskop alanındaki bakteriler. Hiçbiri yaşarken türünü değiştirmez: dirençli yalnızca dirençlinin bölünmesiyle çoğalır. */
export class BakteriAlani {
  l: Bakteri[] = []
  /** Alanın boyu; eni 100'dür */
  boy = 60
  private r: () => number
  constructor(tohum = 7) {
    this.r = rastgele(tohum)
  }
  private yeni(direncli: boolean): Bakteri {
    let [e, enAz]: [Bakteri | null, number] = [null, -1]
    for (let i = 0; i < 14; i++) {
      const b: Bakteri = { x: 8 + this.r() * 84, y: 8 + this.r() * (this.boy - 16), aci: this.r() * 3.14, direncli, faz: this.r() }
      const u = Math.min(99, ...this.l.map((k) => Math.hypot(k.x - b.x, k.y - b.y)))
      if (u > enAz) [e, enAz] = [b, u]
    }
    return e!
  }
  kur(duyarli: number, direncli: number, adlar: string[] = [], direncliAd?: string) {
    this.l = []
    for (const ad of adlar) this.l.push(Object.assign(this.yeni(ad === direncliAd), { ad }))
    for (let i = 0; i < direncli; i++) this.l.push(this.yeni(true))
    for (let i = 0; i < duyarli; i++) this.l.push(this.yeni(false))
  }
  private canli = (d: boolean) => this.l.filter((b) => b.direncli === d && b.olum === undefined)
  /** Bölünmekte olan iki sayılır */
  say(direncli: boolean) {
    return this.canli(direncli).reduce((t, b) => t + (b.bol === undefined ? 1 : 2), 0)
  }
  /** Sayıları hedefe getirir: fazla duyarlılar ölür, eksikler bölünmeyle tamamlanır. hemen: durağan görüntü */
  esitle(duyarli: number, direncli: number, hemen: boolean) {
    if (hemen) {
      this.l = this.l.filter((b) => b.olum === undefined)
      for (const b of this.l) b.bol = undefined
    }
    for (const [d, n] of [[false, duyarli], [true, direncli]] as const) {
      let fark = n - this.say(d)
      const bos = this.canli(d).filter((b) => b.bol === undefined)
      while (fark < 0 && bos.length) {
        const b = bos.splice(Math.floor(this.r() * bos.length), 1)[0]
        b.olum = 0
        fark++
      }
      while (fark > 0) {
        const b = bos.splice(Math.floor(this.r() * bos.length), 1)[0]
        if (!b) {
          // Bölünecek kalmadıysa sonraki karede sürer; alanda hiç yoksa kenardan girer
          if (!hemen && this.canli(d).length) break
          this.l.push(this.yeni(d))
        } else if (hemen) this.ayir(b)
        else b.bol = 0
        fark--
      }
    }
    if (hemen) {
      this.l = this.l.filter((b) => b.olum === undefined)
      for (let i = 0; i < 120; i++) this.ilerle(0.05, 0)
    }
  }
  /** Dolu kapta bölünme kadar kayıp olur: sayı ve oran değişmez */
  devir(n: number) {
    for (let i = 0; i < n; i++) {
      const bos = this.canli(false).filter((b) => b.bol === undefined)
      if (bos.length < 3) return
      bos[Math.floor(this.r() * bos.length)].bol = 0
      const kalan = bos.filter((b) => b.bol === undefined)
      kalan[Math.floor(this.r() * kalan.length)].olum = 0
    }
  }
  private ayir(b: Bakteri) {
    const [dx, dy] = [(Math.cos(b.aci) * BOY) / 2, (Math.sin(b.aci) * BOY) / 2]
    this.l.push({ x: b.x + dx, y: b.y + dy, aci: b.aci + (this.r() - 0.5) * 0.5, direncli: b.direncli, faz: this.r() })
    b.x -= dx
    b.y -= dy
    b.bol = undefined
  }
  ilerle(dt: number, kipirti = 1) {
    for (const b of [...this.l]) {
      if (b.bol !== undefined && (b.bol += dt / SURE.bol) >= 1) this.ayir(b)
      if (b.olum !== undefined) b.olum += dt / SURE.olum
      b.faz += dt * 0.11
      if (b.olum === undefined) {
        b.x += Math.sin(b.faz * 7.1) * dt * 1.1 * kipirti
        b.y += Math.cos(b.faz * 5.3) * dt * 1.1 * kipirti
        b.aci += Math.sin(b.faz * 3.7) * dt * 0.12 * kipirti
      }
    }
    this.l = this.l.filter((b) => (b.olum ?? 0) < 1)
    // Üst üste binmesinler
    for (let i = 0; i < this.l.length; i++)
      for (let j = i + 1; j < this.l.length; j++) {
        const [a, b] = [this.l[i], this.l[j]]
        const [dx, dy] = [b.x - a.x, b.y - a.y]
        const u = Math.hypot(dx, dy) || 0.1
        const it = Math.max(0, BOY * 0.86 - u) * dt * 1.4
        a.x -= (dx / u) * it
        a.y -= (dy / u) * it
        b.x += (dx / u) * it
        b.y += (dy / u) * it
      }
    for (const b of this.l) {
      b.x = Math.min(92, Math.max(8, b.x))
      b.y = Math.min(this.boy - 8, Math.max(8, b.y))
    }
  }
}
/** Görüntü, izlenen dirençli bakterinin çevresidir: dirençliler ikiye katlanarak alanı doldurur, oran hesaptakiyle aynı kalır */
export const ALAN = 34
export function ornek(duyarli: number, direncli: number, nesil: number): [number, number] {
  const d = Math.min(ALAN, 2 ** nesil)
  return duyarli ? [Math.min(ALAN - d, Math.round((d * duyarli) / direncli)), d] : [0, ALAN]
}
