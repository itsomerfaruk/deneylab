// Simülasyonları gerçek tarayıcıda dener. Her simülasyonun denemesi araclar/yuruyus/<numara>.mjs dosyasındadır.
// Kullanım: npm run build && npm run test:modul -- f5   (numara yazılmazsa hepsi)
//
// Ekran kartı olmayan makinede 3B çok yavaştır. Bu yüzden iki ayrı deneme yapılır:
// 1. Ders akışı: üç boyutta baştan sona, 3B kapalı ve hareketler hızlandırılmış. 3B açamayan cihazın yolu da budur.
// 2. 3B sahne: üç boyutta gerçekten çiziliyor mu, sürükleme çalışıyor mu? Kısa sürer.
import { readdirSync } from 'node:fs'
import { BOYUT, TABAN, bak, bitir, ekraniDenetle, hatalar, yeni } from './ortak-tarayici.mjs'

const hepsi = readdirSync(new URL('./yuruyus/', import.meta.url)).map((d) => d.replace('.mjs', ''))
const secilen = process.argv.slice(2).map((x) => x.toLowerCase())
const yok = secilen.filter((x) => !hepsi.includes(x))
if (yok.length) throw new Error(`Denemesi yazılmamış: ${yok.join(', ')} (araclar/yuruyus/)`)

const dene = (ne, is) => is().catch((e) => hatalar.push(`${ne} yarıda kaldı: ${e.message.slice(0, 300)}`))

for (const id of secilen.length ? secilen : hepsi) {
  const m = await import(`./yuruyus/${id}.mjs`)
  await Promise.all(
    Object.keys(BOYUT).map((boyut) =>
      dene(`${boyut} ${id}`, async () => {
        const s = await yeni(boyut)
        await s.addInitScript(() => {
          const asil = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (tur, ...a) {
            return String(tur).startsWith('webgl') ? null : asil.call(this, tur, ...a)
          }
          // Laboratuvarın saniyede 10 kez atan saati hızlanır; hesap adımları aynı kalır
          const saat = window.setInterval.bind(window)
          window.setInterval = (f, ms, ...a) => saat(f, ms === 100 ? 10 : ms, ...a)
        })
        await s.goto(TABAN + m.yol)
        await s.getByRole('radio').first().waitFor()
        await m.yuru(s, { bak, etiket: boyut, foto: (ad) => ekraniDenetle(s, `${boyut} ${id} ${ad}`) })
        await s.context().close()
      }),
    ),
  )
  for (const boyut of Object.keys(BOYUT))
    await dene(`${boyut} ${id} 3B`, async () => {
      const s = await yeni(boyut)
      await s.goto(TABAN + m.yol)
      await s.getByRole('radio').first().waitFor()
      await m.sahneyeGit(s)
      await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
      await s.waitForTimeout(3000)
      const png = await s.locator('canvas[data-engine]').screenshot({ timeout: 120000 })
      bak(png.length > 60000, `${boyut} ${id}: sahne boş görünüyor (${png.length} bayt)`)
      if (boyut === 'telefon' && m.ucBoyut) await m.ucBoyut(s, { bak, etiket: boyut })
      await s.context().close()
    })
}
await bitir()
