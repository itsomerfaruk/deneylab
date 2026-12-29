// Tarayıcı testlerinin ortak parçası: derlenen siteyi yayın ortamındaki gibi bir alt klasörden sunar ve tarayıcıyı açar.
// Tarayıcı yolu gerekirse: TARAYICI=/yol/chrome npm run test:site
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright-core'

// Sitenin alt klasörü derlenen sayfadan okunur
export const KOK = (await readFile('dist/index.html', 'utf8')).match(/src="([^"]*)assets\//)[1]
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' }
const sunucu = createServer(async (i, y) => {
  const yol = decodeURIComponent(new URL(i.url, 'http://x').pathname)
  let dosya = join('dist', yol.startsWith(KOK) ? yol.slice(KOK.length) : 'yok')
  try {
    if ((await stat(dosya)).isDirectory()) {
      if (!yol.endsWith('/')) return y.writeHead(301, { location: yol + '/' }).end()
      dosya = join(dosya, 'index.html')
    }
    y.writeHead(200, { 'content-type': TUR[extname(dosya)] ?? 'application/octet-stream' }).end(await readFile(dosya))
  } catch {
    y.writeHead(404, { 'content-type': TUR['.html'] }).end(await readFile('dist/404.html'))
  }
})
await new Promise((r) => sunucu.listen(0, r))
export const TABAN = `http://localhost:${sunucu.address().port}${KOK.replace(/\/$/, '')}`

const executablePath = process.env.TARAYICI ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync)
const b = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : { channel: 'chrome' })
export const hatalar = []
let sonSayfa
process.on('uncaughtException', async (e) => {
  console.error(e.message, '\nAdres:', sonSayfa?.url(), '\nBaşlık:', await sonSayfa?.locator('h1').allTextContents(), '\nÖnceki sorunlar:', hatalar)
  process.exit(1)
})
let sayi = 0
export const bak = (kosul, ne) => {
  sayi++
  if (!kosul) hatalar.push(ne)
}

export const BOYUT = { telefon: [390, 844], bilgisayar: [1440, 900], tahta: [1920, 1080] }
export async function yeni(boyut, ek = {}) {
  const [width, height] = BOYUT[boyut]
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: boyut !== 'bilgisayar', reducedMotion: 'reduce', ...ek })
  const s = (sonSayfa = await ctx.newPage())
  s.on('pageerror', (e) => hatalar.push(`${boyut} ${s.url()}: ${e.message}`))
  s.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('404')) hatalar.push(`${boyut} ${s.url()}: ${m.text()}`)
  })
  s.on('request', (r) => {
    if (!r.url().startsWith(TABAN) && !r.url().startsWith('data:')) hatalar.push(`Dış adrese istek: ${r.url()}`)
  })
  return s
}

/** Ekranı denetler: yana taşan öge ve erişilebilirlik kusuru olmamalı */
export async function ekraniDenetle(s, ne) {
  const tasan = await s.evaluate(() =>
    [...document.querySelectorAll('main p, main button, main [role=region], main table, main input')]
      .filter((e) => e.offsetParent && e.getBoundingClientRect().right > innerWidth + 1)
      .map((e) => e.textContent.trim().slice(0, 40) || e.id),
  )
  bak(!tasan.length, `${ne}: yana taşan: ${tasan.join(' / ')}`)
  const axe = await new AxeBuilder({ page: s }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  bak(!axe.violations.length, `${ne}: ${axe.violations.map((v) => `${v.id} → ${v.nodes[0].target}`).join('; ')}`)
}

/** Tarayıcıyı kapatır, sonucu yazar; sorun varsa komut hatayla biter. */
export async function bitir() {
  await b.close()
  sunucu.close()
  if (hatalar.length) {
    console.error(`${hatalar.length} sorun:\n- ${[...new Set(hatalar)].join('\n- ')}`)
    process.exit(1)
  }
  console.log(`${sayi} denetimin tamamı geçti (${Math.round(performance.now() / 1000)} sn)`)
}
