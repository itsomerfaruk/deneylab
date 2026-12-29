// Hangi simülasyonların tarayıcıda deneneceğini JSON listesi olarak yazar.
// Kullanım: git diff --name-only <önceki> <şimdiki> | node araclar/denenecekler.mjs
// Yalnızca kendi klasörü değişen simülasyon tek başına denenir. Ortak kod değiştiyse veya fark bilinmiyorsa hepsi denenir.
import { readdirSync, readFileSync } from 'node:fs'

export function denenecekler(degisen, hepsi) {
  if (!degisen.length) return hepsi
  const secilen = new Set()
  for (const d of degisen) {
    if (/^(docs|arsiv)\/|\.md$|^araclar\/gorseller\//.test(d)) continue // tarayıcıya yansımaz
    const m = d.match(/^src\/moduller\/([^/]+)\//) ?? d.match(/^araclar\/yuruyus\/([^/]+)\.mjs$/)
    if (!m) return hepsi
    secilen.add(m[1])
  }
  return hepsi.filter((x) => secilen.has(x))
}

if (process.argv[1] === import.meta.filename) {
  const hepsi = readdirSync(new URL('./yuruyus/', import.meta.url)).map((d) => d.replace('.mjs', ''))
  const degisen = readFileSync(0, 'utf8').split('\n').filter(Boolean)
  console.log(JSON.stringify(denenecekler(degisen, hepsi)))
}
