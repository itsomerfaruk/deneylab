import { describe, expect, it } from 'vitest'
import { hesapla, kablolar, type Duzen, type Kurulum, type PilBag } from './devre'
import { DIRENCLER, KORUMA_A, paralel, seri, tukenme, yuvarla, type DirencId } from './fizik'

const guc = (volt = 6): Kurulum['uretec'] => ({ tur: 'guc', volt, acik: true })
const kur = (duzen: Duzen, yuvalar: DirencId[], ek: Partial<Kurulum> = {}): Kurulum => ({ uretec: guc(), duzen, yuvalar, amper: 'ana', volt: 'uretec', ...ek })

describe('senaryodaki tablolar (docs/senaryolar/f13.md)', () => {
  it.each([['r10a', 0.6], ['r20', 0.3], ['r30', 0.2]] as const)('Görev 1: %s', (r, a) => {
    const d = hesapla(kur('tek', [r], { volt: 0 }))
    expect(d.voltmetre).toBe(6)
    expect(d.ampermetre).toBe(a)
    expect(hesapla(kur('tek', [r], { volt: 0, amper: 'ote' })).ampermetre).toBe(a) // akım harcanmaz
  })

  it.each([
    ['ana', 0, false, 0.6, 6],
    ['uc', 'yok', true, 0, 0],
    ['uc', 0, true, 0, 0],
    ['yok', 'yol', false, 0, 6],
    ['uc', 'yol', false, 0, 6],
    ['ana', 'yol', false, 0, 6],
    ['ana', 'yok', false, 0.6, 0],
    ['yok', 0, false, 0, 6],
    ['yok', 'yok', false, 0, 0],
  ] as const)('Görev 1 bağlantısı: ampermetre %s, voltmetre %s', (amper, volt, asiri, a, v) => {
    const d = hesapla(kur('tek', ['r10a'], { amper, volt }))
    expect([d.asiriAkim, d.ampermetre, d.voltmetre]).toEqual([asiri, a, v])
  })

  it('Görev 1: hiçbir alet bağlı değilken de dirençten akım geçer', () => {
    expect(hesapla(kur('tek', ['r10a'], { amper: 'yok', volt: 'yok' })).direncler[0].akim).toBeCloseTo(0.6, 5)
    expect(hesapla(kur('tek', ['r10a'], { amper: 'yok', volt: 'yol' })).direncler[0].akim).toBeCloseTo(0, 5)
  })

  it.each([[2, 0.2, 0.1], [4, 0.4, 0.2], [6, 0.6, 0.3]])('Görev 2: %d V', (v, a10, a20) => {
    for (const [r, a] of [['r10a', a10], ['r20', a20]] as const) {
      const d = hesapla(kur('tek', [r], { uretec: guc(v), volt: 0 }))
      expect([d.voltmetre, d.ampermetre]).toEqual([v, a])
      expect(d.voltmetre / d.ampermetre).toBeCloseTo(DIRENCLER[r].ohm, 9)
    }
  })

  // [düzen, yuvalar, ana kol akımı, ekrandaki eşdeğer direnç, her direncin akımı ve potansiyel farkı]
  it.each([
    ['tek', ['r10a'], 0.6, 10, [[0.6, 6]]],
    ['seri2', ['r10a', 'r20'], 0.2, 30, [[0.2, 2], [0.2, 4]]],
    ['paralel2', ['r10a', 'r20'], 0.9, 6.7, [[0.6, 6], [0.3, 6]]],
    ['seri3', ['r10a', 'r20', 'r10b'], 0.15, 40, [[0.15, 1.5], [0.15, 3], [0.15, 1.5]]],
    ['paralel3', ['r10a', 'r10b', 'r20'], 1.5, 4, [[0.6, 6], [0.6, 6], [0.3, 6]]],
    ['onceTek', ['r20', 'r10a', 'r10b'], 0.24, 25, [[0.24, 4.8], [0.12, 1.2], [0.12, 1.2]]],
    ['onceTek', ['r10a', 'r10b', 'r20'], 0.36, 16.7, [[0.36, 3.6], [0.24, 2.4], [0.12, 2.4]]],
    ['yolIki', ['r10a', 'r10b', 'r20'], 0.6, 10, [[0.3, 3], [0.3, 3], [0.3, 6]]],
    ['yolIki', ['r10a', 'r20', 'r10b'], 0.8, 7.5, [[0.2, 2], [0.2, 4], [0.6, 6]]],
  ] as [Duzen, DirencId[], number, number, number[][]][])('Görev 3-4: %s %j', (duzen, y, ana, es, tek) => {
    const d = hesapla(kur(duzen, y))
    expect([d.ampermetre, d.voltmetre]).toEqual([ana, 6])
    expect(yuvarla(6 / d.ampermetre, 1)).toBe(es)
    // Dirence dokununca aletler ona taşınır; ölçmek devreyi değiştirmez
    tek.forEach(([a, v], i) => {
      const o = hesapla(kur(duzen, y, { amper: i, volt: i }))
      expect([o.ampermetre, o.voltmetre, yuvarla(o.anaKol, 3)]).toEqual([a, v, ana])
    })
  })

  it('Görev 4: üç dirençle başka devre kurulamaz, 0,24 A veren tek devre vardır', () => {
    const y: DirencId[] = ['r10a', 'r10b', 'r20']
    const siralar = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((s) => s.map((i) => y[i]))
    const akimlar = (['seri3', 'paralel3', 'onceTek', 'yolIki'] as const).flatMap((d) => siralar.map((s) => hesapla(kur(d, s)).ampermetre))
    expect([...new Set(akimlar)].sort()).toEqual([0.15, 0.24, 0.36, 0.6, 0.8, 1.5])
    expect(Math.max(...akimlar)).toBeLessThan(KORUMA_A)
  })

  it.each([
    ['tek', 1.5, 0.15, 0.15, 10],
    ['seri', 3, 0.3, 0.3, 5],
    ['seri-ters', 0, 0, 0, null],
    ['paralel', 1.5, 0.15, 0.075, 20],
  ] as [PilBag, number, number, number, number | null][])('Görev 5: %s', (bag, v, ana, tek, saat) => {
    const d = hesapla(kur('tek', ['r10a'], { uretec: { tur: 'pil', bag }, volt: 0 }))
    expect([d.voltmetre, d.ampermetre, yuvarla(d.pilAkimi, 3)]).toEqual([v, ana, tek])
    if (saat === null) expect(d.sure).toBeNull()
    else expect(d.sure).toBeCloseTo(saat, 1)
  })

  it('Görev 5: paralelde ters pil kısa devre olur; biten pil akım vermez', () => {
    expect(hesapla(kur('tek', ['r10a'], { uretec: { tur: 'pil', bag: 'paralel-ters' }, volt: 0 })).pilKisaDevre).toBe(true)
    const d = hesapla(kur('tek', ['r10a'], { uretec: { tur: 'pil', bag: 'paralel', bitti: true }, volt: 0 }))
    expect([d.voltmetre, d.ampermetre, d.sure]).toEqual([0, 0, null])
  })

  it('senaryodaki formüller aynı sonucu verir', () => {
    expect(seri(10, 10, 20)).toBe(40)
    expect(paralel(10, 10, 20)).toBeCloseTo(4, 9)
    expect(seri(20, paralel(10, 10))).toBeCloseTo(25, 9)
    expect(seri(10, paralel(10, 20))).toBeCloseTo(16.7, 1)
    expect(paralel(20, seri(10, 10))).toBeCloseTo(10, 9)
    expect(paralel(10, seri(10, 20))).toBeCloseTo(7.5, 9)
    expect([0.15, 0.3, 0.075, 0].map(tukenme)).toEqual([10, 5, 20, null])
  })
})

describe('düzenek', () => {
  it('boş yuva varken kablo bağlanmaz, akım geçmez', () => {
    const k: Kurulum = { ...kur('seri3', ['r10a']), yuvalar: ['r10a', null, null] }
    expect(kablolar(k)).toEqual([])
    expect(hesapla(k)).toMatchObject({ ampermetre: 0, anaKol: 0, voltmetre: 0, asiriAkim: false })
  })
  it('çıkış kapalıyken aletler sıfır gösterir', () => {
    expect(hesapla(kur('tek', ['r10a'], { uretec: { tur: 'guc', volt: 6, acik: false } }))).toMatchObject({ ampermetre: 0, voltmetre: 0 })
  })
  it('kablo okları akım yönündedir ve ana kolu verir', () => {
    const d = hesapla(kur('paralel2', ['r10a', 'r20']))
    expect(d.kablo.gidis0).toBeCloseTo(0.9, 4)
    expect(d.kablo.donus0).toBeCloseTo(0.9, 4)
    expect(d.kablo.bag0).toBeCloseTo(0.3, 4)
  })
  it('sayılar basamağa yuvarlanır, eksi sıfır yazılmaz', () => {
    expect(yuvarla(0.0745, 3)).toBe(0.075)
    expect(Object.is(yuvarla(-0.0001, 3), 0)).toBe(true)
  })
})
