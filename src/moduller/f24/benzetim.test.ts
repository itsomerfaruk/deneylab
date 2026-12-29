import { describe, expect, it } from 'vitest'
import { Benzetim, YAVAS_TUR } from './benzetim'
import { SURELER, ortalamaGerilim, MIKNATIS } from './fizik'

const oynat = (b: Benzetim, sn: number, dt = 1 / 60) => { for (let i = Math.ceil(sn / dt - 1e-9); i > 0; i--) b.ilerle(dt) }
/** Grafikteki eğrinin altında kalan alan (V·s) */
const alan = (b: Benzetim) => b.iz.reduce((t, x, i) => (i ? t + ((x.gerilim + b.iz[i - 1].gerilim) / 2) * (x.t - b.iz[i - 1].t) : 0), 0)

describe('mıknatıs ve bobin', () => {
  it.each([1 / 60, 1 / 9])('grafiğin ortalaması tablodaki değerdir (kare süresi %d s)', (dt) => {
    for (const sarim of [300, 600] as const)
      for (const m of ['guclu', 'zayif'] as const)
        for (const sure of SURELER) {
          const b = new Benzetim('bobin')
          Object.assign(b, { sarim, miknatis: m, sure })
          b.sok()
          oynat(b, 1, dt)
          const v = ortalamaGerilim(sarim, MIKNATIS[m], sure)
          expect(b.sonuc!.gerilim).toBeCloseTo(v, 9)
          expect(alan(b) / sure / v).toBeCloseTo(1, 2)
          expect(Math.max(...b.iz.map((x) => x.gerilim))).toBeGreaterThan(v * 1.5)
        }
  })
  it('girerken artı, beklerken sıfır, çıkarken eksi; bobin giderse yine artı', () => {
    const b = new Benzetim('bobin')
    b.beklet()
    b.cikar()
    expect(b.hareketli).toBe(false)
    const oku = () => {
      oynat(b, 2.5)
      return [b.sonuc!.olay, +b.sonuc!.gerilim.toFixed(2), +b.aki.toFixed(2)]
    }
    b.sok()
    expect(oku()).toEqual(['gir', 1.8, 0.3])
    b.beklet()
    expect(oku()).toEqual(['dur', 0, 0.3])
    expect(b.iz.every((x) => x.gerilim === 0 && x.aki > 0.299)).toBe(true)
    b.cikar()
    expect(oku()).toEqual(['cik', -1.8, 0])
    b.sok('bobin')
    expect(oku()).toEqual(['bobin', 1.8, 0.3])
  })
  it('elle sürüklemek ibreyi oynatır ama ölçüm sayılmaz', () => {
    const b = new Benzetim('bobin')
    b.surukle(0.6)
    oynat(b, 0.05)
    expect(b.gerilim).toBeGreaterThan(0)
    expect(b.ibre).toBeGreaterThan(0)
    b.surukle(null)
    oynat(b, 3)
    expect([b.sonuc, b.gerilim, b.hareketli]).toEqual([null, 0, false])
    expect(b.icerde).toBe(false)
  })
  it('bobin değişince mıknatıs dışarı alınır', () => {
    const b = new Benzetim('bobin')
    b.sok()
    oynat(b, 1)
    b.degistir({ sarim: 300 })
    expect([b.konum, b.sonuc]).toEqual([0, null])
  })
})

describe('dönen çerçeve', () => {
  it('yavaş çekim bir turdan sonra başlangıçta durur; değerler seçilen hıza aittir', () => {
    const b = new Benzetim('uretec')
    b.dondur('yavas')
    oynat(b, YAVAS_TUR / 4)
    expect(b.aci).toBeCloseTo(90, 0)
    expect(b.gerilim).toBeCloseTo(-1.26, 2)
    oynat(b, YAVAS_TUR)
    expect([b.donus, b.aci, b.gerilim]).toEqual(['dur', 0, 0])
  })
  it('LED yavaş çekimde sırayla, gerçek hızda sabit yanar', () => {
    const b = new Benzetim('uretec')
    b.hiz = 3
    b.dondur('yavas')
    oynat(b, YAVAS_TUR / 4)
    expect([b.ledler.a, b.ledler.b > 0.8]).toEqual([0, true])
    oynat(b, YAVAS_TUR / 2)
    expect([b.ledler.a > 0.8, b.ledler.b]).toEqual([true, 0])
    b.dondur('gercek')
    const isik = Array.from({ length: 50 }, () => (b.ilerle(1 / 60), b.ledler.a))
    expect(new Set(isik).size).toBe(1)
  })
})

describe('alan kutusu ve transformatör', () => {
  it('çerçeve seçilen duruşa döner', () => {
    const b = new Benzetim('alan')
    b.durus = 90
    oynat(b, 2)
    expect([b.aci, b.aki, b.hareketli]).toEqual([90, 0, false])
  })
  it('doğru akıma geçince ikinci ibre bir an kıpırdar, sonra sıfıra döner', () => {
    const b = new Benzetim('trafo')
    b.guc({ acik: true })
    oynat(b, 2)
    expect(b.ibre2).toBeCloseTo(6, 1)
    b.guc({ acik: false })
    oynat(b, 2)
    b.guc({ kaynak: 'dc', acik: true })
    oynat(b, 0.25)
    expect(b.ibre2).toBeGreaterThan(1)
    expect(b.trafo!.volt2).toBe(0)
    oynat(b, 3)
    expect(Math.abs(b.ibre2)).toBeLessThan(0.03)
    expect(b.hareketli).toBe(false)
  })
})
