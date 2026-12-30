import { describe, expect, it } from 'vitest'
import { Benzetim } from './benzetim'
import { ANLAR, acikMi } from './fizik'

const bekle = (b: Benzetim, sn: number) => {
  for (let i = 0; i < sn * 10; i++) b.ilerle(0.1)
}

describe('kalp atışı', () => {
  it('kalp, seçilen hızla atar', () => {
    for (const [d, n] of [['dinlenme', 80], ['hafif', 100], ['agir', 175]] as const) {
      const b = new Benzetim()
      b.hazirla('g5')
      b.durumSec(d)
      bekle(b, 5)
      let tur = 0
      let once = b.faz
      for (let i = 0; i < 6000; i++) {
        b.ilerle(0.01)
        if (b.faz < once) tur++
        once = b.faz
      }
      expect(Math.abs(tur - n), d).toBeLessThanOrEqual(1)
    }
  })
  it('durdurulan kalp atmaz', () => {
    const b = new Benzetim()
    b.oynuyor = false
    bekle(b, 3)
    expect([b.faz, b.zaman, b.hareketli]).toEqual([0.6, 0, false])
  })
  it('kapakçıklar kapakçık kartındaki dört anla uyuşur', () => {
    const b = new Benzetim()
    b.hazirla('g5')
    for (const a of ANLAR) {
      b.faz = a.faz
      expect(b.kapali('ikili') < 0.5, `${a.ad}: kulakçık-karıncık`).toBe(acikMi(a.kulakcik, a.karincik))
      expect(b.kapali('aort') < 0.5, `${a.ad}: aort`).toBe(acikMi(a.karincik, a.aort))
    }
  })
  it('bir karıncığın girişi ile çıkışı hiçbir an birlikte açık değildir', () => {
    const b = new Benzetim()
    b.hazirla('g5')
    for (let f = 0; f < 1; f += 0.005) {
      b.faz = f
      expect(b.kapali('ikili') > 0.5 || b.kapali('aort') > 0.5).toBe(true)
    }
  })
})

describe('görevler', () => {
  it('Görev 1: duraklar sırayla geçilir, yolda yeni adım atılmaz', () => {
    const b = new Benzetim()
    b.hazirla('g1')
    b.sonrakiDurak()
    b.sonrakiDurak()
    expect(b.durak).toBe(1)
    bekle(b, 2)
    expect(b.yer).toBe(1)
    for (let i = 0; i < 9; i++) {
      b.sonrakiDurak()
      bekle(b, 2)
    }
    expect([b.durak, b.yer]).toEqual([10, 10])
  })
  it('Görev 1: geri itilen kan seçilen kapakçığı kapatır', () => {
    const b = new Benzetim()
    b.hazirla('g1')
    b.geriIt()
    expect(b.geri).toBeNull()
    b.kapakSec('aort')
    b.geriIt()
    bekle(b, 3)
    expect([b.geri, b.kapali('aort')]).toEqual([1, 1])
  })
  it('Görev 2: değer, algılayıcı oturmadan okunmaz', () => {
    const b = new Benzetim()
    b.hazirla('g2')
    b.olc('akciger-atar')
    expect(b.olcum).toBeUndefined()
    bekle(b, 2)
    expect(b.olcum?.doygunluk).toBe(75)
  })
  it('Görev 4: sıvı yalnızca lenf kapalıyken birikir; lenf açılınca süre baştan başlar', () => {
    const b = new Benzetim()
    b.hazirla('g4')
    b.zamaniBaslat()
    bekle(b, 12)
    expect([b.saat, b.birikenSivi]).toEqual([24, 0])
    b.lenf(true)
    b.zamaniBaslat()
    bekle(b, 12)
    expect(b.birikenSivi).toBeCloseTo(3.6, 9)
    b.lenf(false)
    expect([b.saat, b.birikenSivi]).toEqual([0, 0])
  })
  it('görev değişince düzenek başlangıca döner; lenf damarı açılır', () => {
    const b = new Benzetim()
    b.hazirla('g4')
    b.lenf(true)
    b.hazirla('g5')
    expect([b.lenfKapali, b.atisHizi, b.durum, b.gorunum]).toEqual([false, 80, 'dinlenme', 'govde'])
  })
  it('hareket durdurulmuşken de öğrencinin başlattığı iş tamamlanır', () => {
    const b = new Benzetim()
    b.hazirla('g5')
    b.oynuyor = false
    b.durumSec('agir')
    expect(b.hareketli).toBe(true)
    bekle(b, 4)
    expect([b.atisHizi, b.yerlesti, b.hareketli]).toEqual([175, true, false])
    b.hiziTut(true)
    bekle(b, 4)
    expect(b.atisHizi).toBe(80)
  })
})
