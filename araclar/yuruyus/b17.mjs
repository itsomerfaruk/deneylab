// B17'nin tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- b17
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/11/biyoloji/b17'

const DURAK = ['Akciğer atardamarı', 'Akciğer kılcal damarları', 'Akciğer toplardamarları', 'Sol kulakçık', 'Sol karıncık', 'Aort ve öteki atardamarlar', 'Vücudun kılcal damarları', 'Ana toplardamarlar', 'Sağ kulakçık', 'Sağ karıncık']

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'B17')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup } = a
  const bas = (ad) => dugme(ad).click({ timeout: 20000 })
  const secim = (g, ad) => grup(g).getByRole('button', { name: ad }).click()

  // 1. Soru ve 2. tahminler
  await gorunur('karşıdan baktığında onun sağı senin solunda', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('%75', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  await sec(/^Mavi; bu damardaki/)
  bak(await devam.isDisabled(), `${etiket} B17: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Hızlanır/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1: modelini öner, izle, düzelt
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  await gorunur('Kendi nabzını veya kan basıncını', 'sağlık notu')
  bak(!(await dugme('Kanı geri it').count()), `${etiket} B17: model önerilmeden kapakçık deneniyor`)
  await foto('3-gorev1-oneri')
  await a.sirala([1, 0, 2, 3, 4, 5, 6, 7, 8])
  await bas('Modelimi öner')
  await kapali('Kanı geri it', 'kapakçık seçilmeden kan geri itiliyor')
  bak(!(await dugme('Sırayı denetle').count()), `${etiket} B17: yol izlenmeden model denetleniyor`)
  // Yakınlaşma düğmesi ile görevdeki düğme aynı adı taşır
  await dugme('Kalbe gir').last().click()
  for (const [i, d] of DURAK.entries()) {
    await bas('Sonraki durağa git')
    await gorunur(`${i + 1} / 10 durak izlendi`, 'izlenen durak')
    await a.gosterge('Alyuvarın yeri', d)
  }
  await gorunur('Kan yeniden başladığı yerde.', 'yolun sonu')
  await yok('vücudun öteki organlarına nasıl ulaşır?', 'görev 1 sorusu erken açılıyor')
  await bas('Sırayı denetle')
  await gorunur('İşaretli kartta yol kopuyor.', 'yanlış sıra')
  bak((await s.getByLabel('yol burada kopuyor').count()) === 1, `${etiket} B17: yolun koptuğu kart işaretlenmiyor`)
  await foto('4-gorev1-yanlis')
  await a.sirala([0, 1, 2, 3, 4, 5, 6, 7, 8])
  await bas('Sırayı denetle')
  await secim('Bir kapakçık seç', /^Aortun girişindeki/)
  await bas('Kanı geri it')
  await gorunur('Kan geri dönemedi.', 'kapakçık')
  await s.getByText('İsteğe bağlı: Kapakçık ne zaman açılır?').click()
  await satir('Kan aorta geçiyor', ['120 mmHg', 'Kapalı', 'Açık'], 'kapakçık kartı')
  await a.tabloTasmasi()
  await foto('5-gorev1')
  await bitir(/^Yarısı akciğere/, 'Sağ karıncığın çıkışına bak.', /^Akciğere gider, kalbe döner/)
  await sonraki()

  // Görev 2: hipotezden sonra ölçüm
  bak(!(await grup('Algılayıcının takıldığı damar').count()), `${etiket} B17: hipotezsiz ölçülüyor`)
  await sec(/^Oksijence zengin/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  for (const [ad, yon, oran, renk] of [['Aort', 'Evet', '98', 'Parlak'], ['Kol atardamarı', 'Evet', '98', 'Parlak'], ['Ana toplardamarlar', 'Hayır', '75', 'Koyu'], ['Akciğer atardamarı', 'Evet', '75', 'Koyu'], ['Akciğer toplardamarı', 'Hayır', '98', 'Parlak']]) {
    await secim('Algılayıcının takıldığı damar', new RegExp(`^${ad}`))
    await a.gosterge('Oksijen doygunluğu', `%${oran}`)
    if (ad === 'Ana toplardamarlar') {
      await bas('Evet, kaydet')
      await gorunur('Akan alyuvarları izle.', 'yanlış yön')
    }
    await bas(`${yon}, kaydet`)
    await satir(ad, [yon, `%${oran}`, `${renk} kırmızı`], 'görev 2')
  }
  await gorunur('koyu kırmızıdır', 'rengin açıklaması')
  await bas('Şema renkleri')
  await bas('Kanın gerçek rengi')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await a.tabloTasmasi()
  await foto('6-gorev2')
  await sec(/^Kanı kalpten uzaklaştırması/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 3
  await kapali('Duvarına yaklaş', 'algılayıcı takılmadan duvara yaklaşılıyor')
  for (const [ad, l] of [['Aort', ['100 mmHg', '2,5 cm²', '387 mm/s']], ['Atardamarcıklar', ['40 cm²', '24 mm/s']], ['Kılcal damarlar', ['2500 cm²', '0,39 mm/s']], ['Toplardamarcıklar', ['250 cm²', '3,9 mm/s']], ['Ana toplardamarlar', ['8 cm²', '121 mm/s']]]) {
    await secim('Algılayıcının yeri', new RegExp(`^${ad}`))
    await satir(ad, l, 'görev 3')
    if (ad === 'Aort' || ad === 'Kılcal damarlar') await bas('Duvarına yaklaş')
  }
  await satir('Aort', ['Kalın ve esnek'], 'duvar')
  await satir('Kılcal damarlar', ['Tek sıra hücre'], 'duvar')
  await gorunur('yüksek basınca dayanacak kadar kalındır', 'duvar notu')
  await a.tabloTasmasi()
  await foto('7-gorev3')
  await bitir(/^Her kılcal damar çok dar/, 'Damarları tek tek değil, birlikte düşün.', /^Kılcal damarların toplam/)
  await sonraki()

  // Görev 4
  const net = async (yer, deger, yon) => {
    await secim('Kılcal damarın yeri', new RegExp(`^${yer}`))
    await s.getByLabel('Net basınç', { exact: true }).fill(deger)
    await bas('Denetle')
    if (yon) await secim('Sıvının yönü', yon)
  }
  await net('Atardamar ucu', '60')
  await gorunur('Yeniden hesapla.', 'yanlış net basınç')
  await net('Atardamar ucu', '10', 'İçeri')
  await gorunur('İşaretine bak.', 'yanlış yön')
  await secim('Sıvının yönü', 'Dışarı')
  await satir('Atardamar ucu', ['+10 mmHg', 'Dışarı'], 'görev 4')
  await net('Orta', '0', 'Net geçiş yok')
  bak(!(await dugme(/Lenf damarını kapat/).count()), `${etiket} B17: üç nokta bitmeden lenf kapatılıyor`)
  await net('Toplardamar ucu', '-7', 'İçeri')
  await satir('Toplardamar ucu', ['−7 mmHg', 'İçeri'], 'görev 4')
  await gorunur('günde yaklaşık 24 litre', 'günlük hesap')
  await bas('24 saat izle')
  await gorunur('24 saatte birikme olmadı.', 'açık lenf', 30000)
  await bas('Lenf damarını kapat')
  await bas('24 saat izle')
  await satir('24 saat', ['3,6 L'], 'biriken sıvı')
  await satir('12 saat', ['1,8 L'], 'biriken sıvı')
  await a.tabloTasmasi()
  await foto('8-gorev4')
  await bitir(/^Hücreler onu kullanıp/, 'Lenf damarını kapattığında ne olduğuna bak.', /^Lenf damarları toplar/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('24 saat', ['3,6 L'], 'yenileme sonrası')
  await sonraki()

  // Görev 5
  await a.gosterge('Kalp atış hızı', 'dakikada 80')
  for (const [ad, hiz, kan, kas] of [['Dinlenme', '80', '5,8 L', '1200 mL'], ['Hafif egzersiz', '100', '9,5 L', '4500 mL'], ['Ağır egzersiz', '175', '17,5 L', '12 500 mL']]) {
    await secim('Durum', new RegExp(`^${ad}`))
    await satir(ad, [`Dakikada ${hiz}`, kan], 'görev 5')
    await satir('İskelet kasları', [kas], 'organlar')
  }
  await satir('Toplam', ['17 500 mL'], 'organlar')
  await bas("Hızı 80'de tut")
  await satir('tutulan', ['8,0 L', '3,0 L', '%24'], 'tutulan hız')
  const ok = async (x, y) => {
    const b = s.getByRole('region', { name: 'Oklarını ekle' })
    await b.getByRole('button', { name: x, exact: true }).click()
    await b.getByRole('button', { name: y, exact: true }).click()
  }
  await ok('Hücreler', 'Lenf damarı')
  await gorunur('Bu ok, istenen üç oktan biri değil.', 'yanlış ok')
  await ok('Kılcal damarlar', 'Doku sıvısı')
  await ok('Doku sıvısı', 'Kılcal damarlar')
  await ok('Doku sıvısı', 'Lenf damarı')
  await bas('Bilimsel modeli göster')
  const cumle = async (...l) => {
    for (const [i, x] of l.entries()) await s.getByLabel(`${i + 1}. boşluk`).selectOption(x)
    await bas('Cümleyi denetle')
  }
  await cumle('kalbin büyüklüğünün', 'Madde alışverişi', 'bir dakikada pompalanan kan')
  await gorunur('Bu cümleyi hangi görevin tablosu destekliyor?', 'yanlış cümle')
  await yok('homeostaziyle nasıl ilişkilidir?', 'görev 5 sorusu erken açılıyor')
  await cumle('hücrelerin çevresindeki sıvının', 'Madde alışverişi', 'bir dakikada pompalanan kan')
  await a.tabloTasmasi()
  await foto('9-gorev5')
  await bitir(/^Bütün organlara giden kan aynı/, 'Beyin ve böbrek satırlarına bak.', /^Çalışan hücrelere/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  await devam.click()

  // 4. Neden ve 5. Aktarma
  for (const x of ['Ölçümün bunu desteklemedi.', 'Oksijen konusunda haklıydın, renkte değil.', 'Tek bir hortum olsaydı haklıydın.']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('80 × 72,5', 'matematiksel model')
  await foto('10-neden')
  await devam.click()
  await sec(/^Toplardamardır/)
  await gorunur('Kanın oksijence fakir olduğu doğru, adı yanlış.', 'aktarma 1')
  await sec(/^Atardamardır ve oksijence fakir/)
  await sec(/^Daha hızlı/)
  await gorunur('Tek bronşçuğu değil, hepsini birlikte düşün.', 'aktarma 2')
  await foto('11-aktarma')
  await sec(/^Yaklaşık 100 kat yavaş/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')

  await s.getByRole('link', { name: /^4\. Kılcal damarda alışveriş/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: kalbin kesiti, algılayıcının takılması ve kılcal damar düzeneği çizilir */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'B17 3B')
  const adres = s.url().split('?')[0]
  await a.dugme('Modelimi öner').click({ timeout: 60000 })
  await a.dugme('Kalbe gir').last().click({ timeout: 60000 })
  await a.dugme('Sonraki durağa git').click({ timeout: 90000 })
  await a.gosterge('Alyuvarın yeri', 'Akciğer atardamarı', 120000)
  await s.goto(`${adres}?gorev=2`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await a.sec(/^Oksijence zengin/)
  await a.grup('Algılayıcının takıldığı damar').getByRole('button', { name: /^Aort/ }).click({ timeout: 60000 })
  await a.gosterge('Oksijen doygunluğu', '%98', 120000)
  await s.goto(`${adres}?gorev=4`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await a.grup('Kılcal damarın yeri').getByRole('button', { name: /^Orta/ }).click({ timeout: 60000 })
}
