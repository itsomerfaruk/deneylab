// B4'ün tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- b4
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/9/biyoloji/b4'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'B4')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup } = a
  const bas = (ad) => dugme(ad).click({ timeout: 20000 })
  const secim = (g, ad) => grup(g).getByRole('button', { name: ad }).click({ timeout: 20000 })
  const sayac = async (ad, l) => {
    const v = await s.waitForFunction(([ad, l]) => [...(document.querySelector(`[data-sayac="${ad}"]`)?.querySelectorAll('td') ?? [])].map((x) => x.textContent).join() === l, [ad, l.join()], { timeout: 12000 }).then(() => true, () => false)
    bak(v, `${etiket} B4: ${ad} sayacı ${l} olmadı`)
  }

  // 1. Soru ve 2. tahminler
  await gorunur('konsantrasyon (derişim)', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('320', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  await sec(/^Büzüşür/)
  bak(await devam.isDisabled(), `${etiket} B4: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Patlar; ona da su girer/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Kan alınmaz, kanla deney yapılmaz', 'güvenlik')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  await kapali('Bir taneciği işaretle', 'denge kurulmadan tanecik işaretleniyor')
  for (const [i, l] of [['640', '160', '160 sağa'], ['480', '120', '80 sağa'], ['400', '100', '40 sağa'], ['360', '90', '20 sağa'], ['340', '85', '10 sağa']].entries()) {
    await bas(i ? 'Bir dakika daha izle' : 'Süreyi başlat')
    await satir(`${i}. dakika`, l, 'görev 1')
  }
  await bas('20. dakikaya kadar hızlandır')
  await a.gosterge('Süre', '20. dakika')
  await bas('Bir dakika daha izle')
  await satir('20. dakika', ['320', '80'], 'görev 1')
  await yok('sayılar neden artık değişmiyor?', 'görev 1 sorusu erken açılıyor')
  await bas('Bir taneciği işaretle')
  await gorunur('İşaretlediğin tanecik hâlâ hareket ediyor.', 'işaretli tanecik')
  await a.tabloTasmasi()
  await foto('3-gorev1')
  await bitir(/^Tanecikler yerlerinde/, 'İşaretlediğin taneciği izle.', /^İki yöne eşit/)
  await sonraki()

  // Görev 2
  const MADDE = ['Oksijen', 'Karbondioksit', 'Su', 'Glikoz (alyuvara)', 'Sodyum iyonu (dışarı)', 'Potasyum iyonu (içeri)', 'Salgı proteini', 'Bakteri (akyuvara)']
  const madde = (ad) => grup('İzlenecek madde').getByRole('button').filter({ hasText: new RegExp(`^${ad.replace(/[()]/g, '\\$&')}`) }).click()
  for (const m of MADDE) {
    await madde(m)
    await satir(m, [{ Su: 'su kanalı hızlandırır', Bakteri: 'Zarın cebiyle' }[m.split(' ')[0]] ?? (['Oksijen', 'Karbondioksit'].includes(m) ? 'Hayır' : m === 'Salgı proteini' ? 'Kesecikle taşınır' : 'Evet')], 'görev 2, enerji açık')
  }
  await bas('Enerjiyi kes')
  for (const [i, m] of MADDE.entries()) {
    await madde(m)
    await satir(m, [i < 4 ? 'Sürer' : 'Durur'], 'görev 2, enerji kesik')
    if (m === 'Bakteri (akyuvara)') await sayac(m, [0, 0])
  }
  await gorunur('Sayılar milimolar', 'iyon notu')
  await a.tabloTasmasi()
  const ayir = async (kutular) => {
    for (const [i, k] of kutular.entries()) {
      const g = grup(MADDE[i])
      if (k && (await g.count())) await g.getByRole('button', { name: k, exact: true }).click()
    }
    await bas('Ayırmayı denetle')
  }
  const [P, E] = ['Pasif taşıma', 'Enerji harcanan geçişler']
  await kapali('Ayırmayı denetle', 'kartlar kutuya konmadan denetleniyor')
  await ayir([P, P, P, E, E, E, E, E])
  await gorunur('Enerji kesilince bu geçiş sürdü mü?', 'yanlış ayırma')
  await foto('4-gorev2')
  await ayir([null, null, null, P])
  await ayir(['Basit difüzyon', 'Basit difüzyon', 'Ozmoz', 'Kolaylaştırılmış difüzyon', 'Aktif taşıma', 'Aktif taşıma', 'Ekzositoz', 'Endositoz'])
  await gorunur('basit difüzyon, kolaylaştırılmış difüzyon, ozmoz', 'gruplar')
  await bitir(/^Taşıyıcı protein kullanılan/, 'Glikoz kartına bak.', /^Madde azdan çoğa/)
  await sonraki()

  // Görev 3: hipotezden sonra
  bak(!(await grup('Alyuvarın konduğu çözelti').count()), `${etiket} B4: hipotezsiz ölçülüyor`)
  await sec(/^Dışarıdaki tuz hücreye/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  await bas('Hacmi ölç')
  await satir('%0,9 tuzlu su', ['%100', 'İçeri ve dışarı eşit'], 'görev 3')
  for (const [ad, l, su] of [['%1,8 tuzlu su', ['%70', 'Dışarı çıkan fazla', 'Büzüşmüş'], [60, 75]], ['%0,6 tuzlu su', ['%130', 'İçeri giren fazla'], [75, 60]], ['Saf su', ['hücre patladı', 'İçeri giren çok fazla'], [90, 60]]]) {
    await secim('Alyuvarın konduğu çözelti', ad)
    await sayac('Su', su)
    await bas('Hacmi ölç')
    await satir(ad, l, 'görev 3')
  }
  await gorunur('Tuz sayacını da oku.', 'tuz sayacı hatırlatması')
  await secim('Sayaç', 'Tuz')
  await sayac('Tuz', [0, 0])
  await satir('%1,8 tuzlu su', ['Yok denecek kadar az'], 'tuz')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await a.tabloTasmasi()
  await foto('5-gorev3')
  await sec(/^Su iki yönde de geçer/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 4
  for (const [ad, h, d] of [['0,3 M şekerli su', '%100', 'Yerinde'], ['0,6 M şekerli su', '%55', 'renkli bölüm duvardan ayrıldı'], ['Saf su', '%107', 'patlamadı']]) {
    if (h !== '%100') await secim('Soğan zarının konduğu çözelti', ad)
    await bas('Hacmi ölç')
    await bas('Duvara bak')
    await satir(ad, [h, d], 'görev 4')
  }
  await yok('soğan hücresi patlamadı. Neden?', 'görev 4 sorusu erken açılıyor')
  await bas('Alyuvarın tablosuyla karşılaştır')
  await gorunur('Ölçülemez; hücre patladı', 'alyuvarla karşılaştırma')
  await a.tabloTasmasi()
  await foto('6-gorev4')
  await bitir(/^Hücre duvarı suyu geçirmediği/, 'Hacim ölçümüne bak.', /^Hücre duvarı, içeriden/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('Saf su', ['%107'], 'yenileme sonrası')
  await sonraki()

  // Görev 5
  const plan = async (...l) => {
    for (const [i, x] of l.entries()) await s.getByLabel(`${i + 1}. boşluk`).selectOption(x)
    await bas('Planı denetle')
  }
  const [K, M, B] = ['çözeltinin konsantrasyonunu', 'Patatesin kütlesindeki değişimi', 'Bekleme süresini, sıcaklığı ve parçaların biçimini']
  await plan('çözeltinin konsantrasyonunu ve süreyi birlikte', M, B)
  await gorunur('Adil bir deney mi?', 'yanlış plan')
  await foto('7-gorev5-plan')
  await plan(K, M, B)
  await kapali('Çözeltilere koy', 'tartmadan çözeltiye konuyor')
  await bas('Parçaları tart')
  await satir('0,7 M', ['14,0 g'], 'ilk kütleler')
  await bas('Çözeltilere koy')
  await bas('30 dakika bekle')
  await a.gosterge('Çözeltide geçen süre', '30 dakika')
  await bas('Kurula ve yeniden tart')
  await satir('0,7 M', ['12,1 g'], 'son kütleler')
  const hesapla = async (x) => {
    await s.getByLabel('Kütledeki değişim', { exact: true }).fill(x)
    await bas('Denetle')
  }
  await hesapla('1,8')
  await gorunur('Yeniden hesapla.', 'yanlış yüzde')
  await hesapla('15')
  await satir('0,0 M', ['+%15,0'], 'hesaplanan')
  await hesapla('3,3')
  await gorunur('Sayı doğru, işaretine bak.', 'işaret')
  await hesapla('-3,3')
  await satir('0,5 M', ['−%3,3'], 'hesaplanan')
  await kapali('Grafiği çiz', 'yüzdeler bitmeden grafik çiziliyor')
  await bas('Kalanları da hesapla')
  await satir('0,1 M', ['+%10,0'], 'kalanlar')
  await bas('Grafiği çiz')
  await a.tabloTasmasi()
  await foto('8-gorev5')
  await bitir(/^Saf suya; patates/, 'En büyük değişim, en büyük farkı gösterir.', /^0,4 M ile 0,5 M/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  await devam.click()

  // 4. Neden ve 5. Aktarma
  for (const x of ['Sayaçların bunu desteklemedi.', 'Büzüşme tuzlu suda oldu, saf suda değil.', 'Su gerçekten girdi, ama hücre patlamadı.']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('480 ÷ 4 = 120', 'matematiksel model')
  await foto('9-neden')
  await devam.click()
  await sec(/^Temiz sıvı, üreyi/)
  await gorunur('Tanecikler hangi yanda ne olduğunu bilmez.', 'aktarma 1')
  await sec(/^Denge kurulursa iki yöne/)
  await sec(/^Tuz hücrelere girip/)
  await gorunur('Alyuvarın tuz sayacını hatırla.', 'aktarma 2')
  await foto('10-aktarma')
  await sec(/^Dışarıda çözünmüş madde çoğaldığı/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')
  await s.getByRole('link', { name: /^2\. Zardan kim/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: beş düzenek de kurulur ve çizilir */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'B4 3B')
  const adres = s.url().split('?')[0]
  await a.dugme('Süreyi başlat').click({ timeout: 60000 })
  await a.gosterge('Solda', '480', 120000)
  for (const [g, is] of [
    [2, () => a.grup('İzlenecek madde').getByRole('button', { name: /^Bakteri/ }).click({ timeout: 60000 })],
    [3, async () => { await a.sec(/^Su iki yönde/); await a.grup('Alyuvarın konduğu çözelti').getByRole('button', { name: '%1,8 tuzlu su' }).click({ timeout: 60000 }); await a.dugme('Hacmi ölç').click({ timeout: 120000 }) }],
    [4, async () => { await a.grup('Soğan zarının konduğu çözelti').getByRole('button', { name: '0,6 M şekerli su' }).click({ timeout: 60000 }); await a.dugme('Hacmi ölç').click({ timeout: 120000 }) }],
  ]) {
    await s.goto(`${adres}?gorev=${g}`)
    await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
    await is()
  }
}
