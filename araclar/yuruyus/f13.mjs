// F13'ün tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- f13
export const yol = '/sinif/10/fizik/f13'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, { bak, etiket, foto }) {
  const dugme = (ad) => s.getByRole('button', { name: ad, exact: true })
  const sec = (ad) => s.getByRole('radio', { name: ad }).click()
  const devam = s.getByRole('button', { name: /^Devam/ })
  const gorunur = async (metin, ne, sure = 15000) => {
    const v = await s.getByText(metin, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: sure }).then(() => true, () => false)
    bak(v, `${etiket} F13 ${ne}: "${metin}" görünmedi`)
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
      if (!v) bak(false, `${etiket} F13 ${ne}, ${ad}: ${d} yok (${(await l.innerText().catch(() => 'satır yok')).replace(/\s+/g, ' ')})`)
      else bak(true)
    }
  }
  const bosMu = async (ad, ne) => bak(await s.locator(`[data-satir="${ad}"]`).filter({ visible: true }).getByText('?', { exact: true }).count(), `${etiket} F13 ${ne}: ${ad} ölçülmeden yazıldı`)
  const bitir = async (yanlis, uyari, dogru) => {
    await sec(yanlis)
    await gorunur(uyari, 'yanlış yanıt')
    bak(!(await dugme('Sonraki görev').count()), `${etiket} F13: yanlış yanıtla görev bitiyor`)
    await sec(dogru)
  }

  // 1. Soru: karşılık çıkar ama doğru/yanlış demez
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  bak(!(await s.getByText('Fikrin ölçümlerle uyuşmadı').count()), `${etiket} F13: sonuç baştan söyleniyor`)
  await foto('1-soru')
  await devam.click()
  // 2. Tahmin: ikisi de istenir
  await sec(/^Azalır. Direnç eklendi/)
  bak(await devam.isDisabled(), `${etiket} F13: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^İki katına çıkar/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1: önce yanlış bağlantılar
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('evdeki prizle asla deneme', 'güvenlik uyarısı')
  await dugme('Çıkışı aç').click()
  await gorunur('Ölçü aleti yok.', 'aletsiz devre')
  await kur('Ampermetre', 'Direncin iki ucunda')
  await gorunur('Kısa devre!', 'kısa devre uyarısı')
  await foto('3-kisa-devre')
  await kur('Voltmetre', 'Akımın yolunun üstünde')
  await gorunur('İki aletin yeri ters.', 'ters aletler')
  await kur('Ampermetre', 'Akımın yolunun üstünde')
  await gorunur('Ampermetre doğru yerde.', 'ikisi yolda')
  await bosMu('10 Ω', 'görev 1')
  await kur('Voltmetre', 'Direncin iki ucunda')
  await gorunur('Aletler yerinde.', 'doğru bağlantı')
  await satir('10 Ω', ['6,00 V', '0,60 A'], 'görev 1')
  await dugme('Ampermetreyi direncin öbür yanına al').click()
  await dugme('Ampermetreyi ilk yerine al').waitFor()
  await gorunur('0,60 A', 'öbür yanda aynı akım')
  await kur('Devredeki direnç', '20 Ω')
  await satir('20 Ω', ['6,00 V', '0,30 A'], 'görev 1')
  await kur('Devredeki direnç', '30 Ω')
  await satir('30 Ω', ['6,00 V', '0,20 A'], 'görev 1')
  await gorunur('Akım neden değişti?', 'görev 1 sorusu')
  await foto('4-gorev1')
  await bitir('Büyük direnç akımın bir bölümünü harcadığı için', 'Bunu sınayabilirsin.', 'Devrenin direnci değiştiği için')
  await dugme('Sonraki görev').click()

  // Görev 2
  await satir('2 V', ['0,20 A'], 'görev 2')
  bak(await dugme('Böl: 10 Ω').isDisabled(), `${etiket} F13: ölçmeden bölünüyor`)
  await kur('Güç kaynağı', '4 V')
  await satir('4 V', ['0,40 A'], 'görev 2')
  await dugme('Böl: 10 Ω').click()
  await gorunur('Daha dik doğru, daha büyük direnç demektir.', 'grafik notu')
  await kur('Devredeki direnç', '20 Ω')
  await satir('4 V', ['0,20 A'], 'görev 2')
  await kur('Güç kaynağı', '2 V')
  await satir('2 V', ['0,10 A'], 'görev 2')
  bak(!(await s.getByText('Potansiyel farkı akıma bölünce ne buldun?').count()), `${etiket} F13: bölmeden soru açılıyor`)
  await dugme('Böl: 20 Ω').click()
  await satir('6 V', ['0,60 A', '10', '0,30 A', '20'], 'görev 2')
  await foto('5-gorev2')
  await bitir(/^Potansiyel fark arttıkça/, 'Akım da büyüdü.', /^Aynı dirençte hep aynı sayı/)
  await dugme('Sonraki görev').click()

  // Görev 3
  await satir('Yalnız 10 Ω', ['0,60 A', '6,00 V'], 'görev 3')
  bak(await grup('Ölçü aletleri nerede?').getByRole('button', { name: "20 Ω'da" }).isDisabled(), `${etiket} F13: masadaki direnç ölçülüyor`)
  await kur("20 Ω'luk direncin yeri", /seri/)
  await satir('Seri', ['0,20 A', '30 Ω'], 'görev 3')
  await kur('Ölçü aletleri nerede?', "10 Ω'da")
  await satir('Seri', ['0,20 A · 2,00 V'], 'görev 3')
  await kur('Ölçü aletleri nerede?', "20 Ω'da")
  await satir('Seri', ['0,20 A · 4,00 V'], 'görev 3')
  await kur("20 Ω'luk direncin yeri", /paralel/)
  await satir('Paralel', ['0,90 A', '6,7 Ω'], 'görev 3')
  await kur('Ölçü aletleri nerede?', "20 Ω'da")
  await satir('Paralel', ['0,30 A · 6,00 V'], 'görev 3')
  await kur('Ölçü aletleri nerede?', "10 Ω'da")
  await satir('Paralel', ['0,60 A · 6,00 V'], 'görev 3')
  await foto('6-gorev3')
  await bitir('Aynı akım iki dirence paylaştırıldığı için', "Paylaşılsaydı 10 Ω'un akımı azalırdı.", /^20 Ω kendi yolundan/)
  await dugme('Sonraki görev').click()

  // Görev 4: hipotez, sonra devreler
  await gorunur('Sence eşdeğer direnç için hangi cümle doğru çıkacak?', 'hipotez sorusu')
  bak(!(await grup('Düzen').count()), `${etiket} F13: hipotezsiz devre kuruluyor`)
  await sec(/^Eşdeğer direnç her zaman/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  const koy = async (...ad) => {
    for (const x of ad) await s.getByRole('button', { name: `${x} direnci yerleştir` }).first().click()
  }
  await koy('10 Ω', '20 Ω')
  bak(!(await s.locator('[data-satir="Üçü seri"]').count()), `${etiket} F13: eksik devre tabloya yazıldı`)
  await koy('10 Ω')
  await satir('Üçü seri', ['0,15 A', '40 Ω'], 'görev 4')
  await kur('Düzen', /^Üçü paralel/)
  await koy('10 Ω', '10 Ω', '20 Ω')
  await satir('Üçü paralel', ['1,50 A', '4 Ω'], 'görev 4')
  await kur('Düzen', /^Birleşik 2/)
  await koy('10 Ω', '10 Ω', '20 Ω')
  await gorunur('Bu devrede ana kol akımı 0,60 A.', 'hedef dışı devre')
  await kur('Düzen', /^Birleşik 1/)
  await koy('10 Ω', '10 Ω', '20 Ω')
  await gorunur('Bu devrede ana kol akımı 0,36 A.', 'hedef dışı devre')
  await foto('7-gorev4')
  bak(!(await s.getByText('Verine göre hangisi doğru?').count()), `${etiket} F13: hedef bulunmadan soru açılıyor`)
  // Yuvaları değiştirerek düzelt: 1. ve 3. yuvanın yeri değişir
  await s.getByRole('button', { name: /^1\. yuva: 10 Ω/ }).click()
  await s.getByRole('button', { name: /^3\. yuva: 20 Ω/ }).click()
  await koy('20 Ω', '10 Ω')
  await satir("20 Ω, paralel iki 10 Ω'a seri", ['0,24 A', '25 Ω'], 'görev 4')
  await kur('Ölçü aletleri nerede?', /1\. yuva/)
  await gorunur('4,80 V', 'dirençte okuma')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await foto('8-gorev4-bitti')
  await sec(/^Hepsi seriyse/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await dugme('Sonraki görev').click()

  // Görev 5
  const calistir = dugme('Pil bitene kadar çalıştır')
  await satir('Tek pil', ['1,50 V', '0,150 A'], 'görev 5')
  await calistir.click()
  await satir('Tek pil', ['10 saat'], 'görev 5')
  await kur('Pillerin bağlanışı', 'Paralel iki pil')
  await satir('İki pil paralel', ['1,50 V', '0,150 A', '0,075 A'], 'görev 5')
  await calistir.click()
  await satir('İki pil paralel', ['20 saat'], 'görev 5')
  await kur('İkinci pilin yönü', 'Ters')
  await gorunur('Bu bağlantı kısa devre olur.', 'paralelde ters pil')
  await foto('9-gorev5-ters')
  await kur('Pillerin bağlanışı', 'Seri iki pil')
  await satir('İki pil seri, düz', ['3,00 V', '0,300 A'], 'görev 5')
  await kur('İkinci pilin yönü', 'Ters')
  await satir('İki pil seri, biri ters', ['0,00 V', '0,000 A', 'Akım yok; pil çalışmıyor'], 'görev 5')
  bak(await calistir.isDisabled(), `${etiket} F13: akım yokken pil çalıştırılıyor`)
  await kur('İkinci pilin yönü', 'Düz')
  await s.waitForTimeout(400)
  await calistir.click()
  await satir('İki pil seri, düz', ['5 saat'], 'görev 5')
  await foto('10-gorev5')
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('İki pil seri, düz', ['5 saat'], 'yenileme sonrası')
  await bitir(/^Seri, çünkü/, 'Potansiyel fark toplandı, ama akım da iki katına çıktı.', /^Paralel, çünkü/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  // Biten görev yeniden açılınca düzenek baştan kurulur, ölçümler silinmez
  await s.getByRole('button', { name: /Üreteç aynı, direnç farklı/ }).first().click()
  await satir('30 Ω', ['0,20 A'], 'yeniden açılan görev 1')
  await dugme('Çıkışı aç').waitFor()
  await devam.click()

  // 4. Neden
  for (const x of ['Fikrin ölçümlerle uyuşmadı.', 'Bu, seri bağlamada doğru; burada değil.', 'Bu, seri bağlamada oldu.']) await gorunur(x, 'kişiye özel geri bildirim')
  await foto('11-neden')
  await devam.click()
  // 5. Aktarma
  await sec(/^Değişmez, çünkü priz/)
  await gorunur('Prizin sabit tuttuğu şey akım değil', 'aktarma 1')
  await sec(/^Artar, çünkü ısıtıcı/)
  await sec(/^3 V\. Ters pil çalışmaz/)
  await gorunur('Ters pil yalnızca devre dışı kalmaz.', 'aktarma 2')
  await foto('12-aktarma')
  await sec(/^1,5 V\. Ters pil/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')

  // Öğretmen istediği görevi doğrudan açar; öğrencinin ilerlemesi bozulmaz
  await s.getByRole('link', { name: '4. Üç dirençle kendi devreni kur' }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await gorunur('Hipotezini seç.', 'doğrudan açılan görev')
  await foto('13-ogretmen')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

/** 3B sahnenin olduğu ekrana kadar ilerler */
export async function sahneyeGit(s) {
  await s.getByRole('radio').first().click()
  await s.getByRole('button', { name: /^Devam/ }).click()
  await s.getByRole('radio', { name: /^Azalır/ }).click()
  await s.getByRole('radio', { name: 'Değişmez.', exact: true }).click()
  await s.getByRole('button', { name: /^Devam/ }).click()
}

/** Yalnızca 3B'de denenebilen iş: aletler ve direnç sürüklenerek yerleştirilir. */
export async function ucBoyut(s, { bak, etiket }) {
  await s.locator('canvas').scrollIntoViewIfNeeded()
  const orta = async (secici) => {
    const r = await s.locator(secici).first().boundingBox()
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
  }
  const tasi = async (parca, hedef) => {
    const o = await orta(`[data-parca="${parca}"]`)
    await s.mouse.move(o.x, o.y)
    await s.mouse.down()
    await s.mouse.move(o.x + 12, o.y + 12, { steps: 2 })
    const h = await s.locator('[aria-hidden] span', { hasText: hedef }).first().boundingBox()
    await s.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 4 })
    await s.waitForTimeout(1200)
    await s.mouse.up()
    await s.waitForTimeout(2500)
  }
  await tasi('amper', 'Akımın yolunun üstüne')
  await tasi('volt', 'Direncin iki ucuna')
  await s.getByRole('button', { name: 'Çıkışı aç' }).click()
  const satir = s.locator('[data-satir="20 Ω"]').filter({ visible: true })
  // Ekran kartı olmayan yavaş makinede bırakma bazen kaçar; öğrenci gibi yeniden denenir
  for (let i = 0; i < 3; i++) {
    await tasi('r20', 'Devreye tak').catch(() => {})
    if (await satir.getByText('0,30 A').waitFor({ timeout: 30000 }).then(() => true, () => false)) break
  }
  const t = (await satir.innerText()).replace(/\s+/g, ' ')
  bak(t.includes('6,00 V') && t.includes('0,30 A'), `${etiket} F13 sürükleme: 20 Ω ölçülmedi (${t})`)
}
