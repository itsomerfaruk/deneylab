import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
// @ts-expect-error: araç betiği, tür dosyası yoktur
import { denenecekler } from '../../araclar/denenecekler.mjs'
import { moduller } from '.'

it('her simülasyonun baştan sona yürüyen tarayıcı denemesi vardır', () => {
  for (const id of Object.keys(moduller)) expect(existsSync(`araclar/yuruyus/${id.toLowerCase()}.mjs`), id).toBe(true)
})

it('yalnızca değişen simülasyon denenir; ortak kod değişince hepsi', () => {
  const hepsi = ['f13', 'f5']
  expect(denenecekler(['src/moduller/f13/fizik.ts', 'docs/senaryolar/f13.md'], hepsi)).toEqual(['f13'])
  expect(denenecekler(['docs/PROJE.md', 'README.md'], hepsi)).toEqual([])
  expect(denenecekler(['src/moduller/f13/fizik.ts', 'src/sablon/tipler.ts'], hepsi)).toEqual(hepsi)
  expect(denenecekler(['src/moduller/index.ts'], hepsi)).toEqual(hepsi)
  expect(denenecekler([], hepsi)).toEqual(hepsi)
})
