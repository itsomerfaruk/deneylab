import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/b13.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })


export const ON_BILGI = "Üst kolun önünde **pazı kası (biseps)**, arkasında **üç başlı kol kası (triseps)** vardır. İkisi de **kiriş (tendon)** denen sağlam yapılarla önkol kemiklerine tutunur. Önkol, dirsek **ekleminde** döner. Sinirlerden sinyal gelen kas **kasılır**, sinyal kesilince **gevşer**."

export const SORU: Soru = {
  id: "soru",
  metin: "Bir arkadaşın şöyle diyor: \"Pazı kası kısalınca kolu büker, uzayınca da kemiği iterek kolu açar.\" Sen ne düşünürsün?",
  secenekler: [
    {
      id: "iter",
      metin: "Katılıyorum. Kas kısalırken çeker, uzarken iter.",
      karsilik: b("Bunu sınayalım.", "Yalnızca pazı kasını kullanarak kolu hem bükmeyi hem açmayı deneyeceksin."),
      geriBildirim: b("Pazı kası kolu büktü, ama açamadı.", "Gevşeyince kiriş gevşedi, kemiğe itme kuvveti uygulamadı. Kolu açan, arkadaki üç başlı kol kasının çekmesiydi."),
    },
    {
      id: "kendiliginden",
      metin: "Katılmıyorum. Pazı kası gevşeyince kol kendiliğinden açılır.",
      karsilik: b("Peki kolu ne hareket ettiriyor?", "Önkolu masaya yatırıp pazı kasını gevşeteceksin. Kol açılacak mı?"),
      geriBildirim: b("Masada kol olduğu yerde kaldı.", "Pazı kası gevşedi, açı 90° olarak kaldı. Günlük hayatta kolu aşağı indiren çoğu zaman yer çekimidir; onu çıkarınca bir kasın çekmesi gerekti."),
    },
    {
      id: "baska-kas",
      metin: "Katılmıyorum. Kolu açmak için başka bir kasın çekmesi gerekir.",
      dogru: true,
      karsilik: b("O kas nerede olmalı?", "Kemiğe hangi yandan tutunursa kolu açabilir?"),
      geriBildirim: b("Doğru yoldaydın.", "Üç başlı kol kası dirseğin arkasına tutunur. O kasılınca önkol açıldı. İki hareketi de çeken bir kas yaptı."),
    },
    {
      id: "emin-degil",
      metin: "Emin değilim.",
      karsilik: b("İyi bir başlangıç.", "Önce iki kası tek tek çalıştıracak, sonra kasın içine ineceksin."),
      geriBildirim: b("Artık elinde kanıt var.", "Bükülürken pazı kası, açılırken üç başlı kol kası çekti. Hiçbiri itmedi."),
    },
  ],
}

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "Dirseğin 90° bükülü; avucunda bir kitabı hiç kıpırdatmadan tutuyorsun. O sırada pazı kasın ne yapıyor?",
    secenekler: [
      {
        id: "kasilmaz",
        metin: "Kasılmıyor; kol hareket etmediği için kas da çalışmıyor.",
        geriBildirim: b("Kol durdu, kas çalıştı.", "2 kg'lık yük sabit dururken pazı kası yaklaşık 200 N ile çekiyordu."),
      },
      {
        id: "kisaliyor",
        metin: "Kasılıyor ve durmadan kısalıyor.",
        geriBildirim: b("Kasıldığı doğru, kısaldığı değil.", "Kısalsaydı kol bükülürdü. Boyu aynı kaldı, çekme kuvveti yaklaşık 200 N'du."),
      },
      {
        id: "boyu-ayni",
        metin: "Kasılıyor, ama boyu değişmiyor.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Yük arttıkça çekme kuvveti arttı, kasın boyu değişmedi. Kasılma, kasın çekme kuvveti oluşturmasıdır; kısalma şart değildir."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Kasın içinde **aktin** ve **miyozin** denen iplikler sıra sıra dizilidir. Kas kısalırken bu ipliklere ne olur?",
    secenekler: [
      {
        id: "kisalir",
        metin: "İplikler de yay gibi kısalır.",
        geriBildirim: b("Ölçtüğün boylar değişmedi.", "Miyozin 1,60 µm, aktin 1,27 µm kaldı. Kısalan, ipliklerin kendisi değil, sarkomerdi."),
      },
      {
        id: "katlanir",
        metin: "İplikler kıvrılıp katlanır.",
        geriBildirim: b("İplikler düz kaldı.", "Sarkomer 3,40 µm'den 2,60 µm'ye indi, iplikler aynı boyda iç içe girdi."),
      },
      {
        id: "kayar",
        metin: "İpliklerin boyu değişmez, birbirinin arasına kayarlar.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Miyozin 1,60 µm, aktin 1,27 µm kaldı; sarkomer 0,80 µm kısaldı."),
      },
    ],
  },
]

export const GUVENLIK = [
  "Bu bir modeldir",
  "Kendi kolunla denerken ağır yük kullanma; ağrın veya sakatlığın varsa deneme"
]

export const GOREVLER = {
  g1: {
    baslik: "İki kas, iki hareket",
    metin: "Önce pazı kasına, sonra üç başlı kol kasına sinyal ver. Her seferinde önkolun hangi yöne döndüğünü ve hangi kasın kısaldığını yaz. Sonra dirseği 30°, 60°, 90° ve 120°'ye getirip iki kasın boyundaki değişimi kaydet.",
    ipucu: "Bir kas kısalırken ötekine de bak.",
    soru: {
      id: "g1",
      metin: "Kol bükülürken üç başlı kol kası neden uzuyor?",
      secenekler: [
        {
          id: "kendi-uzar",
          metin: "Sinyal alınca kendini uzattığı için",
          geriBildirim: b("Sinyal hangi kasa gitti?", "Üç başlı kol kası sinyal almadı. Kasılan pazı kasıydı."),
        },
        {
          id: "ikisi-calisir",
          metin: "Kolu bükmek için pazı kasına yardım ettiği için",
          geriBildirim: b("Üç başlı kol kasına tek başına sinyal ver.", "Kol büküldü mü, açıldı mı?"),
        },
        {
          id: "gerilir",
          metin: "Pazı kası önkolu çekince gevşek duran kas da gerildiği için",
          dogru: true,
          geriBildirim: b("Evet.", "Gevşek kas, öteki kasın hareketiyle uzar. Kendi kendine uzayan kas yoktur."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Kas itebilir mi?",
    metin: "Önkol masada, dirsek 90° bükülü. Birazdan pazı kasını gevşeteceksin; üç başlı kol kasına sinyal vermeyeceksin. Sence önkol ne yapar? Hipotezini seç.",
    metin2: "Pazı kasını gevşet ve kuvvet göstergesine bak. Önkolu elinle azıcık aç; kiriş kemiği itiyor mu? Sonra üç başlı kol kasına sinyal ver.",
    ipucu: "Kiriş bir ip gibidir. Bir ipin ucunu çekebilirsin; peki itebilir misin?",
    soru: {
      id: "g2",
      metin: "Masadaki kolda pazı kası gevşeyip öteki kasa sinyal gitmeyince önkol ne yapar?",
      secenekler: [
        {
          id: "itilerek-acilir",
          metin: "Pazı kası uzarken iter ve kol açılır",
          geriBildirim: b("Verin bunu desteklemiyor.", "Pazı kirişindeki kuvvet 0 N oldu; kiriş gevşedi. Kas kemiği itmedi, kol 90°'de kaldı."),
        },
        {
          id: "kendi-doner",
          metin: "Kendiliğinden düz duruma döner",
          geriBildirim: b("Kol yerinde kaldı.", "Masada onu döndürecek bir çekme yok. Ayakta dururken kolunu açan çoğu zaman yer çekimidir."),
        },
        {
          id: "yerinde",
          metin: "Olduğu yerde kalır",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Kol, ancak üç başlı kol kası çekince açıldı. Kaslar yalnızca çeker; bu yüzden çift çalışırlar."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Bir parça eksik olsa",
    metin: "Kolun modelinde parçaları tek tek kapat ve her seferinde pazı kasına sinyal ver. Hareket hangi parça olmadan da olur?",
    ipucu: "Önce hangi parçanın hâlâ çalıştığına, sonra hareketin nerede kesildiğine bak.",
    soru: {
      id: "g3",
      metin: "Tabloya göre hareket için hangisi yeterlidir?",
      secenekler: [
        {
          id: "yalniz-kas",
          metin: "Kasın kasılması yeterlidir",
          geriBildirim: b("Üçüncü satıra bak.", "Kas kasıldı ve kısaldı, ama önkol hareket etmedi."),
        },
        {
          id: "kas-ve-kemik",
          metin: "Kas ile kemik yeterlidir; eklemin payı küçüktür",
          geriBildirim: b("Eklem satırına bak.", "Kas çekti, kemik sağlamdı; yine de hareket olmadı."),
        },
        {
          id: "birlikte",
          metin: "Hiçbiri tek başına yetmez; sinyal, kas, kiriş, kemik ve eklem birlikte çalışmalıdır",
          dogru: true,
          geriBildirim: b("Evet.", "Kas çeker, kiriş çekmeyi iletir, kemik kaldıraç gibi döner, eklem dönmeye izin verir. Biri eksikse hareket olmaz."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Kıpırdamadan çalışmak",
    metin: "Dirseği 90°'de sabit tut. Avuca sırayla 1, 2 ve 4 kg koy. Her seferinde pazı kasının boyunu ve çekme kuvvetini kaydet. Sonra 2 kg'lık yükü yavaşça aşağı indir.",
    ipucu: "İki sütunu ayrı ayrı izle: Hangisi değişiyor, hangisi değişmiyor?",
    soru: {
      id: "g4",
      metin: "2 kg'lık yük 90°'de kıpırdamadan duruyor. Pazı kasının kasıldığını nereden anlıyoruz?",
      secenekler: [
        {
          id: "kisaldi",
          metin: "Boyu kısaldığı için",
          geriBildirim: b("Boy sütununa bak.", "Yük sabitken boy değişmedi."),
        },
        {
          id: "kasilmiyor",
          metin: "Kasılmıyor; yükü kemik taşıyor",
          geriBildirim: b("Kuvvet sütununa bak.", "Kas 200 N ile çekiyor. Çekmeyi bıraksa yük aşağı inerdi."),
        },
        {
          id: "cekiyor",
          metin: "Yük arttıkça çekme kuvveti arttığı için",
          dogru: true,
          geriBildirim: b("Evet.", "Kasılma, kasın çekme kuvveti oluşturmasıdır. Boyu değişmese de kas çalışır; bu yüzden yükü uzun süre tutmak yorar."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Kastan sarkomere",
    metin: "Kasın içine adım adım in: kas, lif demeti, kas lifi, miyofibril, sarkomer. Sonra kendi modelini öner: Kas kısalırken aşağıdaki dört parçadan hangileri kısalır, hangileri aynı kalır?",
    metin2: "Kası üç durumda durdur ve cetvelle altı uzunluğu ölç. Sonra modelini \"Kayan iplikler modeli\" ile karşılaştır ve yanlış olan parçaları düzelt.",
    ipucu: "Önce hiç değişmeyen iki satırı bul.",
    soru: {
      id: "g5",
      metin: "İplikler kısalmadığı hâlde sarkomer nasıl kısalıyor?",
      secenekler: [
        {
          id: "a-bandi",
          metin: "A bandı daraldığı için",
          geriBildirim: b("A bandı satırına bak.", "Üç durumda da 1,60 µm."),
        },
        {
          id: "su-cikar",
          metin: "Sarkomerden su çıktığı için",
          geriBildirim: b("Ölçülerine dön.", "Hangi bölge ne kadar daraldı? Daralan bölgelerde hangi iplikler tek başınaydı?"),
        },
        {
          id: "ic-ice",
          metin: "Aktin iplikleri miyozin ipliklerinin arasına kaydığı için",
          dogru: true,
          geriBildirim: b("Evet.", "Üst üste binme 0,37'den 0,77 µm'ye çıktı. İki yandan 0,40'ar µm kayınca sarkomer 0,80 µm kısaldı. Buna **kayan iplikler modeli** denir."),
        },
      ],
    } as Soru,
  },
}

export const SINYALLER = [
  {
    "kas": "Pazı kası",
    "hareket": "Bükülür",
    "kisalan": "Pazı kası",
    "uzayan": "Üç başlı kol kası"
  },
  {
    "kas": "Üç başlı kol kası",
    "hareket": "Açılır",
    "kisalan": "Üç başlı kol kası",
    "uzayan": "Pazı kası"
  }
]

export const MASA = [
  {
    "pazi": "Kasılı",
    "uc": "Gevşek",
    "onkol": "90°'den 120°'ye bükülür",
    "kuvvet": "Çekme"
  },
  {
    "pazi": "Gevşek",
    "uc": "Gevşek",
    "onkol": "90°'de kalır",
    "kuvvet": "0 N; kiriş gevşek"
  },
  {
    "pazi": "Gevşek",
    "uc": "Kasılı",
    "onkol": "90°'den 0°'ye açılır",
    "kuvvet": "0 N; itme yok"
  }
]

export const PARCALAR = [
  {
    "parca": "Hiçbiri",
    "pazi": "Kasılır ve kısalır",
    "onkol": "Bükülür",
    "kopus": "Kopmuyor"
  },
  {
    "parca": "Sinyal",
    "pazi": "Kasılmaz",
    "onkol": "Hareket etmez",
    "kopus": "Kas uyarılmıyor"
  },
  {
    "parca": "Kiriş bağlantısı",
    "pazi": "Kasılır ve kısalır",
    "onkol": "Hareket etmez",
    "kopus": "Çekme kemiğe ulaşmıyor"
  },
  {
    "parca": "Eklemin dönmesi",
    "pazi": "Kasılır, kısalamaz",
    "onkol": "Hareket etmez",
    "kopus": "Kemik dönecek yer bulamıyor"
  },
  {
    "parca": "Kemiğin sertliği",
    "pazi": "Kasılır ve kısalır",
    "onkol": "Eğrilir, düzgün bükülmez",
    "kopus": "Çekme harekete dönüşmüyor"
  }
]

export const DUZEYLER = [
  {
    "ad": "Lif demeti (pazı kasında)",
    "boyut": "12,8 cm uzun"
  },
  {
    "ad": "Kas lifi (bir hücre)",
    "boyut": "En çok 100 µm kalın"
  },
  {
    "ad": "Miyofibril",
    "boyut": "Yaklaşık 1,2 µm kalın"
  },
  {
    "ad": "Sarkomer",
    "boyut": "Bu deneyde 2,60 - 3,40 µm uzun"
  }
]

export const MODEL_YANLIS = b("Üç ölçümünü yan yana koy.", "Bu uzunluk değişti mi?")

export const NOT = {
  "antagonist": "Bir eklemde birbirinin tersi yönde hareket sağlayan kaslara **antagonist (zıt çalışan) kaslar** denir.",
  "parca": "Parçalar yalnızca modelde kapatılır; bir hastalığı veya sakatlığı göstermez.",
  "kasilma": "Kas kasılırken kısalabilir, aynı boyda kalabilir, hatta dışarıdan gelen kuvvet daha büyükse uzayabilir. Üçünde de kas **çeker.**",
  "harita": "Sarkomer, iki **Z çizgisi** arasındaki bölümdür. **A bandı** miyozin ipliklerinin bulunduğu koyu bölgedir. **I bandında** yalnızca aktin, A bandının ortasındaki **H bandında** yalnızca miyozin vardır.",
  "toplam": "Pazı kasının bir lif demeti boyunca yaklaşık 46 000 sarkomer uç uca dizilidir. Her biri 0,80 µm kısalınca toplam kısalma yaklaşık 3,7 cm olur."
}

export const ZINCIR = [
  {
    "neden": "Kas yalnızca çekebilir, itemez.",
    "sonuc": "Bir eklemde iki yöne hareket için en az iki kas gerekir: biri büker, öteki açar."
  },
  {
    "neden": "Kaslar kirişlerle kemiğe bağlıdır, kemikler eklemde döner.",
    "sonuc": "Kasın çekmesi harekete dönüşür; parçalardan biri eksikse hareket olmaz."
  },
  {
    "neden": "Kasılan kas çekme kuvveti oluşturur.",
    "sonuc": "Yük sabit dururken kas kısalmadan da çalışır."
  },
  {
    "neden": "Aktin iplikleri miyozin ipliklerinin arasına kayar.",
    "sonuc": "Sarkomer kısalır; I ve H bantları daralır, A bandı aynı kalır."
  },
  {
    "neden": "Binlerce sarkomer uç uca dizilidir.",
    "sonuc": "Mikrometrelik kısalmalar toplanır, kasta santimetrelere ulaşır."
  }
]

export const OZET = [
  "Kaslar kemiği iter gibi görünse de yalnızca çeker. Kolu pazı kası büker, üç başlı kol kası açar.",
  "Hareket; sinyal, kas, kiriş, kemik ve eklemin birlikte çalışmasıyla olur.",
  "Kasılma her zaman kısalma demek değildir; kasın çekme kuvveti oluşturması demektir.",
  "Kas kısalırken aktin ve miyozin ipliklerinin boyu değişmez; birbirinin arasına kayarlar."
]

export const MATEMATIK = [
  "I bandı = sarkomer − A bandı. Örnek: 3,40 − 1,60 = 1,80 µm",
  "H bandı = sarkomer − 2 × aktin. Örnek: 3,40 − 2 × 1,27 = 0,86 µm",
  "Bir yandaki üst üste binme = (A bandı − H bandı) ÷ 2. Örnek: (1,60 − 0,86) ÷ 2 = 0,37 µm",
  "Toplam kısalma = sarkomer sayısı × bir sarkomerin kısalması. Örnek: 46 000 × 0,80 µm ≈ 3,7 cm",
  "Pazı kasının kuvveti, kaldıraç bağıntısıyla bulunur: kasın kuvveti × 4,5 cm = önkolun ağırlığı × 16 cm + yükün ağırlığı × 33 cm. Kas ekleme çok yakın tutunduğu için kuvveti yükün ağırlığından büyüktür: 2 kg'lık yük yaklaşık 20 N, kasın çekmesi yaklaşık 200 N"
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Topa vururken dizini, uyluğunun önündeki kas kasılarak açar. Vuruştan sonra ayakta dururken topuğunu arkaya, kalçana doğru kaldırıyorsun; dizin bükülüyor. Dizini büken nedir?",
    secenekler: [
      {
        id: "on-kas-iter",
        metin: "Öndeki kas; bu kez uzayıp kemiği iter",
        geriBildirim: b("Pazı kasının kirişini hatırla.", "Gevşeyince kuvvet kaç newtondu?"),
      },
      {
        id: "gevseme",
        metin: "Hiçbir kas; öndeki kas gevşeyince diz kendiliğinden bükülür",
        geriBildirim: b("Topuk yukarı kalkıyor.", "Yer çekimi onu aşağı çeker. Yukarı çeken ne olmalı?"),
      },
      {
        id: "arka-kas",
        metin: "Uyluğun arkasındaki kaslar; kasılıp alt bacağı çekerler",
        dogru: true,
        geriBildirim: b("Doğru.", "Diz de dirsek gibi zıt çalışan kaslarla hareket eder: öndekiler açar, arkadakiler büker."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Aynı kasın iki mikroskop görüntüsü var. Birincisinde I bandı 1,60 µm, ikincisinde 1,20 µm. A bandı ikisinde de 1,60 µm. Hangisi doğrudur?",
    secenekler: [
      {
        id: "aktin-kisaldi",
        metin: "İkincide aktin iplikleri 0,40 µm kısalmıştır",
        geriBildirim: b("I bandı, aktinin tek başına göründüğü yerdir; aktinin bütünü değildir.", "Kısalan yer nereye saklanmış olabilir?"),
      },
      {
        id: "ikinci-uzun",
        metin: "İkinci görüntüde kas daha uzundur",
        geriBildirim: b("Sarkomer = A bandı + I bandı.", "İki görüntü için de hesapla."),
      },
      {
        id: "ikinci-kisa",
        metin: "İkinci görüntüde kas daha kısadır; ipliklerin boyu değişmemiştir",
        dogru: true,
        geriBildirim: b("Doğru.", "Sarkomer 3,20 µm'den 2,80 µm'ye inmiştir. Aktin, miyozinin arasına daha çok kaymıştır."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: Kaslar itemediği hâlde kolunu nasıl hem büküp hem açabiliyorsun?"
