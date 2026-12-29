// Sitenin sayfalarını, menülerini ve ortak şablonu gerçek tarayıcıda dener. Simülasyonlar: modul-testi.mjs
// Kullanım: npm run build && npm run test:site
import AxeBuilder from '@axe-core/playwright'
import { BOYUT, KOK, TABAN, bak, bitir, yeni } from './ortak-tarayici.mjs'

const SAYFALAR = ['/', '/sinif/9', '/sinif/12', '/sinif/9/fizik', '/sinif/11/kimya', '/sinif/10/biyoloji', '/sinif/9/fizik/f5', '/sinif/12/kimya/k4', '/sinif/11/biyoloji/b17', '/sablon', '/olmayan-sayfa']

// 1. Her boyutta her sayfa: taşma, erişilebilirlik, dokunma alanı, tek başlık
for (const boyut of Object.keys(BOYUT)) {
  const s = await yeni(boyut)
  for (const yol of SAYFALAR) {
    await s.goto(TABAN + yol, { waitUntil: 'networkidle' })
    const o = await s.evaluate(() => ({
      tasma: document.documentElement.scrollWidth - innerWidth,
      h1: document.querySelectorAll('h1').length,
      kucuk: [...document.querySelectorAll('main a, main button, header a, header button')]
        .filter((e) => e.offsetParent && !e.className.includes?.('after:absolute') && !e.closest('.sr-only') && !e.className.includes?.('sr-only'))
        .filter((e) => e.getBoundingClientRect().height < 43.5)
        .map((e) => e.textContent.trim()),
    }))
    bak(o.tasma <= 0, `${boyut} ${yol}: sayfa ${o.tasma} px yana taşıyor`)
    bak(o.h1 === 1, `${boyut} ${yol}: ${o.h1} ana başlık var`)
    bak(!o.kucuk.length, `${boyut} ${yol}: küçük dokunma alanı: ${o.kucuk.join(' / ')}`)
    const axe = await new AxeBuilder({ page: s }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    bak(!axe.violations.length, `${boyut} ${yol}: ${axe.violations.map((v) => `${v.id} → ${v.nodes[0].target} (${v.nodes[0].failureSummary?.split('\n')[1]?.trim()})`).join('; ')}`)
  }
  await s.context().close()
}

// 2. Ana yol: sınıf > ders > liste > simülasyon, geri düğmesi, sınıfın hatırlanması
for (const boyut of Object.keys(BOYUT)) {
  const s = await yeni(boyut)
  await s.goto(TABAN + '/')
  await s.getByRole('tab', { name: '11' }).click()
  await s.getByRole('tabpanel').getByRole('link', { name: '11. sınıf Biyoloji' }).click()
  await s.getByRole('heading', { level: 1, name: '11. sınıf Biyoloji' }).waitFor()
  bak((await s.evaluate(() => scrollY)) === 0, `${boyut}: yeni sayfa baştan açılmadı`)
  bak((await s.evaluate(() => document.activeElement?.tagName)) === 'H1', `${boyut}: odak başlığa gitmedi`)
  await s.getByRole('link', { name: 'Sinirdeki Sinyal' }).scrollIntoViewIfNeeded()
  await s.waitForTimeout(100)
  const once = await s.evaluate(() => scrollY)
  await s.getByRole('link', { name: 'Sinirdeki Sinyal' }).click()
  await s.getByRole('heading', { level: 1, name: 'Sinirdeki Sinyal' }).waitFor()
  bak(await s.getByText('henüz hazır değil').isVisible(), `${boyut}: tanıtım sayfası boş`)
  await s.getByRole('button', { name: 'Yanlış' }).click()
  bak(await s.getByText('İyi yakaladın').isVisible(), `${boyut}: soruya karşılık gelmedi`)
  await s.goBack()
  await s.getByRole('heading', { level: 1, name: '11. sınıf Biyoloji' }).waitFor()
  await s.waitForTimeout(100)
  bak(Math.abs((await s.evaluate(() => scrollY)) - once) < 5, `${boyut}: geri dönünce kalınan yere gelmedi`)
  await s.getByRole('link', { name: 'Ana sayfa', exact: true }).click()
  bak((await s.getByRole('tab', { selected: true }).textContent())?.startsWith('11'), `${boyut}: son sınıf hatırlanmadı`)
  await s.context().close()
}

// Açık simülasyon: ana sayfadan ve listeden tek tıkla açılır, "Yakında" yazmaz
for (const boyut of Object.keys(BOYUT)) {
  const s = await yeni(boyut)
  await s.goto(TABAN + '/')
  await s.getByRole('link', { name: 'Simülasyonu aç' }).first().click()
  await s.getByText('Bir arkadaşın şöyle diyor').waitFor({ timeout: 15000 }).catch(() => bak(false, `${boyut}: ana sayfadan simülasyon açılmadı`))
  bak(!(await s.locator('main').getByText('Yakında').count()), `${boyut}: açık simülasyonda "Yakında" yazıyor`)
  await s.goto(TABAN + '/sinif/9/fizik')
  await s.getByRole('heading', { name: 'Açık simülasyonlar' }).waitFor()
  bak(await s.getByText('1 simülasyon açık, 8 tanesi yakında').isVisible(), `${boyut}: listede açık simülasyon sayısı yok`)
  await s.context().close()
}

// Giriş sorusu: üç yanıt üç ayrı karşılık verir; kart büyüyünce arkada mavi şerit kalmaz,
// düğmelerle tezgâh arasında boşluk vardır
for (const boyut of Object.keys(BOYUT)) {
  const s = await yeni(boyut)
  await s.goto(TABAN + '/', { waitUntil: 'networkidle' })
  const basliklar = new Set()
  for (const ad of ['Doğru', 'Yanlış', 'Emin değilim']) {
    const dugme = s.getByRole('button', { name: ad, exact: true })
    await dugme.click()
    const kutu = s.locator('[aria-live=polite]').first()
    basliklar.add(await kutu.locator('p').first().textContent())
    bak(await kutu.evaluate((e) => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0 }), `${boyut}: "${ad}" karşılığı ekranda görünmüyor`)
    const renk = await s.evaluate(() => {
      const kart = document.querySelector('[aria-live=polite]').parentElement.getBoundingClientRect()
      let e = document.elementFromPoint(3, Math.min(kart.bottom - 4, innerHeight - 2))
      while (e && getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)') e = e.parentElement
      return e ? getComputedStyle(e).backgroundColor : 'yok'
    })
    bak(renk === 'rgb(255, 255, 255)', `${boyut}: kartın yanında beyaz yerine ${renk} görünüyor`)
    const axe = await new AxeBuilder({ page: s }).include('[aria-live=polite]').withTags(['wcag2aa']).analyze()
    bak(!axe.violations.length, `${boyut}: "${ad}" karşılığında kontrast sorunu`)
  }
  bak(basliklar.size === 3, `${boyut}: üç yanıta ${basliklar.size} farklı karşılık var`)
  await s.context().close()
}

// 3. Bölüm bağlantıları başlığı üst menünün altında bırakmaz
for (const boyut of ['telefon', 'bilgisayar', 'tahta']) {
  const s = await yeni(boyut)
  for (const [ad, id] of [['Sınıflar', 'siniflar'], ['Nasıl çalışır?', 'nasil-calisir'], ['İlk simülasyonlar', 'ilk-simulasyonlar'], ['Hakkında', 'hakkinda']]) {
    await s.goto(TABAN + '/sinif/9')
    if (boyut === 'telefon') await s.getByRole('button', { name: 'Menüyü aç' }).click()
    await s.getByRole('navigation', { name: 'Ana menü' }).getByRole('link', { name: ad, exact: true }).click()
    await s.locator(`#${id} h2`).first().waitFor()
    await s.waitForTimeout(500)
    const [ust, menu, alt] = await s.evaluate((i) => [document.querySelector(`#${i} h2`).getBoundingClientRect().top, document.querySelector('header').getBoundingClientRect().bottom, innerHeight], id)
    bak(ust >= menu && ust < alt * 0.6, `${boyut}: "${ad}" bağlantısı başlığı yanlış yere getirdi (${ust} / ${menu})`)
  }
  await s.context().close()
}

// 4. Klavye: sekmeler ok tuşuyla, içeriğe geç bağlantısı, telefon menüsü Esc ile
{
  const s = await yeni('bilgisayar')
  await s.goto(TABAN + '/')
  await s.keyboard.press('Tab')
  bak((await s.evaluate(() => document.activeElement.textContent)) === 'İçeriğe geç', 'İlk Tab "İçeriğe geç" bağlantısına gitmedi')
  await s.getByRole('tab', { name: '9' }).focus()
  await s.keyboard.press('ArrowRight')
  await s.waitForTimeout(200)
  bak((await s.getByRole('tab', { selected: true }).textContent())?.startsWith('10'), 'Ok tuşu sekmeyi değiştirmedi')
  await s.setViewportSize({ width: 390, height: 844 })
  await s.getByRole('button', { name: 'Menüyü aç' }).press('Enter')
  await s.getByRole('dialog').waitFor()
  await s.keyboard.press('Escape')
  await s.getByRole('dialog').waitFor({ state: 'detached' })
  await s.context().close()
}

// 5. Beş adımlı şablon baştan sona, yalnızca klavyeyle de yürür
for (const boyut of Object.keys(BOYUT)) {
  const s = await yeni(boyut)
  await s.goto(TABAN + '/sablon')
  const devam = s.getByRole('button', { name: /^Devam/ })
  bak(await devam.isDisabled(), `${boyut} şablon: yanıt seçmeden ilerlenebiliyor`)
  bak(await s.getByRole('list', { name: 'Öğrenme adımları' }).getByRole('button', { name: 'Tahmin' }).isDisabled(), `${boyut} şablon: ikinci adım baştan açık`)
  await s.getByRole('radio', { name: 'Yanılgıyı içeren yanıt' }).focus()
  await s.keyboard.press('Space')
  await devam.press('Enter')
  await s.getByRole('radio', { name: 'İkinci tahmin' }).click()
  bak(await devam.isDisabled(), `${boyut} şablon: ikinci tahmin yapılmadan ilerleniyor`)
  await s.getByRole('radio', { name: 'Değişir', exact: true }).click()
  await devam.click()
  await s.getByRole('heading', { name: 'Dene', exact: true }).waitFor()
  bak(await s.getByText('Bu bir modeldir; renkler ve boyutlar temsilîdir.').isVisible(), `${boyut} şablon: model uyarısı yok`)
  bak(await s.getByText('Bunu evde denemeyin').isVisible(), `${boyut} şablon: güvenlik uyarısı yok`)
  bak(await devam.isDisabled(), `${boyut} şablon: görevler bitmeden ilerlenebiliyor`)
  for (const n of [1, 2, 3]) await s.getByRole('button', { name: `${n}. görevi tamamla` }).click()
  bak(await s.getByText('2 / 3 tamamlandı').isVisible(), `${boyut} şablon: sorusu yanıtlanmayan görev bitti sayılıyor`)
  await s.getByRole('button', { name: 'Sonraki görev' }).click()
  await s.getByRole('button', { name: 'Sonraki görev' }).click()
  await s.getByRole('radio', { name: 'Veriye uymayan sonuç' }).click()
  bak(await devam.isDisabled(), `${boyut} şablon: yanlış görev yanıtıyla ilerleniyor`)
  await s.getByRole('radio', { name: 'Veriye uyan sonuç' }).click()
  await s.reload()
  bak(await s.getByText('3 / 3 tamamlandı').isVisible(), `${boyut} şablon: yenileyince ilerleme kayboldu`)
  const axe = await new AxeBuilder({ page: s }).withTags(['wcag2a', 'wcag2aa']).analyze()
  bak(!axe.violations.length, `${boyut} şablon deney adımı: ${axe.violations.map((v) => v.id + ' ' + v.nodes[0].target)}`)
  await s.getByRole('list', { name: 'Öğrenme adımları' }).getByRole('button', { name: 'Tahmin' }).click()
  bak(await s.getByRole('radio', { name: 'Birinci tahmin' }).isDisabled(), `${boyut} şablon: deneyden sonra tahmin değiştirilebiliyor`)
  await devam.click()
  await devam.click()
  bak(await s.getByText('İkinci tahmini seçenlere özel').isVisible(), `${boyut} şablon: tahmine özel geri bildirim gelmedi`)
  await devam.click()
  await s.getByRole('radio', { name: 'Yanlış yanıt' }).click()
  bak(await s.getByText('yeniden dene', { exact: false }).first().isVisible(), `${boyut} şablon: yanlış yanıt uyarısı yok`)
  await s.getByRole('radio', { name: 'Doğru yanıt' }).click()
  await s.getByRole('radio', { name: 'Uyan sonuç' }).click()
  bak(await s.getByText('Beş adımı da tamamladın').isVisible(), `${boyut} şablon: bitiş iletisi yok`)
  bak((await s.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${boyut} şablon: yana taşma`)
  await s.getByRole('button', { name: 'Baştan başla' }).click()
  bak(await devam.isDisabled(), `${boyut} şablon: baştan başlamadı`)
  await s.context().close()
}

// 6. Bütün iç bağlantılar gerçek bir sayfaya gider
{
  const s = await yeni('bilgisayar')
  const gorulen = new Set()
  const kuyruk = ['/']
  while (kuyruk.length) {
    const yol = kuyruk.pop()
    if (gorulen.has(yol)) continue
    gorulen.add(yol)
    const y = await s.request.get(TABAN + yol)
    bak(y.ok(), `Kırık bağlantı: ${yol}`)
    for (const m of (await y.text()).matchAll(/<a [^>]*href="([^"#]*)(?:#[^"]*)?"/g))
      if (m[1].startsWith(KOK)) kuyruk.push('/' + m[1].slice(KOK.length))
  }
  bak(gorulen.size >= 100, `Yalnızca ${gorulen.size} sayfaya bağlantı var`)
  await s.context().close()
}

// 7. JavaScript kapalıyken içerik okunur, dört sınıfın dersleri de görünür
{
  const s = await yeni('telefon', { javaScriptEnabled: false })
  await s.goto(TABAN + '/')
  bak((await s.getByRole('link', { name: /sınıf (Fizik|Kimya|Biyoloji)$/ }).count()) === 12, 'JavaScript kapalıyken 12 ders kartı görünmüyor')
  await s.goto(TABAN + '/sinif/10/kimya')
  bak(await s.getByText('Mol Terazisi').isVisible(), 'JavaScript kapalıyken liste görünmüyor')
  await s.context().close()
}

await bitir()
