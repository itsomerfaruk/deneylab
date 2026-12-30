import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/k14.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })

export const ON_BILGI = "Çözünen madde yok olmaz; tanecikleri su moleküllerinin arasına dağılır. Tuz gibi iyonik maddeler suda iyonlarına ayrılır. Şeker gibi moleküler maddeler molekül olarak dağılır."

export const SORU: Soru = {
    id: "soru",
    metin: "Bir arkadaşın şöyle diyor: \"Su ne kadar sıcaksa içinde her madde o kadar çok çözünür.\" Sen ne düşünürsün?",
    secenekler: [
      {
        id: "hepsi-artar",
        metin: "Katılıyorum. Sıcak su her şeyi daha çok çözer.",
        karsilik: b("Bunu sınayalım.", "Üç katıyı ve bir gazı farklı sıcaklıklarda deneyeceksin. Dördü de aynı yönde mi değişecek?"),
        geriBildirim: b("Fikrin her maddede tutmadı.", "20 °C'tan 60 °C'a çıkınca KNO₃'ün çözünürlüğü 31,6 g'dan 106 g'a çıktı. Seryum sülfatınki ise 9,8 g'dan 3,9 g'a indi. CO₂ gazı da sıcak suda daha az çözündü."),
      },
      {
        id: "yalniz-hiz",
        metin: "Katılmıyorum. Sıcaklık yalnızca çözünmeyi hızlandırır, miktarı değiştirmez.",
        karsilik: b("İki şeyi ayırmışsın.", "Hız ile miktar aynı şey değil. Deneyde miktarı ölçeceksin."),
        geriBildirim: b("Hız ile miktarı ayırman iyi, ama miktar da değişti.", "100 g suda 20 °C'ta 31,6 g, 60 °C'ta 106 g KNO₃ çözündü."),
      },
      {
        id: "maddeye-gore",
        metin: "Katılmıyorum. Maddesine göre değişir.",
        dogru: true,
        karsilik: b("Peki hangisi hangi yönde?", "Tahminini bir kenara yaz. Deney bitince karşılaştır."),
        geriBildirim: b("Doğru yoldaydın.", "KNO₃'ün çözünürlüğü çok arttı, yemek tuzununki neredeyse aynı kaldı, seryum sülfat ve CO₂'ninki azaldı."),
      },
      {
        id: "emin-degil",
        metin: "Emin değilim.",
        karsilik: b("İyi bir başlangıç.", "Her maddeyi üç sıcaklıkta ölçeceksin. Grafikteki çizgilerin yönüne bak."),
        geriBildirim: b("Artık elinde kanıt var.", "Aynı ısıtma bir maddenin çözünürlüğünü artırdı, birininkini azalttı."),
      },
    ],
  }

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "Aynı gazlı içecekten iki şişe var. Biri buzdolabından yeni çıktı, öteki saatlerdir sıcak masada duruyor. İkisinin de kapağını açıyorsun. Hangisinden daha çok gaz çıkar?",
    secenekler: [
      {
        id: "soguk",
        metin: "Soğuk olandan.",
        geriBildirim: b("Soğuk su gazı daha iyi tuttu.", "1 atm'de 100 g suda 5 °C'ta 0,28 g, 40 °C'ta 0,10 g CO₂ çözündü. Sıcak şişe gazının daha büyük bölümünü bırakır."),
      },
      {
        id: "ilik",
        metin: "Ilık olandan.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "CO₂'nin çözünürlüğü sıcaklık artınca azaldı: 1 atm'de 5 °C'ta 0,28 g, 40 °C'ta 0,10 g."),
      },
      {
        id: "esit",
        metin: "İkisinden eşit; içecek aynı içecek.",
        geriBildirim: b("Başta çözünen gaz eşitti, suyun tutabildiği gaz eşit değildi.", "1 atm'de 5 °C'ta 0,28 g, 40 °C'ta 0,10 g CO₂ çözünebildi."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Sıcakken çok miktarda sodyum asetat çözüp çözeltiyi hiç sarsmadan soğuttuk. Çözelti berrak duruyor. İçine aynı maddeden küçücük bir kristal atarsak ne olur?",
    secenekler: [
      {
        id: "cozunur",
        metin: "Kristal çözünür, çözelti berrak kalır.",
        geriBildirim: b("Suda zaten çözünebilecekten fazlası vardı.", "20 °C'ta 100 g su 46,4 g tutabiliyordu, çözeltide 80,0 g vardı. Yeni kristale yer yoktu."),
      },
      {
        id: "dibe-coker",
        metin: "Kristal dibe çöker, başka bir şey olmaz.",
        geriBildirim: b("Kristal tek başına kalmadı.", "Çevresinde hemen yeni kristaller büyüdü ve çözelti kısa sürede katılaştı."),
      },
      {
        id: "hizla-buyur",
        metin: "Kristalin çevresinde hızla yeni kristaller büyür.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Çözelti aşırı doymuştu. Attığın kristal, fazladan çözünmüş maddeye başlangıç noktası oldu; sıcaklık da 20 °C'tan yaklaşık 34 °C'a çıktı."),
      },
    ],
  },
]

export const GOREVLER = {
  g1: {
    baslik: "100 g su ne kadarını çözer?",
    metin: "20 °C'ta 100 g suya önce KNO₃'ü, sonra yemek tuzunu, sonra şekeri dök ve karıştır. Dipte kalanı süz, kurut ve tart. Ne kadarı çözündü? Çözeltinin elektriği iletip iletmediğine de bak.",
    ipucu: "Çözünen kütle = suya döktüğün kütle − dipte kalan kütle.",
    soru: {
      id: "g1",
      metin: "Dipte 18,4 g KNO₃ kaldı. Daha uzun karıştırsaydın o da çözünür müydü?",
      secenekler: [
        {
          id: "karistirinca",
          metin: "Evet, yeterince uzun karıştırınca hepsi çözünür",
          geriBildirim: b("\"Daha uzun karıştır\" düğmesini dene.", "Dipte kalan yine 18,4 g. Karıştırmak çözünmeyi hızlandırır, sınırı değiştirmez."),
        },
        {
          id: "ezince",
          metin: "Karıştırmak yetmez, ama ezip toz yapsaydım çözünürdü",
          geriBildirim: b("\"Katıyı ez\" düğmesini dene.", "Toz daha çabuk çözünür, ama 100 g su 20 °C'ta yine 31,6 g'da kalır."),
        },
        {
          id: "sinir",
          metin: "Hayır; 20 °C'ta 100 g su en çok 31,6 g KNO₃ çözer",
          dogru: true,
          geriBildirim: b("Evet.", "Bu değer KNO₃'ün 20 °C'taki çözünürlüğüdür. Çözebileceği kadarını çözmüş çözeltiye **doymuş çözelti** denir."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Isıt ve ölç",
    metin: "Üç beherin de dibinde çözünmemiş katı var. Hepsini 20 °C'tan 60 °C'a kadar ısıtacaksın. Sence üç maddenin çözünürlüğü nasıl değişir? Hipotezini seç.",
    metin2: "Her maddeyi 20, 40 ve 60 °C'ta ölç. Her ölçüm çözünürlük-sıcaklık grafiğine bir nokta ekler.",
    ipucu: "Isıtırken beherin dibine bak. Katı azalıyor mu, çoğalıyor mu?",
    soru: {
      id: "g2",
      metin: "Sıcaklık 20 °C'tan 60 °C'a çıkınca üç maddenin çözünürlüğü nasıl değişti?",
      secenekler: [
        {
          id: "ucu-artar",
          metin: "Üçü de belirgin biçimde artar",
          geriBildirim: b("Verin bunu desteklemiyor.", "KNO₃ 31,6 g'dan 106 g'a çıktı. Yemek tuzu yalnızca 1,2 g arttı, seryum sülfat 9,8 g'dan 3,9 g'a indi."),
        },
        {
          id: "hicbiri",
          metin: "Hiçbiri değişmez; yalnızca daha hızlı çözünürler",
          geriBildirim: b("Verin bunu desteklemiyor.", "KNO₃'ün çözünürlüğü üç katından fazla oldu; seryum sülfatın beherinde ise yeni katı oluştu."),
        },
        {
          id: "farkli-farkli",
          metin: "Maddeye göre değişir; artan da azalan da olabilir",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Sıcaklığın etkisi maddenin cinsine bağlı. Katıların çoğunda çözünürlük artar, ama bu bir kural değildir."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Kristal büyüt",
    metin: "60 °C'taki 100 g suya 61,3 g KNO₃ dök ve çöz. Sonra çözeltiyi önce 40 °C'a, sonra 20 °C'a soğut. Her sıcaklıkta kaba ve taneciklere bak.",
    ipucu: "Görev 2'deki grafikte bu üç sıcaklığın değerlerini bul.",
    soru: {
      id: "g3",
      metin: "20 °C'ta dipte 29,7 g kristal var. Üstündeki çözelti için hangisi doğru?",
      secenekler: [
        {
          id: "doymamis",
          metin: "Doymamıştır; maddenin bir bölümü kristal olarak ayrıldı",
          geriBildirim: b("Kalan miktara bak.", "Çözeltide 31,6 g var. Bu, 100 g suyun 20 °C'ta çözebileceği en büyük miktar."),
        },
        {
          id: "asiri-doymus",
          metin: "Aşırı doymuştur; dibinde katı duruyor",
          geriBildirim: b("Katıyı değil, çözeltiyi değerlendir.", "Çözünmüş miktar 31,6 g; çözünürlüğün üstünde değil, tam ona eşit."),
        },
        {
          id: "doymus",
          metin: "Doymuştur; çözünmüş miktar o sıcaklıktaki çözünürlüğe eşit",
          dogru: true,
          geriBildirim: b("Evet.", "Fazlası kristal oldu: 61,3 − 31,6 = 29,7 g. Dipteki kristal, çözeltinin doymuş olduğunun belirtisidir."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Tek kristalin gücü",
    metin: "60 °C'taki sodyum asetat çözeltisini sarsmadan 20 °C'a soğut. Suyun çözebileceği miktarı aşmasına karşın kristal oluşmadığını gör. Sonra içine tek bir sodyum asetat kristali at; kaba, taneciklere ve termometreye bak.",
    ipucu: "Kristali atmadan önce şunu karşılaştır: Suda kaç gram çözünmüş, o sıcaklıkta kaç gram çözünebilir?",
    soru: {
      id: "g4",
      metin: "Küçücük bir kristal neden bu kadar çok kristal oluşturdu?",
      secenekler: [
        {
          id: "sisti",
          metin: "Attığım kristal suyu emip şişti",
          geriBildirim: b("Tanecik görünümüne bak.", "Yeni kristaller çözeltideki iyonlardan oluştu; attığın kristal yalnızca ilk parçaydı."),
        },
        {
          id: "soguttu",
          metin: "Kristal çözeltiyi soğuttu",
          geriBildirim: b("Termometreye bak.", "Sıcaklık düşmedi, yaklaşık 34 °C'a çıktı. Bu kristalleşme ısı verir."),
        },
        {
          id: "fazla-madde",
          metin: "Suda çözünebilecekten fazla madde vardı; kristal ona başlangıç noktası oldu",
          dogru: true,
          geriBildirim: b("Evet.", "46,4 g yerine 80,0 g çözünmüştü. Aşırı doymuş çözelti kararsızdır; bir kristal, bir toz tanesi veya sarsıntı kristalleşmeyi başlatabilir."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Gazlı içeceğin sırrı",
    metin: "Şişedeki suyun üstünde CO₂ gazı var. Basıncı 1, 2 ve 4 atm yap; sonra sıcaklığı 5 ve 40 °C'a getir. Suda ne kadar CO₂ çözündüğünü oku. En son 20 °C'a dön ve 4 atm'de kapağı aç.",
    ipucu: "Tabloyu önce soldan sağa, sonra yukarıdan aşağıya oku.",
    soru: {
      id: "g5",
      metin: "Kapağı açınca neden birden kabarcık çıktı?",
      secenekler: [
        {
          id: "isindi",
          metin: "Açılınca su ısındığı için",
          geriBildirim: b("Termometreye bak.", "Sıcaklık yine 20 °C. Değişen, suyun üstündeki basınç."),
        },
        {
          id: "hava-girdi",
          metin: "Dışarıdan hava girip suyun içinden geçtiği için",
          geriBildirim: b("Kabarcıklar suyun içinden dışarı çıkıyor.", "Taneciklere bak: Çıkan, suda çözünmüş CO₂."),
        },
        {
          id: "basinc-dustu",
          metin: "Basınç düşünce suyun tutabildiği CO₂ azaldığı için",
          dogru: true,
          geriBildirim: b("Evet.", "4 atm'de 0,68 g çözünmüştü. 1 atm CO₂ altında bile en çok 0,17 g kalabilir; fazlası kabarcık olur."),
        },
      ],
    } as Soru,
  },
}

export const GUVENLIK = [
  "Koruyucu gözlük ve eldiven tak. Sıcak cama çıplak elle dokunma",
  "Potasyum nitrat yangını güçlendirir; alevden uzak tutulur. Seryum sülfat cildi ve gözü tahriş edebilir",
  "Kapalı gazlı içecek şişesini ısıtma; basınç şişeyi patlatabilir. Görev 5'teki ısıtma yalnızca simülasyonda yapılır",
  "Bunu evde denemeyin",
]

export const ZINCIR = [
  { neden: "Belirli bir sıcaklıkta su, bir maddenin yalnızca belli bir miktarını çözebilir.", sonuc: "Fazlası dipte kalır. Karıştırmak ve ezmek çözünmeyi hızlandırır, bu sınırı değiştirmez." },
  { neden: "Sıcaklık değişir.", sonuc: "Çözünürlük de değişir; ama yönü ve büyüklüğü maddeye bağlıdır. KNO₃'te çok artar, NaCl'de az artar, seryum sülfatta azalır." },
  { neden: "Doymuş bir KNO₃ çözeltisi soğur.", sonuc: "Su artık o kadar maddeyi tutamaz; fazlası kristal olur." },
  { neden: "Aşırı doymuş çözeltiye bir kristal düşer.", sonuc: "Fazladan çözünmüş madde bu kristalin üzerinde birikir ve çözelti hızla kristalleşir." },
  { neden: "Gazın basıncı artar veya su soğur.", sonuc: "Suda daha çok gaz çözünür. Kapak açılınca basınç düşer, gaz kabarcık olarak ayrılır." },
]

export const OZET = [
  "Çözünürlük, belirli bir sıcaklıkta 100 g suda çözünebilen en büyük kütledir. Gazlarda basınç da belirtilir.",
  "Sıcaklık artınca katıların çoğunun çözünürlüğü artar, bazılarınınki azalır. CO₂ gibi gazların sudaki çözünürlüğü ise bu sıcaklıklarda azalır.",
  "Çözünmüş miktar çözünürlükten azsa çözelti doymamış, ona eşitse doymuş, ondan çoksa aşırı doymuştur.",
  "Basınç artınca gazların çözünürlüğü artar; katılarınki fark edilir biçimde değişmez.",
]

export const MATEMATIK = [
  "Çözünen kütle = dökülen kütle − dipte kalan kütle. Örnek (KNO₃, 20 °C): 50,0 − 18,4 = 31,6 g",
  "Kristal kütlesi = çözünmüş kütle − soğuk sıcaklıktaki çözünürlük. Örnek (100 g suda): 61,3 − 31,6 = 29,7 g",
  "Su miktarı değişirse çözünen kütle de aynı oranda değişir. Örnek (KNO₃, 20 °C, 250 g su): 31,6 × 2,5 = 79,0 g",
  "Gazda çözünürlük, o gazın basıncıyla doğru orantılıdır. Örnek (CO₂, 20 °C): 0,17 × 4 ≈ 0,68 g",
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Çok sıcak yaz günlerinde sığ bir gölde balıkların su yüzeyine çıkıp ağızlarını açıp kapadığı görülüyor. Bunun en olası nedeni nedir?",
    secenekler: [
      {
        id: "cok-oksijen",
        metin: "Isınan suda daha çok oksijen çözünür, balıklar rahatsız olur",
        geriBildirim: b("Görev 5'i hatırla.", "Su 5 °C'tan 40 °C'a ısınınca CO₂'nin çözünürlüğü azalmıştı. Oksijen de bir gaz."),
      },
      {
        id: "az-oksijen",
        metin: "Isınan suda daha az oksijen çözünür, balıklar yeterince oksijen bulamaz",
        dogru: true,
        geriBildirim: b("Doğru.", "Oksijenin sudaki çözünürlüğü de sıcaklık artınca azalır. Soğuk denizlerin balık yönünden zengin olmasında bunun payı vardır."),
      },
      {
        id: "tuz-azalir",
        metin: "Isınan suda tuzlar çöker, su tatlılaşır",
        geriBildirim: b("Görev 2'ye bak.", "Yemek tuzunun çözünürlüğü ısınınca azalmadı, biraz arttı. Balığın yüzeyde aradığı şeyi düşün."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Kavanozdaki bal birkaç ay sonra şekerlendi; içinde kristaller oluştu. Bu ne anlama gelir?",
    secenekler: [
      {
        id: "bozuldu",
        metin: "Bal bozulmuştur, yenmez",
        geriBildirim: b("Kristal, bozulma belirtisi değildir.", "Bal, az suda çok şekerin çözündüğü bir karışımdır. Görev 4'teki berrak çözeltiye ne olmuştu?"),
      },
      {
        id: "seker-katilmis",
        metin: "Balın içine kesinlikle şeker katılmıştır",
        geriBildirim: b("Yalnızca kristale bakarak bunu söyleyemezsin.", "Katkısız bal da kristallenir. Görev 4'teki çözeltiye de sonradan madde eklenmemişti."),
      },
      {
        id: "asiri-doymus-bal",
        metin: "Bal aşırı doymuş bir çözeltidir; fazla şeker zamanla kristallenmiştir",
        dogru: true,
        geriBildirim: b("Doğru.", "Balda en çok glikoz kristallenir. Kavanoz ılık suda bekletilirse kristaller yeniden çözünür."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: Aynı ısıtma, KNO₃ ile CO₂'nin suda çözünen miktarını neden ters yönde değiştirdi?"


/** Denklemin iki yanı; ok, kapta olana göre konur */
export const DENKLEM = {
  kno3: ['KNO₃(k)', 'K⁺(suda) + NO₃⁻(suda)'],
  nacl: ['NaCl(k)', 'Na⁺(suda) + Cl⁻(suda)'],
  seryum: ['Ce₂(SO₄)₃(k)', '2Ce³⁺(suda) + 3SO₄²⁻(suda)'],
  asetat: ['CH₃COONa·3H₂O(k)', 'CH₃COO⁻(suda) + Na⁺(suda) + 3H₂O(s)'],
  seker: ['C₁₂H₂₂O₁₁(k)', 'C₁₂H₂₂O₁₁(suda)'],
  co2: ['CO₂(g)', 'CO₂(suda)'],
} as const
/** Ekranda görevlerin dışında duran metinler */
export const NOT = {
  ciftOk: 'Çift yönlü ok (⇌), iki olayın birlikte ve aynı hızda sürdüğünü gösterir. Bu yüzden miktarlar değişmez.',
  katiYok: 'Kapta çözünmemiş katı yok',
  bekle: 'Bekle, çözünme sürüyor',
  elektrolit: 'Çözeltisi elektriği ileten maddeye **elektrolit**, iletmeyene **elektrolit olmayan** madde denir. KNO₃ ve NaCl suda iyonlarına ayrılır, şeker ayrılmaz.',
  iyonDegisimi: 'Kristalden iyon ayrılır, çözeltiden iyon kristale katılır. İkisi aynı hızda olduğu için kristalin kütlesi değişmez.',
  basincKati: 'Bu basınçlarda katının çözünürlüğü ölçülebilir biçimde değişmez.',
}
export const TANIM = {
  metin: 'Bir maddenin çözünürlüğü, {belirli bir sıcaklıkta} {100 g suda} çözünebilen {en büyük kütlesidir}.',
  ek: ['karıştırma süresince', 'bir bardak suda', 'ilk çözünen kütlesidir'],
  yanlis: b('Tablona bak.', 'Aynı suyu ve aynı sıcaklığı kullanmasaydın bu üç sayıyı karşılaştırabilir miydin?'),
}
export const AYIR = {
  metin: 'Beş çözeltiyi önce doygunluğuna, sonra elektriği iletmesine göre ayır.',
  cozeltiler: [
    { id: 'kno3-60', ad: "60 °C'ta 61,3 g KNO₃", doygunluk: 'Doymamış', elektrolit: 'Elektrolit' },
    { id: 'kno3-20', ad: "20 °C'ta 31,6 g KNO₃, dibinde kristal", doygunluk: 'Doymuş', elektrolit: 'Elektrolit' },
    { id: 'asetat-20', ad: "20 °C'ta 80,0 g sodyum asetat, berrak", doygunluk: 'Aşırı doymuş', elektrolit: 'Elektrolit' },
    { id: 'seker-50', ad: "20 °C'ta 50,0 g şeker", doygunluk: 'Doymamış', elektrolit: 'Elektrolit olmayan' },
    { id: 'seker-201', ad: "20 °C'ta 201,9 g şeker", doygunluk: 'Doymuş', elektrolit: 'Elektrolit olmayan' },
  ],
  yanlis1: b('O sıcaklıktaki çözünürlükle karşılaştır.', 'Çözünmüş miktar ondan az mı, ona eşit mi, ondan çok mu?'),
  yanlis2: b("Görev 1'e bak.", 'Hangi maddenin çözeltisi elektriği iletmişti?'),
}
