import { describe, expect, it } from 'vitest'
import { ZarKutusu } from './zarKutusu'

const kur = () => {
  const k = new ZarKutusu(5, 5, 1)
  k.ekle('su', 0, 60)
  k.ekle('su', 1, 40)
  k.ekle('tuz', 0, 12)
  return k
}
describe('zarın iki yanındaki tanecikler', () => {
  it('izin verilmeyen tanecik zardan geçmez', () => {
    const k = kur()
    for (let i = 0; i < 3000; i++) k.ilerle(0.03)
    expect([k.say('su', 0), k.say('su', 1), k.say('tuz', 0), k.say('tuz', 1)]).toEqual([60, 40, 12, 0])
    for (const t of k.l) expect(t.yan ? t.x > 50 : t.x < 50).toBe(true)
  })
  it('istenen kadarı geçer, ötekiler kendi yanında kalır', () => {
    const k = kur()
    k.gecir('su', 1, 15)
    k.gecir('su', 0, 5)
    for (let i = 0; i < 1500; i++) k.ilerle(0.03)
    expect([k.say('su', 0), k.say('su', 1), k.say('tuz', 1)]).toEqual([50, 50, 0])
    expect(k.l.every((t) => t.gec === undefined)).toBe(true)
  })
  it('taneciğin hızı hiç değişmez', () => {
    const k = kur()
    const t = k.l[3]
    for (let i = 0; i < 400; i++) {
      const [x, y] = [t.x, t.y]
      k.ilerle(0.02)
      expect(Math.hypot(t.x - x, t.y - y)).toBeLessThanOrEqual(ZarKutusu.HIZ * 0.02 + 1e-9)
    }
  })
  it('durağan görüntüde geçiş hemen tamamlanır', () => {
    const k = kur()
    k.gecir('su', 1, 20, true)
    expect([k.say('su', 0), k.say('su', 1)]).toEqual([40, 60])
  })
})
