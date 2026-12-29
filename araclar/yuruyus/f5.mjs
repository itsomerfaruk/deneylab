// F5'in tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- f5
export const yol = '/sinif/9/fizik/f5'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, { bak, etiket, foto }) {
  const dugme = (ad, tam = true) => s.getByRole('button', { name: ad, exact: tam })
  const sec = (ad) => s.getByRole('radio', { name: ad }).click()
  const devam = s.getByRole('button', { name: /^Devam/ })
  const gorunur = async (metin, ne, sure = 60000) => {
    const v = await s.getByText(metin, { exact: false }).first().waitFor({ timeout: sure }).then(() => true, () => false)
    bak(v, `${etiket} F5 ${ne}: "${metin}" görünmedi`)
    if (!v) await foto('hata')
    return v
  }
  // 1. Soru: karşılık çıkar ama doğru/yanlış demez
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  bak(!(await s.getByText('Fikrin deneyle uyuşmadı').count()), `${etiket} F5: sonuç baştan söyleniyor`)
  await foto('1-soru')
  await devam.click()
  // 2. Tahmin: ikisi de istenir
  await sec('Küçük kutu yüzer, büyük kutu batar.')
  bak(await devam.isDisabled(), `${etiket} F5: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Azalır. Derinde su/)
  await foto('2-tahmin')
  await devam.click()
  // 3. Deney
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await foto('3-gorev1')
  // Görev 1: önce tartmadan suya bırakılamaz
  bak(await dugme('Suya bırak').isDisabled(), `${etiket} F5: tartmadan suya bırakılıyor`)
  const beklenen = { 'Tahta küp': ['14 g', 'Yüzdü', '714 mL'], 'Çelik bilye': ['20 g', 'Battı', '702,6 mL'], 'Küçük kutu': ['60 g', 'Battı', '750 mL'], 'Büyük kutu': ['120 g', 'Yüzdü', '820 mL'] }
  for (const [ad, [g, sonuc, ml]] of Object.entries(beklenen)) {
    await dugme(ad).click()
    await dugme('Teraziye koy').click()
    await dugme('Suya bırak').click()
    const satir = s.getByRole('row', { name: ad })
    await satir.getByText(sonuc).waitFor({ timeout: 90000 }).catch(() => {})
    const t = await satir.innerText()
    for (const x of [g, sonuc, ml]) bak(t.includes(x), `${etiket} F5 görev 1 ${ad}: ${x} yok (${t.replace(/\s+/g, ' ')})`)
  }
  await foto('4-gorev1-bitti')
  await dugme('Sonraki görev').click()
  // Görev 2
  const kutle = s.locator('#kutle')
  for (const [g, yer, ne] of [['60', 'Ortada', 'Yüzdü'], ['140', 'Ortada', 'Battı'], ['100', 'Ortada', 'Askıda'], ['100', 'Yukarıda', 'Askıda']]) {
    if ((await kutle.inputValue()) !== g) await kutle.fill(g)
    await dugme(yer).click()
    await dugme('Suda bırak').click()
    await s.getByRole('row', { name: `${g} g` }).getByText(ne).waitFor({ timeout: 90000 }).catch(() => bak(false, `${etiket} F5 görev 2: ${g} g için ${ne} yazmadı`))
  }
  await gorunur('100 g bu kutu için neden sınır oldu?', 'görev 2 sorusu')
  await foto('5-gorev2')
  await dugme('Karşılaştır: 100 cm³ suyu tart').click()
  await sec("100 g'dan ağır her cisim battığı için")
  await gorunur('Tabloya geri dön.', 'görev 2 yanlış yanıt')
  bak(!(await dugme('Sonraki görev').count()), `${etiket} F5: yanlış yanıtla görev bitiyor`)
  await foto('6-gorev2-yanlis')
  await sec('Kutunun hacmi kadar suyun kütlesi 100 g olduğu için')
  await dugme('Sonraki görev').click()
  // Görev 3: hipotez, sonra ölçüm
  bak(!(await dugme('Yarısını batır').count()), `${etiket} F5: hipotezsiz ölçüm yapılıyor`)
  await sec('Cismin kendi ağırlığına')
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  const satir3 = (ad) => s.getByRole('row', { name: ad })
  await satir3('Havada').getByText('2,70 N').waitFor({ timeout: 60000 })
  // Bilerek ters sırayla: önce tamamı, sonra yarısı. Kap kendiliğinden yeniden dolmalı.
  await dugme('Tamamını batır').click()
  await satir3('Tamamı suda').getByText('1,70 N').waitFor({ timeout: 120000 })
  await dugme('Yarısını batır').click()
  await satir3('Yarısı suda').getByText('2,20 N').waitFor({ timeout: 200000 }).catch(() => bak(false, `${etiket} F5 görev 3: yarısı suda ölçülmedi`))
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await foto('7-gorev3')
  await sec('Taşan suyun ağırlığına')
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await dugme('Sonraki görev').click()
  // Görev 4
  const olc = async (ne, satir) => {
    await ne.click()
    await dugme('Tamamen batır ve ölç').click()
    await s.getByRole('row', { name: satir }).waitFor({ timeout: 120000 }).catch(() => bak(false, `${etiket} F5 görev 4: ${satir} ölçülmedi`))
  }
  const isaretle = async (...ad) => {
    for (const x of ad) await s.getByRole('checkbox', { name: x }).click()
  }
  await olc(dugme('50 cm³'), 'Alüminyum 50 cm³, su')
  await isaretle('Alüminyum 100 cm³, su', 'Alüminyum 50 cm³, su')
  await gorunur('Adil karşılaştırma: yalnızca hacim farklı.', 'hacim karşılaştırması')
  await olc(dugme('Demir'), 'Demir 50 cm³, su')
  await isaretle('Demir 50 cm³, su')
  await gorunur('Adil karşılaştırma: yalnızca madde farklı.', 'madde karşılaştırması')
  await olc(s.getByRole('button', { name: /^Tuzlu su/ }), 'Demir 50 cm³, tuzlu su')
  await s.getByRole('checkbox', { name: 'Alüminyum 100 cm³, su' }).click()
  await isaretle('Demir 50 cm³, tuzlu su')
  await gorunur('Hangisi etkiledi?', 'birden çok değişken uyarısı')
  await foto('8-gorev4')
  await isaretle('Demir 50 cm³, su')
  await gorunur('Adil karşılaştırma: yalnızca sıvı farklı.', 'sıvı karşılaştırması')
  await sec('Cismin kütlesi ve hacmi')
  await gorunur('Hacim doğru, kütleyi yeniden sına.', 'görev 4 yanlış yanıt')
  await sec('Batan hacim ve sıvının yoğunluğu')
  await dugme('Sonraki görev').click()
  // Görev 5
  bak(await dugme('Suyun kuvvetlerini göster').isDisabled(), `${etiket} F5: oklar ölçmeden açılıyor`)
  for (const d of ['1 cm', '4 cm', '8 cm']) {
    await dugme(`${d} derine indir`).click()
    await s.getByRole('row', { name: d }).getByText('1,70 N').waitFor({ timeout: 120000 }).catch(() => bak(false, `${etiket} F5 görev 5: ${d} ölçülmedi`))
  }
  await dugme('Suyun kuvvetlerini göster').click()
  await gorunur('2,60 N', 'kuvvet tablosu')
  await s.waitForTimeout(1500)
  await foto('9-gorev5')
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await gorunur('2,60 N', 'yenileme sonrası kuvvet tablosu')
  await sec('Yalnızca alttan iten kuvvet büyüdü.')
  await gorunur('Üstteki oka da bak.', 'görev 5 yanlış yanıt')
  await sec('Alttan ve üstten etki eden kuvvetler aynı miktarda büyüdü.')
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  await devam.click()
  // 4. Neden
  for (const x of ['Fikrin deneyle uyuşmadı.', 'Tam tersi oldu.', 'Dinamometre değişmedi.']) await gorunur(x, 'kişiye özel geri bildirim')
  await foto('10-neden')
  await devam.click()
  // 5. Aktarma
  await sec('İçi hava dolu olduğu için. Hava gemiyi yukarı kaldırır.')
  await gorunur('Havanın payı var, ama kaldıran o değil.', 'hava yanılgısı')
  await sec(/^İçi boşluklu gövdesi/)
  await sec(/^İki katına çıkar/)
  await foto('11-aktarma')
  await sec(/^Değişmez, çünkü/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')
}

/** 3B sahnenin olduğu ekrana kadar ilerler */
export async function sahneyeGit(s) {
  await s.getByRole('radio').first().click()
  await s.getByRole('button', { name: /^Devam/ }).click()
  await s.getByRole('radio', { name: 'İkisi de batar.' }).click()
  await s.getByRole('radio', { name: 'Değişmez.' }).click()
  await s.getByRole('button', { name: /^Devam/ }).click()
}

/** Yalnızca 3B'de denenebilen iş: tahta küp sürüklenerek tartılır, suya bırakılır ve ölçümü tabloya geçer. */
export async function ucBoyut(s, { bak, etiket }) {
  await surukleTahta(s)
  const satir = s.getByRole('row', { name: 'Tahta küp' })
  await satir.getByText('Yüzdü').waitFor({ timeout: 90000 }).catch(() => {})
  const t = await satir.innerText()
  for (const x of ['14 g', 'Yüzdü', '714 mL']) bak(t.includes(x), `${etiket} F5 sürükleme: ${x} yok (${t.replace(/\s+/g, ' ')})`)
}

/** Tahta küpü fareyle önce teraziye, sonra suya taşır. Terazi ile beherin yeri, masadaki iki kutunun yerinden bulunur. */
async function surukleTahta(s) {
  await s.locator('canvas').scrollIntoViewIfNeeded()
  const orta = async (n) => {
    const r = await s.locator('.cursor-grab').nth(n).boundingBox()
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
  }
  const kucuk = await orta(2) // sahnede x = -7,4 cm
  const buyuk = await orta(3) // sahnede x = -18 cm
  const cm = (kucuk.x - buyuk.x) / 10.6
  const tasi = async (x, y) => {
    const o = await orta(0)
    await s.mouse.move(o.x, o.y)
    await s.mouse.down()
    await s.mouse.move(kucuk.x + (x + 7.4) * cm, kucuk.y - y * cm, { steps: 5 })
    await s.waitForTimeout(500)
    await s.mouse.up()
    await s.waitForTimeout(1500)
  }
  await tasi(11.6, 5)
  await tasi(0, 9)
}
