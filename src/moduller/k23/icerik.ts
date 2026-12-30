import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/k23.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })

export const ON_BILGI = "Bir tanecik elektron verirse **yükseltgenir**, elektron alırsa **indirgenir**. İkisi hep birlikte olur. Çinko-bakır pilinde iki metal levha, kendi iyonlarını içeren iki ayrı çözeltiye daldırılır."

export const SORU: Soru = {
    id: "soru",
    metin: "Bu pilde iki kabı bir **tuz köprüsü** bağlar. Bir arkadaşın şöyle diyor: \"Elektronlar telden gider, tuz köprüsünden geri döner.\" Sen ne düşünürsün?",
    secenekler: [
      {
        id: "elektron-doner",
        metin: "Katılıyorum. Devrenin tamamlanması için elektronlar geri dönmeli.",
        karsilik: b("Bunu sınayalım.", "Köprüyü çıkaracak, sonra farklı köprüler takacaksın. Köprüden geçen tanecikleri de sayacaksın."),
        geriBildirim: b("Devre tamamlanmalı, ama köprüde elektronla değil.", "Köprüden geçen elektron sayacı 0'da kaldı. Geçenler K⁺ ve NO₃⁻ iyonlarıydı."),
      },
      {
        id: "kopru-gereksiz",
        metin: "Katılmıyorum. Tuz köprüsü kapları birbirine bağlayan bir parçadır; akıma etkisi yoktur.",
        karsilik: b("Köprüyü çıkarınca ne olacağına bak.", "Ampermetreyi izle."),
        geriBildirim: b("Katılmamakta haklıydın, ama köprü gereksiz değildi.", "Köprüyü çıkarınca akım 5,0 mA'den 0'a indi. Köprü, iki kaptaki yük dengesini iyonlarla korudu."),
      },
      {
        id: "iyon-gecer",
        metin: "Katılmıyorum. Köprüden elektron değil, iyon geçer.",
        dogru: true,
        karsilik: b("Peki hangi iyon hangi kaba gider?", "Tahminini bir kenara yaz. Deney bitince karşılaştır."),
        geriBildirim: b("Doğru yoldaydın.", "K⁺ iyonları bakır kabına, NO₃⁻ iyonları çinko kabına gitti. Elektronlar yalnızca telden geçti."),
      },
      {
        id: "emin-degil",
        metin: "Emin değilim.",
        karsilik: b("İyi bir başlangıç.", "Bir telde, bir köprüde hangi taneciklerin gittiğini sayacaksın."),
        geriBildirim: b("Artık elinde kanıt var.", "Telden elektron, köprüden iyon geçti. Şekerli suyla yapılan köprüde iyon yoktu, akım da olmadı."),
      },
    ],
  }

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "Çinko-bakır pili günlerce çalışıyor. Çinko levhanın kütlesi ne olur?",
    secenekler: [
      {
        id: "cinko-artar",
        metin: "Artar; üzerinde madde birikir.",
        geriBildirim: b("Artan, bakır levhaydı.", "536 saatte bakır 3,18 g ağırlaştı, çinko 3,27 g hafifledi."),
      },
      {
        id: "cinko-azalir",
        metin: "Azalır; çinko çözeltiye geçer.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Her Zn atomu iki elektron verip Zn²⁺ olarak çözeltiye geçti. 536 saatte çinko 3,27 g azaldı."),
      },
      {
        id: "cinko-ayni",
        metin: "Değişmez; yalnızca elektron verir, elektron çok hafiftir.",
        geriBildirim: b("Elektronu veren atom da yerinde kalmadı.", "Zn²⁺ iyonu olup çözeltiye geçti. 536 saatte levha 3,27 g hafifledi."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Bu kez çinko yok: bir kapta bakır, ötekinde gümüş var; her metal kendi iyonunun çözeltisinde. Bu pilde hangisi anot olur, yani yükseltgenir?",
    secenekler: [
      {
        id: "bakir-anot",
        metin: "Bakır",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Bakırın standart indirgenme potansiyeli (+0,34 V) gümüşünkinden (+0,80 V) küçük. Bakır yükseltgendi; gerilim 0,46 V oldu."),
      },
      {
        id: "gumus-anot",
        metin: "Gümüş; bakır her zaman katottur.",
        geriBildirim: b("Bakır çinkonun yanında katottu, gümüşün yanında anot oldu.", "Hangi metalin anot olacağını eşi belirler."),
      },
      {
        id: "pil-olmaz",
        metin: "Hiçbiri; çinko olmadan pil çalışmaz.",
        geriBildirim: b("Çinko gerekmedi.", "Bakır ile gümüş 0,46 V verdi. Gereken, standart indirgenme potansiyelleri farklı iki yarı hücre."),
      },
    ],
  },
]

export const GOREVLER = {
  g1: {
    baslik: "Tel yokken",
    metin: "Dört levhayı dört çözeltiye daldır: çinkoyu CuSO₄'e, bakırı ZnSO₄'e, bakırı AgNO₃'e, gümüşü CuSO₄'e. Biraz bekle. Hangisinde değişim var?",
    ipucu: "Levhanın yüzeyine ve çözeltinin rengine birlikte bak.",
    soru: {
      id: "g1",
      metin: "Çinko levhanın üzerindeki kırmızımsı kahverengi katı nereden geldi?",
      secenekler: [
        {
          id: "cinko-pasi",
          metin: "Çinko paslandı",
          geriBildirim: b("Rengi ve çözeltiyi birlikte düşün.", "Mavi renk de soluyor; çözeltiden bir şey eksiliyor."),
        },
        {
          id: "boya-yapisti",
          metin: "Mavi çözelti levhaya yapışıp kurudu",
          geriBildirim: b("Levha çözeltinin içinde, kurumuyor.", "Ayrıca katı mavi değil. Tanecik görünümünde Cu²⁺ iyonlarını izle."),
        },
        {
          id: "bakir-olustu",
          metin: "Çözeltideki Cu²⁺ iyonları çinkodan elektron alıp bakır atomuna dönüştü",
          dogru: true,
          geriBildirim: b("Evet.", "Çinko elektron verdi, yani yükseltgendi. Cu²⁺ elektron aldı, yani indirgendi. Elektron alıp verilen bu tepkimelere **redoks tepkimesi** denir."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Pili kur",
    metin: "Şimdi çinko ile Cu²⁺'yı ayır. Bir kaba çinko levha ile ZnSO₄, ötekine bakır levha ile CuSO₄ koy. Levhaları telle voltmetreye bağla, tuz köprüsünü tak ve gerilimi (voltajı) oku.",
    ipucu: "Voltmetre 0 gösteriyorsa sırayla bak: İki tel bağlı mı, köprünün iki ucu da çözeltide mi?",
    soru: {
      id: "g2",
      metin: "Pil çalışırken elektronlar telde hangi yöne gider?",
      secenekler: [
        {
          id: "bakirdan-cinkoya",
          metin: "Bakırdan çinkoya; akım artı uçtan eksi uca gider",
          geriBildirim: b("Akımın yönü ile elektronun yönü terstir.", "Akım, devrede artıdan eksiye gider diye kabul edilir. Elektronları veren metal hangisiydi?"),
        },
        {
          id: "yon-yok",
          metin: "Belirli bir yön yoktur; iki metalde de elektron vardır",
          geriBildirim: b("İki metalde de elektron var, ama eğilimleri farklı.", "Görev 1'de çinko elektron verdi, Cu²⁺ aldı."),
        },
        {
          id: "cinkodan-bakira",
          metin: "Çinkodan bakıra",
          dogru: true,
          geriBildirim: b("Evet.", "Zn atomları elektron bırakır. Elektronlar telden bakır levhaya gider, orada Cu²⁺ iyonlarına geçer."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Köprüyü çıkar",
    metin: "Pil şimdi bir dirence bağlı; akım 5,0 mA. Birazdan tuz köprüsünü çıkaracaksın. Sence tuz köprüsü ne işe yarıyor? Hipotezini seç.",
    metin2: "Köprüyü çıkar ve ampermetreyi oku. Sonra içinde şekerli su olan köprüyü, en son KNO₃ köprüsünü tak. Köprüden ve telden geçen tanecikleri say.",
    ipucu: "Şekerli suda çok sayıda molekül var, ama iyon yok.",
    soru: {
      id: "g3",
      metin: "Tuz köprüsü pilin çalışmasını nasıl sağlıyor?",
      secenekler: [
        {
          id: "elektron-tasiyor",
          metin: "Elektronları bakır kabından çinko kabına geri taşıyor",
          geriBildirim: b("Verin bunu desteklemiyor.", "Köprüden geçen elektron sayacı 0'da kaldı. Elektronlar bakır levhada Cu²⁺ iyonlarına geçti; geri dönmeleri gerekmiyor."),
        },
        {
          id: "karistiriyor",
          metin: "İki çözeltiyi karıştırıp tepkimeyi başlatıyor",
          geriBildirim: b("Karışsaydı pil zayıflardı.", "Cu²⁺ çinkoya ulaşırsa elektronlar telden değil, doğrudan geçer; Görev 1'deki gibi. Köprü çözeltileri ayrı tutar."),
        },
        {
          id: "iyon-dengesi",
          metin: "İyonlarıyla iki kabın yükünü dengeliyor",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Çinko kabında Zn²⁺ artıyor, NO₃⁻ gelip dengeliyor. Bakır kabında Cu²⁺ azalıyor, K⁺ gelip dengeliyor. Denge kurulmazsa akım hemen durur."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Eşini değiştir",
    metin: "Dört yarı hücrenden ikişer ikişer pil kur. Her pilde gerilimi oku ve hangi metalin anot olduğunu bul. Tablodaki altı pilin hepsini dene.",
    ipucu: "Voltmetre artı değer gösterirken \"−\" ucuna bağlı olan metal anottur.",
    soru: {
      id: "g4",
      metin: "Bir pilde hangi metalin anot olacağını ne belirler?",
      secenekler: [
        {
          id: "bakir-hep-katot",
          metin: "Metalin kendisi; örneğin bakır her zaman katottur",
          geriBildirim: b("Bakır - gümüş piline bak.", "Orada bakır anot oldu."),
        },
        {
          id: "yeri",
          metin: "Kabın yeri; soldaki elektrot anottur",
          geriBildirim: b("Kapların yerini değiştir ve yeniden ölç.", "Anot yine aynı metal. Solda çizmek yalnızca bir alışkanlık."),
        },
        {
          id: "kucuk-olan",
          metin: "İkisinden standart indirgenme potansiyeli küçük olan anottur",
          dogru: true,
          geriBildirim: b("Evet.", "Gerilim = katodun potansiyeli − anodun potansiyeli. Örnek: 0,80 − 0,34 = 0,46 V. Sonuç artıysa tepkime istemlidir."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Pilin ömrü",
    metin: "Zn/Cu pilini dirence bağla ve zamanı hızlandır. Levhaların kütlesini, derişimleri ve gerilimi izle. Pil ne zaman bitiyor?",
    ipucu: "Hangi madde ilk önce tükeniyor?",
    soru: {
      id: "g5",
      metin: "Bu pil neden bitti?",
      secenekler: [
        {
          id: "elektron-tukendi",
          metin: "İçindeki elektronlar tükendiği için",
          geriBildirim: b("Elektronlar yok olmadı.", "Çinkodan çıkanlar Cu²⁺ iyonlarına geçti. Tablodaki hangi değer sıfıra indi?"),
        },
        {
          id: "kutle-esit",
          metin: "İki levhanın kütlesi eşitlendiği için",
          geriBildirim: b("Kütleler pili durdurmaz.", "Tepkimeye girecek madde kalıp kalmadığına bak."),
        },
        {
          id: "madde-tukendi",
          metin: "Tepkimeye giren Cu²⁺ iyonları tükendiği için",
          dogru: true,
          geriBildirim: b("Evet.", "Elektronları alacak Cu²⁺ kalmayınca tepkime durur. Daha çok Cu²⁺ ve yeterli çinko, daha uzun ömür demektir; standart gerilim ise yine 1,10 V'tur."),
        },
      ],
    } as Soru,
  },
}

export const GUVENLIK = [
  "Koruyucu gözlük ve eldiven tak. Bakır sülfat ve çinko sülfat göze zarar verir. Gümüş nitrat cildi yakar ve lekeler",
  "Kuru pili kesme, açma veya ısıtma; içindeki maddeler cildi ve gözü yakabilir",
  "Artık çözeltiler lavaboya dökülmez, atık kabında toplanır",
  "Standart hidrojen yarı hücresindeki hidrojen gazı çok yanıcıdır; burada yalnızca kart olarak gösterilir",
  "Bunu evde denemeyin",
]

export const ZINCIR = [
  { neden: "Çinkonun elektron verme eğilimi bakırınkinden büyüktür.", sonuc: "Çinko yükseltgenir, Cu²⁺ indirgenir; elektronlar telde çinkodan bakıra gider." },
  { neden: "Elektron alışverişi doğrudan değil, telden olur.", sonuc: "Kimyasal enerji elektrik enerjisine dönüşür." },
  { neden: "Çinko kabında Zn²⁺ artar, bakır kabında Cu²⁺ azalır.", sonuc: "Tuz köprüsünün iyonları iki kabı da nötr tutar. Köprü olmazsa akım durur." },
  { neden: "İki yarı hücrenin standart indirgenme potansiyelleri farklıdır.", sonuc: "Potansiyeli küçük olan anot olur. Fark büyüdükçe gerilim büyür." },
  { neden: "Pil çalıştıkça tepkimeye giren maddeler azalır.", sonuc: "Gerilim yavaşça düşer; biri tükenince pil biter." },
]

export const OZET = [
  "Telden elektron, tuz köprüsünden iyon geçer.",
  "Anotta yükseltgenme, katotta indirgenme olur. Bir metalin anot mu katot mu olacağı eşine bağlıdır.",
  "Pil gerilimi, katodun standart indirgenme potansiyelinden anodunkinin çıkarılmasıyla bulunur.",
  "Pilin gerilimini yarı hücrelerin türü ve derişimleri, ömrünü tepkimeye giren maddelerin miktarı ve çekilen akım belirler.",
]

export const MATEMATIK = [
  "Standart pil gerilimi: E° = E°(katot) − E°(anot). Örnek (Zn/Cu): 0,34 − (−0,76) = 1,10 V",
  "Nernst eşitliği (25 °C): E = E° − (0,0592 ÷ n) × log Q. Zn/Cu pilinde n = 2 ve Q = [Zn²⁺] ÷ [Cu²⁺]",
  "Örnek: [Zn²⁺] = 1,0 M ve [Cu²⁺] = 0,010 M ise Q = 100, log Q = 2; E = 1,10 − 0,0592 ≈ 1,04 V",
  "Taşınan yük: akım × süre. Örnek: 0,0050 A × 536 saat × 3600 s ≈ 9650 C; bu, yaklaşık 0,10 mol elektrondur.",
  "2 mol elektron 1 mol Zn çözer: 0,050 mol × 65,38 g/mol = 3,27 g",
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Kumandadaki kuru pilin içinde aslında ıslak bir macun vardır. Eski bir pilde bu macun kurumuş; metali ve öteki maddeleri tükenmediği hâlde pil akım vermiyor. Neden?",
    secenekler: [
      {
        id: "elektron-gecemez",
        metin: "Elektronlar kuru macundan geçemediği için",
        geriBildirim: b("Macunun görevi elektron taşımak değildi.", "Zn/Cu pilinde köprüden hangi tanecikler geçiyordu?"),
      },
      {
        id: "metal-bitti",
        metin: "Metal tükendiği için",
        geriBildirim: b("Soruya yeniden bak.", "Metal duruyor. Eksilen şey su."),
      },
      {
        id: "iyon-gidemez",
        metin: "İyonlar kuru macunda hareket edemediği için",
        dogru: true,
        geriBildirim: b("Doğru.", "Macun, tuz köprüsünün yaptığı işi görür. İyonlar ilerleyemezse yük dengesi kurulmaz ve akım durur."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Nikelin (Ni²⁺/Ni) standart indirgenme potansiyeli −0,26 V, demirinki (Fe²⁺/Fe) −0,44 V. İkisinden standart koşullarda bir pil kuruluyor. Hangisi doğrudur?",
    secenekler: [
      {
        id: "ikisi-eksi",
        metin: "İkisi de eksi olduğu için pil oluşmaz",
        geriBildirim: b("Önemli olan işaret değil, fark.", "Çinko - demir pilini hatırla: ikisi de eksiydi, 0,32 V okudun."),
      },
      {
        id: "nikel-anot",
        metin: "Nikel anottur; gerilim 0,18 V'tur",
        geriBildirim: b("Gerilim doğru, anot ters.", "Hangisinin potansiyeli daha küçük: −0,26 mı, −0,44 mü?"),
      },
      {
        id: "demir-anot",
        metin: "Demir anottur; gerilim 0,18 V'tur",
        dogru: true,
        geriBildirim: b("Doğru.", "−0,44 daha küçük olduğu için demir yükseltgenir: −0,26 − (−0,44) = 0,18 V."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: Elektronlar geri dönmüyorsa tuz köprüsü neden gereklidir?"

export const NOT = {
  istemli: 'Kendiliğinden ilerleyen tepkimeye **istemli tepkime** denir. Burada elektronlar metalden iyona doğrudan geçti. Elektronları bir telden geçirebilirsek bu tepkimeden elektrik enerjisi elde edebiliriz.',
  oturmaz: 'Her metal kendi iyonunun çözeltisine konur',
  hidrojen: "Bütün potansiyeller, 0,00 V kabul edilen standart hidrojen yarı hücresine göre ölçülür. Standart koşullar: 25 °C sıcaklık, çözeltilerde 1 M derişim, gazlarda 1 atm basınç. Bu yarı hücrede metal levha yerine **platin** vardır. Platin tepkimeye girmez, yalnızca elektron iletir; böyle elektrotlara **inert elektrot** denir. Çinko bu yarı hücreyle 0,76 V'luk pilde anot, bakır 0,34 V'luk pilde katot olur.",
}
export const ETIKET_YANLIS = b('Adı renk veya yer belirlemez.', 'Yükseltgenmenin olduğu elektrot anot, indirgenmenin olduğu elektrot katottur.')
export const SIRALA_YANLIS = b('Pillerine bak.', 'Eşlerinin hepsinin yanında anot olan metal hangisi?')
