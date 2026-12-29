// K6'nın tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- k6
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/9/kimya/k6'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'K6')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup } = a
  const secim = (g, ad) => grup(g).getByRole('button', { name: ad }).click()
  const kaynat = async (guc, derece) => {
    await secim('Ocağın gücü', `${guc} W`)
    await gorunur(`Termometre ${derece}`, 'kaynama', 30000)
  }

  // 1. Soru ve 2. tahmin
  await gorunur('buna dış basınç diyeceğiz', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('86,6', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  await sec(/^Yükselir/)
  bak(await devam.isDisabled(), `${etiket} K6: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Yaklaşık iki katına/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1: önce hipotez
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Bunu evde denemeyin', 'güvenlik uyarısı')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  bak(!(await dugme('Basınçölçeri oku').count()), `${etiket} K6: hipotezsiz ölçülüyor`)
  await sec(/^Üçü de/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  const oku = async (ad, deger) => {
    await dugme('Basınçölçeri oku').click({ timeout: 20000 })
    await satir(ad, [deger], 'görev 1')
  }
  const kart = async (x, y, z) => {
    for (const [ad, v] of [[/bağımsız değişken/, x], [/bağımlı değişken/, y], [/kontrol/, z]]) await s.getByLabel(ad).selectOption(v)
    await dugme('Kartı denetle').click()
  }
  await oku('Başlangıç', '3,2 kPa')
  await secim('Miktar', '100 mL')
  await oku('Miktar değişti', '3,2 kPa')
  await kart('buhar basıncı', 'buhar basıncı', 'sıcaklık ve sıvının cinsi')
  await gorunur('Kartı yeniden düşün.', 'yanlış değişken kartı')
  await kart('sıvının miktarı', 'buhar basıncı', 'sıcaklık ve sıvının cinsi')
  await gorunur('1 / 3 karşılaştırma tamam.', 'değişken kartı')
  await secim('Su banyosunun sıcaklığı', '50 °C')
  await gorunur('Adil karşılaştırma değil.', 'iki şey birden değişti')
  await kapali('Basınçölçeri oku', 'adil olmayan deneme tabloya giriyor')
  await secim('Miktar', '50 mL')
  await oku('Sıcaklık değişti', '12,4 kPa')
  await kart('sıcaklık', 'buhar basıncı', 'sıvının miktarı ve cinsi')
  await gorunur('2 / 3 karşılaştırma tamam.', 'değişken kartı')
  await secim('Su banyosunun sıcaklığı', '25 °C')
  await secim('Sıvı', 'Etanol')
  await gorunur('C₂H₅OH(s) → C₂H₅OH(g)', 'etanol denklemi')
  await oku('Cins değişti', '7,9 kPa')
  await yok('Verin bunu', 'hipotez geri bildirimi erken')
  await foto('3-gorev1')
  await kart('sıvının cinsi', 'buhar basıncı', 'sıvının miktarı ve sıcaklık')
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await secim('Su banyosunun sıcaklığı', '50 °C')
  await oku('İsteğe bağlı', '29,5 kPa')
  await a.tabloTasmasi()
  await sec(/^Sıcaklık ve sıvının cinsi/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 2
  await a.gosterge('Kaynama', 'yok')
  await yok('Bu olaya kaynama denir', 'kaynama erken anlatılıyor')
  await kaynat(1000, '100,0 °C')
  await satir('60 °C', ['19,9 kPa', 'Kaynama yok'], 'görev 2')
  await satir('90 °C', ['70,2 kPa'], 'görev 2')
  await satir('100 °C', ['101,3 kPa', 'kaynıyor'], 'görev 2')
  await satir('1000 W', ['5 dk 35 sn', '100,0 °C', '27 g'], 'görev 2')
  await gorunur('Bu olaya kaynama denir', 'kaynama')
  await yok('Fazladan verilen enerji ne yaptı?', 'görev 2 sorusu erken açılıyor')
  await kaynat(2000, '100,0 °C')
  await satir('2000 W', ['2 dk 47 sn', '100,0 °C', '53 g'], 'görev 2')
  await foto('4-gorev2')
  await bitir(/^Suyu ısıttı/, 'Termometrenin ölçeği 150 °C', /^Daha çok su molekülünü/)
  await gorunur('Kabarcıkların içinde su buharı vardır.', 'denklemin açıklaması')
  await sonraki()

  // Görev 3
  bak(!(await grup('Yükseklik').count()), `${etiket} K6: hipotezsiz dağa çıkılıyor`)
  await sec(/^Değişmez; su/)
  await satir('0 m', ['101,3 kPa', '100,0 °C', 'Koyu'], 'görev 3, hazır satır')
  await kapali('Çayı 5 dakika demle', 'su kaynamadan çay demleniyor')
  await secim('Yükseklik', /^2000 m/)
  await a.gosterge('Dış basınç', '79,5 kPa')
  await a.gosterge('Su sıcaklığı', '20,0 °C')
  await kaynat(2000, '93,3 °C')
  await dugme('Çayı 5 dakika demle').click()
  await gorunur('Çay hazır: biraz açık.', 'çay', 30000)
  await satir('2000 m', ['79,5 kPa', '93,3 °C', 'Biraz açık'], 'görev 3')
  await yok('neden?', 'görev 3 geri bildirimi erken')
  await secim('Yükseklik', /^4000 m/)
  await kaynat(2000, '86,6 °C')
  await satir('4000 m', ['61,6 kPa', '86,6 °C'], 'görev 3')
  await dugme('Çayı 5 dakika demle').click()
  await gorunur('Çay hazır: daha açık.', 'çay', 30000)
  bak(await s.getByRole('img', { name: /4000 m: 61,6 kPa/ }).count(), `${etiket} K6: grafikte 4000 m çizgisi yok`)
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await foto('5-gorev3')
  await sec(/^Düşer; dış basınç/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 4
  await a.gosterge('Su sıcaklığı', '60,0 °C')
  await dugme('Havayı çek').click()
  await satir('v60', ['19,9 kPa', '60 °C'], 'görev 4')
  await secim('Düzenek', /20 °C'taki su/)
  await a.gosterge('İçerideki basınç', '101,3 kPa')
  await dugme('Havayı çek').click()
  await satir('v20', ['2,3 kPa', '20 °C'], 'görev 4')
  await foto('6-gorev4-vakum')
  await yok('Bu olay için hangisi doğru?', 'görev 4 sorusu erken açılıyor')
  await secim('Düzenek', /^Düdüklü/)
  await dugme('Düdüklüyü çalıştır').click()
  await satir('duduklu', ['181 kPa', '117 °C'], 'görev 4')
  await foto('7-gorev4')
  await bitir(/^Basınç düşünce su 100/, 'Termometreye bak.', /^Gerçekten kaynıyor/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('v60', ['19,9 kPa'], 'yenileme sonrası')
  await sonraki()

  // Görev 5
  await dugme('1. kartı aç').click()
  bak(!(await dugme('Sırayı denetle').count()), `${etiket} K6: ikinci kart açılmadan sıralanıyor`)
  await dugme('2. kartı aç').click()
  await satir('1/H₂O', ['18 g/mol', '100 °C'], '1. kart')
  await gorunur('hidrojen bağı', 'tanecik görünümü')
  await dugme('Sırayı denetle').click()
  await gorunur('Sırayı yeniden düşün.', 'yanlış sıra')
  await a.sirala([0, 1, 2, 3, 4, 5])
  await dugme('Sırayı denetle').click()
  bak(!(await s.getByRole('button', { name: /^3\. kartı aç/ }).count()), `${etiket} K6: 3. kart yanıttan önce açık`)
  await foto('8-gorev5')
  await bitir(/^Kaynarken H₂O'nun içindeki/, 'Kabarcıktaki moleküller hâlâ H₂O.', /^H₂O molekülleri arasında/)
  await s.getByRole('button', { name: /^3\. kartı aç/ }).click()
  await satir('3/HF', ['20 g/mol', '2', '20 °C'], '3. kart')
  await gorunur('Üçünde de hidrojen bağı var', '3. kartın notu')
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  await a.tabloTasmasi()
  // Biten görev yeniden açılınca düzenek baştan kurulur, ölçümler silinmez
  await s.getByRole('button', { name: /Kıyıda çay suyu/ }).first().click()
  await a.gosterge('Su sıcaklığı', '20,0 °C')
  await satir('1000 W', ['27 g'], 'yeniden açılan görev 2')
  await devam.click()

  // 4. Neden ve 5. Aktarma
  for (const x of ['100 °C yalnızca bir durumda çıktı.', 'Isı arttı, sıcaklık artmadı.', 'Miktar iki katına çıktı, basınç değişmedi.']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  bak(!(await s.getByText('Matematiksel modeli göster').count()), `${etiket} K6: matematiksel model görünüyor`)
  await foto('9-neden')
  await devam.click()
  await sec(/^Ateşi sonuna/)
  await gorunur("Görev 2'yi hatırla.", 'aktarma 1')
  await sec(/^Düdüklü tencere/)
  await sec(/^Etanol el sıcaklığında/)
  await gorunur('Bu olay kaynama değil, buharlaşma.', 'aktarma 2')
  await foto('10-aktarma')
  await sec(/^Etanol molekülleri arasındaki çekim/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')

  await s.getByRole('link', { name: /^3\. Dağa çık/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await gorunur('Hipotezini seç.', 'doğrudan açılan görev')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: dört düzenek de kurulur, dağda su kaynar */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'K6 3B')
  const adres = s.url().split('?')[0]
  await s.goto(`${adres}?gorev=4`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await a.dugme('Havayı çek').click({ timeout: 60000 })
  await a.gosterge('Kaynama', 'var', 120000)
  await a.grup('Düzenek').getByRole('button', { name: /^Düdüklü/ }).click()
  await a.gosterge('İçerideki basınç', '101,3 kPa', 60000)
  await s.goto(`${adres}?gorev=3`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await s.getByRole('radio').first().click()
  await a.grup('Yükseklik').getByRole('button', { name: /^4000 m/ }).click()
  await a.grup('Ocağın gücü').getByRole('button', { name: '2000 W' }).click()
  await a.gosterge('Su sıcaklığı', '86,6 °C', 180000)
}
