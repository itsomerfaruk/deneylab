// F35'in tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- f35
export const yol = '/sinif/12/fizik/f35'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, { bak, etiket, foto }) {
  const dugme = (ad) => s.getByRole('button', { name: ad, exact: true })
  const sec = (ad) => s.getByRole('radio', { name: ad }).click()
  const devam = s.getByRole('button', { name: /^Devam/ })
  const duz = (x) => x.replace(/\s+/g, ' ').trim()
  const gorunur = async (metin, ne, sure = 10000) => {
    const v = await s.getByText(metin, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: sure }).then(() => true, () => false)
    bak(v, `${etiket} F35 ${ne}: "${metin}" görünmedi`)
    if (!v) await foto('hata')
    return v
  }
  const yok = async (metin, ne) => bak(!(await s.getByText(metin, { exact: false }).filter({ visible: true }).count()), `${etiket} F35 ${ne}: "${metin}" görünmemeliydi`)
  const grup = (ad) => s.getByRole('group', { name: ad, exact: true })
  const isik = (ad) => grup('Işığın rengi').getByRole('button', { name: ad })
  const parlaklik = (p) => grup('Parlaklık').getByRole('button', { name: new RegExp(`${p}$`) }).click()
  const metal = (ad) => grup('Tüpteki metal').getByRole('button', { name: ad }).click()
  const gerilim = (v) => s.getByRole('slider', { name: 'Gerilim' }).fill(String(v))
  const satir = async (ad, degerler, ne) => {
    const l = s.locator(`[data-satir="${ad}"]`).filter({ visible: true })
    for (const d of degerler) {
      const v = await l.getByText(d, { exact: false }).first().waitFor({ timeout: 10000 }).then(() => true, () => false)
      bak(v, v || `${etiket} F35 ${ne}, ${ad}: ${d} yok (${duz(await l.innerText({ timeout: 2000 }).catch(() => 'satır yok'))})`)
    }
  }
  const KAYDET = 'Durdurma gerilimini kaydet'
  const kapali = async (ad, ne) => bak(await dugme(ad).isDisabled(), `${etiket} F35: ${ne}`)
  const kaydet = async (v) => {
    await gerilim(v)
    await dugme(KAYDET).click({ timeout: 10000 })
  }
  const bitir = async (yanlis, uyari, dogru) => {
    await sec(yanlis)
    await gorunur(uyari, 'yanlış yanıt')
    bak(!(await dugme('Sonraki görev').count()), `${etiket} F35: yanlış yanıtla görev bitiyor`)
    await sec(dogru)
  }

  // 1. Soru
  await gorunur('foton denen paketler', 'ön bilgi')
  await yok('**', 'kalın yazı işaretleri')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('Fikrin ölçümle uyuşmadı', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  // 2. Tahmin
  await sec(/^Artar\./)
  bak(await devam.isDisabled(), `${etiket} F35: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Kalsiyumdan/)
  await yok('**', 'kalın yazı işaretleri')
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1: ışık kapalı başlar
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Morötesi ışık göze ve cilde zarar verir', 'güvenlik uyarısı')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  await gorunur('metale saniyede gelen foton sayısı', 'parlaklığın tanımı')
  await kapali('1 saat beklet', 'ışık kapalıyken bekletiliyor')
  bak((await s.locator('[data-satir^="Kırmızı"]').filter({ visible: true }).first().getByText('?', { exact: true }).count()) === 3, `${etiket} F35: ışık kapalıyken tabloya değer girdi`)
  await dugme('Işığı aç').click()
  await satir('Kırmızı, 2,00\u00a0eV', ['0 nA'], 'görev 1')
  await parlaklik(4)
  await dugme('1 saat beklet').click()
  await satir('Kırmızı, 1 saat bekletme', ['0 nA'], 'görev 1')
  await yok('neden yetmedi?', 'görev 1 sorusu erken açılıyor')
  await isik(/^Mor/).click()
  await satir('Mor, 3,00\u00a0eV', ['40 nA'], 'görev 1')
  await isik(/^Mavi-yeşil/).click()
  await parlaklik(1)
  await satir('Mavi-yeşil, 2,50\u00a0eV', ['10 nA'], 'görev 1')
  await gorunur('dört katına çıkarmak neden yetmedi?', 'görev 1 sorusu')
  await foto('3-gorev1')
  await bitir(/^Dört kat yetmedi/, 'Mavi-yeşil ışığa bak.', /^Fotonların sayısı arttı/)
  await dugme('Sonraki görev').click()

  // Görev 2: mor ışık açık, 0 V
  await satir('0 V', ['10 nA'], 'görev 2, başlangıç')
  await gorunur('Akım henüz sıfır değil', 'kaydetme kuralı')
  await kapali(KAYDET, 'akım varken durdurma gerilimi kaydediliyor')
  bak(!(await s.locator('[data-satir="−0,90 V"]').count()), `${etiket} F35: −0,90 V satırı baştan görünüyor`)
  await gerilim(6)
  await satir('+6,00 V', ['10 nA'], 'görev 2')
  await gerilim(-1.2)
  await gorunur('Akım daha önce sıfırlandı. Sıfıra düştüğü ilk değeri bul', 'çok eksi gerilim')
  await kapali(KAYDET, 'fazla eksi gerilim kaydediliyor')
  // Yardım son adımı öğrenciye bırakır
  await dugme('Sıfır noktasını ara').click()
  await gorunur('Gerilim: −0,80 V', 'sıfır noktası yardımı')
  await dugme('Gerilimi −0,10 V değiştir').click()
  await dugme(KAYDET).click()
  await gorunur("0,90 V ile durdurulan elektronun kinetik enerjisi 0,90 eV'tur.", 'enerji bağı')
  await satir('−0,90 V', ['0 nA'], 'görev 2')
  await parlaklik(2)
  await gerilim(-0.3)
  await satir('−0,30 V', ['13,3 nA'], 'görev 2')
  await kaydet(-0.9)
  await parlaklik(4)
  await gerilim(-0.6)
  await satir('−0,60 V', ['13,3 nA'], 'görev 2')
  await yok('Bu ne anlama gelir?', 'görev 2 sorusu erken açılıyor')
  await kaydet(-0.9)
  await satir('Durdurma gerilimi', ['0,90 V'], 'görev 2')
  await foto('4-gorev2')
  await bitir(/^Akımı gerilim belirler/, 'Üst üç satıra bak.', /^Daha çok elektron çıktı/)
  await dugme('Sonraki görev').click()

  // Görev 3: mor hazır
  await satir('Mor', ["(Görev 2'den)", '0,90 V'], 'görev 3, hazır ölçüm')
  bak((await isik(/^Mavi-yeşil/).getAttribute('aria-pressed')) === 'true', `${etiket} F35: görev 3 mavi-yeşille başlamıyor`)
  await kapali('Çıkar', 'ölçümler bitmeden çıkarma yapılıyor')
  await kaydet(-0.4)
  await satir('Mavi-yeşil', ['0,40 V', '0,40 eV'], 'görev 3')
  await isik(/^Morötesi 1/).click()
  await gorunur('Gerilim: 0 V', 'renk değişince gerilim')
  await kaydet(-1.9)
  await isik(/^Morötesi 2/).click()
  await gorunur('gözle görülmez', 'morötesi yazısı')
  await kaydet(-2.9)
  await yok('çıkarınca ne buldun?', 'görev 3 sorusu erken açılıyor')
  await dugme('Çıkar').click()
  for (const [ad, k] of [['Mavi-yeşil', '0,40'], ['Mor', '0,90'], ['Morötesi 1', '1,90'], ['Morötesi 2', '2,90']]) await satir(ad, [`${k} V`, `${k} eV`, '2,10 eV'], 'görev 3')
  bak(await s.getByRole('img', { name: /Morötesi|12,09 için 2,90/ }).count(), `${etiket} F35: grafikte dördüncü nokta yok`)
  await foto('5-gorev3')
  await bitir(/^Sıfır\./, 'Fark sütununa bak.', /^Hep aynı değer/)
  await dugme('Sonraki görev').click()

  // Görev 4: hipotez, sonra iki metal
  await gorunur('Hipotezini seç.', 'hipotez')
  bak(!(await grup('Tüpteki metal').count()), `${etiket} F35: hipotezsiz ölçülüyor`)
  await sec(/^Üst üste/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  await satir('Sezyum', ['Akım yok', '0,40 V', '2,90 V', '2,10 eV', '5,08 ×'], 'görev 4, hazır satır')
  const YOK = 'Akım yok'
  const hicYok = async (ad) => {
    await isik(ad).click()
    await kapali(KAYDET, 'elektron çıkmazken durdurma gerilimi kaydediliyor')
    await gorunur('Bir ışık hiç elektron sökmüyorsa', 'akım yok yönergesi')
    await dugme(YOK).click()
  }
  const olc = async (ad, v) => {
    await isik(ad).click()
    await s.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => x.textContent.includes('Sıfır noktasını ara') && !x.disabled), null, { timeout: 10000 })
    await kapali(YOK, 'akım varken "Akım yok" çalışıyor')
    await gerilim(v)
    await kapali(YOK, 'eksi gerilimde "Akım yok" çalışıyor')
    await dugme(KAYDET).click()
  }
  await hicYok(/^Kırmızı/)
  await hicYok(/^Mavi-yeşil/)
  await olc(/^Mor \d|^Mor4/, -0.1)
  await olc(/^Morötesi 1/, -1.1)
  await olc(/^Morötesi 2/, -2.1)
  await satir('Kalsiyum', ['0,10 V', '1,10 V', '2,10 V', '2,90 eV', '7,01 ×'], 'görev 4')
  await foto('6-gorev4-yari')
  await metal(/Magnezyum/)
  await hicYok(/^Kırmızı/)
  await hicYok(/^Mavi-yeşil/)
  await hicYok(/^Mor \d|^Mor4/)
  await olc(/^Morötesi 1/, -0.32)
  await yok('Üç metalin doğruları nasıl duruyor?', 'görev 4 sorusu erken açılıyor')
  await olc(/^Morötesi 2/, -1.32)
  await satir('Magnezyum', ['0,32 V', '1,32 V', '3,68 eV', '8,90 ×'], 'görev 4')
  await gorunur('Aynı morötesi 1 ışığı sezyumda 1,90 V', 'hipotez geri bildirimi')
  const tasan = await s.evaluate(() => [...document.querySelectorAll('main [role=region]')].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map((e) => e.getAttribute('aria-label')))
  bak(!tasan.length, `${etiket} F35: tablo yana taşıyor: ${tasan.join(', ')}`)
  await foto('7-gorev4')
  await sec(/^Birbirine paralel/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await dugme('Sonraki görev').click()

  // Görev 5: gizli metal
  for (const r of [/^Kırmızı/, /^Mavi-yeşil/, /^Morötesi 2/]) bak(await isik(r).isDisabled(), `${etiket} F35: görev 5'te ${r} açık`)
  bak(!(await s.getByRole('textbox').count()), `${etiket} F35: ölçmeden eşik enerjisi yazılıyor`)
  await kaydet(-1.7)
  await satir('Maksimum kinetik enerji', ['1,70 eV'], 'görev 5')
  const kutu = s.getByRole('textbox', { name: 'Gizli metalin eşik enerjisi' })
  await kutu.fill('iki')
  await dugme('Denetle').click()
  await gorunur('Yalnızca sayı yaz.', 'sayı kutusu')
  await kutu.fill('1,7')
  await dugme('Denetle').click()
  await gorunur('Yeniden hesapla.', 'yanlış eşik enerjisi')
  // Telefonda virgül, bilgisayarda nokta, tahtada iki basamak
  await kutu.fill({ telefon: '2,3', bilgisayar: '2.3', tahta: '2,30' }[etiket])
  await kutu.press('Enter')
  await satir('Eşik enerjisi', ['2,30 eV'], 'görev 5')
  const hangi = (ad) => grup('Bu tüpteki metal hangisi?').getByRole('button', { name: ad }).click()
  await hangi('Sezyum')
  await gorunur('Yeniden hesapla.', 'yanlış metal')
  await foto('8-gorev5')
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('Eşik enerjisi', ['2,30 eV'], 'yenileme sonrası')
  await yok('durdurma gerilimi kaç volt olur?', 'görev 5 sorusu erken açılıyor')
  await hangi('Potasyum')
  await gorunur('Bu tüpte potasyum var.', 'doğru metal')
  bak(!(await dugme('Ölçerek denetle').count()), `${etiket} F35: yanıttan önce ölçerek denetleniyor`)
  await bitir(/^Yaklaşık 2,13/, 'Doğru orantı kurdun', /^2,70/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  await dugme('Ölçerek denetle').click()
  await kaydet(-2.7)
  await satir('Durdurma gerilimi (Morötesi 2)', ['2,70 V'], 'ölçerek denetleme')
  // Biten görev yeniden açılınca düzenek baştan kurulur, ölçümler silinmez
  await s.getByRole('button', { name: /Rengi değiştir, enerjiyi ölç/ }).first().click()
  await satir('Morötesi 2', ['2,90 V'], 'yeniden açılan görev 3')
  bak((await isik(/Mavi-yeşil/).getAttribute('aria-pressed')) === 'true', `${etiket} F35: düzenek başlangıç durumuna dönmedi`)
  await devam.click()

  // 4. Neden
  for (const x of ['Fikrin ölçümle uyuşmadı.', 'Artan şey elektronların sayısıydı.', 'Tersi oldu.', 'Einstein']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('12400 ÷ λ', 'matematiksel model')
  await foto('9-neden')
  await devam.click()
  // 5. Aktarma
  await sec(/^Kızılötesi ışığı çok daha parlak/)
  await gorunur("Görev 1'deki kırmızı ışığı hatırla.", 'aktarma 1')
  await sec(/^Eşik enerjisi 1,30/)
  await sec(/^Zararlı olmaz/)
  await gorunur('Koyuluk, görünen ışığın azaldığını gösterir.', 'aktarma 2')
  await foto('10-aktarma')
  await sec(/^Koyu cam görünen ışığı azaltır/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')

  // Öğretmen istediği görevi doğrudan açar
  await s.getByRole('link', { name: /^4\. Metali değiştir/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await gorunur('Hipotezini seç.', 'doğrudan açılan görev')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

/** 3B sahnenin olduğu ekrana kadar ilerler */
export async function sahneyeGit(s) {
  await s.getByRole('radio').first().click()
  await s.getByRole('button', { name: /^Devam/ }).click()
  await s.getByRole('radio', { name: /^Değişmez/ }).click()
  await s.getByRole('radio', { name: /^Sezyumdan/ }).click()
  await s.getByRole('button', { name: /^Devam/ }).click()
}

/** 3B açıkken: tüp değişir, tanecikler durdurulup oynatılır, morötesi yazısı sahnededir */
export async function ucBoyut(s, { bak, etiket }) {
  await s.goto(s.url().split('?')[0] + '?gorev=4')
  await s.waitForSelector('canvas', { timeout: 60000 })
  await s.getByRole('radio').first().click()
  // Az hareket isteyen cihazda (deneme böyle açılır) tanecikler durağan başlar
  await s.getByRole('button', { name: 'Oynat', exact: true }).click({ timeout: 60000 })
  await s.getByRole('button', { name: 'Durdur', exact: true }).click({ timeout: 60000 })
  await s.getByRole('group', { name: 'Tüpteki metal' }).getByRole('button', { name: /Magnezyum/ }).click()
  await s.getByRole('group', { name: 'Işığın rengi' }).getByRole('button', { name: /^Morötesi 1/ }).click()
  const akim = await s.locator('dl').getByText('10 nA').first().waitFor({ timeout: 60000 }).then(() => true, () => false)
  bak(akim, `${etiket} F35 3B: tüp değiştikten sonra akım okunmadı`)
  const yazi = await s.locator('span.absolute', { hasText: 'gözle görülmez' }).first().waitFor({ timeout: 60000 }).then(() => true, () => false)
  bak(yazi, `${etiket} F35 3B: "gözle görülmez" yazısı sahnede yok`)
}
