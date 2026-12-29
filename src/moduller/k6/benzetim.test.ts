import { describe, expect, it } from 'vitest'
import { kapHacmi } from '@/kutuphane/kapHacmi'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { Benzetim } from './benzetim'
import { sayi } from './bicim'
import { DENIZ, buharBasinci, isinmaSuresi } from './fizik'
import { BARDAK, BEHER, CAY, SISE } from './sahne/yerlesim'
import { TURLER, esitle, hedefler } from './tanecikler'

const kur = (g: string) => {
  const b = new Benzetim()
  b.hazirla(g)
  return b
}
const yurut = (b: Benzetim, kosul: () => boolean) => {
  for (let i = 0; i < 6000 && !kosul(); i++) b.ilerle(0.05)
  expect(kosul()).toBe(true)
}

describe('çaydanlık', () => {
  it('kaynama, buhar basıncı dış basınca eşit olunca başlar; süre bağıntıyla aynıdır', () => {
    const b = kur('g2')
    b.gucSec(1000)
    while (!b.kayniyor) {
      expect(b.buhar).toBeLessThan(b.disBasinc)
      b.ilerle(0.05)
    }
    expect(b.buhar).toBeCloseTo(b.disBasinc, 4)
    expect(Math.round(b.sure)).toBe(Math.round(isinmaSuresi(1000, 20, b.sicaklik)))
    expect(b.tekGuc).toBe(1000)
  })
  it('kaynarken güç iki katına çıkınca sıcaklık değişmez, buharlaşma iki katına çıkar', () => {
    const b = kur('g2')
    b.gucSec(1000)
    yurut(b, () => b.kayniyor)
    const olc = () => {
      const m = b.su
      for (let i = 0; i < 20; i++) b.ilerle(0.05)
      return m - b.su
    }
    const [t, a] = [b.sicaklik, olc()]
    b.gucSec(2000)
    expect(olc() / a).toBeCloseTo(2, 6)
    expect(b.sicaklik).toBe(t)
  })
  it('yükseklik değişince 20 °C\'ta yeni su gelir, kaynama sıcaklığı düşer', () => {
    const b = kur('g3')
    b.gucSec(2000)
    yurut(b, () => b.kayniyor)
    b.yukseklikSec(4000)
    expect([b.sicaklik, b.guc, b.su, b.kayniyor]).toEqual([20, 0, 1000, false])
    b.gucSec(2000)
    yurut(b, () => b.kayniyor)
    expect(sayi(b.sicaklik, 1)).toBe('86,6')
    b.demle()
    yurut(b, () => b.demleme === 1)
    expect(b.caylar).toEqual([0, 4000])
  })
  it('su kaynamadan çay demlenmez', () => {
    const b = kur('g3')
    b.demle()
    expect(b.demleme).toBeNull()
  })
})

describe('vakum kabı ve düdüklü', () => {
  it.each([60, 20] as const)('%s °C\'taki su ısıtılmadan, basınç buhar basıncına inince kaynar', (t) => {
    const b = kur('g4')
    b.vakumSec(t)
    expect(b.kayniyor).toBe(false)
    b.havayiCek()
    yurut(b, () => b.kayniyor)
    expect(b.basinc).toBeCloseTo(buharBasinci('su', t), 6)
    expect([b.suSicakligi, b.guc, b.pompa]).toEqual([t, 0, false])
  })
  it('düdüklüde basınç buharla yükselir, valf 80 kPa farkta tutar', () => {
    const b = kur('g4')
    b.dudukluCalistir()
    b.ilerle(0.1)
    expect(b.disBasinc).toBe(DENIZ)
    yurut(b, () => b.kayniyor)
    expect([sayi(b.disBasinc, 0), sayi(b.sicaklik, 0)]).toEqual(['181', '117'])
  })
})

describe('kapalı şişe ve tanecikler', () => {
  it('miktar basıncı değiştirmez; sıvı değişince gösterge yeniden yerleşir', () => {
    const b = kur('g1')
    const p = b.siseBasinc
    b.siseAyarla({ miktar: 100 })
    expect(b.siseYerlesti).toBe(false)
    yurut(b, () => b.siseYerlesti)
    expect(b.siseBasinc).toBe(p)
  })
  it('gaz taneciklerinin sayısı basınçla orantılıdır; kabarcığın içinde yalnızca su molekülü vardır', () => {
    const b = kur('g2')
    const k = new TanecikKutusu(TURLER)
    k.boy = 60
    esitle(k, b, true, 0)
    expect(k.l.filter((t) => t.bolge === 'kabarcik')).toHaveLength(0)
    b.gucSec(2000)
    yurut(b, () => b.kayniyor)
    esitle(k, b, true, 0)
    const icinde = k.l.filter((t) => t.bolge === 'kabarcik')
    expect(icinde).toHaveLength(hedefler(b).kabarcik)
    expect(icinde.every((t) => t.tur === 'su')).toBe(true)
    expect(k.say('hava')).toBe(20)
    // Uzun süre kaynarken de sayılar kaçmaz
    for (let i = 0; i < 900; i++) {
      b.ilerle(0.03)
      esitle(k, b, false, 0.03)
      k.ilerle(0.03)
    }
    expect(k.say('hava')).toBe(20)
    expect(k.l.length).toBeLessThan(120)
    const s = kur('g1')
    const c = new TanecikKutusu(TURLER)
    esitle(c, s, true, 0)
    expect(c.l.filter((t) => t.bolge === 'gaz')).toHaveLength(4)
  })
})

it('kaplar adlarındaki hacmi alır', () => {
  expect(kapHacmi(CAY.ic).enCok).toBeGreaterThan(1400)
  expect(kapHacmi(CAY.ic).enCok).toBeLessThan(1900)
  expect(kapHacmi(SISE.ic).enCok).toBeGreaterThan(500)
  expect(kapHacmi(BEHER.ic).enCok).toBeGreaterThan(250)
  expect(kapHacmi(BARDAK.ic).enCok).toBeGreaterThan(92)
})
