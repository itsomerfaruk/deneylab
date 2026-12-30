import { describe, expect, it } from 'vitest'
import { kapHacmi } from '@/kutuphane/kapHacmi'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { ASETAT_TEPE, Benzetim } from './benzetim'
import { denklemYaz } from './LabSahne'
import { gram, sayi } from './bicim'
import { BEHER, PET } from './sahne/yerlesim'
import { BIRIM, TURLER, birimler, esitle, gazlar } from './tanecikler'

const kur = (g: string) => {
  const b = new Benzetim()
  b.hazirla(g)
  return b
}
const yerles = (b: Benzetim, her: () => void = () => {}) => {
  let i = 0
  do {
    b.ilerle(0.05)
    her()
  } while (!b.dengede && i++ < 3000)
  expect(b.dengede).toBe(true)
}

describe('beher', () => {
  it('Görev 1: doymuş çözeltide 18,4 g kalır; uzun karıştırmak ve ezmek yalnızca hızı değiştirir', () => {
    const sureler = [false, true].map((ez) => {
      const b = kur('g1')
      b.dok()
      b.ilerle(1.2)
      expect([b.toplam, b.olay]).toEqual([50, 'cozunuyor'])
      b.karistir()
      if (ez) b.ez()
      let n = 0
      yerles(b, () => n++)
      expect(gram(b.kati)).toBe('18,4 g')
      b.uzunKaristir()
      yerles(b)
      expect([gram(b.kati), b.uzunBitti, b.olay]).toEqual(['18,4 g', true, 'doymus'])
      b.suzVeTart()
      yerles(b)
      expect([b.suzuldu, gram(b.kati), b.olay]).toEqual([true, '18,4 g', 'yok'])
      return n
    })
    expect(sureler[1]).toBeLessThan(sureler[0])
  })
  it('Görev 2: ısınan KNO₃ çözünür, seryum sülfat kristalleşir', () => {
    const b = kur('g2')
    b.isit(60)
    b.ilerle(1)
    expect(b.olay).toBe('cozunuyor')
    expect(denklemYaz(b)).toBe('KNO₃(k) → K⁺(suda) + NO₃⁻(suda)')
    yerles(b)
    expect(sayi(b.cozunmus, 0)).toBe('106')
    b.beherSec('seryum')
    b.isit(60)
    b.ilerle(1)
    expect(denklemYaz(b)).toBe('2Ce³⁺(suda) + 3SO₄²⁻(suda) → Ce₂(SO₄)₃(k)')
    yerles(b)
    expect(sayi(b.cozunmus, 1)).toBe('3,9')
    expect(denklemYaz(b)).toBe('Ce₂(SO₄)₃(k) ⇌ 2Ce³⁺(suda) + 3SO₄²⁻(suda)')
  })
  it('Görev 3: 60 °C\'ta hepsi çözünür, 40 °C\'ta kristal yok, 20 °C\'ta 29,7 g', () => {
    const b = kur('g3')
    b.dok()
    b.karistir()
    yerles(b)
    expect([b.olay, b.doygunluk]).toEqual(['yok', 'Doymamış'])
    b.isit(40)
    yerles(b)
    expect([gram(b.kati), b.doygunluk]).toEqual(['0,0 g', 'Doymuş'])
    b.isit(20)
    yerles(b)
    expect([gram(b.kati), b.doygunluk, b.olay]).toEqual(['29,7 g', 'Doymuş', 'doymus'])
  })
  it('Görev 4: soğuyunca berrak kalır; kristal atılınca ısınır, sonra 20 °C\'a döner', () => {
    const b = kur('g4')
    b.kristalAt()
    expect(b.tohum).toBeNull()
    b.isit(20)
    yerles(b)
    expect([b.kati, b.doygunluk, b.olay]).toEqual([0, 'Aşırı doymuş', 'yok'])
    b.kristalAt()
    let tepe = 0
    yerles(b, () => (tepe = Math.max(tepe, b.sicaklik)))
    expect(tepe).toBeCloseTo(ASETAT_TEPE, 1)
    expect(sayi(tepe, 0)).toBe('34')
    expect([sayi(b.suluKristal, 0), gram(b.derisim), b.doygunluk, b.sicaklik]).toEqual(['80', '46,4 g', 'Doymuş', 20])
  })
})

describe('gazlı şişe', () => {
  it('basınç ve sıcaklıkla çözünen gaz değişir; kapak açılınca gaz çıkar', () => {
    const b = kur('g5')
    expect(denklemYaz(b)).toBe('CO₂(g) ⇌ CO₂(suda)')
    b.gazAyarla({ atm: 4 })
    b.ilerle(0.1)
    expect(b.olay).toBe('cozunuyor')
    yerles(b)
    expect(sayi(b.gaz, 2)).toBe('0,68')
    b.kapagiAc()
    b.ilerle(0.1)
    expect(denklemYaz(b)).toBe('CO₂(suda) → CO₂(g)')
    yerles(b)
    expect(b.gaz).toBeLessThan(0.17)
    b.gazAyarla({ atm: 2 })
    expect(b.atm).toBe(4)
    b.yeniSise()
    expect([b.acik, b.atm, sayi(b.gaz, 2)]).toEqual([false, 1, '0,17'])
  })
})

describe('tanecikler hesapla uyuşur', () => {
  const say = (k: TanecikKutusu) => k.l.filter((t) => t.sira !== undefined).length
  it('kristaldeki ve çözeltideki birimler kütlelerle orantılıdır, toplam hiç değişmez', () => {
    for (const hemen of [true, false]) {
      const b = kur('g2')
      const k = new TanecikKutusu(TURLER)
      for (const [m, l] of [['kno3', [40, 60, 20]], ['seryum', [40, 60]], ['nacl', [60]]] as const) {
        b.beherSec(m)
        esitle(k, b, hemen, 0)
        const toplam = k.l.length
        for (const t of l) {
          b.isit(t)
          yerles(b, () => {
            esitle(k, b, hemen, 0.05)
            if (!hemen) k.ilerle(0.05)
          })
          for (let i = 0; i < 120 && !hemen; i++) {
            esitle(k, b, hemen, 0.05)
            k.ilerle(0.05)
          }
          expect(say(k)).toBe(birimler(b).kati * BIRIM[m].parca.length)
          expect(k.l.length).toBe(toplam)
        }
      }
    }
  })
  it('gaz tanecikleri: suda çözünen kütleyle, üstte basınçla orantılı', () => {
    const b = kur('g5')
    const k = new TanecikKutusu(TURLER)
    const bak = () => {
      esitle(k, b, true, 0)
      const h = gazlar(b)
      expect([k.l.filter((t) => t.bolge === 'su').length, k.l.filter((t) => t.bolge === 'gaz').length]).toEqual([h.suda, h.ustte])
    }
    bak()
    b.gazAyarla({ atm: 4, gazSicaklik: 5 })
    yerles(b)
    bak()
    expect(gazlar(b)).toEqual({ suda: 28, ustte: 24 })
  })
})

it('kaplar adlarındaki hacmi alır', () => {
  expect(kapHacmi(BEHER.ic).enCok).toBeGreaterThan(400)
  expect(kapHacmi(PET.ic).enCok).toBeGreaterThan(1000)
  expect(kapHacmi(PET.ic).enCok).toBeLessThan(1250)
})
