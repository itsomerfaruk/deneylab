import { describe, expect, it } from 'vitest'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { Benzetim, dondur } from './benzetim'
import { siga, type GazId } from './fizik'
import { TURLER, alanAcisi, esitle } from './tanecikler'

const kur = (g: string, s = 9) => {
  const b = new Benzetim()
  b.hazirla(g, s)
  return b
}
const bekle = (b: Benzetim, sn = 12) => {
  for (let t = 0; t < sn && b.mesgul; t += 0.05) b.ilerle(0.05)
  expect(b.mesgul).toBe(false)
}
const gaz = (b: Benzetim, g: GazId) => {
  b.gazSec(g)
  bekle(b)
}

describe('gaz hücresi', () => {
  it('boş hücre 100 pF gösterir; alan boş hücrede açılmaz', () => {
    const b = kur('g3')
    expect(b.gosterge).toBe(100)
    b.alanAc(true)
    expect(b.alan).toBe(false)
  })
  it('alan kapalıyken ölçüm kaydedilemez; açılınca gösterge gazın değerine gelir', () => {
    const b = kur('g3')
    gaz(b, 'h2o')
    expect([b.olculur, b.gosterge]).toEqual([false, 100])
    b.alanAc(true)
    bekle(b)
    expect(b.olculur && b.yoneldi).toBe(true)
    expect(b.gosterge).toBe(siga('h2o'))
  })
  it('yeni gaz seçilince hücre önce boşalır, gösterge 100 pF olur, alan kapanır; gazlar karışmaz', () => {
    const b = kur('g3')
    gaz(b, 'nh3')
    b.alanAc(true)
    bekle(b)
    b.gazSec('co2')
    expect([b.alan, b.gosterge]).toEqual([false, 100])
    let sifir = false
    let eski: string | null = b.gaz
    for (let i = 0; i < 200; i++) {
      b.ilerle(0.05)
      if (b.gaz !== eski) sifir = b.basinc <= 0.05
      eski = b.gaz
    }
    expect([sifir, b.gaz, b.basinc, b.yonelme]).toEqual([true, 'co2', 1, 0])
  })
  it.each([['n2', false], ['co2', false], ['ch4', false], ['nh3', true], ['h2o', true], ['ch3cl', true], ['hcl', true]] as [GazId, boolean][])('%s molekülleri yönelir mi: %s', (g, polar) => {
    const b = kur('g3')
    gaz(b, g)
    b.alanAc(true)
    for (let i = 0; i < 100; i++) b.ilerle(0.05)
    expect([b.yoneldi, b.olculur]).toEqual([polar, true])
  })
  it('kutuplar değişince polar moleküller ters döner, gösterge aynı kalır', () => {
    const b = kur('g3')
    gaz(b, 'h2o')
    b.alanAc(true)
    bekle(b)
    const g = b.gosterge
    b.kutupDegistir()
    bekle(b)
    expect([b.gosterge, alanAcisi(b)]).toEqual([g, Math.PI])
  })
})

describe('levhaların arasındaki moleküller', () => {
  const ac = (g: GazId, ters = false) => {
    const b = kur('g3')
    gaz(b, g)
    b.alanAc(true)
    bekle(b)
    if (ters) b.kutupDegistir()
    bekle(b)
    const k = new TanecikKutusu(TURLER, 5)
    esitle(k, b, true, 0)
    return k.l.map((t) => Math.cos(t.aci))
  }
  it('su molekülünün kısmen eksi ucu artı levhaya bakar; kutup değişince ters döner', () => {
    expect(Math.min(...ac('h2o'))).toBeGreaterThan(0.8)
    expect(Math.max(...ac('h2o', true))).toBeLessThan(-0.8)
  })
  it('karbondioksit molekülleri her yöne bakmayı sürdürür', () => {
    const l = ac('co2')
    expect(Math.min(...l)).toBeLessThan(0)
    expect(Math.max(...l)).toBeGreaterThan(0)
  })
})

describe('molekül modeli ve orbitaller', () => {
  it('görevlerin başlangıç durumu', () => {
    expect([kur('g1').molekul, kur('g1').bagli]).toEqual(['h2o', false])
    expect([kur('g2').molekul, kur('g2').cift]).toEqual(['co2', false])
    expect([kur('g3').duzen, kur('g3').gaz]).toEqual(['hucre', null])
    expect([kur('g4').molekul, kur('g4', 12).molekul, kur('g5', 12).molekul]).toEqual(['ch4', 'c2h6', 'beh2'])
  })
  it('döndürme uzunlukları değiştirmez; 24 kez 15° dönen model başladığı yere gelir', () => {
    const b = kur('g2')
    const once = dondur(b.durus, [1, 2, 3])
    for (let i = 0; i < 24; i++) b.cevir(15, 0)
    dondur(b.durus, [1, 2, 3]).forEach((x, i) => expect(x).toBeCloseTo(once[i], 6))
    b.cevir(40, 25)
    expect(Math.hypot(...dondur(b.durus, [1, 2, 3]))).toBeCloseTo(Math.sqrt(14), 6)
  })
  it('kendi kendine dönen model, öğrenci dokununca durur', () => {
    const b = kur('g2')
    b.ilerle(0.5)
    expect(b.elde).toBe(false)
    b.cevir(5, 0)
    const d = [...b.durus]
    b.ilerle(0.5)
    expect(b.durus).toEqual(d)
  })
  it.each([['c2h6', 4, 0], ['c2h4', 3, 1], ['c2h2', 2, 2]] as const)('%s: %i hibrit orbital, %i π bağı', (m, n, pi) => {
    const b = kur('g4', 12)
    b.hibritMolekulu(m)
    b.ortustur('sigma')
    expect(b.sigmaAcik).toBe(false)
    for (const x of [2, 3, 4]) if (x !== n) expect(b.hibritlestir(x)).toBe(false)
    expect(b.hibrit).toBe(null)
    expect(b.hibritlestir(n)).toBe(true)
    b.ortustur('pi')
    expect(b.piAcik).toBe(false)
    b.ortustur('sigma')
    bekle(b)
    expect([b.kalanP, b.orbitalBitti]).toEqual([pi, pi === 0])
    if (pi) {
      b.ortustur('pi')
      bekle(b)
    }
    expect(b.orbitalBitti).toBe(true)
    b.ucuCevir()
    bekle(b)
    // Tek bağda uç döner, π bağı varsa eski yerine gelir
    expect([b.cevirme, b.direndi]).toEqual([pi ? 0 : 120, pi > 0])
  })
})
