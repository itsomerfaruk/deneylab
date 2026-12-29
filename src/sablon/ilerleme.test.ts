import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { BOS, acikMi, bittiMi, oku, yaz } from './ilerleme'
import { ornekModul as m } from './ornekModul'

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

it('adımlar sırayla açılır', () => {
  expect(acikMi(m, BOS, 1)).toBe(false)
  const d = { ...BOS, soru: 'a' }
  expect(acikMi(m, d, 1)).toBe(true)
  expect(acikMi(m, d, 2)).toBe(false)
  expect(acikMi(m, { ...d, tahmin: 'b' }, 2)).toBe(true)
})

it('deney, bütün görevler yapılınca biter', () => {
  expect(bittiMi(m, { ...BOS, gorevler: ['g1', 'g2'] }, 2)).toBe(false)
  expect(bittiMi(m, { ...BOS, gorevler: ['g3', 'g1', 'g2'] }, 2)).toBe(true)
})

it('aktarma yalnızca doğru yanıtla biter', () => {
  expect(bittiMi(m, { ...BOS, aktarma: 'a' }, 4)).toBe(false)
  expect(bittiMi(m, { ...BOS, aktarma: 'b' }, 4)).toBe(true)
})

it('ilerleme hatırlanır, bozuk kayıtta baştan başlar', () => {
  const d = { ...BOS, adim: 1, soru: 'a' }
  yaz(m, d)
  expect(oku(m)).toEqual(d)
  yaz(m, { ...d, adim: 4 })
  expect(oku(m)).toEqual(BOS)
  depo.set('deneylab:ilerleme:ornek', '{bozuk')
  expect(oku(m)).toEqual(BOS)
})

it('örnek modülde her tahminin kendi geri bildirimi vardır', () => {
  for (const s of m.tahmin.secenekler) expect(m.aciklama.geriBildirim[s.id]).toBeTruthy()
})
