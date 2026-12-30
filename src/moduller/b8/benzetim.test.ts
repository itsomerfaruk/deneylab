import { describe, expect, it } from 'vitest'
import { Benzetim } from './benzetim'
import { yillar } from './fizik'
import { gorunen, tarif } from './Sema'

const kur = (g: string) => {
  const b = new Benzetim()
  b.hazirla(g)
  return b
}
const bekle = (b: Benzetim, sn: number, dt = 0.037) => { for (let t = 0; t < sn; t += dt) b.ilerle(dt) }

describe('yılların akışı', () => {
  it('kare hızı ne olursa olsun sonuç tablodaki sayıdır', () => {
    for (const dt of [0.016, 0.037, 0.1]) {
      const b = kur('g3')
      b.kurtlariCikar()
      for (let i = 0; i < 4; i++) { b.yilIlerlet(10); bekle(b, 5.4, dt) }
      expect(b.yil).toBe(40)
      expect(b.gecmis).toHaveLength(41)
      expect(b.gecmis.map((o) => o.g)).toEqual(yillar(40, 'olagan', { b: 70, g: 1000, w: 0 }).map((o) => o.g))
    }
  })
  it('bir yıl yaklaşık yarım saniyedir; yıllar sınırda durur', () => {
    const b = kur('g1')
    b.yilIlerlet(1)
    bekle(b, 0.4)
    expect(b.mesgul).toBe(true)
    bekle(b, 0.2)
    expect([b.mesgul, b.yil]).toEqual([false, 1])
    b.yilIlerlet(10)
    bekle(b, 6)
    expect(b.yil).toBe(10)
    b.yilIlerlet(1)
    expect(b.mesgul).toBe(false)
  })
  it('azaltılmış harekette yıllar tek adımda ilerler', () => {
    const b = kur('g4')
    b.basla(3000)
    b.yilIlerlet(100, true)
    expect([b.yil, b.mesgul, Math.round(b.o.g / 100)]).toEqual([100, false, 23])
  })
  it('ayar değişince yeni deneme 0. yıldan başlar', () => {
    const b = kur('g1')
    b.yilIlerlet(5, true)
    b.yagisSec('az')
    expect([b.yil, b.o.b, b.gecmis.length]).toEqual([0, 70, 1])
    const c = kur('g4')
    c.basla(200)
    c.yilIlerlet(10, true)
    c.yagisSec('az')
    expect([c.yil, c.o.g, c.o.b]).toEqual([0, 200, 42])
  })
  it('durdurulunca yıllar bitene kadar sürer, sonra sahne durur', () => {
    const b = kur('g3')
    b.oynuyor = false
    b.yilIlerlet(1)
    expect(b.hareketli).toBe(true)
    bekle(b, 0.7)
    expect([b.hareketli, b.zaman]).toEqual([false, 0])
  })
})

describe('sahnedeki hayvanlar', () => {
  it('sayaçla birlikte değişir ve sahneye sığar', () => {
    const b = kur('g3')
    expect(gorunen(b)).toEqual({ geyik: 10, kurt: 4 })
    b.kurtlariCikar()
    b.yilIlerlet(10, true)
    b.yilIlerlet(1, true)
    expect(gorunen(b)).toEqual({ geyik: 35, kurt: 0 })
    expect(tarif(b)).toContain('11. yıl: 3450 kızılgeyik, bitki yüzde 30, kurt yok.')
    const c = kur('g4')
    c.basla(200)
    expect(gorunen(c).geyik).toBe(2)
    for (const g of yillar(100, 'olagan', { b: 70, g: 3000, w: 0 })) expect(g.g / 100).toBeLessThan(44.5)
  })
})
