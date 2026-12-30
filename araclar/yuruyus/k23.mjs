// K23'ün tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- k23
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/12/kimya/k23'
const B = '\u00A0'

/** Bir öğrenci gibi baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'K23')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup, gosterge } = a
  const secim = (g, ad) => grup(g).getByRole('button', { name: ad }).click()
  const bas = (ad) => dugme(ad).click({ timeout: 20000 })

  // 1. Soru ve 2. tahmin
  await gorunur('iki ayrı çözeltiye daldırılır', 'ön bilgi')
  await sec(/^Katılıyorum/)
  await gorunur('Bunu sınayalım.', 'soru karşılığı')
  await yok('5,0 mA', 'sonuç baştan söyleniyor')
  await foto('1-soru')
  await devam.click()
  await sec(/^Artar/)
  bak(await devam.isDisabled(), `${etiket} K23: ikinci tahmin yapılmadan deneye geçiliyor`)
  await sec(/^Gümüş; bakır her zaman/)
  await foto('2-tahmin')
  await devam.click()

  // 3. Deney. Görev 1
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Bunu evde denemeyin', 'güvenlik uyarısı')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  for (const [ad, l] of [
    ['Çinko, CuSO₄', ['kırmızımsı kahverengi', 'Zn(k) + Cu²⁺(suda) → Zn²⁺(suda) + Cu(k)']],
    ['Bakır, ZnSO₄', ['Değişim yok']],
    ['Bakır, AgNO₃', ['gri gümüş kristalleri', 'Cu(k) + 2Ag⁺(suda) → Cu²⁺(suda) + 2Ag(k)']],
    ['Gümüş, CuSO₄', ['Değişim yok']],
  ]) {
    await secim('Levha ve çözelti', ad)
    await bas('Levhayı daldır')
    await satir(ad, l, 'görev 1')
  }
  await gorunur('Kendiliğinden ilerleyen tepkimeye', 'istemli tepkime')
  await a.tabloTasmasi()
  await foto('3-gorev1')
  await bitir(/^Çinko paslandı/, 'Rengi ve çözeltiyi birlikte düşün.', /^Çözeltideki Cu²⁺ iyonları/)
  await sonraki()

  // Görev 2: çinko sağa konur; uçlar ters kalır
  await kapali('Telleri voltmetreye bağla', 'levha konmadan tel bağlanıyor')
  await secim('Sol kap, çözelti', 'CuSO₄')
  await secim('Sol kap, levha', 'Çinko')
  await gorunur('Her metal kendi iyonunun çözeltisine konur', 'yanlış çözelti')
  await secim('Sol kap, levha', 'Bakır')
  await secim('Sağ kap, çözelti', 'ZnSO₄')
  await secim('Sağ kap, levha', 'Çinko')
  await bas('Telleri voltmetreye bağla')
  await gosterge('Voltmetre', `0,00${B}V`)
  await bas('Köprüyü tak')
  await gosterge('Voltmetre', `−1,10${B}V`)
  bak(!(await dugme('Etiketleri denetle').count()), `${etiket} K23: eksi değerle ölçüm tamamlanıyor`)
  await bas('Uçları değiştir')
  await gosterge('Voltmetre', `1,10${B}V`)
  await gorunur('Zn(k) → Zn²⁺(suda) + 2e⁻', 'anot tepkimesi')
  const etiketle = async (l) => {
    for (const [yer, ad] of l) await s.getByLabel(new RegExp(`^${yer}`)).selectOption(ad)
    await bas('Etiketleri denetle')
  }
  await etiketle([['Çinko levha(?! ile)', 'Katot'], ['Bakır levha(?! ile)', 'Anot'], ['Çinko levha ile', 'Yarı hücre'], ['Bakır levha ile', 'Yarı hücre'], ['KNO₃ dolu', 'Tuz köprüsü']])
  await gorunur('Adı renk veya yer belirlemez.', 'yanlış etiket')
  await foto('4-gorev2-etiket')
  await etiketle([['Çinko levha(?! ile)', 'Anot'], ['Bakır levha(?! ile)', 'Katot']])
  await satir('Elektrotun adı', ['Anot', 'Katot'], 'görev 2')
  await a.tabloTasmasi()
  await bitir(/^Belirli bir yön yoktur/, 'İki metalde de elektron var, ama eğilimleri farklı.', /^Çinkodan bakıra/)
  await sonraki()

  // Görev 3: hipotezden sonra
  await gosterge('Ampermetre', `5,0${B}mA`)
  bak(!(await dugme('Köprüyü çıkar').count()), `${etiket} K23: hipotezsiz ölçülüyor`)
  await sec(/^Elektronları bakır kabından/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  await satir('KNO₃ çözeltisi', ['K⁺ bakır kabına'], 'görev 3')
  await bas('Köprüyü çıkar')
  await gosterge('Ampermetre', `0,0${B}mA`)
  await satir('Köprü yok', [`0,0${B}mA`], 'görev 3')
  await bas('Şekerli su köprüsünü tak')
  await satir('Şekerli su', [`0,0${B}mA`], 'görev 3')
  await bas('KNO₃ köprüsünü tak')
  await gosterge('Ampermetre', `5,0${B}mA`)
  await gorunur('Köprüden geçen elektron sayacı 0', 'hipotez geri bildirimi')
  await a.tabloTasmasi()
  await foto('5-gorev3')
  await sec(/^İyonlarıyla iki kabın yükünü/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 4
  await satir('Çinko - bakır', ['Zn', 'Cu', '1,10'], 'hazır satır')
  const ad = { Zn: 'Çinko', Fe: 'Demir', Cu: 'Bakır', Ag: 'Gümüş' }
  const kur = async (sol, sag) => {
    // Yan yana aynı metal olamaz: gerekirse önce karşı kaba başka metal konur
    const dolu = await grup('Sol yarı hücre').getByRole('button', { name: ad[sol] }).isDisabled()
    if (dolu) await bas('Kapların yerini değiştir')
    if (await grup('Sağ yarı hücre').getByRole('button', { name: ad[sag] }).isDisabled()) {
      const bos = Object.values(ad).find((x) => x !== ad[sol] && x !== ad[sag])
      await secim('Sol yarı hücre', bos).catch(() => {})
    }
    await secim('Sol yarı hücre', ad[sol])
    await secim('Sağ yarı hücre', ad[sag])
  }
  for (const [x, y, v, tersten] of [['Zn', 'Fe', '0,32'], ['Zn', 'Ag', '1,56'], ['Fe', 'Ag', '1,24'], ['Fe', 'Cu', '0,78'], ['Cu', 'Ag', '0,46', true]]) {
    await kur(...(tersten ? [y, x] : [x, y]))
    await gosterge('Voltmetre', `${tersten ? '−' : ''}${v}${B}V`)
    if (tersten) {
      await bas('Uçları değiştir')
      await gosterge('Voltmetre', `${v}${B}V`)
    }
    await gorunur('Anodu bulunca yarı tepkimeler burada görünür.', 'anot baştan söyleniyor')
    if (tersten) {
      await secim('Bu pilde anot hangisi?', ad[y])
      await gorunur('Voltmetreye yeniden bak.', 'yanlış anot')
    }
    await secim('Bu pilde anot hangisi?', ad[x])
    await satir(`${ad[x]} - ${ad[y].toLocaleLowerCase('tr')}`, [x, y, v], 'görev 4')
  }
  await gorunur('Cu(k) + 2Ag⁺(suda) → Cu²⁺(suda) + 2Ag(k)', 'bakır - gümüş tepkimesi')
  await s.getByText('Standart hidrojen yarı hücresi', { exact: true }).click()
  await gorunur('inert elektrot', 'hidrojen kartı')
  await bas('Sırayı denetle')
  await gorunur('Pillerine bak.', 'yanlış sıra')
  await a.sirala([0, 1, 2, 3])
  await bas('Sırayı denetle')
  await a.tabloTasmasi()
  await foto('6-gorev4')
  await bitir(/^Metalin kendisi/, 'Bakır - gümüş piline bak.', /^İkisinden standart indirgenme/)
  // Yenileyince kaldığı yerden sürer
  await s.reload()
  await satir('Bakır - gümüş', ['0,46'], 'yenileme sonrası')
  await sonraki()

  // Görev 5
  await satir('0 saat', ['1,0', '1,10'], 'görev 5')
  await bas('Dirence bağla ve zamanı hızlandır')
  await satir('536 saat', ['1,5', '0,5', '3,27', '3,18', '1,09'], 'görev 5')
  await bas('Zamanı ilerlet')
  await satir('965 saat', ['1,9', '0,1', '5,88', '5,72', '1,06'], 'görev 5')
  await yok('Bu pil neden bitti?', 'görev 5 sorusu erken açılıyor')
  await bas('Zamanı ilerlet')
  await satir('1072 saat', ['2,0', 'Tükendi', '6,54', '6,36', 'Hızla sıfıra iner'], 'görev 5')
  await gosterge('Akım', `0,0${B}mA`)
  await a.tabloTasmasi()
  await foto('7-gorev5')
  await s.getByText('Derişimi değiştir (isteğe bağlı)').click()
  await secim('Yeni pilin derişimleri', /0,010.*1,0/)
  await gosterge('Pil gerilimi', `1,16${B}V`)
  await secim('Yeni pilin derişimleri', /1,0.*0,010/)
  await gosterge('Pil gerilimi', `1,04${B}V`)
  await bitir(/^İçindeki elektronlar/, 'Elektronlar yok olmadı.', /^Tepkimeye giren Cu²⁺/)
  await gorunur('5 / 5 tamamlandı', 'görev sayısı')
  // Biten görev yeniden açılınca düzenek baştan kurulur, ölçümler silinmez
  await s.getByRole('button', { name: /Köprüyü çıkar/ }).first().click()
  await gosterge('Tuz köprüsü', 'KNO₃')
  await satir('Şekerli su', [`0,0${B}mA`], 'yeniden açılan görev 3')
  await devam.click()

  // 4. Neden ve 5. Aktarma
  for (const x of ['Devre tamamlanmalı, ama köprüde elektronla değil.', 'Artan, bakır levhaydı.', 'gümüşün yanında anot oldu']) await gorunur(x, 'kişiye özel geri bildirim')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('Nernst eşitliği', 'matematiksel model')
  await foto('8-neden')
  await devam.click()
  await sec(/^Elektronlar kuru macundan/)
  await gorunur('Macunun görevi elektron taşımak değildi.', 'aktarma 1')
  await sec(/^İyonlar kuru macunda/)
  await sec(/^İkisi de eksi/)
  await gorunur('Önemli olan işaret değil, fark.', 'aktarma 2')
  await foto('9-aktarma')
  await sec(/^Demir anottur/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')

  await s.getByRole('link', { name: /^4\. Eşini değiştir/ }).click()
  await gorunur('Öğretmen görünümü.', 'öğretmen görünümü')
  await gorunur('İki farklı yarı hücre seç.', 'doğrudan açılan görev')
  await s.getByRole('link', { name: 'Öğrenci görünümüne dön' }).click()
  await gorunur('Beş adımı da tamamladın.', 'öğrencinin ilerlemesi')
}

export const sahneyeGit = deneyeGec

/** 3B açıkken: levha dalar, pil kurulur, köprü çıkar */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'K23 3B')
  const adres = s.url().split('?')[0]
  await a.dugme('Levhayı daldır').click({ timeout: 60000 })
  await a.gorunur('Levhada kırmızımsı kahverengi katı', '3B levha', 90000)
  await s.goto(`${adres}?gorev=2`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  for (const [g, d] of [['Sol kap, çözelti', 'ZnSO₄'], ['Sol kap, levha', 'Çinko'], ['Sağ kap, çözelti', 'CuSO₄'], ['Sağ kap, levha', 'Bakır']]) await a.grup(g).getByRole('button', { name: d }).click({ timeout: 60000 })
  await a.dugme('Telleri voltmetreye bağla').click({ timeout: 60000 })
  await a.dugme('Köprüyü tak').click({ timeout: 60000 })
  await a.gosterge('Voltmetre', '1,10\u00A0V', 90000)
  await s.goto(`${adres}?gorev=5`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await a.dugme('Dirence bağla ve zamanı hızlandır').click({ timeout: 60000 })
  await a.gosterge('Süre', '536 saat', 120000)
}
