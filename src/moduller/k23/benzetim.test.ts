import { describe, expect, it } from 'vitest'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { Benzetim, SAYIM } from './benzetim'
import { DENEMELER } from './baslangic'
import { METAL, METALLER, OMUR, type Metal } from './fizik'
import { TURLER, esitle, iyonlar } from './tanecikler'

const kur = (g: string) => {
  const b = new Benzetim()
  b.hazirla(g)
  return b
}
const yuru = (b: Benzetim, sn: number) => {
  for (let t = 0; t < sn; t += 0.05) b.ilerle(0.05)
}
const bekle = (b: Benzetim, sn = 20) => {
  for (let t = 0; t < sn && b.mesgul; t += 0.05) b.ilerle(0.05)
  expect(b.mesgul).toBe(false)
}
const pil = (a: Metal, c: Metal) => {
  const b = kur('g4')
  b.yariHucreSec('sol', a)
  b.yariHucreSec('sag', c)
  return b
}

describe('Görev 1', () => {
  it('daldırılan levhanın tepkimesi ilerler, ötekiler kuru kalır', () => {
    const b = kur('g1')
    b.daldir()
    bekle(b)
    expect(DENEMELER.map((d) => b.bitti(d.id))).toEqual([true, false, false, false])
  })
  it('tanecikler: iyon atoma, atom iyona dönüşür; elektron sayısı eşittir', () => {
    for (const d of DENEMELER) {
      const b = kur('g1')
      b.denemeSec(d.id)
      b.daldir()
      const k = new TanecikKutusu(TURLER, 3)
      k.boy = 60
      yuru(b, 1)
      esitle(k, b, true, 0)
      const once = k.say(d.iyon)
      bekle(b)
      esitle(k, b, true, 0)
      const [verilen, alinan] = [k.say(d.levha) * METAL[d.levha].n, (once - k.say(d.iyon)) * METAL[d.iyon].n]
      expect([d.id, verilen, verilen > 0]).toEqual([d.id, alinan, d.id === 'zn-cu' || d.id === 'cu-ag'])
    }
  })
})

describe('Görev 2: pili kurma', () => {
  it('levha yalnızca kendi iyonunun çözeltisine oturur', () => {
    const b = kur('g2')
    b.levhaKoy('sol', 'zn')
    expect([b.oturmadi, b.sol.metal]).toEqual([true, null])
    b.cozeltiKoy('sol', 'cu')
    b.levhaKoy('sol', 'zn')
    expect([b.oturmadi, b.sol.metal]).toEqual([true, null])
    b.cozeltiKoy('sol', 'zn')
    b.levhaKoy('sol', 'zn')
    expect([b.oturmadi, b.sol.metal]).toEqual([false, 'zn'])
  })
  it.each([['zn', 'cu', 1.1], ['cu', 'zn', -1.1]] as [Metal, Metal, number][])('solda %s, sağda %s: köprü takılınca %f V', (a, c, v) => {
    const b = kur('g2')
    b.cozeltiKoy('sol', a)
    b.cozeltiKoy('sag', c)
    b.levhaKoy('sol', a)
    b.levhaKoy('sag', c)
    b.telBagla()
    bekle(b)
    expect(b.voltmetre).toBeCloseTo(0, 9)
    b.kopruTak('kno3')
    bekle(b)
    expect(b.voltmetre).toBeCloseTo(v, 9)
    b.uclariDegistir()
    expect(b.voltmetre).toBeCloseTo(-v, 9)
  })
  it('tel bağlanmadan voltmetre sıfır gösterir', () => {
    const b = kur('g2')
    for (const [y, m] of [['sol', 'zn'], ['sag', 'cu']] as const) {
      b.cozeltiKoy(y, m)
      b.levhaKoy(y, m)
    }
    b.kopruTak('kno3')
    bekle(b)
    expect(b.voltmetre).toBeCloseTo(0, 9)
  })
})

describe('Görev 3: köprü', () => {
  it('KNO₃ köprüsüyle akım 5,0 mA; köprü çıkınca ve şekerli suyla sıfır', () => {
    const b = kur('g3')
    expect(b.miliamper).toBeCloseTo(5, 9)
    bekle(b)
    expect(b.olay).toBeGreaterThanOrEqual(SAYIM)
    for (const k of ['yok', 'seker'] as const) {
      b.kopruTak(k)
      expect(b.miliamper).toBe(0)
      bekle(b)
      yuru(b, 3)
      expect([k, b.sayildi, b.miliamper, b.olay]).toEqual([k, true, 0, 0])
    }
    b.kopruTak('kno3')
    bekle(b)
    expect(b.miliamper).toBeCloseTo(5, 9)
  })
  it('köprü değişirken fikir değişirse sıradaki köprü takılır', () => {
    const b = kur('g3')
    b.kopruTak('seker')
    b.ilerle(0.1)
    b.kopruTak('yok')
    bekle(b)
    expect([b.kopru, b.kopruY, b.kalkan]).toEqual(['yok', 0, null])
  })
  it('"hareketi azalt" açıkken de tanecikler sayılır', () => {
    const b = kur('g3')
    b.oynuyor = false
    bekle(b)
    expect(b.sayildi).toBe(true)
    const n = b.olay
    yuru(b, 5)
    expect(b.olay).toBe(n)
  })
})

describe('Görev 4', () => {
  it('anot levhanın yerine göre değil, potansiyele göre belirlenir', () => {
    for (const a of METALLER) for (const c of METALLER) {
      if (a === c) continue
      const b = pil(a, c)
      const once = [b.anot, b.gerilim, b.saga]
      b.yerDegistir()
      expect([b.anot, b.gerilim, b.saga]).toEqual([once[0], once[1], !once[2]])
      // Artı değer okunurken "−" uca bağlı metal anottur
      if (b.voltmetre < 0) b.uclariDegistir()
      expect(b[b.ters ? 'sag' : 'sol'].metal).toBe(b.anot)
    }
  })
  it('iki kaba aynı metal konmaz', () => {
    const b = pil('fe', 'cu')
    b.yariHucreSec('sag', 'fe')
    expect(b.sag.metal).toBe('cu')
  })
})

describe('Görev 5', () => {
  it('pil duraklarda durur, sonda gerilim ve akım sıfırdır', () => {
    const b = kur('g5')
    expect([b.durak, b.miliamper]).toEqual([0, 0])
    const l: number[] = []
    for (let i = 0; i < 3; i++) {
      b.ilerlet()
      b.ilerle(0.05)
      expect(b.miliamper).toBeCloseTo(5, 9)
      bekle(b)
      l.push(Math.round(b.saat))
    }
    expect(l).toEqual([536, 965, 1072])
    expect([b.saat, b.tukendi, b.gerilim, b.miliamper]).toEqual([OMUR, true, 0, 0])
    b.ilerlet()
    expect(b.mesgul).toBe(false)
  })
  it('derişim değişince yeni pil kurulur; dönünce ömür deneyi baştan başlar', () => {
    const b = kur('g5')
    b.ilerlet()
    bekle(b)
    b.derisimSec('cu-az')
    expect(Math.round(b.voltmetre * 100)).toBe(104)
    b.derisimSec(null)
    expect([b.saat, Math.round(b.gerilim * 100)]).toEqual([0, 110])
  })
})

describe('tanecik görünümü', () => {
  const YUK: Record<string, number> = { zn: 2, fe: 2, cu: 2, ag: 1, so4: -2, no3: -1, k: 1 }
  const yuk = (l: Partial<Record<string, number>>) => Object.entries(l).reduce((t, [k, n]) => t + YUK[k] * n!, 0)
  it('her kapta çizilen yüklerin toplamı hep sıfırdır', () => {
    const denetle = (b: Benzetim) => (['sol', 'sag'] as const).forEach((y) => expect([y, yuk(iyonlar(b, y))]).toEqual([y, 0]))
    for (const a of METALLER) for (const c of METALLER) if (a !== c) {
      const b = pil(a, c)
      denetle(b)
      yuru(b, 9)
      expect(b.olay).toBeGreaterThan(0)
      denetle(b)
    }
    const b = kur('g5')
    for (let i = 0; i < 3; i++) {
      b.ilerlet()
      for (let k = 0; k < 130; k++) {
        b.ilerle(0.05)
        denetle(b)
      }
    }
  })
  it('anyon anot kabına, katyon katot kabına gider; çizilen sayılar hesaba uyar', () => {
    const b = kur('g3')
    const k = new TanecikKutusu(TURLER, 3)
    k.boy = 60
    for (let i = 0; i < 300; i++) {
      b.ilerle(0.03)
      esitle(k, b, false, 0.03)
      k.ilerle(0.03)
    }
    const say = (yan: string, tur: string) => k.l.filter((t) => t.yan === yan && t.tur === tur).length
    expect([say('sol', 'no3') > 0, say('sol', 'k'), say('sag', 'k') > 0, say('sag', 'no3')]).toEqual([true, 0, true, 0])
    expect([say('sol', 'cu'), say('sag', 'zn')]).toEqual([0, 0])
    // İyonlar kabın içinde kalır
    for (const t of k.l) expect(t.yan === 'sol' ? t.x < 45 : t.x > 55).toBe(true)
  })
})
