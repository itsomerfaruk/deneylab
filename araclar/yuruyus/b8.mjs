// B8'in tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- b8
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/10/biyoloji/b8'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'B8')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup } = a
  const bas = (ad) => dugme(ad).click({ timeout: 20000 })
  const secim = (g, ad) => grup(g).getByRole('button', { name: ad }).click({ timeout: 20000 })
  const ok = async (kutu, x, y) => {
    const k = s.getByRole('region', { name: kutu })
    for (const ad of [x, y]) await k.getByRole('button', { name: ad, exact: true }).click({ timeout: 20000 })
  }

  // 1. Soru ve 2. tahminler
  await gorunur('popülasyon', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('3450', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  await sec(/^Aynı kalır; kurt/)
  bak(await devam.isDisabled(), `${etiket} B8: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Hepsi; enerji/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Bu orman kurgudur. Sayılar bir modelden gelir', 'kurgu uyarısı')
  await gorunur('bir geyik yaklaşık 100 geyiği', 'temsil açıklaması')
  const CANLI = ['Meşe', 'Otlar', 'Kızılgeyik', 'Kurt', 'Mantar ve bakteriler']
  const CANSIZ = ['Işık', 'Su', 'Sıcaklık', 'Toprağın mineralleri', 'Karbondioksit']
  await kapali('Ayırmayı denetle', 'kartlar konmadan denetleniyor')
  for (const x of CANLI) await secim(x, x === 'Meşe' ? 'Cansız' : 'Canlı')
  for (const x of CANSIZ) await secim(x, 'Cansız')
  await bas('Ayırmayı denetle')
  await gorunur('Beslenir, büyür ve çoğalır mı?', 'yanlış ayırma')
  await secim('Meşe', 'Canlı')
  await bas('Ayırmayı denetle')
  const K1 = 'Hangisi hangisini doğrudan etkiliyor?'
  const B = 'Bitkiler: meşe ve otlar'
  await ok(K1, 'Işık', 'Kurt')
  await gorunur('Biri ötekini doğrudan mı etkiliyor', 'dolaylı ok')
  await ok(K1, 'Su', 'Kızılgeyik')
  await gorunur('Bu etki de vardır.', 'çizimde olmayan etki')
  await ok(K1, B, 'Işık')
  await gorunur('Okun yönüne bak.', 'ters ok')
  await yok('Yağışı %60', 'oklar bitmeden yağış değişiyor')
  for (const x of ['Işık', 'Su', 'Karbondioksit', 'Toprağın mineralleri']) await ok(K1, x, B)
  await ok(K1, B, 'Kızılgeyik')
  await ok(K1, 'Kızılgeyik', 'Kurt')
  await ok(K1, 'Mantar ve bakteriler', 'Toprağın mineralleri')
  await bas("Yağışı %60'a indir")
  await bas('10 yıl ilerlet')
  for (const [y, l] of [[0, ['%70', '1000', '20']], [1, ['%62', '980']], [3, ['%54', '870', '19']], [5, ['%51', '750', '17']], [10, ['%49', '590', '11']]]) await satir(`${y}. yıl`, l, 'görev 1')
  await a.gosterge('Kızılgeyik', '590')
  await a.tabloTasmasi()
  await foto('3-gorev1')
  await bitir(/^Kurtlar içecek su/, 'İlk yıla bak.', /^Bitkiler azaldı, bu yüzden/)
  await sonraki()

  // Görev 2
  const ILISKI = [
    ['Kurt ve kızılgeyik', 'Kurt', 'Kızılgeyik', '+', '−', 'Av-avcı ilişkisi'], ['İki erkek kızılgeyik', 'Birinci erkek', 'İkinci erkek', '−', '−', 'Tür içi rekabet'],
    ['Kızılgeyik ve tavşan', 'Kızılgeyik', 'Tavşan', '−', '−', 'Türler arası rekabet'], ['Alakarga ve meşe', 'Alakarga', 'Meşe', '+', '+', 'Mutualizm'],
    ['Karayosunu ve meşe', 'Karayosunu', 'Meşe', '+', '0', 'Kommensalizm'], ['Kene ve kızılgeyik', 'Kene', 'Kızılgeyik', '+', '−', 'Parazitlik'],
  ]
  for (const [i, [ad, x, y, p, q, tur]] of ILISKI.entries()) {
    await secim('İzlenen ilişki', new RegExp(`^${ad}`))
    if (!i) {
      await gorunur('Bu görüntü bilgisayarda çizildi', 'görüntü notu')
      await secim(x, /^\+/)
      await kapali('İşaretleri denetle', 'tek işaretle denetleniyor')
      await secim(y, /^\+/)
      await bas('İşaretleri denetle')
      await gorunur('Bu canlının payına yeniden bak.', 'yanlış işaret')
    }
    await grup(x).getByRole('button', { name: new RegExp(`^\\${p}`) }).click()
    await grup(y).getByRole('button', { name: new RegExp(`^${q.replace('+', '\\+')}`) }).click()
    await bas('İşaretleri denetle')
    if (!i) {
      await secim('İlişkinin adı', 'Parazitlik')
      await gorunur('İşaretlere yeniden bak.', 'yanlış ad')
    }
    await secim('İlişkinin adı', tur)
    await satir(ad, [p, q, tur], 'görev 2')
  }
  await a.tabloTasmasi()
  await foto('4-gorev2')
  await bitir(/^Aynı yerde yaşamaları/, 'Altı ilişkinin hepsi aynı ormanda.', /^İki canlının da/)
  await sonraki()

  // Görev 3: hipotezden sonra
  bak(!(await dugme('Kurtları çıkar').count()), `${etiket} B8: hipotezsiz deneye başlanıyor`)
  await sec(/^Hep yukarı gider/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  await bas('5 yıl ilerlet')
  await gorunur('Kurtlar ormandayken üç çizgi de düz gidiyor.', 'kurtlu orman')
  await bas('Kurtları çıkar')
  await a.gosterge('Yıl', '0')
  for (const y of [10, 20, 30, 40]) {
    await bas('10 yıl ilerlet')
    await a.gosterge('Yıl', String(y))
  }
  for (const [y, l] of [[0, ['%70']], [5, ['2410', '%56']], [11, ['3450 (en yüksek)', '%30']], [20, ['2490', '%20']], [30, ['1890', '%30']], [40, ['2290', '%35']]]) await satir(`${y}. yıl`, l, 'görev 3')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await a.tabloTasmasi()
  await foto('5-gorev3')
  await sec(/^Önce yukarı çıkar, sonra iner/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 4
  await kapali('100 yıl ilerlet', 'geyik sayısı seçilmeden ilerliyor')
  for (const [yagis, id, l] of [['Olağan', 'olagan', [[200, '3620'], [1000, '3450'], [3000, '4370']]], ["Olağanın %60'ı", 'az', [[200, '1840'], [1000, '1800'], [3000, '3180']]]]) {
    await grup('Yağış').getByRole('button', { name: yagis, exact: true }).click()
    for (const [g, c] of l) {
      await secim('Başlangıçtaki geyik sayısı', new RegExp(`^${g}`))
      await bas('100 yıl ilerlet')
      await satir(`${id}/${g}`, [c, id === 'az' ? 'Yaklaşık 1700' : 'Yaklaşık 2300'], 'görev 4')
    }
    if (id === 'olagan') await yok('taşıma kapasitesi denir', 'not erken açılıyor')
  }
  await gorunur('taşıma kapasitesi', 'taşıma kapasitesi notu')
  await a.tabloTasmasi()
  await foto('6-gorev4')
  await bitir(/^Başlangıçtaki geyik sayısı/, 'Olağan yağışlı üç satıra bak.', /^Ortamın koşulları/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('az/3000', ['3180'], 'yenileme sonrası')
  await sonraki()

  // Görev 5
  await gorunur('Kayıtlar kapalı.', 'kapalı kayıtlar')
  for (let i = 1; i <= 7; i++) await secim('Fotokapan kayıtları', new RegExp(`^${i}\\. kayıt`))
  await satir('Mantar ve bakteriler', ['Ölü yapraklar', 'Ayrıştırıcı'], 'kayıtlar')
  const A = 'Besin ağı'
  await ok(A, 'Kurt', 'Kızılgeyik')
  await gorunur('Okun ucu, enerjinin geçtiği canlıyı göstersin.', 'ters ok')
  await ok(A, 'Kızılgeyik', 'Kızıl tilki')
  await gorunur('Kayda yeniden bak.', 'yanlış ok')
  await ok(A, 'Kurt', 'Mantar ve bakteriler')
  await gorunur('Ayrıştırıcıların oklarını sona bırak.', 'ayrıştırıcı')
  for (const [x, y] of [['Meşe ve otlar', 'Tavşan'], ['Meşe ve otlar', 'Kızılgeyik'], ['Meşe ve otlar', 'Yaban domuzu'], ['Meşe ve otlar', 'Kızıl tilki'], ['Tavşan', 'Kızıl tilki'], ['Tavşan', 'Kurt'], ['Yaban domuzu', 'Kurt'], ['Kızılgeyik', 'Kurt']]) await ok(A, x, y)
  await gorunur('hepsinin ölü kalıntılarından beslenir', 'ayrıştırıcı okları')
  await foto('7-gorev5-ag')
  const hesapla = async (x) => {
    await s.getByLabel(/basamağındaki enerji$/).fill(x)
    await bas('Denetle')
  }
  await hesapla('9000')
  await gorunur('Yeniden hesapla.', 'yanlış enerji')
  for (const x of ['1000', '100', '500', '25', '2000', '400']) await hesapla(x)
  await satir('Etçil (kurt)', ['25 kJ', '100 kJ', '400 kJ'], 'piramit')
  await yok('Üç denemede de piramit', 'görev 5 sorusu erken açılıyor')
  await bas('Yüzde kartını aç')
  await gorunur('ortalama yaklaşık %10 enerji', 'yüzde kartı')
  await bas('Biyolojik birikim kartını aç')
  await satir('birikim Kurt', ['25 birim'], 'birikim kartı')
  await a.tabloTasmasi()
  await foto('8-gorev5')
  await bitir(/^Enerji basamaklarda yok/, 'Enerji yok olmaz, dönüşür.', /^Her basamakta enerjinin çoğu/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  await devam.click()

  // 4. Neden ve 5. Aktarma
  for (const x of ['Başta haklıydın, sonrasında değil.', 'Kurt bitki yemez, ama bitkiyi yiyenleri avlar.', 'Enerji yok olmadı, ama kurtta da toplanmadı.']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('Büyüme, bitki orta düzeydeyken en hızlıdır.', 'matematiksel model')
  await foto('9-neden')
  await devam.click()
  await sec(/^10 000'den fazla/)
  await gorunur('Kurtsuz ormandaki grafiği hatırla.', 'aktarma 1')
  await sec(/^100'den az/)
  await sec(/^Kurtlar çok güçlü/)
  await gorunur('kurdun üzerinde parazitler yaşar', 'aktarma 2')
  await foto('10-aktarma')
  await sec(/^Kurtlardan sonraki basamağa/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')
  await s.getByRole('link', { name: /^2\. Kim kime/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: orman çizilir, yıllar çizim döngüsüyle ilerler */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'B8 3B')
  const adres = s.url().split('?')[0]
  await s.goto(`${adres}?gorev=3`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 90000 })
  await a.sec(/^Önce yukarı/)
  await a.dugme('Kurtları çıkar').click({ timeout: 60000 })
  await a.dugme('10 yıl ilerlet').click({ timeout: 60000 })
  await a.gosterge('Yıl', '10', 180000)
  await a.gosterge('Kurt', '0', 60000)
  await a.satir('5. yıl', ['2410', '%56'], 'görev 3')
}
