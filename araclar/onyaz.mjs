// Her sayfayı önceden HTML olarak yazar: JavaScript kapalıyken de okunur, doğrudan adresle açılır.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const { ciz, yollar } = await import('../dist-sunucu/sunucu.js')
const kalip = await readFile('dist/index.html', 'utf8')
const kacis = (m) => m.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function sayfa(adres) {
  const { html, baslik, aciklama, gizli } = ciz(adres)
  return kalip
    .replace(/<title>.*?<\/title>/, () => `<title>${kacis(baslik)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + kacis(aciklama))
    .replace('</head>', () => (gizli ? '<meta name="robots" content="noindex" /></head>' : '</head>'))
    .replace('<!--icerik-->', () => html)
}

for (const adres of yollar) {
  const dosya = join('dist', adres, 'index.html')
  await mkdir(dirname(dosya), { recursive: true })
  await writeFile(dosya, sayfa(adres))
}
await writeFile('dist/404.html', sayfa('/bulunamadi'))
await rm('dist-sunucu', { recursive: true })
console.log(`${yollar.length + 1} sayfa yazıldı`)
