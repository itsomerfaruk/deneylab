import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BOS, acikMi, bittiMi, oku, yaz } from './ilerleme'
import { ornekModul as m } from './ornekModul'
import { modulSec, type Modul } from './tipler'

const depo = new Map<string, string>()
beforeEach(() =>
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => depo.get(k) ?? null,
    setItem: (k: string, v: string) => depo.set(k, v),
  }),
)
afterEach(() => {
  depo.clear()
  vi.unstubAllGlobals()
})

it('adımlar sırayla açılır; bütün tahminler istenir', () => {
  expect(acikMi(m, BOS, 1)).toBe(false)
  const d = { ...BOS, soru: 'a' }
  expect(acikMi(m, d, 1)).toBe(true)
  expect(acikMi(m, { ...d, tahminler: { t1: 'b' } }, 2)).toBe(false)
  expect(acikMi(m, { ...d, tahminler: { t1: 'b', t2: 'a' } }, 2)).toBe(true)
})

it('deney, ölçümler yapılıp görev sorusu doğru yanıtlanınca biter', () => {
  const olcumler = ['g3', 'g1', 'g2']
  expect(bittiMi(m, { ...BOS, olcumler: ['g1', 'g2'], secimler: { g3: 'b' } }, 2)).toBe(false)
  expect(bittiMi(m, { ...BOS, olcumler }, 2)).toBe(false)
  expect(bittiMi(m, { ...BOS, olcumler, secimler: { g3: 'a' } }, 2)).toBe(false)
  expect(bittiMi(m, { ...BOS, olcumler, secimler: { g3: 'b' } }, 2)).toBe(true)
})

it('aktarma yalnızca bütün doğru yanıtlarla biter', () => {
  expect(bittiMi(m, { ...BOS, aktarmalar: { a1: 'a', a2: 'b' } }, 4)).toBe(false)
  expect(bittiMi(m, { ...BOS, aktarmalar: { a1: 'b' } }, 4)).toBe(false)
  expect(bittiMi(m, { ...BOS, aktarmalar: { a1: 'b', a2: 'b' } }, 4)).toBe(true)
})

it('ilerleme hatırlanır, bozuk kayıtta baştan başlar', () => {
  const d = { ...BOS, adim: 1, soru: 'a', veri: { x: [1] } }
  yaz(m, d)
  expect(oku(m)).toEqual(d)
  for (const bozuk of [{ ...d, adim: 4 }, { ...d, tahminler: { t1: 'yok' } }, { ...d, gorev: 9 }]) {
    yaz(m, bozuk)
    expect(oku(m)).toEqual(BOS)
  }
  depo.set('deneylab:ilerleme:2:ornek', '{bozuk')
  expect(oku(m)).toEqual(BOS)
})

it('örnek modülde her tahminin ve her soru yanıtının kendi geri bildirimi vardır', () => {
  for (const s of [m.soru, ...m.tahminler, ...m.aktarmalar]) for (const x of s.secenekler) expect(x.geriBildirim, x.metin).toBeTruthy()
})

describe('sınıfa göre içerik ve isteğe bağlı aktarma', () => {
  const iki = (sinif: number): Modul => ({ ...m, id: `iki-${sinif}`, aktarmaIstegeBagli: sinif === 12 })
  it('modül işlevse sınıfın içeriği seçilir; nesneyse olduğu gibi kalır', () => {
    expect([modulSec(iki, 9).id, modulSec(iki, 12).id, modulSec(m, 9)]).toEqual(['iki-9', 'iki-12', m])
  })
  it('aktarma isteğe bağlıysa son adım yanıtsız da biter', () => {
    expect([bittiMi(iki(9), BOS, 4), bittiMi(iki(12), BOS, 4)]).toEqual([false, true])
  })
})
