import { expect, it } from 'vitest'
import { sayiOku } from './sayiOku'

it('virgül ve nokta kabul edilir', () => {
  expect(['2,3', '2.3', '2,30', ' 2.30 ', '2,3 eV', '2,3EV'].map((x) => sayiOku(x, 'eV'))).toEqual([2.3, 2.3, 2.3, 2.3, 2.3, 2.3])
  expect([sayiOku('−0,9'), sayiOku('-0.9'), sayiOku(',5'), sayiOku('4')]).toEqual([-0.9, -0.9, 0.5, 4])
})
it('sayı olmayan yazı reddedilir', () => {
  for (const x of ['', ' ', 'iki', '2,3,0', '1.234,5', '2 3', '-', ',']) expect(sayiOku(x, 'eV'), x).toBeNull()
})
