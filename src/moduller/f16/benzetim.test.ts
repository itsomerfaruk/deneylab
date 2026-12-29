import { describe, expect, it } from 'vitest'
import { sayi } from './bicim'
import { Benzetim, CEKME } from './benzetim'
import { FREKANSLAR, MODELLER, UC_MODEL, genlik, type ModelId } from './fizik'

const yurut = (b: Benzetim, sure: number, her?: () => void) => {
  for (let i = 0; i < sure * 60; i++) {
    b.ilerle(1 / 60)
    her?.()
  }
}
const kur = (modeller: readonly ModelId[], f: number) => {
  const b = new Benzetim()
  b.hazirla({ modeller, frekans: f })
  return b
}

describe('sahnedeki hareket ölçümle aynı şeyi söyler', () => {
  it.each(FREKANSLAR)('%d Hz: çizilen tepenin en büyük yeri tablodaki genliktir', (f) => {
    for (const l of [UC_MODEL, ['izolatorlu'], ['sonumleyicili']] as ModelId[][]) {
      const b = kur(l, f)
      b.calistir(true)
      yurut(b, 25)
      const enCok = Object.fromEntries(l.map((m) => [m, 0]))
      for (let i = 0; i < 1200; i++) {
        b.ilerle(1 / 600)
        for (const m of l) enCok[m] = Math.max(enCok[m], Math.abs(b.tepe[m]!.x))
      }
      for (const m of l) {
        expect(Math.abs(enCok[m] - genlik(MODELLER[m], f))).toBeLessThan(0.02)
        expect(b.olcum(m)).toBe(genlik(MODELLER[m], f))
      }
    }
  })
  it('hareket yerleşmeden değer okunmaz; en uzun bekleme 9 saniyeyi geçmez', () => {
    for (const l of [UC_MODEL, ['orta'], ['izolatorlu'], ['sonumleyicili']] as ModelId[][])
      for (const f of FREKANSLAR) {
        const b = kur(l, f)
        b.calistir(true)
        yurut(b, 0.9)
        expect(l.map((m) => b.olcum(m))).toEqual(l.map(() => null))
        yurut(b, 8.1)
        expect(b.yerlesti, `${l} ${f} Hz`).toBe(true)
        // Bir kez yerleşen ölçüm geri kaybolmaz
        yurut(b, 3, () => expect(b.yerlesti).toBe(true))
      }
  })
  it('görüntüyü büyütmek veya durdurmak ölçümü değiştirmez', () => {
    const b = kur(UC_MODEL, 6)
    b.buyutme = 5
    b.oynuyor = false
    b.calistir(true)
    yurut(b, 9)
    expect(UC_MODEL.map((m) => sayi(b.olcum(m)!, 1))).toEqual(['0,3', '1,6', '20,1'])
    expect(b.aralik('alcak')).toBe(b.olcum('alcak'))
    expect(b.hareketli).toBe(false)
  })
})

describe('çekip bırakma', () => {
  it.each(['yuksek', 'orta', 'alcak', 'izolatorlu'] as ModelId[])('%s: az da çekilse çok da çekilse 2 saniyedeki sayı aynıdır', (m) => {
    for (const mm of [3, 8, -15, CEKME.enCok]) {
      const b = kur([m], 1)
      b.cekBirak(m, mm)
      yurut(b, CEKME.sure + 2.1)
      expect(b.sayac).toMatchObject({ n: MODELLER[m].dogal * 2, bitti: true })
    }
  })
  it('elle çekilen model tutulduğu yerde kalır, bırakılınca sayılır; ötekiler kıpırdamaz', () => {
    const b = kur(UC_MODEL, 1)
    b.cek('orta', 50)
    yurut(b, 1)
    expect([b.tepe.orta!.x, b.tepe.yuksek!.x, b.sayac]).toEqual([CEKME.enCok, 0, null])
    b.birak()
    yurut(b, 2.1)
    expect(b.sayac!.n).toBe(8)
    expect(b.tepe.yuksek!.x).toBe(0)
  })
  it('tabla çalışırken model çekilemez', () => {
    const b = kur(UC_MODEL, 2)
    b.calistir(true)
    b.cekBirak('orta', 10)
    expect(b.cekilen).toBeNull()
  })
})

describe('düzenek', () => {
  it('çalışırken frekans değişince modeller durur, sonra yeniden sallanır', () => {
    const b = kur(UC_MODEL, 2)
    b.calistir(true)
    yurut(b, 9)
    b.frekansSec(4)
    expect(b.olcum('yuksek')).toBeNull()
    yurut(b, 0.75)
    expect(Math.abs(b.tepe.yuksek!.x)).toBeLessThan(0.1)
    yurut(b, 9)
    expect(sayi(b.olcum('orta')!, 1)).toBe('20,1')
  })
  it('durdurulunca tabla durur, modeller sönerek durur', () => {
    const b = kur(UC_MODEL, 2)
    b.calistir(true)
    yurut(b, 9)
    b.calistir(false)
    yurut(b, 0.5)
    expect(b.tabla).toBe(0)
    expect(b.hareketli).toBe(true)
    yurut(b, 14)
    expect(b.hareketli).toBe(false)
  })
  it('frekans 1-7 Hz arasında tam sayıdır', () => {
    const b = kur(UC_MODEL, 1)
    expect([0, 9, 3.4].map((f) => (b.frekansSec(f), b.frekans))).toEqual([1, 7, 3])
  })
})
