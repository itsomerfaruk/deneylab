// K4'ün tarayıcı denemesi. modul-testi.mjs çalıştırır: npm run test:modul -- k4
import { deneyeGec, yuruyusAraclari } from '../yuruyus-araclari.mjs'

export const yol = '/sinif/9/kimya/k4'
const on2 = (adres) => adres.split('?')[0].replace('/sinif/9/', '/sinif/12/')

const LEWIS = {
  'H₂O': { bag: [1, 1], tek: [['O atomu', 2]], satir: ['8', '2'] },
  'NH₃': { bag: [1, 1, 1], tek: [['N atomu', 1]], satir: ['8', '3', '1'] },
  'CH₄': { bag: [1, 1, 1, 1], tek: [], satir: ['8', '4', '0'] },
  'CO₂': { bag: [2, 2], tek: [['1. O atomu', 2], ['2. O atomu', 2]], satir: ['16', '4', '0'] },
  'CH₃Cl': { bag: [1, 1, 1, 1], tek: [['1. Cl atomu', 3]], satir: ['14', '4', '3', '0'] },
  HCl: { bag: [1], tek: [['1. Cl atomu', 3]], satir: ['8', '1', '3', 'Merkez atom yok'] },
}

/** Bir öğrenci gibi iki sınıfta da baştan sona yürür. 3B kapalıdır; hareketler hızlandırılmıştır. */
export async function yuru(s, o) {
  const { bak, etiket, foto } = o
  const a = yuruyusAraclari(s, o, 'K4')
  const { dugme, sec, devam, gorunur, yok, satir, kapali, bitir, sonraki, grup, gosterge } = a
  const secim = (g, ad) => grup(g).getByRole('button', { name: new RegExp(`^${ad}(?![₂₃₄])`) }).click()
  const bas = (ad) => dugme(ad).click({ timeout: 20000 })
  const cift = async (yer, ad, n) => {
    for (let i = 0; i < n; i++) {
      if (!i) await s.getByRole('button', { name: yer }).click()
      await bas(ad)
    }
  }
  const kur = async (m, eksik) => {
    const l = LEWIS[m]
    for (const [i, n] of l.bag.entries()) await cift(new RegExp(`ile ${i + 1}\\. `), 'Bağlayıcı çift', eksik ? 1 : n)
    for (const [ad, n] of l.tek) await cift(new RegExp(`^${ad}`), 'Ortaklanmamış çift', eksik ? n + 1 : n)
  }
  const olc = async (m, deger) => {
    await secim('Hücreye doldurulacak gaz', m)
    await gorunur('Önce elektrik alanını aç.', 'alan kapalı')
    await kapali('Kaydet', 'alan kapalıyken kaydediliyor')
    await gosterge('Sığaölçer', '100,00\u00A0pF')
    await bas('Elektrik alanını aç')
    await gosterge('Sığaölçer', `${deger[0]}\u00A0pF`)
    await bas('Kaydet')
    await satir(m, deger, 'ölçüm')
    await bas('Bağ oklarını topla')
  }
  const giris = async () => {
    await gorunur('polar kovalent bağ', 'ön bilgi')
    await sec(/^Katılıyorum/)
    await gorunur('Bunu sınayalım.', 'soru karşılığı')
    await yok('0,53', 'sonuç baştan söyleniyor')
    await devam.click()
    await sec(/^İkisininki de/)
    bak(await devam.isDisabled(), `${etiket} K4: ikinci tahmin yapılmadan deneye geçiliyor`)
    await sec(/^Hepsi aynı düzlemde/)
    await devam.click()
  }

  // --- 9. sınıf ---
  await giris()
  await gorunur('3B görüntüyü açamıyor', '3B açılmayan cihaz uyarısı')
  await gorunur('Bunu evde denemeyin', 'güvenlik uyarısı')
  await gorunur('Bu bir modeldir; renkler ve boyutlar temsilîdir', 'model uyarısı')
  await gorunur('çaydanlığın ağzındaki beyaz bulut', 'madde kartı')
  await gorunur('0 / 4 tamamlandı', '9. sınıfta dört görev')

  // Görev 1: önce eksik, sonra doğru yapı
  await bas('Denetle')
  await gorunur('Kullanılmayan elektron var.', 'boş yapı')
  await kapali('Bağlayıcı çift', 'yer seçilmeden çift konuyor')
  // Klavye: Enter çift koyar, Sil kaldırır
  const yer = s.getByRole('button', { name: /^O ile 1\. H/ })
  await yer.focus()
  await s.keyboard.press('Enter')
  await s.keyboard.press('Enter')
  bak(/: 1 bağlayıcı/.test(await yer.getAttribute('aria-label')), `${etiket} K4: Enter ile çift konmadı`)
  await s.keyboard.press('Delete')
  bak(/: 0 bağlayıcı/.test(await yer.getAttribute('aria-label')), `${etiket} K4: Sil tuşu çifti kaldırmadı`)
  await secim('Kurulacak molekül', 'CO₂')
  await kur('CO₂', true)
  await bas('Denetle')
  await gorunur('Bir atomun çevresi eksik.', 'eksik karbon')
  await foto('1-lewis')
  await secim('Kurulacak molekül', 'H₂O')
  for (const m of ['H₂O', 'CO₂', 'NH₃', 'CH₄']) {
    await secim('Kurulacak molekül', m)
    await kur(m)
    await bas('Denetle')
    await gorunur('Yapı doğru.', m)
    await satir(m, LEWIS[m].satir, 'görev 1')
  }
  await a.tabloTasmasi()
  await foto('2-gorev1')
  await bitir(/^Her atomun çevresinde 8/, 'Hidrojene bak.', /^Hidrojenin çevresinde 2/)
  await sonraki()

  // Görev 2: hipotezden sonra
  bak(!(await grup('Tezgâhtaki molekül').count()), `${etiket} K4: hipotezsiz ölçülüyor`)
  await sec(/^Aynıdır/)
  await gorunur('Hipotezin kaydedildi', 'hipotez')
  for (const [m, aci] of [['CO₂', '180°'], ['H₂O', '104,5°'], ['NH₃', '107°'], ['CH₄', '109,5°']]) {
    await secim('Tezgâhtaki molekül', m)
    await bas('Açıölçerle ölç')
    await bas('Ortaklanmamış çiftleri göster')
    await gosterge('Bağ açısı', aci)
    await satir(m, [aci], 'görev 2')
  }
  const model = s.getByRole('application')
  await model.focus()
  await s.keyboard.press('ArrowRight')
  await dugme('Sola döndür').click()
  await a.tabloTasmasi()
  await gorunur('Verin bunu desteklemiyor.', 'hipotez geri bildirimi')
  await foto('3-gorev2')
  await sec(/^Farklıdır; H₂O'da/)
  await gorunur('Verin hipotezini destekliyor.', 'doğru hipotez')
  await sonraki()

  // Görev 3
  await satir('N₂', ['0,00', '100,04', '0,04', 'Hayır', '0\u00A0D'], 'hazır satır')
  await gorunur('Yönelme çok büyütülmüştür.', 'yönelme uyarısı')
  await kapali('Elektrik alanını aç', 'boş hücrede alan açılıyor')
  await olc('CO₂', ['100,07', '0,89', '0,07', 'Hayır', '0\u00A0D'])
  await gorunur('Toplam sıfır', 'okların toplamı')
  await yok('Toplam sıfır değil', 'CO₂')
  await olc('CH₄', ['100,06', '0,35', 'Hayır'])
  await olc('NH₃', ['100,36', '0,84', 'Evet', '1,48'])
  await yok('molekülleri alanda yönelmedi. Neden?', 'görev 3 sorusu erken açılıyor')
  await olc('H₂O', ['100,53', '1,24', 'Evet', '1,86'])
  await gorunur('Toplam sıfır değil', 'okların toplamı')
  await bas('Levhaların kutuplarını değiştir')
  await gosterge('Sığaölçer', '100,53\u00A0pF')
  await gorunur("birimi debye'dir (D)", 'dipol momenti açıklaması')
  await a.tabloTasmasi()
  await foto('4-gorev3')
  await bitir(/^C=O bağları aslında/, 'Elektronegatiflik farkı sütununa bak.', /^İki bağ dipolü eşit/)
  await sonraki()

  // Görev 4 (9. sınıf)
  await sec(/^Yönelmez; dörtyüzlü/)
  for (const m of ['CH₃Cl', 'HCl']) {
    await secim('Kurulacak molekül', m)
    await kur(m)
    await bas('Denetle')
    await satir(m, LEWIS[m].satir, 'görev 4, Lewis')
  }
  // Yenileyince kurulan yapılar durur, hücre hazır gelir
  await s.reload()
  await olc('CH₃Cl', ['100,61', '0,61 ve 0,35', 'Evet', '1,87'])
  bak(!(await dugme('Ayırmayı denetle').count()), `${etiket} K4: ölçüm bitmeden kutular açılıyor`)
  await olc('HCl', ['100,23', '0,96', '1,09'])
  await a.tabloTasmasi()
  const kutuyaKoy = async (l) => {
    for (const [m, k] of l) await grup(m).getByRole('button', { name: k, exact: true }).click()
    await bas('Ayırmayı denetle')
  }
  await kutuyaKoy([['N₂', 'Apolar'], ['CO₂', 'Polar'], ['CH₄', 'Apolar'], ['NH₃', 'Polar'], ['H₂O', 'Polar'], ['CH₃Cl', 'Apolar'], ['HCl', 'Polar']])
  await gorunur('Ölçümüne bak.', 'yanlış kutu')
  await kapali('Ayırmayı denetle', 'yanlış kart kutuda kalıyor')
  await foto('5-gorev4-kutular')
  await kutuyaKoy([['CO₂', 'Apolar'], ['CH₃Cl', 'Polar']])
  const olcut = async (...l) => {
    for (const [i, x] of l.entries()) await s.getByLabel(`${i + 1}. boşluk`).selectOption(x)
    await bas('Ölçütü denetle')
  }
  await olcut('bağlar polar mı', 'kaç atom var', 'Götürmüyorsa')
  await gorunur('Yedi molekülünle dene.', 'yanlış ölçüt')
  await olcut('bağlar polar mı', 'bağ dipolleri birbirini götürüyor mu', 'Götürmüyorsa')
  await gorunur('Gösterge 0,61 pF arttı.', 'hipotez geri bildirimi')
  await foto('6-gorev4')
  await sec(/^Yönelir; C–Cl/)
  await gorunur('4 / 4 tamamlandı', 'görev sayısı')
  await devam.click()

  // Neden ve aktarma
  for (const x of ['Fikrin her molekülde tutmadı.', 'Yalnızca su molekülleri yöneldi.', 'Yalnızca üç bağ olsaydı böyle olurdu', 'ama tek ölçüt değildir']) await gorunur(x, 'açıklama')
  await yok('hibrit', '9. sınıf açıklaması')
  await yok('**', 'kalın yazı işaretleri')
  await s.getByText('Matematiksel modeli göster').click()
  await gorunur('(24 − 16) ÷ 2 = 4', 'matematiksel model')
  await foto('7-neden')
  await devam.click()
  await yok('isteğe bağlıdır', '9. sınıfta aktarma zorunlu')
  await sec(/^Yönelir; dört polar bağın/)
  await gorunur('Okları çizmeyi dene.', 'aktarma 1')
  await sec(/^Yönelmez; dört eşit/)
  await sec(/^Doğrusal ve apolar/)
  await gorunur('Kükürdün çevresindeki bütün çiftleri say.', 'aktarma 2')
  await sec(/^Açısal ve polar/)
  await gorunur('Beş adımı da tamamladın.', 'bitiş')
  await foto('8-aktarma')

  // --- 12. sınıf: ilerleme ayrı saklanır ---
  const dokuz = s.url()
  await s.goto(on2(dokuz))
  await s.getByRole('radio').first().waitFor()
  await yok('Beş adımı da tamamladın.', '9. sınıfın ilerlemesi 12. sınıfa geçiyor')
  await giris()
  await gorunur('0 / 5 tamamlandı', '12. sınıfta beş görev')
  // Bütün görevler öğretmen görünümünden doğrudan açılır; Görev 4 ve 5 yalnızca bu sınıftadır
  await s.goto(`${on2(dokuz)}?gorev=4`)
  await gorunur('Bir karbonda kaç hibrit orbital olmalı?', 'görev 4')
  await kapali('Hibritleri uç uca örtüştür', 'hibrit orbital seçilmeden örtüşüyor')
  for (const [m, yanlis, n, p, deger] of [['C₂H₆', '3', '4', 0, ['Tek', 'sp³', '7', '109,5°']], ['C₂H₄', '4', '3', 1, ['Çift', 'sp²', '5', '120°']], ['C₂H₂', '3', '2', 2, ['Üçlü', 'sp', '3', '180°']]]) {
    await secim('Tezgâhtaki molekül', m)
    await secim('Bir karbonda kaç hibrit orbital olmalı?', yanlis)
    await gorunur('Grupları yeniden say.', 'yanlış orbital sayısı')
    await secim('Bir karbonda kaç hibrit orbital olmalı?', n)
    await kapali('Bir ucu çevir', 'bağ kurulmadan uç dönüyor')
    await bas('Hibritleri uç uca örtüştür')
    if (p) await bas('p orbitallerini yan yana örtüştür')
    else await gorunur('hibritleşmeyen p orbitali yok', 'etan')
    await satir(m, deger, 'görev 4')
    if (p === 2) continue
    await bas('Bir ucu çevir')
    await gorunur(p ? 'π bağı için iki p orbitali yan yana kalmalı' : 'Uç kolayca döndü.', 'uç çevirme')
    if (p) await foto('9-orbital')
  }
  await a.tabloTasmasi()
  await bitir(/^İki çift sp² orbitali/, 'Bir karbonun üç sp² orbitalini izle.', /^sp² orbitalleri uç uca/)
  await sonraki()

  // Görev 5
  await gorunur('Bu iki molekül oktet kuralına uymaz.', 'BeH₂ notu')
  const sinifla = async (l) => {
    for (const [i, ad] of ['Elektron grubu', 'Hibritleşme', 'VSEPR gösterimi', 'Şekil'].entries()) await s.getByLabel(new RegExp(`^${ad}`)).selectOption(l[i])
    await bas('Sınıflamayı denetle')
  }
  await kapali('Sınıflamayı denetle', 'boş sınıflama denetleniyor')
  for (const [m, l, aci] of [['BeH₂', ['2', 'sp', 'AX₂', 'Doğrusal'], '180°'], ['BH₃', ['3', 'sp²', 'AX₃', 'Düzlem üçgen'], '120°'], ['CH₄', ['4', 'sp³', 'AX₄', 'Düzgün dörtyüzlü'], '109,5°'], ['NH₃', ['4', 'sp³', 'AX₃E', 'Üçgen piramit'], '107°'], ['H₂O', ['4', 'sp³', 'AX₂E₂', 'Açısal (kırık doğru)'], '104,5°']]) {
    await secim('Tezgâhtaki molekül', m)
    if (m === 'NH₃') {
      await sinifla(['3', 'sp²', 'AX₃', 'Düzlem üçgen'])
      await gorunur('Ortaklanmamış çifti unuttun mu?', 'yanlış sınıflama')
      await foto('10-gorev5')
    }
    await sinifla(l)
    await bas('Açıölçerle ölç')
    await satir(m, [...l, aci], 'görev 5')
  }
  await a.tabloTasmasi()
  await bitir(/^N–H bağı/, 'ama şekli bu belirlemiyor.', /^Azotta bir de ortaklanmamış/)
  // Aktarma isteğe bağlıdır
  await devam.click()
  await gorunur('Merkez atomun s ve p orbitalleri', '12. sınıf açıklaması')
  await devam.click()
  await gorunur('isteğe bağlıdır', '12. sınıfta aktarma')
  await foto('11-aktarma12')
  await s.goto(dokuz)
  await gorunur('Beş adımı da tamamladın.', '9. sınıfın ilerlemesi duruyor')
}
export const sahneyeGit = deneyeGec

/** 3B açıkken: model döner, atomlar bağlanır, hücrede ölçüm yapılır, orbitaller örtüşür */
export async function ucBoyut(s, o) {
  const a = yuruyusAraclari(s, { ...o, foto: async () => {} }, 'K4 3B')
  const adres = s.url().split('?')[0]
  await a.dugme('Sağa döndür').click({ timeout: 60000 })
  await s.goto(`${adres}?gorev=3`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await a.grup('Hücreye doldurulacak gaz').getByRole('button', { name: /^H₂O/ }).click({ timeout: 60000 })
  await a.dugme('Elektrik alanını aç').click({ timeout: 90000 })
  await a.dugme('Kaydet').click({ timeout: 90000 })
  await a.satir('H₂O', ['100,53'], '3B ölçüm')
  await s.goto(`${on2(adres)}?gorev=4`)
  await s.waitForSelector('canvas[data-engine]', { timeout: 60000 })
  await a.grup(/hibrit orbital olmalı/).getByRole('button', { name: '4' }).click({ timeout: 60000 })
  await a.dugme('Hibritleri uç uca örtüştür').click({ timeout: 60000 })
  await a.dugme('Bir ucu çevir').click({ timeout: 90000 })
  await a.gorunur('Uç kolayca döndü.', '3B orbital', 60000)
}
