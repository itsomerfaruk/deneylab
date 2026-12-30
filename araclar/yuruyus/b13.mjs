// B13'ün tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- b13
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/11/biyoloji/b13'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'B13')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup } = a
  const bas = (ad) => dugme(ad).click({ timeout: 20000 })
  const secim = (g, ad) => grup(g).getByRole('button', { name: ad }).click({ timeout: 20000 })
  const boy = async (k, ad) => bak((await s.locator(`[data-boy="${k}"] strong`).innerText()) === ad, `${etiket} B13: boy ölçer ${k} "${ad}" değil`)

  // 1. Soru ve 2. tahminler
  await gorunur('üç başlı kol kası (triseps)', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await foto('1-soru')
  await devam.click()
  await sec(/^Kasılmıyor; kol hareket/)
  bak(await devam.isDisabled(), `${etiket} B13: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^İplikler de yay gibi/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('ağrın veya sakatlığın varsa deneme', 'güvenlik')
  await gorunur('BodyParts3D', 'model kaynağı')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  await bas('Pazı kası: sinyal ver')
  await a.gosterge('Dirsek', '130°')
  await satir('Pazı kası', ['Bükülür'], 'görev 1')
  await bas('Üç başlı kol kası: sinyal ver')
  await gorunur('İki kas birbirine karşı çekiyor.', 'iki sinyal birden')
  await yok('Açılır', 'iki sinyal tabloya giriyor')
  await bas('Pazı kası: sinyali kes')
  await a.gosterge('Dirsek', '0°')
  await satir('Üç başlı kol kası', ['Açılır'], 'görev 1')
  await kapali('Boyları ölç', 'ölçüm aralığı dışında ölçülüyor')
  for (const [x, p, u] of [[30, '0,0 cm', '0,0 cm'], [60, '−2,2 cm', '+1,2 cm'], [90, '−4,3 cm', '+2,4 cm'], [120, '−6,5 cm', '+3,6 cm']]) {
    await bas(`${x}°`)
    await a.gosterge('Dirsek', `${x}°`)
    await bas('Boyları ölç')
    await satir(`${x}°`, [p, u], 'görev 1')
    await boy('pazi', p)
  }
  // Sürgü ok tuşlarıyla 5° değişir
  await s.getByRole('slider').focus()
  await s.keyboard.press('ArrowLeft')
  await a.gosterge('Dirsek', '115°')
  await gorunur('antagonist (zıt çalışan) kaslar', 'antagonist notu')
  await a.tabloTasmasi()
  await foto('3-gorev1')
  await bitir(/^Sinyal alınca kendini/, 'Sinyal hangi kasa gitti?', /^Pazı kası önkolu çekince/)
  await sonraki()

  // Görev 2: hipotezden sonra
  bak(!(await dugme('Önkolu serbest bırak').count()), `${etiket} B13: hipotezsiz deneye başlanıyor`)
  await sec(/^Pazı kası uzarken iter/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  await kapali("90°'de pazı kasını gevşet", 'sıra atlanıyor')
  await bas('Önkolu serbest bırak')
  await a.gosterge('Dirsek', '120°')
  await satir('durum 1', ["90°'den 120°'ye bükülür", 'Çekme'], 'görev 2')
  await bas("90°'de pazı kasını gevşet")
  await a.gosterge('Pazı kası', 'gevşek')
  await a.gosterge('Dirsek', '90°')
  await gorunur('Kuvvet göstergesine bak, sonra', 'yönlendirme')
  await bas('Önkolu elinle azıcık aç')
  await a.gosterge('Dirsek', '78°')
  await satir('durum 2', ["90°'de kalır", '0 N; kiriş gevşek'], 'görev 2')
  await foto('4-gorev2')
  await bas('Üç başlı kol kasına sinyal ver')
  await a.gosterge('Dirsek', '0°')
  await satir('durum 3', ["90°'den 0°'ye açılır", '0 N; itme yok'], 'görev 2')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await a.tabloTasmasi()
  await sec(/^Olduğu yerde kalır/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 3
  const PARCA = [['Hiçbiri', 'Bükülür', 'Kopmuyor'], ['Sinyal', 'Hareket etmez', 'Kas uyarılmıyor'], ['Kiriş bağlantısı', 'Hareket etmez', 'Çekme kemiğe ulaşmıyor'], ['Eklemin dönmesi', 'Hareket etmez', 'Kemik dönecek yer bulamıyor'], ['Kemiğin sertliği', 'Eğrilir', 'Çekme harekete dönüşmüyor']]
  for (const [i, [ad, hareket, kopus]] of PARCA.entries()) {
    await secim('Kapatılan parça', new RegExp(`^${ad}`))
    await bas('Pazı kasına sinyal ver')
    await satir(ad, [hareket], 'görev 3')
    if (i === 1) {
      await secim('Zincir nerede kopuyor?', 'Kopmuyor')
      await gorunur('Zinciri baştan izle.', 'yanlış kopuş')
    }
    await secim('Zincir nerede kopuyor?', kopus)
    await satir(ad, [kopus], 'görev 3')
  }
  await gorunur('bir hastalığı veya sakatlığı göstermez', 'model notu')
  await a.tabloTasmasi()
  await foto('5-gorev3')
  await bitir(/^Kasın kasılması yeterlidir/, 'Üçüncü satıra bak.', /^Hiçbiri tek başına yetmez/)
  await sonraki()

  // Görev 4
  await kapali("2 kg'ı yavaşça indir", 'yükler ölçülmeden indiriliyor')
  for (const [ad, f] of [['Yük yok', '56 N'], ['1 kg', '128 N'], ['2 kg', '200 N'], ['4 kg', '344 N']]) {
    await secim('Avuçtaki yük', new RegExp(`^${ad}`))
    await bas('Boyu ve kuvveti kaydet')
    await satir(ad, ['Değişmiyor', f], 'görev 4')
  }
  await yok('Pazı kasının kasıldığını nereden anlıyoruz?', 'görev 4 sorusu erken açılıyor')
  await bas("2 kg'ı yavaşça indir")
  await a.gosterge('Dirsek', '45°')
  await satir('2 kg yavaşça indiriliyor', ['Uzuyor', 'Çekmeyi sürdürüyor'], 'görev 4')
  await gorunur('hatta dışarıdan gelen kuvvet daha büyükse uzayabilir', 'kasılma notu')
  await a.tabloTasmasi()
  await foto('6-gorev4')
  await bitir(/^Kasılmıyor; yükü kemik/, 'Kuvvet sütununa bak.', /^Yük arttıkça çekme/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('2 kg yavaşça indiriliyor', ['Uzuyor'], 'yenileme sonrası')
  await sonraki()

  // Görev 5
  for (const ad of ['lif demeti', 'kas lifi', 'miyofibril', 'sarkomer']) await bas(`Yakınlaş: ${ad}`)
  await satir('Sarkomer', ['2,60 - 3,40 µm uzun'], 'düzeyler')
  await gorunur('A bandı', 'sarkomer haritası')
  for (const k of ['Miyozin iplikleri', 'Aktin iplikleri', 'I bandı', 'H bandı']) await secim(k, 'kısalır')
  await bas('Modelimi kaydet')
  await foto('7-gorev5-model')
  for (const u of ["Sarkomer (Z'den Z'ye)", 'Miyozin ipliği = A bandı', 'Aktin ipliği (her biri)', 'I bandı', 'H bandı', 'Bir yandaki üst üste binme']) await grup('Cetvelle ölç').getByRole('button').filter({ hasText: u }).click({ timeout: 20000 })
  await satir('H bandı', ['0,86'], 'uzamış')
  for (const [d, b] of [['Orta', '3,00 µm'], ['Kısalmış', '2,60 µm']]) {
    await secim('Kasın durumu', d)
    await a.gosterge('Sarkomer', b)
    await bas('Altı uzunluğu da ölç')
  }
  await satir('Bir yandaki üst üste binme', ['0,37', '0,57', '0,77'], 'altı uzunluk')
  await bas('Modelimi ölçümlerle karşılaştır')
  await gorunur('Üç ölçümünü yan yana koy.', 'yanlış model')
  await yok('46 000', 'not erken açılıyor')
  for (const k of ['Miyozin iplikleri', 'Aktin iplikleri']) await secim(k, 'aynı kalır')
  await bas('Modelimi ölçümlerle karşılaştır')
  await gorunur('46 000 sarkomer', 'küçükten büyüğe')
  await gorunur('İlk önerin:', 'ilk öneri')
  await a.tabloTasmasi()
  await foto('8-gorev5')
  await bitir(/^A bandı daraldığı/, 'A bandı satırına bak.', /^Aktin iplikleri miyozin/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  await devam.click()

  // 4. Neden ve 5. Aktarma
  for (const x of ['Pazı kası kolu büktü, ama açamadı.', 'Kol durdu, kas çalıştı.', 'Ölçtüğün boylar değişmedi.']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('kaldıraç bağıntısıyla bulunur', 'matematiksel model')
  await foto('9-neden')
  await devam.click()
  await sec(/^Öndeki kas; bu kez/)
  await gorunur('Pazı kasının kirişini hatırla.', 'aktarma 1')
  await sec(/^Uyluğun arkasındaki/)
  await sec(/^İkinci görüntüde kas daha uzundur/)
  await gorunur('Sarkomer = A bandı + I bandı.', 'aktarma 2')
  await foto('10-aktarma')
  await sec(/^İkinci görüntüde kas daha kısadır/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')
  await s.getByRole('link', { name: /^2\. Kas itebilir/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: masadaki kol döner, dik kol ve kasın içindeki beş düzey çizilir */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'B13 3B')
  const adres = s.url().split('?')[0]
  await a.dugme('Pazı kası: sinyal ver').click({ timeout: 60000 })
  await a.gosterge('Dirsek', '130°', 180000)
  await s.goto(`${adres}?gorev=4`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 90000 })
  await a.grup('Avuçtaki yük').getByRole('button', { name: /^2 kg/ }).click({ timeout: 60000 })
  await a.dugme('Boyu ve kuvveti kaydet').click({ timeout: 120000 })
  await a.satir('2 kg', ['200 N'], 'görev 4')
  await s.goto(`${adres}?gorev=5`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 90000 })
  for (const ad of ['lif demeti', 'kas lifi', 'miyofibril', 'sarkomer']) await a.dugme(`Yakınlaş: ${ad}`).click({ timeout: 120000 })
  await a.gosterge('Düzey', 'Sarkomer', 120000)
}
