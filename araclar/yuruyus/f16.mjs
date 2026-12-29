// F16'nın tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- f16
export const yol = '/sinif/10/fizik/f16'
const UYARI = 'Sonuçlar gerçek bir binanın güvenliği hakkında bilgi vermez.'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, { bak, etiket, foto }) {
  const dugme = (ad) => s.getByRole('button', { name: ad, exact: true })
  const sec = (ad) => s.getByRole('radio', { name: ad }).click()
  const devam = s.getByRole('button', { name: /^Devam/ })
  const duz = (x) => x.replace(/\s+/g, ' ').trim()
  const gorunur = async (metin, ne, sure = 10000) => {
    const v = await s.getByText(metin, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: sure }).then(() => true, () => false)
    bak(v, `${etiket} F16 ${ne}: "${metin}" görünmedi`)
    if (!v) await foto('hata')
    return v
  }
  const yok = async (metin, ne) => bak(!(await s.getByText(metin, { exact: false }).filter({ visible: true }).count()), `${etiket} F16 ${ne}: "${metin}" görünmemeliydi`)
  const grup = (ad) => s.getByRole('group', { name: ad, exact: true })
  const icinde = (g, ad) => grup(g).getByRole('button', { name: ad })
  /** Tablo satırının hücreleri; bekleneni bulana kadar bakar */
  const satir = async (ad, beklenen, ne, sure = 10000) => {
    const oku = async () => (await s.locator(`tr[data-satir="${ad}"]`).filter({ visible: true }).first().locator('td').allInnerTexts()).map(duz)
    const son = Date.now() + sure
    let l = await oku()
    while (l.join('|') !== beklenen.join('|') && Date.now() < son) {
      await s.waitForTimeout(100)
      l = await oku()
    }
    bak(l.join('|') === beklenen.join('|'), `${etiket} F16 ${ne}, ${ad}: ${l.join(' | ')} (beklenen ${beklenen.join(' | ')})`)
  }
  const bitir = async (yanlis, uyari, dogru) => {
    await sec(yanlis)
    await gorunur(uyari, 'yanlış yanıt')
    bak(!(await dugme('Sonraki görev').count()), `${etiket} F16: yanlış yanıtla görev bitiyor`)
    await sec(dogru)
  }
  const cubuk = s.getByRole('slider', { name: 'Tablanın frekansı' })
  const uyariDurur = (ne) => gorunur(UYARI, `${ne}: sahnenin altındaki uyarı`)

  // 1. Soru
  await gorunur('Konu seni zorlarsa ara verebilir', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('Fikrin her durumda tutmadı', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  // 2. Tahmin
  await sec(/^Yüksek olan/)
  bak(await devam.isDisabled(), `${etiket} F16: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Depremin büyüklüğü uzaktaki/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1: tabla kapalı, çek ve bırak
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await uyariDurur('görev 1')
  bak(!(await cubuk.count()), `${etiket} F16: görev 1'de tabla çalıştırılabiliyor`)
  bak(await dugme("2'ye böl").isDisabled(), `${etiket} F16: saymadan bölünüyor`)
  await satir('Yüksek', ['31 cm', '?', '?'], 'görev 1, başlangıç')
  await icinde('Çek ve bırak', 'Yüksek').click()
  await satir('Yüksek', ['31 cm', '4', '?'], 'görev 1')
  await gorunur('Yüksek: 4 titreşim', 'sayaç')
  // Çok çekince sayı değişmez
  await icinde('Ne kadar çekeceksin?', 'Çok').click()
  await icinde('Çek ve bırak', 'Yüksek').click()
  await s.waitForFunction(() => /titreşim, 2,0/.test(document.body.innerText.replaceAll('\u00a0', ' ')), null, { timeout: 10000 })
  await gorunur('Yüksek: 4 titreşim', 'çok çekince sayaç')
  await icinde('Çek ve bırak', 'Orta').click()
  await satir('Orta', ['21 cm', '8', '?'], 'görev 1')
  await yok('neye göre değişti?', 'görev 1 sorusu erken açılıyor')
  await icinde('Çek ve bırak', 'Alçak').click()
  await satir('Alçak', ['16 cm', '12', '?'], 'görev 1')
  await dugme("2'ye böl").click()
  await satir('Yüksek', ['31 cm', '4', '2 Hz'], 'görev 1')
  await satir('Alçak', ['16 cm', '12', '6 Hz'], 'görev 1')
  await foto('3-gorev1')
  await bitir(/^Ne kadar çektiğime/, 'Genlik değişir, 2 saniyedeki sayı değişmez.', /^Modelin kendisine göre/)
  await yok('**', 'kalın yazı işaretleri')
  await dugme('Sonraki görev').click()

  // Görev 2: sütun sırası telefonda ölçüme göre değişir; değerler başlıktan bulunur
  const g2 = { 1: ['2,7', '2,1', '2,1'], 2: ['20,1', '2,7', '2,2'], 3: ['1,6', '4,5', '2,7'], 4: ['0,7', '20,1', '3,6'], 5: ['0,4', '3,5', '6,3'], 6: ['0,3', '1,6', '20,1'], 7: ['0,2', '1,0', '5,3'] }
  const sutun = async (f, beklenen, ne) => {
    const oku = () => s.evaluate((f) => {
      const t = [...document.querySelectorAll('main table')].find((x) => x.offsetParent && x.textContent.includes('Model (doğal frekansı)'))
      const i = [...t.querySelectorAll('thead th')].findIndex((h) => h.textContent.replace('\u00a0', ' ') === `${f} Hz`)
      return [i, ...[...t.querySelectorAll('tbody tr')].map((r) => r.cells[i].innerText.trim())]
    }, f)
    const son = Date.now() + 12000
    let l = await oku()
    while (l.slice(1).join() !== beklenen.join() && Date.now() < son) {
      await s.waitForTimeout(100)
      l = await oku()
    }
    bak(l.slice(1).join() === beklenen.join(), `${etiket} F16 ${ne}, ${f} Hz: ${l.slice(1).join(' | ')} (beklenen ${beklenen.join(' | ')})`)
    return l[0]
  }
  await gorunur('Tabla da 2 mm gidip geliyor.', 'tablonun altındaki açıklama')
  await sutun(1, ['?', '?', '?'], 'görev 2, başlangıç')
  bak(await dugme('Frekansı 1 Hz azalt').isDisabled(), `${etiket} F16: frekans 1 Hz'in altına iniyor`)
  await dugme('Frekansı 1 Hz artır').click()
  await sutun(2, ['?', '?', '?'], 'tabla kapalıyken')
  await dugme('Tablayı çalıştır').click()
  await gorunur('Bekle, hareket yerleşiyor', 'bekleme yazısı')
  await sutun(2, g2[2], 'görev 2')
  await dugme('Hareketi 5 kat büyüt').click()
  await gorunur('Görüntü 5 kat büyütüldü', 'büyütme yazısı')
  await cubuk.fill('6')
  const yer = await sutun(6, g2[6], 'görev 2, büyütülmüş görüntü')
  if (etiket === 'telefon') bak(yer === 2, `telefon F16: ölçülen 6 Hz sütunu öne gelmedi (${yer}. sırada)`)
  await cubuk.fill('4')
  await sutun(4, g2[4], 'görev 2')
  await yok('En çok sallanan model neden değişti?', 'görev 2 sorusu erken açılıyor')
  await foto('4-gorev2-yari')
  for (const f of [3, 5, 7, 1]) {
    await cubuk.fill(String(f))
    await sutun(f, g2[f], 'görev 2')
  }
  bak(await s.getByRole('img', { name: /Tepenin yeri-zaman grafiği.*Yüksek: 2,\d mm; Orta: 2,\d mm; Alçak: 2,\d mm/ }).first().waitFor({ timeout: 10000 }).then(() => true, () => false), `${etiket} F16: konum grafiği yok veya değerleri yanlış`)
  await foto('5-gorev2')
  await bitir(/^Yüksek olan her zaman/, '6 Hz sütununa bak.', /^Tablanın frekansı her seferinde/)
  await dugme('Sonraki görev').click()

  // Görev 3: hipotez, iki çözüm, öneri kartı
  await gorunur('Hipotezini seç.', 'hipotez')
  bak(!(await cubuk.count()), `${etiket} F16: hipotezsiz ölçülüyor`)
  await uyariDurur('görev 3')
  await sec(/^Modeli daha sert/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  await satir('Yalın', ['4 Hz', '2,1', '?', '20,1', '?'], 'görev 3, hazır satır')
  bak((await cubuk.inputValue()) === '4', `${etiket} F16: görev 3 4 Hz ile başlamıyor`)
  await icinde('Tabladaki model', 'İzolatörlü').click()
  await icinde('Çek ve bırak', 'İzolatörlü').click()
  await satir('İzolatörlü', ['1 Hz', '?', '?', '?', '?'], 'görev 3, ipucu')
  await dugme('Tablayı çalıştır').click()
  await satir('İzolatörlü', ['1 Hz', '?', '?', '0,2', '?'], 'görev 3')
  await cubuk.fill('1')
  await satir('İzolatörlü', ['1 Hz', '10,2', '?', '0,2', '?'], 'görev 3', 15000)
  await icinde('Tabladaki model', 'Sönümleyicili').click()
  await dugme('Tablayı çalıştır').click()
  await satir('Sönümleyicili', ['4 Hz', '2,1', '?', '?', '?'], 'görev 3')
  bak(!(await s.getByRole('region', { name: 'Öneri kartı' }).count()), `${etiket} F16: öneri kartı erken açılıyor`)
  await cubuk.fill('4')
  await satir('Sönümleyicili', ['4 Hz', '2,1', '?', '4,5', '?'], 'görev 3')
  await cubuk.fill('6')
  await satir('Sönümleyicili', ['4 Hz', '2,1', '?', '4,5', '1,7'], 'görev 3')
  const kart = s.getByRole('region', { name: 'Öneri kartı' })
  const kartta = (g, ad) => kart.getByRole('group', { name: g }).getByRole('button', { name: ad }).click()
  await kartta('Benim modelim:', 'izolatörlü')
  await kartta(/en çok azalttığı frekans/, '1 Hz')
  await gorunur('Seçtiğin frekansta yalın model 2,1 mm, bu model 10,2 mm sallanmıştı.', 'öneri kartı uyarısı')
  await yok('sallanmasını nasıl azalttı?', 'görev 3 sorusu erken açılıyor')
  await foto('6-gorev3-kart')
  await kartta(/en çok azalttığı frekans/, '4 Hz')
  await kartta(/yaramadığı frekans/, '1 Hz')
  await yok('Tablonla karşılaştır.', 'doğru öneri kartı')
  await gorunur('Daha sert olsaydı doğal frekans büyürdü.', 'hipotez geri bildirimi')
  await sec(/^Doğal frekansı tablanın/)
  await gorunur('Hiçbir çözüm her frekansta en iyi değil.', 'doğru hipotez')
  const tasan = await s.evaluate(() => [...document.querySelectorAll('main [role=region]')].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map((e) => e.getAttribute('aria-label')))
  bak(!tasan.length, `${etiket} F16: tablo yana taşıyor: ${tasan.join(', ')}`)
  await foto('7-gorev3')
  await dugme('Sonraki görev').click()

  // Görev 4: etiketler
  await uyariDurur('görev 4')
  const koy = (ad) => icinde('Kesitteki yeri', ad).click()
  await koy('A')
  await gorunur('Etiketi fayın üstünde, derinde ara.', 'odak yüzeyde')
  await koy('C')
  await gorunur('10 km derinde; depremin başladığı yer', 'odak doğru yerde')
  bak((await icinde('Etiket', 'Merkez üssü').getAttribute('aria-pressed')) === 'true', `${etiket} F16: ikinci etikete geçilmedi`)
  await koy('C')
  await gorunur('Odaktan dümdüz yukarı çık.', 'merkez üssü derinde')
  await koy('A')
  await gorunur('Fay eğimli; odağın tam üstünü bul.', 'merkez üssü fayın çıkışında')
  await yok('Bu nokta neyi anlatır?', 'görev 4 sorusu erken açılıyor')
  await foto('8-gorev4')
  await koy('B')
  await gorunur('Odak noktasının tam üstünde, yeryüzünde.', 'merkez üssü doğru yerde')
  await yok('Yakın, ama değil.', 'eski uyarı')
  await bitir(/^Depremin yerin içinde/, 'Bu, odak noktasının tanımı.', /^Odak noktasının tam üstündeki/)
  await dugme('Sonraki görev').click()

  // Görev 5: şiddet
  await uyariDurur('görev 5')
  await satir('Akçadüz', ['?', '?'], 'görev 5, başlangıç')
  const ilce = (ad) => icinde('İlçe', ad).click()
  const siddetler = { Akçadüz: ['VII', 'VI'], Pınarlı: ['VI', 'V'], Taşköy: ['V', 'IV'], Uzunova: ['IV', 'III'] }
  for (const [ad, [x]] of Object.entries(siddetler)) {
    await ilce(new RegExp(ad))
    await satir(ad, [x, '?'], 'görev 5')
    await gorunur(`${ad}: şiddet ${x}`, 'şiddet kartı')
  }
  await icinde('Depremin büyüklüğü', '5,0').click()
  await yok('Uzunova: şiddet', 'büyüklük değişince eski kart')
  for (const ad of ['Akçadüz', 'Pınarlı', 'Taşköy']) await ilce(new RegExp(ad))
  await yok('Tablona göre hangisi doğru?', 'görev 5 sorusu erken açılıyor')
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('Taşköy', ['V', 'IV'], 'yenileme sonrası')
  await icinde('Depremin büyüklüğü', '5,0').click()
  await ilce(/Uzunova/)
  for (const [ad, x] of Object.entries(siddetler)) await satir(ad, x, 'görev 5')
  await gorunur('Evdekiler hafif bir titreşim hissedebilir.', 'şiddet kartı')
  await foto('9-gorev5')
  await bitir(/^6,0'lık deprem en uzak/, 'Çapraz karşılaştır.', /^Bir depremin tek büyüklüğü/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  // Biten görev yeniden açılınca düzenek baştan kurulur, ölçümler silinmez
  await s.getByRole('button', { name: /Tablayı salla/ }).first().click()
  await sutun(5, g2[5], 'yeniden açılan görev 2')
  bak((await cubuk.inputValue()) === '1' && (await dugme('Tablayı çalıştır').count()) === 1, `${etiket} F16: düzenek başlangıç durumuna dönmedi`)
  await devam.click()

  // 4. Neden
  for (const x of ['Fikrin her durumda tutmadı.', "6 Hz'te en az sallanan yüksek modeldi:", 'Azalan şey şiddetti.', 'Gerçek binalar için not', 'Buna ancak uzman mühendisler karar verir.']) await gorunur(x, '4. adım')
  await yok('Matematiksel modeli göster', 'boş matematik bölümü')
  await yok('**', 'kalın yazı işaretleri')
  await foto('10-neden')
  await devam.click()
  // 5. Aktarma
  await sec(/^Köprüye binen/)
  await gorunur('Asker sayısı aynı.', 'aktarma 1')
  await sec(/^Hep birlikte atılan/)
  await sec(/^İkisi de doğru; 5,8/)
  await gorunur('adlar değiştirilemez.', 'aktarma 2')
  await foto('11-aktarma')
  await sec(/^İkisi birlikte doğru/)
  await gorunur('Beş adımı da tamamladın. Şimdi deprem hakkında', 'bitiş')
  await yok('Beş adımı da tamamladın. Beş adımı', 'kapanış iki kez')

  // Öğretmen istediği görevi doğrudan açar
  await s.getByRole('link', { name: /^4\. Deprem nerede/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await gorunur('kurgu bir bölgenin yer kesiti', 'doğrudan açılan görev')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

/** 3B sahnenin olduğu ekrana kadar ilerler */
export async function sahneyeGit(s) {
  await s.getByRole('radio').first().click()
  await s.getByRole('button', { name: /^Devam/ }).click()
  await s.getByRole('radio', { name: /^Hepsi eşit/ }).click()
  await s.getByRole('radio', { name: /^İki ilçede/ }).click()
  await s.getByRole('button', { name: /^Devam/ }).click()
}

/** 3B açıkken: model elle çekilir, harita ve kesitte dokunma çalışır. Deneme "az hareket" ayarıyla açılır. */
export async function ucBoyut(s, { bak, etiket }) {
  const t = { timeout: 60000 }
  bak(await s.getByRole('button', { name: 'Hareketi göster' }).waitFor(t).then(() => true, () => false), `${etiket} F16 3B: "hareketi azalt" ayarında hareket açık başlıyor`)
  const tut = s.locator('[data-yer="orta"]')
  await s.waitForFunction(() => document.querySelector('[data-yer="orta"]')?.style.transform, null, t)
  await tut.scrollIntoViewIfNeeded()
  const k = await tut.boundingBox()
  const [x, y] = [k.x + k.width / 2, k.y + k.height / 2]
  await s.mouse.move(x, y)
  await s.mouse.down()
  await s.mouse.move(x + 12, y, { steps: 3 })
  await s.mouse.up()
  const say = await s.getByText(/Orta: 8 titreşim, 2,0/).waitFor(t).then(() => true, () => false)
  bak(say, `${etiket} F16 3B: elle çekilen model sayılmadı`)
  await s.goto(s.url().split('?')[0] + '?gorev=5')
  await s.waitForFunction(() => document.querySelector('[data-yer="uzunova"]')?.style.transform, null, t)
  await s.locator('[data-yer="uzunova"]').click(t)
  bak(await s.getByText('Uzunova: şiddet IV').waitFor(t).then(() => true, () => false), `${etiket} F16 3B: haritada ilçeye dokunulamadı`)
  await s.goto(s.url().split('?')[0] + '?gorev=4')
  await s.waitForFunction(() => document.querySelector('[data-yer="odak"]')?.style.transform, null, t)
  await s.locator('[data-yer="odak"]').click(t)
  bak(await s.getByText('depremin başladığı yer').waitFor(t).then(() => true, () => false), `${etiket} F16 3B: kesitte etiket konamadı`)
}
