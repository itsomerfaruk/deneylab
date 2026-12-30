// K14'ün tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- k14
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/10/kimya/k14'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'K14')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup } = a
  const secim = (g, ad) => grup(g).getByRole('button', { name: ad }).click()
  const bas = (ad) => dugme(ad).click({ timeout: 20000 })
  const denklem = (metin, ne) => gorunur(metin, `denklem, ${ne}`)

  // 1. Soru ve 2. tahmin
  await gorunur('Çözünen madde yok olmaz', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('9,8 g', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  await sec(/^Soğuk olandan/)
  bak(await devam.isDisabled(), `${etiket} K14: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Kristal çözünür/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Bunu evde denemeyin', 'güvenlik uyarısı')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  await gorunur('Kapta çözünmemiş katı yok', 'boş kap')
  await yok('⇌', 'çift yönlü ok erken görünüyor')
  await kapali('Süz ve tart', 'madde dökülmeden süzülüyor')
  for (const [ad, kalan, cozunen, ilet] of [['KNO₃', '18,4 g', '31,6 g', 'Evet'], ['NaCl', '14,1 g', '35,9 g', 'Evet'], ['Şeker', '48,1 g', '201,9 g', 'Hayır']]) {
    await secim('Suya dökülecek madde', new RegExp(`^${ad}`))
    await bas('Dök')
    await bas('Karıştır')
    await bas('İletkenliği ölç')
    if (ad === 'KNO₃') {
      await denklem('KNO₃(k) ⇌ K⁺(suda) + NO₃⁻(suda)', 'doymuş')
      await gorunur('iki olayın birlikte ve aynı hızda sürdüğünü', 'çift yönlü okun açıklaması')
      await bas('Daha uzun karıştır')
      await gorunur('Dipteki katı yine azalmadı.', 'uzun karıştırma')
    }
    if (ad === 'NaCl') await bas('Katıyı ez')
    await bas('Süz ve tart')
    await satir(ad, [kalan, cozunen, ilet], 'görev 1')
  }
  await yok('o da çözünür müydü?', 'görev 1 sorusu erken açılıyor')
  await a.tabloTasmasi()
  await a.tanim('belirli bir sıcaklıkta', 'bir bardak suda', 'en büyük kütlesidir')
  await gorunur('Tablona bak.', 'yanlış tanım')
  await foto('3-gorev1')
  await a.tanim('belirli bir sıcaklıkta', '100 g suda', 'en büyük kütlesidir')
  await gorunur('elektrolit olmayan', 'elektrolit tanımı')
  await bitir(/^Evet, yeterince uzun/, 'Karıştırmak çözünmeyi hızlandırır', /^Hayır; 20 °C'ta/)
  await sonraki()

  // Görev 2: hipotezden sonra
  bak(!(await grup('Isıtıcıdaki beher').count()), `${etiket} K14: hipotezsiz ölçülüyor`)
  await sec(/^Üçü de belirgin/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  await satir('KNO₃', ['31,6'], 'görev 2, hazır değer')
  for (const [ad, l] of [['KNO₃', ['31,6', '61,3', '106']], ['NaCl', ['35,9', '36,4', '37,1']], ['Seryum(III) sülfat', ['9,8', '5,6', '3,9']]]) {
    await grup('Isıtıcıdaki beher').getByRole('button', { name: ad }).click()
    for (const [i, t] of ['20', '40', '60'].entries()) {
      if (i) await secim('Isıtıcının sıcaklığı', new RegExp(`^${t} °C`))
      if (ad.startsWith('Seryum') && t === '60') await denklem('→ Ce₂(SO₄)₃(k)', 'kristalleşme')
      await satir(ad, [l[i]], 'görev 2')
    }
  }
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  bak(await s.getByRole('img', { name: /Seryum\(III\) sülfat: 20 için 9,8; 40 için 5,6; 60 için 3,9/ }).count(), `${etiket} K14: grafikte seryum sülfat çizgisi yok`)
  await foto('4-gorev2')
  await sec(/^Maddeye göre değişir/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 3
  await s.getByRole('button', { name: /KNO₃ dök$/ }).click()
  await satir('60 °C', ['106 g', '61,3 g', '0 g', 'Doymamış'], 'görev 3')
  await secim('Isıtıcının sıcaklığı', /^40 °C/)
  await satir('40 °C', ['61,3 g', 'Doymuş'], 'görev 3')
  await secim('Isıtıcının sıcaklığı', /^20 °C/)
  await satir('20 °C', ['31,6 g', '29,7 g', 'Doymuş'], 'görev 3')
  await gorunur('Kristalden iyon ayrılır, çözeltiden iyon kristale katılır.', 'doymuş çözelti')
  await a.tabloTasmasi()
  await foto('5-gorev3')
  await bitir(/^Aşırı doymuştur/, 'Katıyı değil, çözeltiyi değerlendir.', /^Doymuştur/)
  await sonraki()

  // Görev 4
  await kapali('Kristal at', 'sıcak çözeltiye kristal atılıyor')
  await bas("Sarsmadan 20 °C'a soğut")
  await satir('soguk', ['46,4', '80,0 g', 'Aşırı doymuş'], 'görev 4')
  await a.gosterge('Çözelti', 'aşırı doymuş')
  await foto('6-gorev4-berrak')
  await bas('Kristal at')
  await denklem('→ CH₃COONa·3H₂O(k)', 'kristalleşme')
  await satir('kristal', ['34 °C'], 'görev 4')
  await satir('son', ['46,4 g', 'dibinde kristal var'], 'görev 4')
  await gorunur('Yaklaşık 80 g sulu kristal toplandı.', 'kristal kütlesi')
  await a.tabloTasmasi()
  const COZELTI = ["60 °C'ta 61,3 g KNO₃", "20 °C'ta 31,6 g KNO₃, dibinde kristal", "20 °C'ta 80,0 g sodyum asetat, berrak", "20 °C'ta 50,0 g şeker", "20 °C'ta 201,9 g şeker"]
  const ayir = async (kutular) => {
    for (const [i, k] of kutular.entries()) await grup(COZELTI[i]).getByRole('button', { name: k, exact: true }).click()
    await bas('Ayırmayı denetle')
  }
  await kapali('Ayırmayı denetle', 'kartlar kutuya konmadan denetleniyor')
  await ayir(['Doymamış', 'Aşırı doymuş', 'Aşırı doymuş', 'Doymamış', 'Doymuş'])
  await gorunur('O sıcaklıktaki çözünürlükle karşılaştır.', 'yanlış ayırma')
  await foto('7-gorev4-ayirma')
  await ayir(['Doymamış', 'Doymuş', 'Aşırı doymuş', 'Doymamış', 'Doymuş'])
  await ayir(['Elektrolit', 'Elektrolit', 'Elektrolit', 'Elektrolit', 'Elektrolit olmayan'])
  await gorunur("Görev 1'e bak.", 'yanlış elektrolit')
  await ayir(['Elektrolit', 'Elektrolit', 'Elektrolit', 'Elektrolit olmayan', 'Elektrolit olmayan'])
  await bitir(/^Kristal çözeltiyi soğuttu/, 'Termometreye bak.', /^Suda çözünebilecekten fazla/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('son', ['46,4 g'], 'yenileme sonrası')
  await sonraki()

  // Görev 5
  await satir('20 °C', ['0,17'], 'görev 5')
  const olc = async (t, p, deger) => {
    await secim('Su banyosunun sıcaklığı', `${t} °C`)
    await secim('CO₂ basıncı', `${p} atm`)
    await satir(`${t} °C`, [deger], 'görev 5')
  }
  await olc(20, 2, '0,34')
  await olc(20, 4, '0,68')
  await kapali('Kapağı aç', 'ölçümler bitmeden kapak açılıyor')
  await olc(5, 4, '1,11')
  await olc(40, 4, '0,39')
  await gorunur("Kapağı açmak için 20 °C'a ve 4 atm'ye dön.", 'kapak kuralı')
  await secim('Su banyosunun sıcaklığı', '20 °C')
  await bas('Bir de katıyı dene')
  await satir('KNO₃', ['31,6'], 'katı denemesi')
  await gorunur('Bu basınçlarda katının çözünürlüğü ölçülebilir biçimde değişmez.', 'katı ve basınç')
  await yok('neden birden kabarcık çıktı?', 'görev 5 sorusu erken açılıyor')
  await bas('Kapağı aç')
  await denklem('CO₂(suda) → CO₂(g)', 'kapak açık')
  await foto('8-gorev5')
  await bitir(/^Açılınca su ısındığı/, 'Termometreye bak.', /^Basınç düşünce suyun/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  // Biten görev yeniden açılınca düzenek baştan kurulur, ölçümler silinmez
  await s.getByRole('button', { name: /Kristal büyüt/ }).first().click()
  await a.gosterge('Sıcaklık', '60 °C')
  await satir('20 °C', ['29,7 g'], 'yeniden açılan görev 3')
  await devam.click()

  // 4. Neden ve 5. Aktarma
  for (const x of ['Fikrin her maddede tutmadı.', 'Soğuk su gazı daha iyi tuttu.', 'Suda zaten çözünebilecekten fazlası vardı.']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('31,6 × 2,5 = 79,0', 'matematiksel model')
  await foto('9-neden')
  await devam.click()
  await sec(/^Isınan suda daha çok oksijen/)
  await gorunur("Görev 5'i hatırla.", 'aktarma 1')
  await sec(/^Isınan suda daha az oksijen/)
  await sec(/^Bal bozulmuştur/)
  await gorunur('Kristal, bozulma belirtisi değildir.', 'aktarma 2')
  await foto('10-aktarma')
  await sec(/^Bal aşırı doymuş/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')

  await s.getByRole('link', { name: /^4\. Tek kristalin gücü/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await gorunur('sarsmadan 20 °C', 'doğrudan açılan görev')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: madde dökülüp çözünür, aşırı doymuş çözelti kristalleşir, şişe düzeneği kurulur */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'K14 3B')
  const adres = s.url().split('?')[0]
  await a.dugme('Dök').click({ timeout: 60000 })
  await a.dugme('Karıştır').click({ timeout: 90000 })
  await a.dugme('Süz ve tart').click({ timeout: 90000 })
  await a.gosterge('Dipte kalan', '18,4 g', 120000)
  await s.goto(`${adres}?gorev=4`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await a.dugme("Sarsmadan 20 °C'a soğut").click({ timeout: 60000 })
  await a.dugme('Kristal at').click({ timeout: 90000 })
  await a.gosterge('Çözelti', 'doymuş', 180000)
  await s.goto(`${adres}?gorev=5`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await a.grup('CO₂ basıncı').getByRole('button', { name: '4 atm' }).click({ timeout: 60000 })
  await a.gosterge('Çözünen CO₂', '0,68 g', 90000)
}
