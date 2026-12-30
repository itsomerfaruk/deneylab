// B26'nın tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- b26
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/12/biyoloji/b26'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'B26')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup } = a
  const bas = (ad) => dugme(ad).click({ timeout: 20000 })
  const secim = (g, ad) => grup(g).getByRole('button', { name: ad }).click({ timeout: 20000 })
  const M = '1 000 000'

  // 1. Soru ve 2. tahminler
  await gorunur('mutasyon', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await foto('1-soru')
  await devam.click()
  await sec(/^Hiç bakteri kalmaz/)
  bak(await devam.isDisabled(), `${etiket} B26: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Virüsler de ölür/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Antibiyotik yalnızca hekim yazınca', 'güvenlik')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  await kapali('Antibiyotik ver', 'genler okunmadan antibiyotik veriliyor')
  for (const x of ['A', 'B', 'C', 'D', 'E']) {
    await secim("DNA'sına bakılan bakteri", x)
    await a.gosterge('Direnç geni', x === 'C' ? 'var' : 'yok')
    await satir(x, [x === 'C' ? 'Var' : 'Yok'], 'görev 1')
  }
  await bas('Antibiyotik ver')
  await satir('A', ['Öldü'], 'görev 1')
  await satir('C', ['Yaşadı ve bölündü'], 'görev 1')
  await yok('C bakterisi neden hayatta kaldı?', 'görev 1 sorusu erken açılıyor')
  await secim("Sağ kalan bakterinin DNA'sı", 'C')
  await satir('C', ['Var; değişmedi'], 'görev 1')
  await gorunur('varyasyon', 'varyasyon notu')
  await a.tabloTasmasi()
  await foto('3-gorev1')
  await bitir(/^Ötekilerden daha büyük/, 'Boylarını ölç.', /^Direnç geni zaten/)
  await sonraki()

  // Görev 2: hipotezden sonra
  bak(!(await dugme(/^Kopya 1/).count()), `${etiket} B26: hipotezsiz deneye başlanıyor`)
  await sec(/^Her kapta başka yerlerde/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  for (const k of [1, 2, 3]) {
    await bas(new RegExp(`^Kopya ${k}'(i|yi|ü) yap$`))
    const kutu = s.getByLabel(`Kopya ${k}: büyüyen kolonilerin numaraları`)
    await kutu.waitFor({ timeout: 20000 })
    if (k === 1) {
      await kutu.fill('17, 42')
      await bas('Yaz')
      await gorunur('Kaba yeniden bak.', 'eksik numara')
      await yok('Lederberg', 'not erken açılıyor')
    }
    await kutu.fill('42 17 88')
    await bas('Yaz')
    await satir(`Kopya ${k}`, ['Var', '3', '17, 42, 88'], 'görev 2')
  }
  await foto('4-gorev2-kopya')
  for (const n of [5, 17, 42, 88]) {
    await s.getByLabel('Ana kapta geni okunacak koloninin numarası').fill(String(n))
    await bas('Denetle')
    await a.gosterge('Direnç geni', `${n}: ${n === 5 ? 'yok' : 'var'}`)
  }
  await gorunur('Joshua ve Esther Lederberg', 'tarih notu')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await a.tabloTasmasi()
  await foto('4-gorev2')
  await sec(/^Üç kapta da aynı yerlerde/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 3
  await kapali('5 nesil ilerlet', 'antibiyotik verilmeden ilerliyor')
  await bas('Birinci kaba antibiyotik ver')
  for (const n of [5, 10, 15, 20]) {
    await bas('5 nesil ilerlet')
    await a.gosterge('Nesil', String(n))
  }
  for (const [n, l] of [[0, [M, '999 990', '%0,001']], [2, ['10 040', '10 000', '40', '%0,4']], [4, ['260', '100', '160', '%62']], [6, ['641', '%99,8']], [10, ['10 240', '%100']], [17, [M, '%100']], [20, [M]]]) await satir(`var ${n}`, l, 'görev 3')
  await satir('yok 20', [M, '999 990', '%0,001'], 'görev 3')
  await a.gosterge('Dirençli oranı', '%100')
  await grup('Bakılan kap').getByRole('button', { name: 'Antibiyotiksiz' }).click()
  await a.gosterge('Dirençli oranı', '%0,001')
  await a.tabloTasmasi()
  await foto('5-gorev3')
  await bitir(/^Duyarlı bakteriler zamanla/, 'Duyarlı sütununa bak.', /^Duyarlılar öldüğü/)
  await sonraki()

  // Görev 4
  await satir('İlk kez verildi (Görev 3)', ['%0,001', '260'], 'görev 4')
  await kapali('Aynı antibiyotiği yeniden ver', 'beklemeden yeniden veriliyor')
  await bas('Antibiyotiği kaldır')
  for (const n of [5, 10, 15, 20]) {
    await bas('5 nesil ilerlet')
    await a.gosterge('Nesil', String(n))
  }
  await satir('20 nesil antibiyotiksiz bekletildi', ['%100', M], 'görev 4')
  await yok('ikinci kez neden işe yaramadı?', 'görev 4 sorusu erken açılıyor')
  await bas('Aynı antibiyotiği yeniden ver')
  await bas('5 nesil ilerlet')
  await satir('Aynı antibiyotik yeniden verildi', ['%100', M], 'görev 4')
  await a.tabloTasmasi()
  await foto('6-gorev4')
  await bitir(/^Bakteriler ilk karşılaşmayı/, 'İlk karşılaşan bakterilerin çoğu öldü.', /^Topluluğun tamamı/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('Aynı antibiyotik yeniden verildi', ['%100'], 'yenileme sonrası')
  await sonraki()

  // Görev 5
  await bas('Birinci modele antibiyotik ver')
  await bas('1 gün ilerlet')
  await a.gosterge('Gün', '1')
  await bas('8. güne kadar izle')
  for (const [g, l] of [[0, ['100 birim', '%0,001']], [2, ['1000 birim', '%62']], [5, ['100 birim', '%100']], [8, ['1 birim', '%100']]]) await satir(`${g}. gün`, l, 'görev 5')
  await gorunur('oranlar da bu kadar keskin değişmeyebilir', 'model notu')
  await a.tabloTasmasi()
  await foto('7-gorev5')
  await bitir(/^Yalnızca boşuna/, 'Oran sütunlarını karşılaştır.', /^Virüse etki etmediği/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  await devam.click()

  // 4. Neden ve 5. Aktarma
  for (const x of ['İzlediğin hiçbir bakteri değişmedi.', 'Başlangıçta sayı gerçekten çok düştü.', 'Virüs sayısı iki durumda da aynı gitti.']) await gorunur(x, 'kişiye özel geri bildirim')
  await gorunur('nesiller boyunca doğal seçilimle yaygınlaşır', 'kavram kartı')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Ek bilgi: Direnç başka nasıl yayılır?').click()
  await gorunur('plazmit', 'ek bilgi')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('160 ÷ 260', 'matematiksel model')
  await foto('8-neden')
  await devam.click()
  await sec(/^İlacın formülü/)
  await gorunur('Komşu tarlaya bak.', 'aktarma 1')
  await sec(/^Baştan beri dirençli/)
  await sec(/^Hayatta kalmak zorunda/)
  await gorunur('Gereksinim, gen oluşturmaz.', 'aktarma 2')
  await foto('9-aktarma')
  await sec(/^Hepsi ölür/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')
  await s.getByRole('link', { name: /^2\. Önce mi/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: kopya kaplar ve iki kap da çizilir, nesiller çizim döngüsüyle ilerler */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'B26 3B')
  const adres = s.url().split('?')[0]
  await s.goto(`${adres}?gorev=2`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 90000 })
  await a.sec(/^Üç kapta da/)
  await a.dugme("Kopya 1'i yap").click({ timeout: 60000 })
  await a.gosterge('Yapılan kopya', '1', 180000)
  await s.goto(`${adres}?gorev=3`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 90000 })
  await a.dugme('Birinci kaba antibiyotik ver').click({ timeout: 60000 })
  await a.dugme('5 nesil ilerlet').click({ timeout: 60000 })
  await a.gosterge('Nesil', '5', 180000)
  await a.satir('var 4', ['260', '%62'], 'görev 3')
}
