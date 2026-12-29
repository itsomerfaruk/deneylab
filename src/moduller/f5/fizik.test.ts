import { describe, expect, it } from 'vitest'
import { Benzetim, EN_DERIN } from './benzetim'
import { BEHER, CISIMLER, SIVILAR, agirlik, batanHacim, boyu, dengeBatan, dinamometre, duzeydenBoy, hacim, kaldirma, sonuc, yuzKuvvetleri, type CisimId, type SiviId } from './fizik'

const calistir = (b: Benzetim, sn: number) => {
  for (let i = 0; i < sn * 60; i++) b.ilerle(1 / 60)
}
const v = (id: CisimId) => hacim(CISIMLER[id].bicim)

describe('senaryodaki tablolar (docs/senaryolar/f5.md)', () => {
  it.each([
    ['tahta', 14, 27, 'yuzer', 714],
    ['bilye', 20, 2.56, 'batar', 702.6],
    ['kucuk-kutu', 60, 50, 'batar', 750],
    ['buyuk-kutu', 120, 200, 'yuzer', 820],
  ] as const)('Görev 1: %s', (id, kutle, hac, son, ml) => {
    expect(CISIMLER[id].kutle).toBe(kutle)
    expect(v(id)).toBeCloseTo(hac, 1)
    expect(sonuc(kutle, v(id), 1)).toBe(son)
    expect(700 + dengeBatan(kutle, v(id), 1)).toBeCloseTo(ml, 0)
  })

  it('Görev 2: 100 cm³ kutu 100 g altında yüzer, 100 g’da askıda, üstünde batar', () => {
    for (let m = 40; m <= 160; m += 10) expect(sonuc(m, v('saydam-kutu'), 1)).toBe(m < 100 ? 'yuzer' : m > 100 ? 'batar' : 'askida')
  })

  it('Görev 3: havada 2,70, yarısı suda 2,20, tamamı suda 1,70 N', () => {
    expect([0, 50, 100].map((b) => dinamometre(270, b, 1))).toEqual([2.7, 2.2, 1.7].map((x) => expect.closeTo(x, 6)))
  })

  it.each([
    ['aluminyum-50', 1.35, 0.85, 0.75, 0.89],
    ['aluminyum-100', 2.7, 1.7, 1.5, 1.78],
    ['demir-50', 3.94, 3.44, 3.34, 3.48],
    ['demir-100', 7.87, 6.87, 6.67, 6.95],
  ] as const)('Görev 4: %s', (id, hava, su, tuzlu, yag) => {
    const m = CISIMLER[id].kutle
    expect(Math.abs(agirlik(m) - hava)).toBeLessThanOrEqual(0.0051)
    for (const [s, n] of [['su', su], ['tuzlu-su', tuzlu], ['zeytinyagi', yag]] as [SiviId, number][])
      expect(Math.abs(dinamometre(m, v(id), SIVILAR[s].yogunluk) - n)).toBeLessThanOrEqual(0.0051)
  })

  it.each([[1, 0.2, 1.2], [4, 0.8, 1.8], [8, 1.6, 2.6]])('Görev 5: %s cm derinlikte iki yüz arasındaki fark 1,00 N', (h, ust, alt) => {
    const f = yuzKuvvetleri(h, 5, 20, 1)
    expect(f.ust).toBeCloseTo(ust, 6)
    expect(f.alt).toBeCloseTo(alt, 6)
    expect(f.alt - f.ust).toBeCloseTo(kaldirma(100, 1), 6)
  })

  it('Görev 5’te cisim en derinde bile tabana değmez', () => {
    expect(duzeydenBoy(BEHER.tasmaMl) - EN_DERIN - 5).toBeGreaterThan(0.5)
  })

  it('kürenin batan hacmi yarıda yarım, sonunda tamdır', () => {
    const b = CISIMLER.bilye.bicim
    expect(batanHacim(b, boyu(b) / 2)).toBeCloseTo(hacim(b) / 2, 6)
    expect(batanHacim(b, 99)).toBeCloseTo(hacim(b), 6)
  })
})

describe('hareketli düzenek', () => {
  it.each(['tahta', 'bilye', 'kucuk-kutu', 'buyuk-kutu'] as const)('%s bırakılınca hesaplanan dengeye varır ve durur', (id) => {
    const b = new Benzetim('birak', id)
    b.birak()
    calistir(b, 12)
    expect(b.batan).toBeCloseTo(dengeBatan(b.kutle, v(id), 1), 1)
    expect(b.duzey * Math.PI * BEHER.icYaricap ** 2).toBeCloseTo(700 + dengeBatan(b.kutle, v(id), 1), 0)
    expect(b.hareketli).toBe(false)
    if (sonuc(b.kutle, v(id), 1) === 'batar') expect(b.y).toBe(0)
  })

  it('100 g’lık kutu bırakıldığı derinlikte kalır; tabana inmez, yüzeye çıkmaz', () => {
    for (const d of [6, 8, 10]) {
      const b = new Benzetim('birak', 'saydam-kutu')
      b.yeniDeneme({ cisim: 'saydam-kutu', kutle: 100 })
      b.birak(d)
      const ilk = b.y
      calistir(b, 10)
      expect(b.y).toBeCloseTo(ilk, 2)
      // Hafifçe itilse de tabana ulaşmadan durur
      b.v = -4
      calistir(b, 15)
      expect(b.y).toBeGreaterThan(0)
      expect(Math.abs(b.v)).toBeLessThan(0.05)
    }
  })

  it.each([
    ['aluminyum-100', 'su', 100, 1.7],
    ['aluminyum-50', 'tuzlu-su', 60, 0.75],
    ['demir-100', 'zeytinyagi', 92, 6.95],
  ] as const)('%s, %s: taşan sıvının kütlesi ve dinamometre', (id, sivi, gram, n) => {
    const b = new Benzetim('olc', id)
    b.yeniDeneme({ cisim: id, sivi })
    for (const derin of [1, 4, 8]) {
      b.derinligeIndir(derin)
      calistir(b, 8)
      expect(b.derinlik).toBeCloseTo(derin, 1)
      expect(b.terazi).toBeCloseTo(gram, 1)
      expect(b.gosterge).toBeCloseTo(n, 2)
      expect(b.siviMl + b.toplananMl + b.havadaMl).toBeCloseTo(900, 6)
      expect(b.hareketli).toBe(false)
    }
  })

  it('yarısı batınca 50 g su taşar, 2,20 N okunur; yeni denemede terazi sıfırlanır', () => {
    const b = new Benzetim('olc', 'aluminyum-100')
    b.derinligeIndir(-2.5)
    calistir(b, 8)
    expect(b.terazi).toBeCloseTo(50, 1)
    expect(b.gosterge).toBeCloseTo(2.2, 2)
    b.yeniDeneme({ sivi: 'zeytinyagi' })
    expect([b.terazi, b.siviMl]).toEqual([0, 900])
    expect(b.gosterge).toBeCloseTo(2.7, 6)
  })
})
