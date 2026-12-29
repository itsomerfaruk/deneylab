import { describe, expect, it } from 'vitest'
import { MIKNATIS, TRAFO, aki, akiArtisi, akiOrani, donen, ledDurumu, ortalamaGerilim, tepe, trafo, yol, yuvarla } from './fizik'

describe('senaryodaki tablolar (docs/senaryolar/f24.md, bölüm 6)', () => {
  it.each([
    [0.05, 50, 0.25, 0.125],
    [0.05, 100, 0.5, 0.25],
    [0.1, 50, 0.5, 0.25],
    [0.1, 100, 1, 0.5],
  ])('Görev 1: %d T, %d cm²', (b, a, dik, altmis) => {
    expect([0, 60, 90].map((d) => yuvarla(aki(b, a, d), 3))).toEqual([dik, altmis, 0])
    expect(aki(b, a, 90)).toBe(0)
  })

  it('Görev 2: giriş, bekleme, çıkış (600 sarım, 0,1 s)', () => {
    expect([1, 0, -1].map((y) => yuvarla(ortalamaGerilim(600, y * MIKNATIS.guclu, 0.1), 2))).toEqual([1.8, 0, -1.8])
  })

  it.each([
    [300, 'zayif', [0.3, 0.15, 0.06]],
    [300, 'guclu', [0.9, 0.45, 0.18]],
    [600, 'zayif', [0.6, 0.3, 0.12]],
    [600, 'guclu', [1.8, 0.9, 0.36]],
  ] as const)('Görev 3: %d sarım, %s mıknatıs', (n, m, v) => {
    expect([0.1, 0.2, 0.5].map((t) => yuvarla(ortalamaGerilim(n, MIKNATIS[m], t), 2))).toEqual(v)
  })

  it.each([
    [0, 1, 0],
    [45, 0.71, -0.89],
    [90, 0, -1.26],
    [180, -1, 0],
    [270, 0, 1.26],
  ])('Görev 4: %d° dönünce', (d, a, v) => {
    const x = donen(d, 200, 1)
    expect([yuvarla(x.aki, 2), yuvarla(x.gerilim, 2)]).toEqual([a, v])
  })

  it.each([
    [100, [0.63, 1.26, 1.88], ['yanmaz', 'yanmaz', 'yanmaz']],
    [200, [1.26, 2.51, 3.77], ['yanmaz', 'sonuk', 'parlak']],
  ] as const)('Görev 4: %d sarımda en büyük gerilim ve LED', (n, v, led) => {
    expect([1, 2, 3].map((h) => yuvarla(tepe(n, h), 2))).toEqual(v)
    expect([1, 2, 3].map((h) => ledDurumu(tepe(n, h)))).toEqual(led)
  })

  it.each([
    [150, 3, 0.025, 0.0125, 0.075],
    [300, 6, 0.05, 0.05, 0.3],
    [600, 12, 0.1, 0.2, 1.2],
    [1200, 24, 0.2, 0.8, 4.8],
  ])('Görev 5: %d sarım', (n, v2, i2, i1, p) => {
    const t = trafo(n, 'ac')
    expect(t.volt1).toBe(6)
    expect([t.volt2, t.amper2, t.amper1, t.guc1!, t.guc2].map((x) => yuvarla(x, 4))).toEqual([v2, i2, i1, p, p])
  })

  it('Görev 5: doğru akımda hangi bobin takılırsa takılsın ikinci bobin 0 verir', () => {
    for (const n of [150, 300, 600, 1200]) expect(trafo(n, 'dc')).toEqual({ volt1: null, volt2: 0, amper2: 0, amper1: 0.5, guc1: null, guc2: 0 })
  })
})

describe('bağıntılar akı eğrisinden bağımsız olarak da doğrulanır', () => {
  const turev = (f: (x: number) => number, x: number, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h)

  it('dönen çerçevenin gerilimi, akının zamana göre sayısal değişimidir', () => {
    for (const hiz of [1, 2, 3])
      for (let d = 5; d < 360; d += 25) {
        const t = d / 360 / hiz
        expect(donen(d, 200, hiz).gerilim).toBeCloseTo(200 * 1e-3 * turev((s) => aki(0.1, 100, 360 * hiz * s), t), 5)
      }
  })
  it('gerilim, akı en büyükken sıfır, akı sıfırken en büyüktür', () => {
    const tur = Array.from({ length: 3600 }, (_, i) => ({ d: i / 10, ...donen(i / 10, 200, 1) }))
    const enBuyuk = tur.reduce((a, b) => (Math.abs(b.gerilim) > Math.abs(a.gerilim) ? b : a))
    expect(enBuyuk.aki).toBeCloseTo(0, 6)
    expect(tur.filter((x) => Math.abs(x.aki) > 0.9999).every((x) => Math.abs(x.gerilim) < 0.02)).toBe(true)
  })
  it('mıknatısın yolu ve akısı kesintisizdir', () => {
    expect([yol(0).k, yol(1).k, akiOrani(0), akiOrani(1)]).toEqual([0, 1, 0, 1])
    for (let t = 0.03; t < 1; t += 0.05) {
      expect(yol(t).hiz).toBeCloseTo(turev((x) => yol(x).k, t), 5)
      expect(akiArtisi(t)).toBeCloseTo(turev(akiOrani, t), 5)
    }
  })
  it('sayılar basamağa yuvarlanır, eksi sıfır yazılmaz', () => {
    expect(yuvarla(-0.8886, 2)).toBe(-0.89)
    expect(Object.is(yuvarla(-0.001, 2), 0)).toBe(true)
  })
  it('yük direncinin 10 W sınırı aşılmaz', () => expect(trafo(1200, 'ac').guc2).toBeLessThan(10))
  it('birinci bobin değişmez', () => expect(TRAFO.sarim1).toBe(300))
})
