import { describe, expect, it } from 'vitest'
import { BASLA } from './baslangic'
import { Benzetim, FOTON_SANIYE, GECIS } from './benzetim'
import { PARLAKLIKLAR, akim, durdurma, type IsikId, type MetalId } from './fizik'

const kur = (metal: MetalId, isik: IsikId, parlaklik: 1 | 2 | 4, gerilim: number) => {
  const b = new Benzetim()
  b.hazirla({ metal, isik, parlaklik, gerilim, gizli: false, acik: true })
  return b
}
/** Yerleştikten sonra bir saniyede karşı uca ulaşan elektron sayısı */
function saniyede(b: Benzetim, sure = 200) {
  for (let t = 0; t < 20; t += 0.1) b.ilerle(0.1)
  const bas = b.ulasan
  for (let t = 0; t < sure; t += 0.1) b.ilerle(0.1)
  return (b.ulasan - bas) / sure
}

describe('ekrandaki tanecikler ampermetreyle aynı şeyi söyler', () => {
  it.each([
    ['sezyum', 'mor', 0], ['sezyum', 'mor', 6], ['sezyum', 'mor', -0.3], ['sezyum', 'mor', -0.6], ['sezyum', 'mor', -0.9],
    ['sezyum', 'morotesi2', -1.5], ['kalsiyum', 'mor', 0], ['magnezyum', 'morotesi1', -0.16],
  ] as [MetalId, IsikId, number][])('%s, %s, %d V', (m, i, v) => {
    for (const p of PARLAKLIKLAR) {
      const oran = saniyede(kur(m, i, p, v)) / (FOTON_SANIYE / 2)
      expect(Math.abs(oran - akim(m, i, p, v) / 10)).toBeLessThan(0.06 * p)
    }
  })
  it('kırmızı ışık metale ulaşır ama elektron çıkmaz', () => {
    const b = kur('sezyum', 'kirmizi', 4, 6)
    for (let t = 0; t < 30; t += 0.1) {
      b.ilerle(0.1)
      expect(b.elektronlar).toHaveLength(0)
    }
    expect(b.fotonlar.length).toBeGreaterThan(3)
  })
  it('durdurma geriliminde elektronlar geri döner, hiçbiri ulaşmaz', () => {
    const b = kur('sezyum', 'morotesi1', 4, -durdurma('sezyum', 'morotesi1')!)
    let geri = false
    for (let t = 0; t < 60; t += 0.05) {
      b.ilerle(0.05)
      geri ||= b.elektronlar.some((e) => e.v < 0)
    }
    expect([b.ulasan, geri]).toEqual([0, true])
  })
})

describe('düzenek', () => {
  it('metal veya renk değişince gerilim 0 V olur; tüp yerine oturana kadar akım okunmaz', () => {
    const b = kur('sezyum', 'morotesi1', 1, -0.5)
    b.isikSec('mor')
    expect([b.gerilim, b.akim]).toEqual([0, 10])
    b.degistir({ gerilim: -0.3 })
    b.metalSec('kalsiyum')
    expect([b.gerilim, b.akim, b.hareketli]).toEqual([0, 0, true])
    for (let t = 0; t <= GECIS + 0.1; t += 0.05) b.ilerle(0.05)
    expect(b.akim).toBe(10)
  })
  it('durdurulmuş görüntü ayar değişince yeni duruma geçer ve kıpırdamaz', () => {
    const b = kur('sezyum', 'mor', 1, 0)
    b.oynat(false)
    expect(b.hareketli).toBe(false)
    b.degistir({ parlaklik: 4 })
    expect(b.fotonlar.length).toBeGreaterThan(8)
    expect(b.elektronlar.length).toBeGreaterThan(5)
    b.isikSec('kirmizi')
    expect(b.elektronlar).toHaveLength(0)
    b.degistir({ acik: false })
    expect(b.fotonlar).toHaveLength(0)
  })
  it('1 saat beklemek kırmızı ışıkta akım oluşturmaz', () => {
    const b = kur('sezyum', 'kirmizi', 4, 0)
    b.beklet()
    expect(b.bekleme).toBe(0)
    for (let t = 0; t < 4; t += 0.05) b.ilerle(0.05)
    expect([b.bekleme, b.akim, b.beklendi]).toEqual([null, 0, 4])
    b.beklet()
    b.ilerle(0.5)
    b.degistir({ parlaklik: 1 })
    expect([b.bekleme, b.beklendi]).toEqual([null, null])
  })
  it('"Sıfır noktasını ara" sıfırdan önceki 0,10 V adımında durur; son adım öğrenciye kalır', () => {
    for (const [m, i, bas, son] of [
      ['sezyum', 'mor', 6, -0.8], ['sezyum', 'mor', -0.37, -0.8], ['sezyum', 'mor', -2, -0.8], ['magnezyum', 'morotesi1', 0, -0.3],
      ['kalsiyum', 'mor', 0, 0], ['potasyum', 'morotesi2', 0, -2.6], ['magnezyum', 'mor', 0, 0],
    ] as [MetalId, IsikId, number, number][]) {
      const b = kur(m, i, 1, bas)
      b.ara()
      for (let t = 0; t < 15; t += 0.1) b.ilerle(0.1)
      expect([b.gerilim, b.araniyor], `${m} ${i} ${bas}`).toEqual([son, false])
    }
  })
  it('arama sürerken gerilim elle değişirse arama kesilir', () => {
    const b = kur('sezyum', 'morotesi2', 1, 0)
    b.ara()
    for (let t = 0; t < 1; t += 0.1) b.ilerle(0.1)
    b.degistir({ gerilim: 1 })
    for (let t = 0; t < 2; t += 0.1) b.ilerle(0.1)
    expect([b.gerilim, b.araniyor]).toEqual([1, false])
  })
  it('görev açılınca başlangıç durumuna döner, görüntü seçimi korunur', () => {
    const b = kur('magnezyum', 'mor', 4, 2)
    b.yakin = true
    b.hazirla(BASLA.g2)
    expect(b).toMatchObject({ ...BASLA.g2, yakin: true, akim: 10 })
  })
})
