import { describe, expect, it } from 'vitest'
import { ZarKutusu } from '@/kutuphane/zarKutusu'
import { Benzetim } from './benzetim'
import { SAYIM_DAKIKALARI, sayim } from './fizik'
import { boyaEsitle } from './tanecikler'
import { patatesSuyu } from './veri'

const kur = (g: string) => {
  const b = new Benzetim()
  b.hazirla(g)
  return b
}
const bekle = (b: Benzetim, sn: number, her?: () => void) => {
  for (let i = 0; i < Math.round(sn * 20); i++) {
    b.ilerle(0.05)
    her?.()
  }
}

describe('Görev 1', () => {
  it('altı dakika sırayla sayılır, 20. dakikaya hızla gelinir', () => {
    const b = kur('g1')
    const l: number[] = []
    for (let i = 0; i < 5; i++) {
      b.dakikaIzle()
      bekle(b, 4.2)
      l.push(b.sayilan!)
    }
    b.hizlandir()
    bekle(b, 8)
    expect([b.dk, b.sayilar.sol, b.sayilar.sag]).toEqual([20, 320, 320])
    b.dakikaIzle()
    bekle(b, 4.2)
    expect([...l, b.sayilan]).toEqual([...SAYIM_DAKIKALARI])
  })
  it('görünümdeki tanecikler sayaçla aynıdır; dakika boyunca geçiş de sürer', () => {
    const b = kur('g1')
    const k = new ZarKutusu(3, 4, 1.05)
    const d = { saga: 0, sola: 0, dk: -1, t: 0 }
    boyaEsitle(k, b, d, false)
    for (let i = 0; i < 4; i++) {
      b.dakikaIzle()
      for (let j = 0; j < 90; j++) {
        b.ilerle(0.05)
        boyaEsitle(k, b, d, false)
        k.ilerle(0.05)
      }
      for (let j = 0; j < 40; j++) {
        boyaEsitle(k, b, d, false)
        k.ilerle(0.05)
      }
      expect([k.say('boya', 0), k.say('boya', 1)]).toEqual([sayim(i + 1).sol, sayim(i + 1).sag])
    }
  })
  it('durağan görüntü de sayaçla aynıdır', () => {
    const b = kur('g1')
    const k = new ZarKutusu(3, 4, 1.05)
    b.dk = 20
    boyaEsitle(k, b, { saga: 0, sola: 0, dk: -1, t: 0 }, true)
    expect([k.say('boya', 0), k.say('boya', 1)]).toEqual([320, 320])
  })
})

describe('Görev 2', () => {
  it('enerji kesilince yalnızca enerji harcanan geçişler durur', () => {
    const b = kur('g2')
    for (const [m, surer] of [['glikoz', true], ['su', true], ['sodyum', false], ['bakteri', false]] as const) {
      b.maddeSec(m)
      b.enerjiAyarla(false)
      bekle(b, 6)
      expect(b.gozlendi).toBe(true)
      expect(b.gecenler.some((x) => x > 0), m).toBe(surer)
      b.enerjiAyarla(true)
      bekle(b, 6)
      expect(b.gecenler.some((x) => x > 0), m).toBe(true)
    }
  })
})

describe('Görev 3 ve 4', () => {
  it('hücre yavaşça hesaplanan hacme gelir', () => {
    const b = kur('g3')
    b.cozeltiSec(1.8)
    expect(b.yerlesti).toBe(false)
    bekle(b, 4)
    expect([Math.round(b.hacim), b.suSayaci]).toEqual([70, [60, 75]])
  })
  it('alyuvar saf suda yırtılır, soğan hücresi yırtılmaz', () => {
    const b = kur('g3')
    b.cozeltiSec(0)
    bekle(b, 1)
    expect(b.patladi).toBe(false)
    bekle(b, 3)
    expect(b.patladi).toBe(true)
    const s = kur('g4')
    s.cozeltiSec(0)
    bekle(s, 4)
    expect([s.patladi, Math.round(s.hacim)]).toEqual([false, 107])
  })
  it('yeni çözelti yeni hücreyle başlar', () => {
    const b = kur('g4')
    b.cozeltiSec(0.6)
    bekle(b, 4)
    b.cozeltiSec(0)
    expect(Math.round(b.hacim)).toBe(100)
  })
})

describe('Görev 5', () => {
  it('adımlar yalnızca sırayla yapılır', () => {
    const b = kur('g5')
    b.koy()
    b.bekle()
    expect(b.asama).toBe('hazir')
    b.tart()
    bekle(b, 2)
    expect(b.terazi).toBeGreaterThan(0)
    bekle(b, 4)
    expect(b.asama).toBe('tartildi')
    b.koy()
    bekle(b, 2)
    b.bekle()
    bekle(b, 3)
    expect(b.sureDk).toBeGreaterThan(10)
    bekle(b, 4)
    expect([b.asama, b.sureDk]).toEqual(['bitti', 30])
    b.tart()
    bekle(b, 6)
    expect(b.asama).toBe('son')
  })
  it('su sayacının yönü kütledeki değişimle uyuşur', () => {
    const [i0, d0] = patatesSuyu(0, 1)
    const [i7, d7] = patatesSuyu(7, 1)
    expect([i0 > d0, i7 < d7]).toEqual([true, true])
  })
})
