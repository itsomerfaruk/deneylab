// Simülasyon denemelerinin ortak parçaları (kimya ve sonrası). Kullanım: araclar/yuruyus/k21.mjs
export function yuruyusAraclari(s, { bak, etiket, foto }, no) {
  const duz = (x) => x.replace(/\s+/g, ' ').trim()
  const dugme = (ad) => s.getByRole('button', { name: ad, exact: typeof ad === 'string' })
  const a = {
    dugme,
    devam: s.getByRole('button', { name: /^Devam/ }),
    sec: (ad) => s.getByRole('radio', { name: ad }).click(),
    grup: (ad) => s.getByRole('group', { name: ad, exact: typeof ad === 'string' }),
    async gorunur(metin, ne, sure = 12000) {
      const v = await s.getByText(metin, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: sure }).then(() => true, () => false)
      bak(v, `${etiket} ${no} ${ne}: "${metin}" görünmedi`)
      if (!v) await foto('hata')
      return v
    },
    async yok(metin, ne) {
      bak(!(await s.getByText(metin, { exact: false }).filter({ visible: true }).count()), `${etiket} ${no} ${ne}: "${metin}" görünmemeliydi`)
    },
    /** Tablo satırında (veya kartında) bu değerler var mı? */
    async satir(ad, degerler, ne) {
      const l = s.locator(`[data-satir="${ad}"]`).filter({ visible: true })
      for (const d of degerler) {
        const v = await l.getByText(d, { exact: false }).first().waitFor({ timeout: 12000 }).then(() => true, () => false)
        bak(v, v || `${etiket} ${no} ${ne}, ${ad}: ${d} yok (${duz(await l.first().innerText({ timeout: 2000 }).catch(() => 'satır yok'))})`)
      }
    },
    /** Sahnenin altındaki gösterge bu değere gelene kadar bekler */
    async gosterge(ad, deger, sure = 20000) {
      const v = await s.waitForFunction(([ad, deger]) => [...document.querySelectorAll('dl > div')].some((e) => e.querySelector('dt')?.textContent === ad && e.querySelector('dd')?.textContent === deger), [ad, deger], { timeout: sure }).then(() => true, () => false)
      bak(v, `${etiket} ${no}: ${ad} göstergesi "${deger}" olmadı`)
    },
    async kapali(ad, ne) {
      bak(await dugme(ad).first().isDisabled(), `${etiket} ${no}: ${ne}`)
    },
    /** Yanlış yanıt o yanılgıya özel bildirim verir ve görevi bitirmez */
    async bitir(yanlis, uyari, dogru) {
      await a.sec(yanlis)
      await a.gorunur(uyari, 'yanlış yanıt')
      bak(!(await dugme('Sonraki görev').count()), `${etiket} ${no}: yanlış yanıtla görev bitiyor`)
      await a.sec(dogru)
    },
    sonraki: () => dugme('Sonraki görev').click(),
    async tabloTasmasi() {
      const t = await s.evaluate(() => [...document.querySelectorAll('main [role=region]')].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map((e) => e.getAttribute('aria-label')))
      bak(!t.length, `${etiket} ${no}: tablo yana taşıyor: ${t.join(', ')}`)
    },
    /** Kart sıralama: istenen sıraya düğmelerle getirir (kartların doğru sıradaki yerleri) */
    async sirala(hedef) {
      for (let i = 0; i < hedef.length; i++)
        for (;;) {
          const l = await s.locator('[data-kart]').evaluateAll((e) => e.map((x) => +x.dataset.kart))
          const k = l.indexOf(hedef[i])
          if (k === i) break
          await s.locator(`[data-kart="${hedef[i]}"]`).getByRole('button', { name: /yukarı al$/ }).click()
        }
    },
    /** Tanım kartındaki boşlukları doldurur ve denetler */
    async tanim(...sozler) {
      for (const [i, x] of sozler.entries()) await s.getByLabel(`${i + 1}. boşluk`).selectOption(x)
      await dugme('Tanımı denetle').click()
    },
  }
  return a
}

/** Soru ve tahminleri ilk seçenekle geçip sahnenin olduğu ekrana gelir */
export async function deneyeGec(s) {
  await s.getByRole('radio').first().click()
  await s.getByRole('button', { name: /^Devam/ }).click()
  for (const g of await s.getByRole('radiogroup').all()) await g.getByRole('radio').first().click()
  await s.getByRole('button', { name: /^Devam/ }).click()
}
