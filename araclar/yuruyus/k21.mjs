// K21'in tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- k21
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/11/kimya/k21'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'K21')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki } = a
  const musluk = (ad) => s.getByRole('group', { name: 'Büretin musluğu' }).getByRole('button', { name: new RegExp(`^${ad}`) })
  let v = 0
  /** Musluğu n kez açar, göstergenin yerleşmesini bekler */
  const ekle = async (ad, n = 1) => {
    const adim = { Damla: 0.05, Yavaş: 0.5, Hızlı: 5 }[ad]
    for (let i = 0; i < n; i++) {
      await musluk(ad).click()
      v = ad === 'Damla' ? v + adim : (Math.floor(v / adim + 1e-6) + 1) * adim
      await a.gosterge('Eklenen', `${v.toFixed(2).replace('.', ',')} mL`)
    }
  }
  const basa = async () => {
    await dugme('Yeni örnek al').click()
    v = 0
    await a.gosterge('Eklenen', '0,00 mL')
  }

  // 1. Soru
  await gorunur('H⁺ suda tek başına durmaz', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('Yarısı doğru', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  // 2. Tahmin
  await sec(/^Baştan sona/)
  bak(await devam.isDisabled(), `${etiket} K21: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^25,00 mL; asitle/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Bunu evde denemeyin', 'güvenlik uyarısı')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  await gorunur('NaCl(suda) + H₂O(s)', 'denklem')
  for (const ad of ['Kapta', 'Taneciklerde', 'Denklemde']) bak(await s.getByRole('region', { name: ad, exact: true }).count(), `${etiket} K21: "${ad}" görünümü yok`)
  await satir('0,00 mL', ['2,50 mmol', '1,00', 'Renksiz'], 'görev 1, ilk okuma')
  await yok('seyirci iyon', 'seyirci iyon erken söyleniyor')
  await ekle('Hızlı', 2)
  await satir('10,00 mL', ['1,50 mmol', '1,37'], 'görev 1')
  await ekle('Hızlı', 2)
  // Hızlı gidip noktayı kaçıran öğrenci yeniden başlar
  await ekle('Hızlı', 2)
  await gorunur('Nokta kaçtı.', 'kaçan nokta')
  await gorunur('kaçtı', 'kaçan deneme tabloda')
  await yok('Neden?', 'görev 1 sorusu erken açılıyor')
  await basa()
  await satir('20,00 mL', ['0,50 mmol', '1,95'], 'yeni örnekten sonra eski okuma')
  await ekle('Hızlı', 4)
  await ekle('Yavaş', 9)
  await satir('24,00 mL', ['0,10 mmol', '2,69'], 'görev 1')
  await ekle('Damla', 9)
  await satir('24,95 mL', ['0,005 mmol', '4,00', 'Renksiz'], 'görev 1')
  await ekle('Damla', 1)
  await satir('25,00 mL', ['Eser miktarda', '7,00', 'Renksiz'], 'görev 1')
  await yok('Kalıcı pembe.', 'eş değerlik noktası ile renk karışıyor')
  await ekle('Damla', 1)
  await satir('25,05 mL', ['10,00', 'Pembe'], 'görev 1')
  await gorunur('Kalıcı pembe.', 'renk dönümü')
  await gorunur('eş değerlik noktası', 'eş değerlik noktası açıklaması')
  await ekle('Yavaş', 2)
  await satir('26,00 mL', ['11,29', 'Koyu pembe'], 'görev 1')
  await gorunur('Neden?', 'görev 1 sorusu')
  await foto('3-gorev1')
  await bitir(/^Fenolftalein renk/, 'İndikatör yalnızca haber verir.', /^Kapta çok az H⁺/)
  await sonraki()
  v = 0

  // Görev 2: önce hipotez
  bak(!(await s.getByRole('group', { name: 'Büretin musluğu' }).count()), `${etiket} K21: hipotezsiz ölçülüyor`)
  await sec(/^Sıfıra indi/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  await satir('0,00 mL', ['42,6 mS/cm'], 'görev 2, başlangıç')
  await ekle('Hızlı', 5)
  await satir('25,00 mL', ['2,50 mmol', '6,3 mS/cm'], 'görev 2')
  await ekle('Hızlı', 3)
  await satir('30,00 mL', ['0,50 mmol', '3,00 mmol', '8,0 mS/cm'], 'görev 2')
  await satir('40,00 mL', ['1,50 mmol', '4,00 mmol', '10,6 mS/cm'], 'görev 2')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await a.tabloTasmasi()
  await foto('4-gorev2')
  await sec(/^En küçük değerine indi/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await gorunur('seyirci iyon', 'seyirci iyon')
  await sonraki()
  v = 0

  // Görev 3: iki asit, hesap, tanım kartı
  await satir('0,100 M', ["(Görev 1'den)", '25,05 mL'], 'görev 3, hazır satır')
  await kapali('Hesapla', 'titrasyon bitmeden hesaplanıyor')
  await ekle('Hızlı', 3)
  await ekle('Damla', 1)
  await satir('0,060 M', ['15,05 mL'], 'görev 3')
  bak((await musluk('Damla').getAttribute('aria-disabled')) === 'true', `${etiket} K21: renk döndükten sonra musluk açık kalıyor`)
  await s.getByRole('group', { name: /^Erlenmayerdeki asit/ }).getByRole('button', { name: /^0,140 M/ }).click()
  v = 0
  await ekle('Hızlı', 7)
  await ekle('Damla', 1)
  await satir('0,140 M', ['35,05 mL'], 'görev 3')
  await dugme('Hesapla').click()
  await satir('0,060 M', ['1,50 mmol', '1,505 mmol'], 'görev 3 hesabı')
  await satir('0,140 M', ['3,50 mmol', '3,505 mmol'], 'görev 3 hesabı')
  await yok('renk dönerken eşit olan neydi?', 'görev 3 sorusu erken açılıyor')
  await a.tanim('H⁺ ile OH⁻', 'su', 'hacimleri')
  await gorunur('Tablona bak.', 'yanlış tanım')
  await foto('5-gorev3')
  await a.tanim('H⁺ ile OH⁻', 'su', 'mol sayıları')
  await bitir(/^Asidin ve bazın hacimleri/, 'Yalnızca bir satırda neredeyse eşitti.', /^H⁺ ile OH⁻'nin mol sayıları/)
  await sonraki()
  v = 0

  // Görev 4: plan, kaba deneme, iki dikkatli deneme
  bak(!(await s.getByRole('group', { name: 'Büretin musluğu' }).count()), `${etiket} K21: plan yapılmadan titrasyon açık`)
  await dugme('Sırayı denetle').click()
  await gorunur('Sırayı yeniden düşün.', 'yanlış plan')
  await foto('6-gorev4-plan')
  await a.sirala([0, 1, 2, 3, 4])
  await dugme('Sırayı denetle').click()
  await gorunur('Sırada: kaba deneme', 'plan bitti')
  bak(!(await s.getByRole('region', { name: 'Taneciklerde' }).getByText('mmol', { exact: true }).count()) && (await s.getByRole('region', { name: 'Taneciklerde' }).getByText('?', { exact: true }).count()) === 5, `${etiket} K21: sayaçlar bilinmeyen derişimi ele veriyor`)
  await ekle('Hızlı', 4)
  await ekle('Yavaş', 2)
  await satir('Kaba', ['21,00 mL', 'yalnızca yer gösterir'], 'görev 4')
  for (const n of [1, 2]) {
    await basa()
    await ekle('Hızlı', 3)
    await ekle('Yavaş', 8)
    await ekle('Damla', 31)
    await satir(`${n}. dikkatli`, ['20,55 mL', 'Evet'], 'görev 4')
  }
  await gorunur('Dikkatli denemelerin ortalaması: 20,55 mL', 'ortalama')
  const kutu = s.getByRole('textbox', { name: 'Asidin derişimi' })
  await kutu.fill('0,1')
  await dugme('Denetle').click()
  await gorunur('Yeniden hesapla.', 'yanlış derişim')
  // Telefonda virgül, bilgisayarda nokta, tahtada birimle
  await kutu.fill({ telefon: '0,0822', bilgisayar: '0.082', tahta: '0,0822 M' }[etiket])
  await kutu.press('Enter')
  await gorunur('Etiketteki değer 0,0820 M.', 'doğru derişim')
  await satir('Asidin derişimi', ['0,0822 M'], 'görev 4 hesabı')
  await foto('7-gorev4')
  await bitir(/^Aynı; pembe/, 'Renk aynı görünebilir', /^Gerçekten büyük/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('2. dikkatli', ['20,55 mL'], 'yenileme sonrası')
  await sonraki()
  v = 0

  // Görev 5: pembe başlar, renksiz biter
  await a.gosterge('Renk', 'koyu pembe')
  await ekle('Hızlı', 5)
  await ekle('Yavaş', 9)
  await ekle('Damla', 9)
  await a.gosterge('Renk', 'pembe')
  await ekle('Damla', 1)
  await gorunur('Pembe kayboldu.', 'renk dönümü')
  await satir('Harcanan 0,100 M HCl', ['30,00 mL'], 'görev 5')
  await s.getByRole('textbox', { name: 'Bazın derişimi' }).fill('0,15')
  await dugme('Denetle').click()
  await satir('Bazın derişimi', ['0,150 M'], 'görev 5')
  await foto('8-gorev5')
  await bitir(/^Yalnızca su molekülleri/, "Görev 2'yi hatırla.", /^Su molekülleri ile/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  // Biten görev yeniden açılınca düzenek baştan kurulur, ölçümler silinmez
  await s.getByRole('button', { name: /Damla damla/ }).first().click()
  await a.gosterge('Eklenen', '0,00 mL')
  await satir('25,05 mL', ['10,00'], 'yeniden açılan görev 1')
  await devam.click()

  // 4. Neden
  for (const x of ['Yarısı doğru.', 'Eğri düz çıkmadı.', 'Eşit hacim ancak derişimler de eşitse yeter.']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('pH = −log[H⁺]', 'matematiksel model')
  await foto('9-neden')
  await devam.click()
  // 5. Aktarma
  await sec(/^Haklı; pH 7/)
  await gorunur('pH yalnızca H⁺ hakkında bilgi verir.', 'aktarma 1')
  await sec(/^Yanılıyor/)
  await sec(/^40,00 mL/)
  await gorunur('Oranı ters kurdun.', 'aktarma 2')
  await foto('10-aktarma')
  await sec(/^10,00 mL/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')

  // Öğretmen istediği görevi doğrudan açar
  await s.getByRole('link', { name: /^4\. Bilinmeyen asit/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await gorunur('Beş kartı doğru sıraya koy', 'doğrudan açılan görev')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: musluk açılır, gösterge ve büyüteç birlikte değişir, bütün düzenek görünür */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'K21 3B')
  await a.dugme('Oynat').click({ timeout: 60000 })
  await a.dugme('Durdur').click({ timeout: 60000 })
  await s.getByRole('button', { name: /^Hızlı/ }).click()
  await a.gosterge('Eklenen', '5,00 mL', 90000)
  o.bak(await s.getByRole('img', { name: /büyütülmüş ölçeği: 5,00 mL/ }).count(), `${o.etiket} K21 3B: büyüteç göstergeyle uyuşmuyor`)
  await s.getByRole('button', { name: /^Bütün/ }).click()
  const yazi = await s.locator('span.absolute', { hasText: 'Erlenmayer' }).first().waitFor({ timeout: 60000 }).then(() => true, () => false)
  o.bak(yazi, `${o.etiket} K21 3B: parça adları sahnede yok`)
}
