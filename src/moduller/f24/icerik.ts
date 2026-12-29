import type { Bildirim, Soru } from '@/sablon/tipler'
import { yuvarla } from './fizik'
import { gerilim3, oku3, type Degisken3, type F24Veri } from './veri'

/** Bütün metinler docs/senaryolar/f24.md dosyasındandır; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })
/** Ekrandaki sayı: virgüllü, eksi işareti tam boy */
export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',').replace('-', '−')
/** Yönlü gerilim: artı işareti de yazılır */
export const yonlu = (x: number, basamak = 2) => (yuvarla(x, basamak) === 0 ? '0' : `${x > 0 ? '+' : ''}${sayi(x, basamak)}`)
export const akiYaz = (x: number) => (yuvarla(x, 3) === 0 ? '0' : sayi(x, yuvarla(x, 3) === yuvarla(x, 2) ? 2 : 3))

/** Görev 3'ün geri bildirimleri öğrencinin kendi karşılaştırmasıyla yazılır; karşılaştırma yoksa senaryodaki örnekle. */
function cift(veri: unknown, d: Degisken3, ornek: [string, string]) {
  const l = (veri as F24Veri).k3?.[d] ?? ornek
  const [k, y] = [...l].sort((p, q) => (d === 'sure' ? oku3(p).sure - oku3(q).sure : oku3(p).sarim - oku3(q).sarim))
  return { k: oku3(k), y: oku3(y), vk: sayi(gerilim3(k), 2), vy: sayi(gerilim3(y), 2) }
}
const MIKNATIS_SIFAT = { guclu: 'güçlü', zayif: 'zayıf' } as const
const sureKars = (v: unknown) => {
  const { k, y, vk, vy } = cift(v, 'sure', ['300/guclu/0.1', '300/guclu/0.5'])
  return b('Süreyi yeniden sına.', `${k.sarim} sarımda aynı ${MIKNATIS_SIFAT[k.miknatis]} mıknatıs ${sayi(k.sure, 1)} s'de ${vk} V, ${sayi(y.sure, 1)} s'de ${vy} V verdi.`)
}
/** Süre kaç katına çıktıysa gerilim o kadar küçülür */
const KUCULME: Record<string, string> = { '2': 'yarıya indi', '5': 'beşte birine indi', '2.5': 'beşte ikisine indi' }
const sureTers = (v: unknown) => {
  const { k, y } = cift(v, 'sure', ['300/guclu/0.1', '300/guclu/0.2'])
  return b('Süre ters yönde etkiledi.', `Süre ${sayi(k.sure, 1)} s'den ${sayi(y.sure, 1)} s'ye çıkınca gerilim büyümedi, ${KUCULME[String(Math.round((y.sure / k.sure) * 10) / 10)]}.`)
}
const sarimKars = (v: unknown) => {
  const { vk, vy } = cift(v, 'sarim', ['300/guclu/0.2', '600/guclu/0.2'])
  return b('Sarımı yeniden sına.', `Aynı mıknatıs aynı sürede 300 sarımda ${vk} V, 600 sarımda ${vy} V verdi.`)
}

export const ON_BILGI = 'Mıknatısın çevresinde manyetik alan vardır. Bobin, çok sayıda tel halkadan (sarımdan) oluşur. Bir devrede akım geçmesi için potansiyel fark (gerilim) gerekir.'

export const SORU: Soru = {
  id: 'soru',
  metin: 'Bir arkadaşın şöyle diyor: "Çok güçlü bir mıknatısı bobinin içine koyup bırakırsan, mıknatıs orada durdukça elektrik üretilir." Sen ne düşünürsün?',
  secenekler: [
    {
      id: 'guclu',
      metin: 'Katılıyorum. Mıknatıs yeterince güçlüyse durması önemli değildir.',
      karsilik: b('Bunu sınayalım.', 'Güçlü bir mıknatısı bobinin içinde bekleteceksin. Voltmetreyi gözden kaçırma.'),
      geriBildirim: b('Fikrin ölçümle uyuşmadı.', 'Mıknatıs bobinin içinde dururken voltmetre 0 V gösterdi. O sırada bobinden geçen akı en büyük değerindeydi. Gerilim için akının büyük olması değil, değişmesi gerekiyor.'),
    },
    {
      id: 'temas',
      metin: 'Ancak mıknatıs bobinin teline değerse üretilir.',
      karsilik: b('Dikkat edilecek bir nokta.', 'Deneyde mıknatıs tele hiç değmeyecek. Bakalım voltmetre ne diyecek?'),
      geriBildirim: b('Değmesi gerekmedi.', 'Mıknatıs tele hiç dokunmadan girip çıkarken voltmetre 1,80 V gösterdi. Tel ile mıknatısı birbirine bağlayan şey, bobinin içinden geçen manyetik akıdır.'),
    },
    {
      id: 'degisim',
      metin: 'Katılmıyorum. Mıknatıs öylece durursa elektrik üretilmez.',
      dogru: true,
      karsilik: b('Peki ne olması gerekir?', 'Aklındaki yanıtı bir kenara yaz. Deney bitince karşılaştır.'),
      geriBildirim: b('Doğru yoldaydın.', 'Mıknatıs içeride dururken 0 V, girerken 1,80 V okudun. Gereken şey, bobinden geçen manyetik akının değişmesiymiş.'),
    },
    {
      id: 'emin-degil',
      metin: 'Emin değilim.',
      karsilik: b('İyi bir başlangıç.', 'Birazdan mıknatısı hem bekletecek hem hareket ettireceksin. İki durumu karşılaştır.'),
      geriBildirim: b('Artık elinde kanıt var.', 'Mıknatıs içeri girerken ve dışarı çıkarken gerilim oluştu, içeride dururken oluşmadı.'),
    },
  ],
}

export const TAHMINLER: Soru[] = [
{
  id: 'iki-miknatis',
  metin: 'Aynı bobin, iki mıknatıs. Güçlü mıknatısı bobine yavaşça sokuyoruz; bu yarım saniye sürüyor. Üç kat zayıf mıknatısı ise beş kat hızlı sokuyoruz; bu 0,1 saniye sürüyor. Hangisinde bobinin uçlarında daha büyük bir gerilim oluşur?',
  secenekler: [
    {
      id: 'guclu-yavas',
      metin: 'Güçlü mıknatısta. Gerilimi mıknatısın gücü belirler.',
      geriBildirim: b('Bu kez zayıf mıknatıs kazandı.', '300 sarımlı bobinde güçlü ama yavaş mıknatıs 0,18 V, zayıf ama hızlı mıknatıs 0,30 V verdi. Akı üç kat az değişti, ama bu değişim beş kat kısa sürede oldu.'),
    },
    {
      id: 'zayif-hizli',
      metin: 'Zayıf mıknatısta. Çok daha hızlı girdi.',
      dogru: true,
      geriBildirim: b('Tahminin tuttu.', 'Zayıf mıknatıs 0,30 V, güçlü mıknatıs 0,18 V verdi. Mıknatısın gücü de önemli; ama burada hızdaki beş katlık fark, güçteki üç katlık farkı geçti.'),
    },
    {
      id: 'esit',
      metin: 'İkisinde eşit. Bobin aynı bobin.',
      geriBildirim: b('Eşit çıkmadı: 0,18 V ve 0,30 V.', 'Bobin aynıydı, ama akının ne kadar ve ne kadar sürede değiştiği farklıydı.'),
    },
  ],
},
{
  id: 'dogru-akim',
  metin: 'Aynı demir çekirdeğe iki bobin takılı. İkinci bobinin sarım sayısı birincinin iki katı. Birinci bobinden pil gibi bir kaynakla hep aynı büyüklükte ve aynı yönde bir akım (doğru akım) geçiriyoruz. İkinci bobinin uçlarında sürekli olarak ne ölçeriz?',
  secenekler: [
    {
      id: 'iki-kat',
      metin: 'Birinci bobindekinin iki katı gerilim',
      geriBildirim: b('Bu, alternatif akımda oldu.', "300 sarımdan 600 sarıma 6 V, 12 V'a çıktı. Doğru akımda ise çekirdekteki akı hiç değişmedi; ikinci bobinde 0 V okudun."),
    },
    {
      id: 'ayni',
      metin: 'Birinci bobindekiyle aynı gerilim',
      geriBildirim: b('İkinci bobinde 0 V okudun.', 'İki bobin birbirine telle bağlı değil; aralarındaki tek bağ çekirdekteki manyetik akı. Doğru akımda bu akı değişmez.'),
    },
    {
      id: 'sifir',
      metin: 'Hiç gerilim ölçmeyiz',
      dogru: true,
      geriBildirim: b('Tahminin tuttu.', 'Akım sabit olunca çekirdekteki akı da sabit kaldı. Akı değişmeyince ikinci bobinde gerilim oluşmadı.'),
    },
  ],
},
]

export const GOREVLER = {
  g1: {
    baslik: 'Çerçeveden ne kadar akı geçiyor?',
    metin: '**Manyetik akı**, bir yüzeyden toplam ne kadar manyetik alan geçtiğinin ölçüsüdür. Alanı, çerçevenin büyüklüğünü ve duruşunu değiştir. Her karşılaştırmada **yalnızca bir şeyi** değiştir. Akı nelere bağlı?',
    ipucu: 'Alan çizgilerini aç. Çerçevenin içinden geçen çizgilere bak.',
    soru: {
  id: 'g1',
  metin: 'Ölçümlerine göre çerçeveden geçen akı neye bağlı?',
  secenekler: [
    {
      id: 'yalniz-alan',
      metin: 'Yalnızca manyetik alanın büyüklüğüne',
      geriBildirim: b('Alan doğru, ama eksik.', "Alan 0,10 T'da kalırken çerçeve 50 cm²'den 100 cm²'ye çıkınca akı 0,50 mWb'den 1,00 mWb'ye çıktı."),
    },
    {
      id: 'alan-yuzey',
      metin: 'Alanın büyüklüğüne ve çerçevenin yüzey alanına; duruşu fark etmez',
      geriBildirim: b('İkisi doğru, duruşu yeniden sına.', 'Aynı çerçeveyi aynı alanda alana paralel çevirince akı sıfıra indi.'),
    },
    {
      id: 'ucu',
      metin: 'Alanın büyüklüğüne, çerçevenin yüzey alanına ve duruşuna',
      dogru: true,
      geriBildirim: b('Evet.', 'Alan veya yüzey iki katına çıkınca akı da iki katına çıktı. Çerçeve alana paralel olunca alan çizgileri içinden geçmedi, akı sıfır oldu.'),
    },
  ],
} as Soru,
  },
  g2: {
    baslik: 'Mıknatısı sok, beklet, çıkar',
    metin: 'Güçlü mıknatısı bobinin içine sok ve orada beklet. Sonra çıkar. Son olarak mıknatısı sabit tut, bobini ona doğru götür. Her adımda akı göstergesine ve voltmetreye birlikte bak.',
    ipucu: 'Gösterge ne zaman kıpırdıyor, ne zaman sıfırda kalıyor?',
    soru: {
  id: 'g2',
  metin: 'Mıknatıs bobinin içinde dururken voltmetre neden sıfır gösterdi?',
  secenekler: [
    {
      id: 'aki-yok',
      metin: 'O sırada bobinden manyetik akı geçmediği için',
      geriBildirim: b('Akı göstergesine bak.', "O sırada akı 0,30 mWb'ydi; yani en büyük değerinde."),
    },
    {
      id: 'guc-bitti',
      metin: 'Mıknatıs girerken gücünü harcadığı için',
      geriBildirim: b('Mıknatıs gücünü yitirmedi.', 'Çıkarken voltmetre yine 1,80 V gösterdi, yalnızca yönü tersti.'),
    },
    {
      id: 'degismedi',
      metin: 'Bobinden geçen akı değişmediği için',
      dogru: true,
      geriBildirim: b('Evet.', "Akı 0,30 mWb'de sabit kaldı. Girerken arttı, çıkarken azaldı; gerilim yalnızca o anlarda oluştu. Bu gerilime **indüksiyon gerilimi**, kapalı devrede geçirdiği akıma **indüksiyon akımı** denir."),
    },
  ],
} as Soru,
  },
  g3: {
    baslik: 'Gerilimi büyüten ne?',
    metin: 'İndüksiyon gerilimini neler büyütür? Mıknatısı, sokma süresini ve sarım sayısını sına. Her karşılaştırmada **yalnızca bir şeyi** değiştir. Sonunda 1. tahminindeki iki durumu da ölç: 300 sarımda güçlü mıknatıs 0,5 s, zayıf mıknatıs 0,1 s.',
    ipucu: 'İlk ölçümün hazır: güçlü mıknatıs, 0,2 s, 300 sarım. Şimdi yalnızca süreyi değiştir.',
    soru: {
  id: 'g3',
  metin: 'Hangi bağıntı bütün ölçümlerine uyuyor?',
  secenekler: [
    {
      id: 'aki-kendisi',
      metin: 'Gerilim = sarım sayısı × akı. Süre önemli değildir.',
      geriBildirim: sureKars,
    },
    {
      id: 'sureyle-carpim',
      metin: 'Gerilim = sarım sayısı × akı değişimi × süre',
      geriBildirim: sureTers,
    },
    {
      id: 'sarimsiz',
      metin: 'Gerilim = akı değişimi ÷ süre. Sarım sayısı önemli değildir.',
      geriBildirim: sarimKars,
    },
    {
      id: 'dogru-model',
      metin: 'Gerilim = sarım sayısı × akı değişimi ÷ süre',
      dogru: true,
      geriBildirim: b('Evet.', 'İlk ölçümle sına: 300 × 0,0003 Wb ÷ 0,2 s = 0,45 V. Önemli olan akının ne kadar büyük olduğu değil, ne kadar hızlı değiştiği.'),
    },
  ],
} as Soru,
  },
  g4: {
    baslik: "Çerçeveyi döndür, LED'i yak",
    metin: 'Hidroelektrik santralde akan su üreteci döndürür. Sen de tel çerçeveyi manyetik alanda döndüreceksin. Sence gerilim, çerçeve hangi konumdan geçerken en büyük olur? Hipotezini seç.',
    metin2: "Çerçeveyi yavaş çekimde bir tur çevir; işaretli konumlarda akıyı ve gerilimi oku. Sonra dönme hızını ve sarım sayısını değiştir, LED'leri yak. Eksi işareti yalnızca yönü gösterir; gerilimin büyüklüğünü karşılaştır.",
    ipucu: 'Akı grafiğinin en hızlı indiği ve çıktığı yerlere bak. Gerilim grafiği o anlarda ne yapıyor?',
    soru: {
  id: 'g4',
  metin: 'Ölçümlerine göre gerilimin büyüklüğü ne zaman en fazlaydı?',
  secenekler: [
    {
      id: 'aki-buyukken',
      metin: 'Akı en büyükken: çerçeve alana dikken',
      geriBildirim: b('Verin bunu desteklemiyor.', "Çerçeve alana dikken akı 1,00 mWb'ydi, gerilim 0 V. Akı en büyük değerine ulaşmıştı; tam o anda ne artıyor ne azalıyordu."),
    },
    {
      id: 'hep-ayni',
      metin: 'Hep aynı: çerçeve sabit hızla dönüyor',
      geriBildirim: b('Verin bunu desteklemiyor.', 'Dönme hızı sabitti, ama gerilimin büyüklüğü 0 ile 1,26 V arasında değişti, yönü de döndü. Akı her konumda aynı hızla değişmiyor.'),
    },
    {
      id: 'aki-sifirken',
      metin: 'Akı sıfırken: çerçeve alana paralelken',
      dogru: true,
      geriBildirim: b('Verin hipotezini destekliyor.', 'Akı sıfırdan geçerken en hızlı değişti; gerilimin büyüklüğü de 1,26 V ile en fazlaydı. Yarım turda bir gerilimin yönü değişti. Devre kapalıyken oluşan, böyle yön değiştiren akıma **alternatif akım** denir.'),
    },
  ],
} as Soru,
  },
  g5: {
    baslik: 'Gerilimi değiştir',
    metin: "Demir çekirdeğe iki bobin tak; bu alete **transformatör** denir. Birinci bobin hep 300 sarım; ona 6 V'luk alternatif akım kaynağı bağlı. İkinci bobini değiştir; iki bobinin gerilimini, akımını ve gücünü karşılaştır. Son olarak kaynağı doğru akıma çevir ve ikinci bobine yeniden bak.",
    ipucu: 'Tablonun tek bir satırını oku. İkinci bobinin gerilimi birincininkinden büyükse akımı da büyük mü?',
    soru: {
  id: 'g5',
  metin: "1200 sarımlı bobin 6 V'u 24 V'a çıkardı. Bu, transformatörün enerji ürettiğini gösterir mi?",
  secenekler: [
    {
      id: 'uretir',
      metin: 'Evet, gerilim dört katına çıktıysa enerji de artmıştır',
      geriBildirim: b('Güç sütunlarını karşılaştır.', 'Güç, bir saniyede aktarılan enerjidir. Birinci bobine 4,80 W girdi, ikinci bobinden 4,80 W çıktı. Gerilim büyüdü, ama akım birinci bobinde 0,80 A, ikinci bobinde 0,20 A.'),
    },
    {
      id: 'kaybeder',
      metin: 'Hayır, tersine gerilim artarken enerjinin çoğu kaybolur',
      geriBildirim: b('Bu modelde kayıp yok.', 'Giren ve çıkan güç eşit. Gerçek transformatörde bir miktar kayıp olur, ama gerilimin artması enerjinin kaybolması demek değildir.'),
    },
    {
      id: 'tasir',
      metin: 'Hayır, ikinci bobinin gerilimi birincininkinden büyük, akımı ise küçük; giren ve çıkan güç eşit',
      dogru: true,
      geriBildirim: b('Evet.', "Aynı satırda gerilim 6 V'tan 24 V'a çıktı, akım 0,80 A'den 0,20 A'e indi; iki bobinin gücü de 4,80 W. Transformatör enerji üretmez, onu başka bir gerilim ve akımla aktarır."),
    },
  ],
} as Soru,
  },
}

export const ZINCIR = [
  { neden: 'Mıknatıs ile bobin birbirine yaklaşır veya uzaklaşır.', sonuc: 'Bobinden geçen manyetik akı değişir. Bobinin uçlarında indüksiyon gerilimi oluşur; devre kapalıysa akım geçer.' },
  { neden: 'Mıknatıs bobinin içinde durur.', sonuc: 'Akı büyüktür ama değişmez. Gerilim oluşmaz.' },
  { neden: 'Akı daha çok veya daha kısa sürede değişir ya da bobinin sarım sayısı artar.', sonuc: 'İndüksiyon gerilimi büyür.' },
  { neden: 'Tel çerçeve manyetik alanda döner.', sonuc: 'Akı sürekli artıp azalır. Gerilimin büyüklüğü sürekli, yönü her yarım turda bir değişir. Devre kapalıysa alternatif akım oluşur.' },
  { neden: 'Transformatörün birinci bobininden alternatif akım geçer.', sonuc: 'Çekirdekteki akı sürekli değişir ve ikinci bobinde gerilim oluşur. Sarımı çok olan bobinin gerilimi daha büyüktür. Büyüklüğü değişmeyen doğru akımda akı da sabittir; ikinci bobinde gerilim olmaz.' },
]

export const OZET = [
  'Mıknatısın güçlü olması tek başına yetmez. Gerilim oluşması için bobinden geçen manyetik akının **değişmesi** gerekir.',
  'İndüksiyon gerilimi; sarım sayısı ve akı değişimi büyüdükçe büyür, değişimin süresi uzadıkça küçülür.',
  'Santrallerdeki üreteçlerde bobin ile mıknatıs birbirine göre döner. Hareket enerjisi elektrik enerjisine dönüşür ve alternatif akım oluşur.',
  'Transformatör enerji üretmez. Gerilimi yükseltirken akımı düşürür veya tersini yapar.',
]

export const MATEMATIK = [
  'Alana dik çerçevede manyetik akı = manyetik alan × yüzey alanı. Örnek: 0,10 T × 0,01 m² = 0,001 Wb = 1 mWb',
  'Ortalama indüksiyon gerilimi = sarım sayısı × akı değişimi ÷ süre. Örnek: 600 × 0,0003 Wb ÷ 0,1 s = 1,80 V',
  'Eksi işareti yönü gösterir: akı artarken ve azalırken gerilim zıt yönlüdür. Burada akı artarken oluşan gerilime artı dedik. Mıknatısı öbür ucuyla soksaydın gerilimin yönü de ters olurdu.',
]

export const AKTARMALAR: Soru[] = [
{
  id: 'kablosuz-sarj',
  metin: 'Kablosuz şarj altlığının ve telefonun içinde birer bobin vardır. Telefon altlığın üstünde hiç kıpırdamadan durur, yine de şarj olur. Altlıktaki bobinden nasıl bir akım geçmelidir?',
  secenekler: [
    {
      id: 'sabit',
      metin: 'Büyük ve sabit bir akım. Akım ne kadar büyükse o kadar iyi şarj eder.',
      geriBildirim: b("Görev 5'in son satırını hatırla.", 'Doğru akımda ikinci bobinde kaç volt okudun? Akı sabit kalırsa akımın büyüklüğü işe yaramaz.'),
    },
    {
      id: 'gerekmez',
      metin: 'Akım gerekmez. Altlıkta güçlü bir mıknatıs olması yeter.',
      geriBildirim: b('Duran mıknatısı denedin.', "Görev 2'de mıknatıs bobinin içinde beklerken gerilim 0 V'tu."),
    },
    {
      id: 'degisen',
      metin: 'Büyüklüğü ve yönü sürekli değişen bir akım',
      dogru: true,
      geriBildirim: b('Doğru.', 'Hiçbir şey hareket etmese de altlıktaki akım değiştikçe telefondaki bobinden geçen akı değişir ve gerilim oluşur. Transformatörle aynı düşünce.'),
    },
  ],
},
{
  id: 'santral',
  metin: 'Santralde üretilen elektrik, şehre yüzlerce kilometrelik tellerle taşınır. Tellere verilmeden önce gerilim transformatörle çok yükseltilir. Neden?',
  secenekler: [
    {
      id: 'enerji-artar',
      metin: 'Gerilim yükselince taşınan enerji çoğalsın diye',
      geriBildirim: b('Transformatör enerji üretmez.', "Görev 5'te 6 V 24 V olurken giren ve çıkan güç aynıydı."),
    },
    {
      id: 'hizlanir',
      metin: 'Elektrik şehre daha hızlı ulaşsın diye',
      geriBildirim: b('Amaç hız değil.', "Görev 5'te gerilim büyüyünce aynı satırda akım ne oldu? Akım geçen bir telin ısındığını da düşün."),
    },
    {
      id: 'akim-azalir',
      metin: 'Aynı güç daha küçük bir akımla taşınsın, teller daha az ısınsın diye',
      dogru: true,
      geriBildirim: b('Doğru.', 'Gerilim yükselince aynı güç için daha küçük akım yeter. Teldeki enerji kaybı telin direncine ve akıma bağlıdır; aynı telde akım küçülünce kayıp da küçülür. Şehirde gerilim yeniden düşürülür.'),
    },
  ],
},
]

/** Şablon başına "Beş adımı da tamamladın." yazar */
export const KAPANIS = 'Şimdi arkadaşına tek cümleyle anlat: Mıknatısla elektrik üretmek için ne yapmak gerekir?'

export const GUVENLIK = [
  'Güçlü mıknatıslar birbirine çarpıp parmağını sıkıştırabilir; kalp pili olanlardan ve kartlardan uzak tut',
  'Transformatörü asla prize bağlama; bu deney en çok 24 V ile yapılır',
  'Gerçek deneyde yük direnci ısınır; dokunma',
]

export const MIKNATIS_ADI = { guclu: 'Güçlü', zayif: 'Zayıf' } as const
export const DURUS_ADI = { 0: 'Alana dik', 60: '60° döndürülmüş', 90: 'Alana paralel' } as const
export const OLAY = {
  gir: 'Mıknatıs giriyor',
  dur: 'Mıknatıs içeride duruyor',
  cik: 'Mıknatıs çıkıyor',
  bobin: 'Mıknatıs sabit, bobin ona doğru gidiyor',
} as const
export const KONUM = {
  0: { ad: 'Başlangıç', cerceve: 'Alana dik', aki: '' },
  90: { ad: 'Çeyrek tur', cerceve: 'Alana paralel', aki: '(azalıyor)' },
  180: { ad: 'Yarım tur', cerceve: 'Alana dik, öbür yüzü önde', aki: '' },
  270: { ad: 'Üç çeyrek tur', cerceve: 'Alana paralel', aki: '(artıyor)' },
} as const
export const LED_ADI = { yanmaz: 'yanmaz', sonuk: 'sönük yanar', parlak: 'parlak yanar' } as const

/** Ekranda duruma göre çıkan kısa metinler */
export const NOT = {
  model: 'Bu bir modeldir; renkler ve boyutlar temsilîdir',
  tekSarim: 'Tek bir sarımdan geçen akı.',
  degisiyor: 'Çekirdekteki akı değişiyor',
  sabit: 'Çekirdekteki akı sabit',
  tersYon: 'Gerilimin yönü tersine döndü.',
  ortalama: 'Tabloda, hareket boyunca oluşan **ortalama** gerilim yazar. Grafikteki tepe bundan büyüktür.',
  tamamla: 'Hareketi tamamla: dışarıdan tam içeriye',
  yavas: 'Yavaş çekim yalnızca görüntüyü yavaşlatır. Değerler, seçtiğin dönme hızına aittir.',
  oburYuz: 'Alan, çerçeveye öbür yüzünden giriyor.',
  ledYandi: 'Gerçek üreteçte LED yanarken kolu çevirmek biraz zorlaşır. Elektrik enerjisi, senin yaptığın işten gelir. Simülasyon bu zorlanmayı göstermez.',
  kaynak: 'Önce kaynağı aç',
  kipirti: 'İbre bir an kıpırdadı, çünkü kaynak değişirken çekirdekteki akı da değişti. Akım sabitlenince akı da sabit kaldı.',
  satir: 'Karşılaştırmayı aynı satırda yap: birinci bobin ile ikinci bobin.',
  guc: 'Satırdan satıra güç neden arttı? Gerilim yükselince aynı direnç daha çok güç çeker. Bu gücü transformatör değil, kaynak verir. Bu model kayıpsızdır; gerçek transformatörde çıkan güç girenden biraz azdır.',
} as const
export const hangisi = (adlar: string[]) => b('Hangisi etkiledi?', `Bu iki ölçümde ${adlar.map((a) => `hem ${a}`).join(' ')} farklı. Yalnızca birini değiştir.`)
export const FARK_YOK = b('Burada fark göremezsin.', 'Çerçeve bu duruştayken akı hep 0. Çerçeveyi çevir, sonra yeniden karşılaştır.')
export const ledYanmadi = (tepe: string) => b('LED yanmadı, ama gerilim var.', `En büyük gerilim ${tepe} V. Bu LED'ler 2,0 V'un üstünde yanıyor.`)

/** Görev 5'in sayıları: senaryodaki tablonun basamaklarıyla */
export const voltYaz = (x: number | null) => (x === null ? '-' : `${sayi(x, x % 1 ? 1 : 0)} V`)
export const amperYaz = (x: number) => (x === 0 ? '0 A' : `${sayi(x, x < 0.02 ? 4 : x < 0.05 ? 3 : 2)} A`)
export const gucYaz = (x: number | null) => (x === null ? '-' : x === 0 ? '0 W' : `${sayi(x, x < 0.1 ? 3 : 2)} W`)
