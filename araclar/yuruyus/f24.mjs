// F24'ün tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- f24
export const yol = '/sinif/11/fizik/f24'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, { bak, etiket, foto }) {
  const dugme = (ad) => s.getByRole('button', { name: ad, exact: true })
  const sec = (ad) => s.getByRole('radio', { name: ad }).click()
  const devam = s.getByRole('button', { name: /^Devam/ })
  const duz = (x) => x.replace(/\s+/g, ' ').trim()
  const gorunur = async (metin, ne, sure = 15000) => {
    const v = await s.getByText(metin, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: sure }).then(() => true, () => false)
    bak(v, `${etiket} F24 ${ne}: "${metin}" görünmedi`)
    if (!v) await foto('hata')
    return v
  }
  const grup = (ad) => s.getByRole('group', { name: ad, exact: true })
  const kur = (g, ad) => grup(g).getByRole('button', { name: ad }).click()
  /** Tablodaki satır (telefonda kart) beklenen değerleri içermeli */
  const satir = async (ad, degerler, ne) => {
    const l = s.locator(`[data-satir="${ad}"]`).filter({ visible: true })
    for (const d of degerler) {
      const v = await l.getByText(d, { exact: false }).first().waitFor({ timeout: 15000 }).then(() => true, () => false)
      if (!v) bak(false, `${etiket} F24 ${ne}, ${ad}: ${d} yok (${duz(await l.innerText({ timeout: 2000 }).catch(() => 'satır yok'))})`)
      else bak(true)
    }
  }
  const yok = async (metin, ne) => bak(!(await s.getByText(metin, { exact: false }).filter({ visible: true }).count()), `${etiket} F24 ${ne}: "${metin}" görünmemeliydi`)
  const bitir = async (yanlis, uyari, dogru) => {
    await sec(yanlis)
    await gorunur(uyari, 'yanlış yanıt')
    bak(!(await dugme('Sonraki görev').count()), `${etiket} F24: yanlış yanıtla görev bitiyor`)
    await sec(dogru)
  }

  // 1. Soru
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('Fikrin ölçümle uyuşmadı', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  // 2. Tahmin
  await sec(/^Güçlü mıknatısta/)
  bak(await devam.isDisabled(), `${etiket} F24: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Birinci bobindekinin iki katı/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Transformatörü asla prize bağlama', 'güvenlik uyarısı')
  await yok('**', 'kalın yazı işaretleri')
  const olc = async () => {
    await s.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => x.textContent.includes('Akıyı ölç') && !x.disabled))
    await dugme('Akıyı ölç').click()
  }
  await olc()
  await satir('0,05 T, 50 cm², alana dik', ['0,25 mWb'], 'görev 1')
  await kur('Manyetik alan', '0,10 T')
  await kur('Çerçeve', /^100 cm²/)
  await olc()
  await satir('0,10 T, 100 cm², alana dik', ['1,00 mWb'], 'görev 1')
  await gorunur('Hangisi etkiledi?', 'iki şey değişti uyarısı')
  await gorunur('Bu iki ölçümde hem alan hem yüzey farklı.', 'iki şey değişti uyarısı')
  await gorunur('Alan: sınanmadı', 'geçersiz karşılaştırma')
  await foto('3-gorev1-uyari')
  await kur('Çerçeve', /^50 cm²/)
  await olc()
  await gorunur('Adil karşılaştırma: yalnızca yüzey farklı.', 'geçerli karşılaştırma')
  await gorunur('Yüzey: sınandı', 'geçerli karşılaştırma')
  await kur('Duruş', 'Alana paralel')
  await olc()
  await gorunur('Duruş: sınandı', 'duruş')
  await satir('0,10 T, 50 cm², alana paralel', ['0'], 'görev 1')
  await kur('Manyetik alan', '0,05 T')
  await olc()
  await gorunur('Burada fark göremezsin.', 'paralelken karşılaştırma')
  await gorunur('Alan: sınanmadı', 'paralelken karşılaştırma')
  await yok('Ölçümlerine göre çerçeveden geçen akı neye bağlı?', 'görev 1 sorusu erken açılıyor')
  // Tablodan elle iki satır işaretlenir: 0,05 T ile 0,10 T, ikisi de dik ve 50 cm²
  const isaret = (ad) => s.locator(`[data-satir="${ad}"] input`).click()
  await isaret('0,05 T, 50 cm², alana dik')
  await isaret('0,10 T, 50 cm², alana dik')
  await gorunur('Alan: sınandı', 'elle işaretlenen karşılaştırma')
  await gorunur('Ölçümlerine göre çerçeveden geçen akı neye bağlı?', 'görev 1 sorusu')
  await foto('4-gorev1')
  await bitir(/^Alanın büyüklüğüne ve çerçevenin yüzey alanına; duruşu/, 'İkisi doğru, duruşu yeniden sına.', /duruşuna$/)
  await dugme('Sonraki görev').click()

  // Görev 2
  bak(await dugme('Beklet').isDisabled() && await dugme('Çıkar').isDisabled(), `${etiket} F24: mıknatıs dışarıdayken "Beklet" veya "Çıkar" çalışıyor`)
  await dugme('Sok').click()
  await satir('Mıknatıs giriyor', ['0 → 0,30 mWb', '+1,80 V'], 'görev 2')
  await gorunur('Tek bir sarımdan geçen akı.', 'akı göstergesinin notu')
  await dugme('Beklet').click()
  await satir('Mıknatıs içeride duruyor', ['0,30 mWb, sabit', '0 V'], 'görev 2')
  await dugme('Çıkar').click()
  await satir('Mıknatıs çıkıyor', ['0,30 mWb → 0', '−1,80 V', 'Gerilimin yönü tersine döndü.'], 'görev 2')
  await foto('5-gorev2')
  await yok('voltmetre neden sıfır gösterdi?', 'görev 2 sorusu erken açılıyor')
  await dugme('Bobini mıknatısa götür').click()
  await satir('Mıknatıs sabit, bobin ona doğru gidiyor', ['+1,80 V'], 'görev 2')
  await bitir(/^O sırada bobinden/, 'Akı göstergesine bak.', /^Bobinden geçen akı değişmediği/)
  await gorunur('indüksiyon akımı', 'terimler')
  await dugme('Sonraki görev').click()

  // Görev 3
  await satir('300 sarım, güçlü, 0,2 s', ['0,45 V'], 'görev 3, hazır ölçüm')
  const sok = async () => {
    await s.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => x.textContent.trim() === 'Sok' && !x.disabled))
    await dugme('Sok').click()
  }
  await kur('Sokma süresi', '0,5 s')
  await sok()
  await satir('300 sarım, güçlü, 0,5 s', ['0,18 V'], 'görev 3')
  await gorunur('Adil karşılaştırma: yalnızca süre farklı.', 'süre')
  await kur('Mıknatıs', /^Zayıf/)
  await kur('Sokma süresi', '0,1 s')
  await sok()
  await satir('300 sarım, zayıf, 0,1 s', ['0,30 V'], 'görev 3')
  await gorunur('1. tahminindeki iki durum.', 'tahmin çifti')
  await yok('Hangisi etkiledi?', 'tahmin çiftinde uyarı')
  await foto('6-gorev3')
  await kur('Bobin', '600 sarım')
  await sok()
  await satir('600 sarım, zayıf, 0,1 s', ['0,60 V'], 'görev 3')
  await gorunur('Sarım sayısı: sınandı', 'sarım')
  await yok('Hangi bağıntı bütün ölçümlerine uyuyor?', 'görev 3 sorusu erken açılıyor')
  await kur('Mıknatıs', /^Güçlü/)
  await sok()
  await satir('600 sarım, güçlü, 0,1 s', ['1,80 V'], 'görev 3')
  await sec(/^Gerilim = sarım sayısı × akı\./)
  await gorunur("0,2 s'de 0,45 V, 0,5 s'de 0,18 V verdi.", 'geri bildirimde kendi ölçümleri')
  await sec(/^Gerilim = akı değişimi ÷ süre\./)
  await gorunur('300 sarımda 0,30 V, 600 sarımda 0,60 V verdi.', 'geri bildirimde kendi ölçümleri')
  await sec(/^Gerilim = sarım sayısı × akı değişimi ÷ süre/)
  await dugme('Sonraki görev').click()

  // Görev 4: hipotez, yavaş tur, hız ve sarım
  await gorunur('Hipotezini seç.', 'hipotez')
  bak(!(await grup('Dönme hızı').count()), `${etiket} F24: hipotezsiz ölçülüyor`)
  await sec(/^Akı en büyükken/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  const konum = async (ad, degerler) => {
    await grup('Yavaş çekimde şu konuma çevir').getByRole('button', { name: ad, exact: true }).click()
    await satir(ad, degerler, 'görev 4')
  }
  await konum('Başlangıç', ['1,00 mWb', '0 V'])
  await konum('Çeyrek tur', ['(azalıyor)', '−1,26 V'])
  bak(await grup('Dönme hızı').getByRole('button').first().isDisabled(), `${etiket} F24: dört konum okunmadan hız değişiyor`)
  await foto('7-gorev4-ceyrek')
  await konum('Yarım tur', ['−1,00 mWb', 'Alan, çerçeveye öbür yüzünden giriyor.', '0 V'])
  await konum('Üç çeyrek tur', ['(artıyor)', '+1,26 V'])
  await satir('200 sarım, saniyede 1 tur', ['1,26 V', 'yanmaz'], 'görev 4')
  await dugme('Gerçek hızda çevir').click()
  await gorunur('LED yanmadı, ama gerilim var.', 'yanmayan LED')
  await gorunur('En büyük gerilim 1,26 V.', 'yanmayan LED')
  await kur('Çerçevenin sarım sayısı', '100 sarım')
  await satir('100 sarım, saniyede 1 tur', ['0,63 V'], 'görev 4')
  await kur('Dönme hızı', 'Saniyede 3 tur')
  await satir('100 sarım, saniyede 3 tur', ['1,88 V', 'yanmaz'], 'görev 4')
  await yok('Gerçek üreteçte LED yanarken', 'LED yanmadan enerji notu')
  await yok('gerilimin büyüklüğü ne zaman en fazlaydı?', 'görev 4 sorusu erken açılıyor')
  await kur('Çerçevenin sarım sayısı', '200 sarım')
  await satir('200 sarım, saniyede 3 tur', ['3,77 V', 'parlak yanar'], 'görev 4')
  await gorunur('Gerçek üreteçte LED yanarken', 'enerji notu')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await foto('8-gorev4-bitti')
  await sec(/^Akı sıfırken/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await dugme('Sonraki görev').click()

  // Görev 5
  await gorunur('Önce kaynağı aç', 'kapalı kaynak')
  await kur('İkinci bobin', '150 sarım')
  await s.waitForTimeout(700)
  bak(await s.locator('[data-satir="150 sarım"]').filter({ visible: true }).getByText('?', { exact: true }).count(), `${etiket} F24: kaynak kapalıyken tabloya değer girdi`)
  await dugme('Kaynağı aç').click()
  await satir('150 sarım', ['6 V', '3 V', '0,025 A', '0,0125 A', '0,075 W'], 'görev 5')
  await gorunur('Çekirdekteki akı değişiyor', 'akı göstergesi')
  await kur('İkinci bobin', '600 sarım')
  await satir('600 sarım', ['12 V', '0,10 A', '0,20 A', '1,20 W'], 'görev 5')
  await kur('İkinci bobin', '1200 sarım')
  await satir('1200 sarım', ['24 V', '0,20 A', '0,80 A', '4,80 W'], 'görev 5')
  await yok('transformatörün enerji ürettiğini gösterir mi?', 'görev 5 sorusu erken açılıyor')
  await kur('Kaynak', /^Doğru akım/)
  await satir('1200 sarım, doğru akım', ['0 V', '0 A', '0,50 A', '0 W'], 'görev 5')
  await gorunur('Çekirdekteki akı sabit', 'akı göstergesi')
  await gorunur('İbre bir an kıpırdadı', 'kıpırdayan ibre')
  const tasan = await s.evaluate(() => [...document.querySelectorAll('main [role=region]')].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map((e) => e.getAttribute('aria-label')))
  bak(!tasan.length, `${etiket} F24: tablo yana taşıyor: ${tasan.join(', ')}`)
  await foto('9-gorev5')
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('1200 sarım', ['24 V'], 'yenileme sonrası')
  await yok('Satırdan satıra güç neden arttı?', 'açıklama yanıttan önce')
  await bitir(/^Evet, gerilim dört katına/, 'Güç sütunlarını karşılaştır.', /^Hayır, ikinci bobinin gerilimi/)
  await gorunur('Satırdan satıra güç neden arttı?', 'tablonun altındaki açıklama')
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  // Biten görev yeniden açılınca düzenek baştan kurulur, ölçümler silinmez
  await s.getByRole('button', { name: /Gerilimi büyüten ne/ }).first().click()
  await satir('600 sarım, güçlü, 0,1 s', ['1,80 V'], 'yeniden açılan görev 3')
  bak((await grup('Bobin').getByRole('button', { name: '300 sarım' }).getAttribute('aria-pressed')) === 'true', `${etiket} F24: düzenek başlangıç durumuna dönmedi`)
  await devam.click()

  // 4. Neden
  for (const x of ['Fikrin ölçümle uyuşmadı.', 'Bu kez zayıf mıknatıs kazandı.', 'Bu, alternatif akımda oldu.']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await foto('10-neden')
  await devam.click()
  // 5. Aktarma
  await sec(/^Büyük ve sabit bir akım/)
  await gorunur("Görev 5'in son satırını hatırla.", 'aktarma 1')
  await sec(/^Büyüklüğü ve yönü sürekli değişen/)
  await sec(/^Elektrik şehre daha hızlı/)
  await gorunur('Amaç hız değil.', 'aktarma 2')
  await foto('11-aktarma')
  await sec(/^Aynı güç daha küçük bir akımla/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')

  // Öğretmen istediği görevi doğrudan açar
  await s.getByRole('link', { name: /^4\. Çerçeveyi döndür/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await gorunur('Hipotezini seç.', 'doğrudan açılan görev')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

/** 3B sahnenin olduğu ekrana kadar ilerler */
export async function sahneyeGit(s) {
  await s.getByRole('radio').first().click()
  await s.getByRole('button', { name: /^Devam/ }).click()
  await s.getByRole('radio', { name: /^Güçlü mıknatısta/ }).click()
  await s.getByRole('radio', { name: /^Hiç gerilim ölçmeyiz/ }).click()
  await s.getByRole('button', { name: /^Devam/ }).click()
}

/** Yalnızca 3B'de denenebilen iş: mıknatıs sürüklenir. Yarıda bırakılınca ölçüm yazılmaz, sonuna götürülünce yazılır. */
export async function ucBoyut(s, { bak, etiket }) {
  await s.goto(s.url().split('?')[0] + '?gorev=2')
  await s.waitForSelector('canvas', { timeout: 60000 })
  const tut = s.locator('[data-parca="miknatis"]')
  await tut.waitFor({ state: 'visible', timeout: 60000 })
  await s.locator('canvas').scrollIntoViewIfNeeded()
  const boya = await s.locator('canvas').boundingBox()
  const cek = async (oran) => {
    const r = await tut.boundingBox()
    const [x, y] = [r.x + r.width / 2, r.y + r.height / 2]
    await s.mouse.move(x, y)
    await s.mouse.down()
    // Yol, sahnenin genişliğinin yaklaşık üçte biridir; hafif yukarı eğimlidir
    await s.mouse.move(x + boya.width * oran, y - boya.width * oran * 0.18, { steps: 5 })
    await s.waitForTimeout(2500)
    await s.mouse.up()
    await s.waitForTimeout(1500)
  }
  await cek(0.12)
  const uyari = await s.getByText('Hareketi tamamla: dışarıdan tam içeriye').filter({ visible: true }).first().waitFor({ timeout: 20000 }).then(() => true, () => false)
  bak(uyari, `${etiket} F24 sürükleme: yarıda bırakma uyarısı yok`)
  const satir = s.locator('[data-satir="Mıknatıs giriyor"]').filter({ visible: true })
  bak(await satir.getByText('?', { exact: true }).count(), `${etiket} F24 sürükleme: yarım hareket tabloya yazıldı`)
  await s.getByRole('button', { name: 'Sok', exact: true }).click()
  await satir.getByText('+1,80 V').waitFor({ timeout: 60000 }).catch(() => {})
  bak((await satir.innerText()).includes('+1,80'), `${etiket} F24 3B: "Sok" ölçümü yazılmadı`)
  // İçeriden dışarı sürüklemek "Çıkar" ile aynı ölçümü yapar
  await tut.waitFor({ state: 'visible', timeout: 60000 })
  await cek(-0.5)
  const cik = s.locator('[data-satir="Mıknatıs çıkıyor"]').filter({ visible: true })
  await cik.getByText('−1,80 V').waitFor({ timeout: 60000 }).catch(() => {})
  bak((await cik.innerText()).includes('−1,80'), `${etiket} F24 sürükleme: çıkarma ölçümü yazılmadı`)
}
