import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/k4.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })

export const ON_BILGI = "Farklı iki ametal atomu arasındaki bağda ortak elektronlar, elektronegatifliği büyük olan atoma daha yakın durur. Böyle bağa **polar kovalent bağ** denir. Bir ucu kısmen artı, öteki ucu kısmen eksi olan moleküle ise **polar molekül** denir."

export const SORU: Soru = {
    id: "soru",
    metin: "Bir arkadaşın şöyle diyor: \"Bir molekülün bağları polarsa molekülün kendisi de polardır.\" Sen ne düşünürsün?",
    secenekler: [
      {
        id: "bag-yeter",
        metin: "Katılıyorum. Molekül bağlardan oluşur; bağlar polarsa molekül de polardır.",
        karsilik: b("Bunu sınayalım.", "Bağları polar olan dört gazı elektrik alanına koyacaksın. Hepsi aynı davranacak mı?"),
        geriBildirim: b("Fikrin her molekülde tutmadı.", "CO₂'nin iki bağı da polar, ama molekülleri alanda yönelmedi. H₂O'nun bağları da polar, onun molekülleri yöneldi. Bağların uzayda nasıl durduğu sonucu değiştirdi."),
      },
      {
        id: "ortaklanmamis",
        metin: "Katılmıyorum. Molekülü polar yapan bağlar değil, ortaklanmamış elektron çiftleridir.",
        karsilik: b("İlginç bir fikir.", "Kuracağın moleküllerde ortaklanmamış çiftlerin nerede durduğuna ve hangi moleküllerin yöneldiğine bak."),
        geriBildirim: b("Katılmamakta haklıydın, ama gerekçen tutmadı.", "CO₂'de oksijenlerin üzerinde dört ortaklanmamış çift var, molekül yine de apolar. Belirleyici olan, bağ dipollerinin birbirini götürüp götürmediği."),
      },
      {
        id: "sekil",
        metin: "Katılmıyorum. Bağlara bakmak yetmez, molekülün şekli de önemlidir.",
        dogru: true,
        karsilik: b("Peki şekil neyi değiştirir?", "Aklındakini bir kenara yaz. Deney bitince karşılaştır."),
        geriBildirim: b("Doğru yoldaydın.", "CO₂'de iki bağ dipolü zıt yönlerde olduğu için birbirini götürdü. Açısal H₂O molekülünde götürmedi."),
      },
      {
        id: "emin-degil",
        metin: "Emin değilim.",
        karsilik: b("İyi bir başlangıç.", "Önce molekülleri kuracak, sonra döndürecek, en son elektrik alanında sınayacaksın."),
        geriBildirim: b("Artık elinde kanıt var.", "CO₂ ve H₂O'nun bağları polar. Yalnızca H₂O'nun molekülleri alanda yöneldi."),
      },
    ],
  }

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "Karbondioksit (CO₂) ve su buharını (H₂O) sırayla iki metal levhanın arasına koyup elektrik alanı uyguluyoruz. Hangisinin molekülleri alana göre yönelir?",
    secenekler: [
      {
        id: "ikisi-de",
        metin: "İkisininki de. İkisinin de bağları polar.",
        geriBildirim: b("Yalnızca su molekülleri yöneldi.", "Gösterge H₂O'da 0,53 pF, CO₂'de 0,07 pF arttı. CO₂'nin bağ dipolleri eşit ve zıt yönlü; toplamları sıfır."),
      },
      {
        id: "yalniz-su",
        metin: "Yalnızca suyunki.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Gösterge H₂O'da 0,53 pF, CO₂'de yalnızca 0,07 pF arttı. H₂O'nun bir ucu kısmen eksi, öteki ucu kısmen artı."),
      },
      {
        id: "yalniz-karbondioksit",
        metin: "Yalnızca karbondioksitinki. Çift bağda daha çok elektron var.",
        geriBildirim: b("Tersi oldu.", "CO₂'de iki tane çift bağ var, ama molekülün iki ucu birbirinin aynısı. Artı uç ile eksi uç oluşmadığı için molekül yönelmedi."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Amonyakta (NH₃) azot atomuna üç hidrojen bağlı. Dört atomun çekirdekleri uzayda nasıl durur?",
    secenekler: [
      {
        id: "duzlem",
        metin: "Hepsi aynı düzlemde; hidrojenler azotun çevresine eşit aralıklarla dizilir.",
        geriBildirim: b("Yalnızca üç bağ olsaydı böyle olurdu, ama azotta bir çift daha var.", "Ortaklanmamış elektron çifti bağları kendinden uzağa itti. Azot, üç hidrojenin düzleminin dışında kaldı ve bağ açısı 107° çıktı."),
      },
      {
        id: "piramit",
        metin: "Aynı düzlemde değil; azot, hidrojenlerin oluşturduğu düzlemin dışında kalır.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Azottaki ortaklanmamış elektron çifti de yer kaplıyor. Bağ açısı 107° çıktı; molekül alçak bir piramide benziyor."),
      },
      {
        id: "kagittaki",
        metin: "Kâğıda çizdiğimiz gibi; bağlar arasında 90° ve 180° vardır.",
        geriBildirim: b("Lewis yapısı şekli göstermez.", "Yalnızca hangi atomun hangisine bağlı olduğunu ve elektron çiftlerini gösterir. Modelde üç açının üçü de 107° çıktı."),
      },
    ],
  },
]

export const GOREVLER = {
  g1: {
    baslik: "Lewis yapısını kur",
    metin: "H₂O, CO₂, NH₃ ve CH₄ moleküllerini kur. Her atom, değerlik elektronlarıyla geliyor. Elektronları bağlayıcı çift veya ortaklanmamış çift olarak yerleştir, sonra \"Denetle\" düğmesine bas.",
    ipucu: "Bir atomun çevresinde elektron eksik kalıyorsa iki atom arasına bir çift daha koymayı dene.",
    soru: {
      id: "g1",
      metin: "Kurduğun dört yapının hepsinde hangi kural tutuyor?",
      secenekler: [
        {
          id: "hepsi-sekiz",
          metin: "Her atomun çevresinde 8 elektron var",
          geriBildirim: b("Hidrojene bak.", "Çevresinde yalnızca bir bağlayıcı çift, yani 2 elektron var."),
        },
        {
          id: "tek-cift",
          metin: "Bağlı iki atom arasında hep bir elektron çifti var",
          geriBildirim: b("CO₂'yi yeniden incele.", "Karbon ile her oksijenin arasında ikişer çift var; buna çift bağ denir."),
        },
        {
          id: "oktet-dublet",
          metin: "Hidrojenin çevresinde 2; karbon, azot ve oksijenin çevresinde 8 elektron var",
          dogru: true,
          geriBildirim: b("Evet.", "2 elektrona **dublet**, 8 elektrona **oktet** kuralı denir. Birçok molekül bu kurala uyar, ama uymayanlar da vardır."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Molekülü döndür",
    metin: "Kâğıtta CO₂ ile H₂O'nun ikisini de düz bir çizgi gibi yazabiliriz. İkisinde de merkez atoma iki atom bağlı. Sence uzayda şekilleri de aynı mı? Hipotezini nedeniyle birlikte seç.",
    metin2: "Dört molekülü sırayla aç ve her yönden döndür. Açıölçerle bağ açısını ölç. Sonra \"Ortaklanmamış çiftleri göster\" düğmesine bas ve merkez atomun çevresine yeniden bak.",
    ipucu: "Çift bağın iki çifti aynı yöndedir; bir grup sayılır. Merkez atomun çevresinde kaç grup olduğunu say.",
    soru: {
      id: "g2",
      metin: "CO₂ ile H₂O'nun şekilleri aynı mı? Neden?",
      secenekler: [
        {
          id: "atom-sayisi",
          metin: "Aynıdır; şekli, merkez atoma bağlı atomların sayısı belirler.",
          geriBildirim: b("Verin bunu desteklemiyor.", "İkisinde de merkez atoma iki atom bağlı, ama açı CO₂'de 180°, H₂O'da 104,5° çıktı."),
        },
        {
          id: "polar-bukuyor",
          metin: "Farklıdır; polar bağlar molekülü büker.",
          geriBildirim: b("CO₂'nin bağları da polar, ama molekül düz.", "Bağın polarlığı şekli açıklamıyor. Merkez atomlardaki ortaklanmamış çiftleri karşılaştır."),
        },
        {
          id: "cift-itmesi",
          metin: "Farklıdır; H₂O'da oksijenin ortaklanmamış çiftleri de yer kaplar ve bağları iter.",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Merkez atomun çevresindeki elektron grupları birbirini iter ve olabildiğince uzak durur. CO₂'de iki grup zıt yönlere açılır. H₂O'da dört grup vardır; ikisi ortaklanmamış çifttir."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Elektrik alanında sına",
    metin: "Hücreye sırayla CO₂, CH₄, NH₃ ve H₂O doldur. Her gazda elektrik alanını aç, moleküllere ve göstergeye bak, sonra kaydet. Ardından \"Bağ oklarını topla\" düğmesiyle her molekülün bağ dipollerini birleştir.",
    ipucu: "Önce moleküllere bak: Alan açılınca yöneliyorlar mı? Göstergedeki artış bunun kanıtıdır. Bağ dipolü oku, elektronları daha çok çeken atoma doğru çizilir; okun bir ucunda δ⁺, öteki ucunda δ⁻ yazar.",
    soru: {
      id: "g3",
      metin: "CO₂'nin bağları polar, ama molekülleri alanda yönelmedi. Neden?",
      secenekler: [
        {
          id: "aslinda-apolar",
          metin: "C=O bağları aslında apolar olduğu için",
          geriBildirim: b("Elektronegatiflik farkı sütununa bak.", "C=O bağında fark 0,89; N–H bağında 0,84. NH₃ molekülleri yöneldi, CO₂ molekülleri yönelmedi."),
        },
        {
          id: "agir",
          metin: "CO₂ molekülü ağır olduğu için dönemedi",
          geriBildirim: b("CH₄ ile karşılaştır.", "CH₄ molekülü H₂O'dan bile hafif, ama o da yönelmedi."),
        },
        {
          id: "goturur",
          metin: "İki bağ dipolü eşit büyüklükte ve zıt yönde olduğu için birbirini götürür",
          dogru: true,
          geriBildirim: b("Evet.", "Molekül doğrusal; oklar iki yana doğru ve eşit. Toplamları sıfır. H₂O'da ise bağlar arasında 104,5° var, oklar birbirini götürmez."),
        },
      ],
    } as Soru,
  },
  g4_9: {
    baslik: "Ölçütünü kur",
    metin: "Metanın (CH₄) bir hidrojenini klor atomuyla değiştir: klorometan (CH₃Cl) oldu. Karbonda yine ortaklanmamış elektron çifti yok ve molekül yine dörtyüzlüye benziyor. Sence CH₃Cl molekülleri elektrik alanında yönelir mi? Hipotezini seç.",
    metin2: "CH₃Cl ile hidrojen klorürün (HCl) Lewis yapısını kur, sonra ikisini de ölç. Bağ oklarını topla. Yedi molekülü \"polar\" ve \"apolar\" kutularına ayır ve ölçüt kartını doldur.",
    ipucu: "Klorun 7 değerlik elektronu var. Bağ oklarına bakarken şunu sor: Hepsi eşit mi, birbirini tamamen götürüyor mu?",
    soru: {
      id: "g4_9",
      metin: "CH₃Cl molekülleri elektrik alanında yönelir mi?",
      secenekler: [
        {
          id: "dortyuzlu",
          metin: "Yönelmez; dörtyüzlü moleküller CH₄ gibi apolardır.",
          geriBildirim: b("Verin bunu desteklemiyor.", "Gösterge 0,61 pF arttı. CH₄'te dört bağ birbirinin aynısıydı; burada biri farklı."),
        },
        {
          id: "ortaklanmamis-yok",
          metin: "Yönelmez; karbonda ortaklanmamış elektron çifti yok.",
          geriBildirim: b("Ortaklanmamış çift iyi bir ipucu, ama tek ölçüt değil.", "Karbonda ortaklanmamış çift yok, yine de dipol momenti 1,87 D çıktı. Bağ dipollerinin toplamına bakmak gerekir."),
        },
        {
          id: "esit-degil",
          metin: "Yönelir; C–Cl bağının dipolü, C–H bağlarınınkilerle birbirini götürmez.",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Klor elektronları kendine çeker; klorun olduğu uç kısmen eksi, hidrojenlerin olduğu uç kısmen artı olur. Dipol momenti 1,87 D."),
        },
      ],
    } as Soru,
  },
  g4_12: {
    baslik: "Tek, çift ve üçlü bağ",
    metin: "C₂H₆, C₂H₄ ve C₂H₂'de iki karbon arasında sırayla tek, çift ve üçlü bağ var. Her karbonun çevresindeki elektron gruplarını say ve o kadar **hibrit orbital** oluştur. Hibrit orbitalleri uç uca, hibritleşmeyen p orbitallerini yan yana örtüştür. Hangi bağ nasıl oluşuyor?",
    ipucu: "Karbonun 2s orbitali ile üç tane 2p orbitali var. Hibritleşmeye girmeyen p orbitali olduğu gibi kalır.",
    soru: {
      id: "g4_12",
      metin: "C₂H₄'te iki karbon arasındaki çift bağ nasıl oluşur?",
      secenekler: [
        {
          id: "iki-sigma",
          metin: "İki çift sp² orbitali uç uca örtüşür; iki σ bağı oluşur",
          geriBildirim: b("Bir karbonun üç sp² orbitalini izle.", "İkisi hidrojenlere gidiyor. Öteki karbon için yalnızca bir tane kalıyor."),
        },
        {
          id: "iki-pi",
          metin: "İki çift p orbitali yan yana örtüşür; iki π bağı oluşur",
          geriBildirim: b("Kalan p orbitallerini say.", "C₂H₄'te her karbonda hibritleşmeyen yalnızca bir p orbitali var."),
        },
        {
          id: "sigma-pi",
          metin: "sp² orbitalleri uç uca örtüşüp bir σ bağı, p orbitalleri yan yana örtüşüp bir π bağı oluşturur",
          dogru: true,
          geriBildirim: b("Evet.", "Çift bağın iki bağı aynı değildir: biri σ, biri π. Üçlü bağda bir σ, iki π bağı vardır."),
        },
      ],
    } as Soru,
  },
  g5_12: {
    baslik: "Hibritleşmeden şekle",
    metin: "2. periyot elementlerinin hidrojenli beş bileşiği seni bekliyor. Her birinde elektron gruplarını say, hibritleşmeyi seç, VSEPR gösterimini yaz ve modeli döndürüp şeklini bul. VSEPR, değerlik katmanındaki elektron çiftlerinin birbirini itmesi demektir. Gösterimde A merkez atomu, X bağlı atomu, E ortaklanmamış elektron çiftini anlatır.",
    ipucu: "Hibrit orbitallerin sayısı, bağlı atomlar ile ortaklanmamış çiftlerin toplamı kadardır.",
    soru: {
      id: "g5_12",
      metin: "BH₃ ile NH₃'ün ikisinde de merkez atoma üç hidrojen bağlı. Şekilleri neden farklı?",
      secenekler: [
        {
          id: "daha-polar",
          metin: "N–H bağı B–H bağından daha polar olduğu için",
          geriBildirim: b("N–H gerçekten daha polar, ama şekli bu belirlemiyor.", "CO₂'nin polar bağlarını hatırla: molekül yine de doğrusaldı."),
        },
        {
          id: "atom-boyu",
          metin: "Bor atomu azottan büyük olduğu için",
          geriBildirim: b("Elektron grubu sütununa bak.", "BH₃'te 3, NH₃'te 4 grup var. Üç grup bir düzlemde yayılır, dört grup dörtyüzlünün köşelerine açılır."),
        },
        {
          id: "grup-sayisi",
          metin: "Azotta bir de ortaklanmamış elektron çifti olduğu için; grup sayısı ve hibritleşme değişir",
          dogru: true,
          geriBildirim: b("Evet.", "BH₃'te üç grup, sp² ve 120°. NH₃'te dört grup, sp³ ve 107°. Ortaklanmamış çift bağları biraz daha çok iter; bu yüzden açı 109,5°'tan küçük."),
        },
      ],
    } as Soru,
  },
}

export const GUVENLIK = [
  "Koruyucu gözlük ve ısıya dayanıklı eldiven tak. Hücre 120 °C'tadır",
  "Amonyak, hidrojen klorür ve klorometan zehirlidir; metan ve klorometan yanıcıdır. Bu ölçüm yalnızca çeker ocakta, uzman denetiminde yapılır",
  "Bunu evde denemeyin",
]

export const ZINCIR = [
  { neden: "Merkez atomun çevresindeki elektron grupları birbirini iter.", sonuc: "Gruplar olabildiğince uzağa açılır; molekülün şekli böyle oluşur." },
  { neden: "Merkez atomda ortaklanmamış elektron çifti vardır.", sonuc: "O da yer kaplar ve bağları iter. Bu yüzden H₂O açısal, NH₃ piramit biçimindedir." },
  { neden: "Polar bağların dipolleri eşittir ve birbirini götürecek yönlerdedir.", sonuc: "Molekülün dipol momenti sıfır olur; molekül apolardır: CO₂ ve CH₄." },
  { neden: "Polar bağların dipolleri birbirini götürmez.", sonuc: "Molekülün bir ucu kısmen artı, öteki ucu kısmen eksi olur; molekül polardır ve elektrik alanında yönelir: H₂O ve NH₃." },
]

export const OZET = [
  "Lewis yapısı elektronların nasıl paylaşıldığını gösterir; molekülün uzaydaki şeklini göstermez.",
  "Şekli, merkez atomun çevresindeki bağlayıcı ve ortaklanmamış elektron çiftlerinin birbirini itmesi belirler.",
  "Bir molekülün polar olması için polar bağ yetmez; bağ dipollerinin birbirini götürmemesi de gerekir.",
]

export const MATEMATIK = [
  "Elektronegatiflik farkı: büyük değerden küçük değer çıkarılır. Örnek (C=O): 3,44 − 2,55 = 0,89",
  "Bağlayıcı çift sayısı (oktet ve dublet kuralına uyan moleküllerde): (gereken elektron − değerlik elektronu) ÷ 2. Örnek (CO₂): (24 − 16) ÷ 2 = 4",
  "İki eşit bağ dipolünün toplamı: 2 × bağ dipolü × cos(bağ açısı ÷ 2). CO₂ için açı 180°, cos 90° = 0; toplam sıfırdır.",
  "Aynı bağıntı H₂O'da: 2 × 1,52 D × cos 52,25° ≈ 1,86 D. Buradaki 1,52 D, ölçülen dipol momentinden geriye doğru bulunmuştur.",
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Karbon tetraklorürde (CCl₄) karbona dört klor bağlı ve molekül düzgün dörtyüzlü. C–Cl bağları polar. CCl₄ molekülleri elektrik alanında yönelir mi?",
    secenekler: [
      {
        id: "dort-polar",
        metin: "Yönelir; dört polar bağın etkisi toplanıp büyür",
        geriBildirim: b("Okları çizmeyi dene.", "Dört eşit ok, dörtyüzlünün dört köşesine doğru gider. CH₄'te bu okların toplamı kaçtı?"),
      },
      {
        id: "cl-apolar",
        metin: "Yönelmez; C–Cl bağları aslında apolardır",
        geriBildirim: b("Sonucun doğru, gerekçen değil.", "Karbonun elektronegatifliği 2,55, klorunki 3,16; bağ polardır. Yönelmemenin başka bir nedeni var."),
      },
      {
        id: "dort-esit",
        metin: "Yönelmez; dört eşit bağ dipolü birbirini götürür",
        dogru: true,
        geriBildirim: b("Doğru.", "CCl₄'ün dipol momenti sıfırdır. Polar bağlardan apolar bir molekül oluşur; tıpkı CO₂ gibi."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Çürük yumurtanın kokusu hidrojen sülfürden (H₂S) gelir. Kükürt, periyodik tabloda oksijenin hemen altındadır; değerlik elektronu sayısı da aynıdır. H₂S molekülü için ne beklersin?",
    secenekler: [
      {
        id: "dogrusal-apolar",
        metin: "Doğrusal ve apolar; CO₂ gibi, merkez atoma iki atom bağlı",
        geriBildirim: b("Kükürdün çevresindeki bütün çiftleri say.", "İki hidrojen bağlı, ama kükürdün değerlik elektronlarından kullanılmayan dört tane daha var."),
      },
      {
        id: "dogrusal-polar",
        metin: "Doğrusal ve polar; bağları polar olduğu için",
        geriBildirim: b("İki eşit bağ düz bir çizgide olsaydı ne olurdu?", "CO₂'yi hatırla: oklar birbirini götürürdü."),
      },
      {
        id: "acisal-polar",
        metin: "Açısal ve polar; kükürtte iki ortaklanmamış elektron çifti var",
        dogru: true,
        geriBildirim: b("Doğru.", "H₂O'ya benzer. Bağ açısı ondan küçüktür, yaklaşık 92°; dipol momenti 0,98 D'dir."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: CO₂ ile H₂O'nun ikisinin de bağları polar. Peki neden biri apolar, öteki polar?"


/** 12. sınıfta zincire ve özete eklenenler; 9. sınıfta özete eklenen cümle */
export const ZINCIR_12 = [
  { neden: 'Merkez atomun s ve p orbitalleri, elektron grubu sayısı kadar hibrit orbital oluşturur.', sonuc: 'İki grupta sp, üç grupta sp², dört grupta sp³ hibritleşmesi olur; şekil bu orbitallerin yönlerinden çıkar.' },
  { neden: 'Hibrit orbitaller uç uca, hibritleşmeyen p orbitalleri yan yana örtüşür.', sonuc: 'Uç uca örtüşme σ, yan yana örtüşme π bağı oluşturur. Tek bağ bir σ, çift bağ bir σ ve bir π, üçlü bağ bir σ ve iki π bağıdır.' },
]
export const OZET_9 = "Merkez atomdaki ortaklanmamış çift iyi bir ipucudur, ama tek ölçüt değildir: CH₃Cl'de karbonun ortaklanmamış çifti yoktur, molekül yine de polardır."
export const OZET_12 = "Aynı sayıda atom bağlı olsa da hibritleşme farklı olabilir: BH₃'te sp², NH₃'te sp³."

/** Kapta ölçüm yapılmayan görevlerde maddenin gerçek görünüşü */
const OZEL = 'Bu molekül günlük koşullarda tek başına durmaz. Burada yalnızca model olarak incelenir.'
export const MADDE_KARTI: Partial<Record<string, string>> = {
  co2: 'Karbondioksit: renksiz gaz. Gazlı içeceklerdeki kabarcıklar.',
  h2o: 'Su: renksiz sıvı. Buharı da renksizdir; çaydanlığın ağzındaki beyaz bulut küçük su damlalarıdır.',
  nh3: 'Amonyak: keskin kokulu, renksiz, zehirli gaz.',
  ch4: 'Metan: renksiz, kokusuz, yanıcı gaz. Doğal gazın büyük bölümü.',
  c2h6: 'Etan: renksiz, yanıcı gaz.',
  c2h4: 'Eten: renksiz, yanıcı gaz. Olgunlaşan meyvelerden de çıkar.',
  c2h2: 'Etin (asetilen): renksiz, yanıcı gaz. Kaynakçılıkta kullanılır.',
  beh2: OZEL,
  bh3: OZEL,
}
export const DENETIM = {
  kaldi: b('Kullanılmayan elektron var.', 'Değerlik elektronlarının hepsini çiftlere yerleştir.'),
  eksik: b('Bir atomun çevresi eksik.', 'İşaretli atomun çevresindeki elektronları say: bağlayıcı çiftin iki elektronu da sayılır.'),
  fazla: b('Bir atomun çevresi fazla dolu.', 'Hidrojenin çevresinde 2, ötekilerin çevresinde 8 elektrondan çok olmamalı.'),
  /** Senaryoda yoktu: oktete uyan ama iki bağı farklı CO₂ yapısı için eklendi (PROJE.md bölüm 26) */
  esitsiz: b('Kural tutuyor, ama iki bağ farklı.', "CO₂'de iki bağın birbirinin aynısı olduğu ölçülmüştür. Bağlayıcı çiftleri iki yana eşit dağıt."),
  dogru: b('Yapı doğru.', 'Molekül tabloya eklendi.'),
}
/** Ekranda görevlerin dışında duran metinler */
export const NOT = {
  sigaolcer: 'Araya giren gaz elektrik alanına karşılık verirse göstergedeki sayı büyür. Molekülleri alana göre yönelen gaz, göstergeyi daha çok büyütür.',
  yonelme: 'Yönelme çok büyütülmüştür. Gerçekte moleküller durmadan döner ve çarpışır; alan yalnızca küçük bir fark yaratır.',
  onceAlan: 'Önce elektrik alanını aç',
  dipol: "Molekülleri yönelmeyen gazlarda da küçük bir artış var. Bunun nedeni, alanın moleküllerin elektronlarını biraz kaydırmasıdır. **Dipol momenti**, molekülün artı ve eksi uçlarının ne kadar ayrıldığını anlatır; birimi debye'dir (D). Dipol momenti sıfır olan molekül **apolar**, sıfırdan büyük olan **polardır**.",
  piKal: 'π bağı için iki p orbitali yan yana kalmalı',
  oktetDisi: 'Berilyumun çevresinde 4, borun çevresinde 6 elektron var. Bu iki molekül oktet kuralına uymaz.',
}
export const KUTU_YANLIS = b('Ölçümüne bak.', 'Bu gazda moleküller yöneldi mi, dipol momenti kaç?')
export const OLCUT = {
  metin: 'Bir molekülün polar olup olmadığına karar verirken önce {bağlar polar mı} diye bakarım. Polarsa sonra {bağ dipolleri birbirini götürüyor mu} diye bakarım. {Götürmüyorsa} molekül polardır.',
  ek: ['molekül ağır mı', 'kaç atom var', 'Götürüyorsa'],
  yanlis: b('Yedi molekülünle dene.', 'Bu ölçüt hangisinde yanlış sonuç veriyor?'),
}
export const GRUP_YANLIS = b('Grupları yeniden say.', 'Bağlı her atom bir gruptur; çift veya üçlü bağ da bir grup sayılır. Kaç grup varsa o kadar hibrit orbital gerekir.')
export const VSEPR_YANLIS = b('Ortaklanmamış çifti unuttun mu?', 'Bağlı atomlarla birlikte onu da say.')
