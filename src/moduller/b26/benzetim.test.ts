import { describe, expect, it } from 'vitest'
import { ALAN, BakteriAlani, ornek } from './bakteriler'
import { Benzetim } from './benzetim'
import { DIRENCLI_KOLONI, nesiller, say } from './fizik'
import { KOLONI_YERI } from './koloniler'
import { tarif } from './Sema'

const kur = (g: string) => {
  const b = new Benzetim()
  b.hazirla(g)
  return b
}
const bekle = (b: Benzetim, sn: number) => { for (let t = 0; t < sn; t += 0.04) b.ilerle(0.04) }

describe('kaplar', () => {
  it('kare hızı ne olursa olsun nesiller tablodaki sayıdır', () => {
    const b = kur('g3')
    b.ortamSec(true)
    for (let i = 0; i < 4; i++) { b.ilerlet(5); bekle(b, 4) }
    expect(b.nesil).toBe(20)
    expect(b.gecmisA).toEqual(nesiller(20, true))
    b.ilerlet(1)
    expect(b.mesgul).toBe(false)
  })
  it('ortam değişince yeni deneme 0. nesilden başlar', () => {
    const b = kur('g3')
    b.ortamSec(true)
    b.ilerlet(5, true)
    b.ortamSec(false)
    expect([b.nesil, say(b.a).direncli]).toEqual([0, 10])
  })
  it('Görev 4: dolu ve dirençli kap; önce kaldırılır, sonra yeniden verilir', () => {
    const b = kur('g4')
    b.ortamSec(true)
    expect(b.asama).toBe('hazir')
    b.ortamSec(false)
    b.ilerlet(20, true)
    b.ortamSec(true)
    b.ilerlet(5, true)
    expect([b.asama, b.nesil, say(b.a).toplam]).toEqual(['yeniden', 5, 1_000_000])
  })
  it('kopyalar sırayla yapılır; koloniler damgadan sonra büyür', () => {
    const b = kur('g2')
    for (let k = 0; k < 3; k++) {
      b.kopyala()
      bekle(b, 4)
      expect([b.kopya, b.buyume(k)]).toEqual([k, 0])
      bekle(b, 4)
      expect([b.kopya, b.buyume(k), b.kap]).toEqual([k + 1, 1, k + 1])
    }
    b.kopyala()
    expect(b.mesgul).toBe(false)
  })
  it('ekran okuyucu metni', () => {
    const b = kur('g3')
    b.ortamSec(true)
    b.ilerlet(4, true)
    expect(tarif(b)).toContain('4. nesil, antibiyotikli kap: 260 bakteri, yüzde 62 dirençli.')
  })
  it('koloniler kabın içindedir ve üst üste binmez', () => {
    expect(KOLONI_YERI).toHaveLength(100)
    for (const [i, [x, y]] of KOLONI_YERI.entries()) {
      expect(Math.hypot(x, y)).toBeLessThan(1)
      for (const [a, b] of KOLONI_YERI.slice(i + 1)) expect(Math.hypot(a - x, b - y)).toBeGreaterThan(0.11)
    }
    expect(DIRENCLI_KOLONI.every((n) => n >= 1 && n <= 100)).toBe(true)
  })
})

describe('mikroskop alanı', () => {
  it('hiçbir bakteri yaşarken türünü değiştirmez', () => {
    const a = new BakteriAlani(3)
    a.kur(33, 1)
    const tur = new Map(a.l.map((b) => [b, b.direncli]))
    const l = nesiller(20, true)
    for (let n = 0; n <= 20; n++) {
      const s = say(l[n])
      const [u, d] = ornek(s.duyarli, s.direncli, n)
      for (let i = 0; i < 40; i++) {
        a.esitle(u, d, false)
        a.ilerle(0.05)
        for (const b of a.l) {
          if (tur.has(b)) expect(b.direncli).toBe(tur.get(b))
          else tur.set(b, b.direncli)
        }
      }
      expect([a.say(false), a.say(true)]).toEqual([u, d])
    }
    expect(a.say(false)).toBe(0)
  })
  it('örnekteki oran, sığdığı nesillerde hesaptakiyle aynıdır', () => {
    const l = nesiller(20, true)
    for (const n of [4, 5, 6, 10]) {
      const s = say(l[n])
      const [u, d] = ornek(s.duyarli, s.direncli, n)
      expect(Math.abs(d / (u + d) - s.direncli / s.toplam)).toBeLessThan(0.02)
      expect(u + d).toBeLessThanOrEqual(ALAN)
    }
  })
  it('durağan görüntü doğrudan son sayıları gösterir', () => {
    const a = new BakteriAlani(3)
    a.kur(12, 0, ['C'], 'C')
    a.esitle(0, 4, true)
    expect([a.say(false), a.say(true), a.l.length, a.l.filter((b) => b.ad === 'C').length]).toEqual([0, 4, 4, 1])
  })
})
