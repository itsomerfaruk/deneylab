import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/b8.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })


export const ON_BILGI = "Belli bir alanda yaşayan aynı türden bireylere **popülasyon** denir. Aynı alandaki bütün popülasyonlar ve onların cansız çevresi **ekosistemi** oluşturur. Bu ormanda otlar ve fidanlar, onları yiyen kızılgeyikler ve geyikleri avlayan kurtlar var."

export const SORU: Soru = {
  id: "soru",
  metin: "Bir arkadaşın şöyle diyor: \"Ormandaki bütün kurtlar gitse kızılgeyikler sürekli çoğalır.\" Sen ne düşünürsün?",
  secenekler: [
    {
      id: "surekli",
      metin: "Katılıyorum. Onları yiyen kalmazsa sayıları hep artar.",
      karsilik: b("Bunu sınayalım.", "Kurtları ormandan çıkarıp 40 yılı izleyeceksin. Grafik hep yukarı mı gidecek?"),
      geriBildirim: b("Başta haklıydın, sonrasında değil.", "Geyikler 11 yılda 1000'den 3450'ye çıktı. Sonra besin azaldı ve sayı 30. yılda 1890'a indi."),
    },
    {
      id: "degismez",
      metin: "Katılmıyorum. Doğa kendini dengeler; geyik sayısı değişmez.",
      karsilik: b("Peki dengeyi ne sağlıyor?", "Kurtlar varken ve yokken grafiği karşılaştır."),
      geriBildirim: b("Sayı değişti, hem de çok.", "Kurtsuz ormanda geyikler önce üç kattan fazla arttı, sonra azaldı. Yeni denge eskisinin aynısı olmadı."),
    },
    {
      id: "once-artar",
      metin: "Katılmıyorum. Önce artar, sonra başka bir şey artışı durdurur.",
      dogru: true,
      karsilik: b("Durduran ne olabilir?", "Aklındakini bir kenara yaz. Deney bitince karşılaştır."),
      geriBildirim: b("Doğru yoldaydın.", "Artışı besin durdurdu. Bitkiler %70'ten %30'a inince geyikler azalmaya başladı."),
    },
    {
      id: "emin-degil",
      metin: "Emin değilim.",
      karsilik: b("İyi bir başlangıç.", "Önce ormanın parçalarını tanıyacak, sonra kurtları çıkarıp yılları ilerleteceksin."),
      geriBildirim: b("Artık elinde kanıt var.", "Geyikler önce arttı, sonra azaldı. İkinci bölümü bitkilerin azalması açıklıyor."),
    },
  ],
}

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "Kurtlar gittikten 20 yıl sonra ormandaki otlar ve fidanlar ne durumda olur?",
    secenekler: [
      {
        id: "ayni-kalir",
        metin: "Aynı kalır; kurt bitki yemez.",
        geriBildirim: b("Kurt bitki yemez, ama bitkiyi yiyenleri avlar.", "Kurtlar gidince geyikler çoğaldı, bitkiler %70'ten %20'ye indi."),
      },
      {
        id: "azalir",
        metin: "Azalır.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Çoğalan geyikler bitkileri, yeniden büyümelerinden daha hızlı yedi. 20. yılda bitkiler %20'ye inmişti."),
      },
      {
        id: "artar",
        metin: "Artar; orman daha sakin olur.",
        geriBildirim: b("Tersi oldu.", "Geyik sayısı artınca yenen bitki de arttı. 20. yılda bitkiler %70'ten %20'ye indi."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Bir yılda bitkilerde depolanan enerjiyi düşün. Bu enerjinin ne kadarı, geyikleri yiyen kurtların vücudunda depolanır?",
    secenekler: [
      {
        id: "hepsi",
        metin: "Hepsi; enerji yok olmaz.",
        geriBildirim: b("Enerji yok olmadı, ama kurtta da toplanmadı.", "Çoğu her basamakta yaşamsal faaliyetlerde kullanıldı ve ısı olarak çevreye geçti. 10 000 kJ'den kurda 100 kJ kaldı."),
      },
      {
        id: "artarak",
        metin: "Daha fazlası; güçlü hayvanlarda enerji birikir.",
        geriBildirim: b("Yukarı çıkıldıkça enerji azaldı.", "Bitkilerde 10 000, geyiklerde 1000, kurtlarda 100 kJ."),
      },
      {
        id: "cok-azi",
        metin: "Çok küçük bir bölümü.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Ortalama değerlerle 10 000 kJ'den yaklaşık 100 kJ kaldı; yani yüzde biri."),
      },
    ],
  },
]

export const UYARI = "Bu orman kurgudur. Sayılar bir modelden gelir; gerçek bir ormanın sayımı değildir."

export const GOREVLER = {
  g1: {
    baslik: "Ormanın parçaları",
    metin: "On kartı \"canlı\" ve \"cansız\" diye ayır. Sonra oklarla bağla: Hangisi hangisini doğrudan etkiliyor?",
    metin2: "Yağışı olağan değerin %60'ına indir ve 10 yıl ilerlet. Hangi bileşen önce, hangisi sonra değişiyor?",
    ipucu: "Grafikte üç çizginin aşağı dönmeye başladığı yılları karşılaştır.",
    soru: {
      id: "g1",
      metin: "Yağış azaldı ve yıllar içinde kurtlar da azaldı. Bu iki olayı ne bağlıyor?",
      secenekler: [
        {
          id: "susuzluk",
          metin: "Kurtlar içecek su bulamadı",
          geriBildirim: b("İlk yıla bak.", "Kurt sayısı değişmedi, bitkiler ise hemen azaldı. Değişim nereden başlıyor?"),
        },
        {
          id: "rastlanti",
          metin: "Hiçbir şey; kurtlar yağıştan etkilenmez, bu bir rastlantı",
          geriBildirim: b("Üç çizginin sırasına bak.", "Önce bitki, sonra geyik, sonra kurt azaldı. Aralarında bir zincir var."),
        },
        {
          id: "zincir",
          metin: "Bitkiler azaldı, bu yüzden geyikler, onların ardından kurtlar azaldı",
          dogru: true,
          geriBildirim: b("Evet.", "Cansız bir bileşendeki değişim, besin ilişkileri yoluyla doğrudan bağı olmayan canlıya da ulaştı."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Kim kime ne yapıyor?",
    metin: "Altı ilişkiyi izle. Her birinde iki canlı için de karar ver: yarar (+), zarar (−) veya etkilenmiyor (0). Sonra ilişkinin adını seç.",
    ipucu: "Her canlı için ayrı düşün: Bu ilişki olmasaydı durumu daha iyi mi, daha kötü mü olurdu?",
    soru: {
      id: "g2",
      metin: "Bir etkileşimin türünü en iyi ne belirler?",
      secenekler: [
        {
          id: "buyukluk",
          metin: "Canlıların büyüklüğü; büyük olan her zaman kazançlıdır",
          geriBildirim: b("Kene ile geyiğe bak.", "Büyük olan geyik zarar görüyor."),
        },
        {
          id: "ayni-yer",
          metin: "Aynı yerde yaşamaları",
          geriBildirim: b("Altı ilişkinin hepsi aynı ormanda.", "Yine de hepsi farklı. Tabloda iki işarete bak."),
        },
        {
          id: "yarar-zarar",
          metin: "İki canlının da bu ilişkiden yarar mı, zarar mı gördüğü, yoksa etkilenmediği mi",
          dogru: true,
          geriBildirim: b("Evet.", "Av-avcı ilişkisi ile parazitlik ikisi de (+, −). Farkları: Avcı avını öldürüp yer, parazit konağından uzun süre beslenir."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Kurtlar gidince",
    metin: "Birazdan bütün kurtlar ormandan ayrılacak. Sence geyik sayısının grafiği hangi biçimi alır? Hipotezini seç.",
    metin2: "\"Kurtları çıkar\" düğmesine bas ve 40 yıl ilerlet. Geyik sayısını ve bitki miktarını birlikte izle. Kurtlu ormanın grafiğiyle karşılaştır.",
    ipucu: "Geyik çizgisinin aşağı döndüğü yılda bitki çizgisi nerede?",
    soru: {
      id: "g3",
      metin: "Kurtlar gidince geyik sayısının grafiği hangi biçimi aldı?",
      secenekler: [
        {
          id: "hep-yukari",
          metin: "Hep yukarı gider",
          geriBildirim: b("Verin bunu desteklemiyor.", "11. yılda 3450 olan sayı, 30. yılda 1890'dı. Aynı yıllarda bitkilere ne oldu?"),
        },
        {
          id: "yeni-duzluk",
          metin: "Yukarı çıkar ve en yüksek yerde sabit kalır",
          geriBildirim: b("En yüksek yer kalıcı olmadı.", "O kadar geyik, bitkileri yeniden büyümelerinden daha hızlı yedi. Besin azalınca sayı da azaldı."),
        },
        {
          id: "cikar-iner",
          metin: "Önce yukarı çıkar, sonra iner",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Geyikler besin yettiği sürece arttı. Bitkiler azalınca doğumlar azaldı, ölümlerin altına indi ve çizgi aşağı döndü."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Bu orman kaç geyik besler?",
    metin: "Kurtsuz ormanı üç ayrı geyik sayısıyla başlat: 200, 1000 ve 3000. Her denemede 100 yıl ilerlet. Sonra yağışı %60'a indirip denemeleri yinele. Sayılar sonunda nerede toplanıyor?",
    ipucu: "Tablonun ilk sütununa değil, son sütununa bak. Hangi satırlar birbirine benziyor?",
    soru: {
      id: "g4",
      metin: "Ormanın uzun süre kaç geyik besleyebileceğini ne belirledi?",
      secenekler: [
        {
          id: "baslangic",
          metin: "Başlangıçtaki geyik sayısı",
          geriBildirim: b("Olağan yağışlı üç satıra bak.", "200 ile de 3000 ile de başladın; 100. yılda üçü de yaklaşık 2300."),
        },
        {
          id: "gecen-sure",
          metin: "Geçen süre; ne kadar beklenirse sayı o kadar artar",
          geriBildirim: b("En yüksek sayı ile 100. yılı karşılaştır.", "Sayılar beklendikçe artmadı, bir değerin çevresinde toplandı."),
        },
        {
          id: "ortam",
          metin: "Ortamın koşulları; burada bitkilerin büyümesi",
          dogru: true,
          geriBildirim: b("Evet.", "Yağış azalınca taşıma kapasitesi yaklaşık 2300'den 1700'e indi. Taşıma kapasitesi sabit bir sayı değildir; ortam değişince o da değişir."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Enerjinin izi",
    metin: "Fotokapan kayıtlarını aç. Kimin ne yediğini gör ve besin ağını kur. Okun ucu, enerjinin geçtiği canlıyı göstersin.",
    metin2: "Ormanın 1 m²'sinde bir yılda bitkilerde 10 000 kJ enerji depolandığını düşün. Bitki → kızılgeyik → kurt zincirinde her basamakta depolanan enerjiyi bul ve piramidi kur. Önce %10, sonra %5 ve %20 aktarımla dene.",
    ipucu: "Bir basamağın enerjisi = bir alttaki basamağın enerjisi × aktarılan yüzde.",
    soru: {
      id: "g5",
      metin: "Üç denemede de piramit yukarı doğru daraldı. Neden?",
      secenekler: [
        {
          id: "enerji-biter",
          metin: "Enerji basamaklarda yok olduğu için",
          geriBildirim: b("Enerji yok olmaz, dönüşür.", "Geyiğin yediği besindeki enerjinin çoğu hareket ve vücut ısısı için kullanıldı, sonunda ısı olarak çevreye geçti."),
        },
        {
          id: "kurt-harcamaz",
          metin: "Kurtlar az enerjiye gerek duyduğu için",
          geriBildirim: b("Kurt çok hareket eder ve çok enerji harcar.", "Sorun gereksinimi değil, ona ulaşan enerjinin miktarı."),
        },
        {
          id: "isi-ve-kalan",
          metin: "Her basamakta enerjinin çoğu yaşamsal faaliyetlerde kullanılıp ısıya dönüştüğü, bir bölümü de yenmeden kaldığı için",
          dogru: true,
          geriBildirim: b("Evet.", "Yenmeyen veya sindirilmeyen bölümü ayrıştırıcılar kullanır. Bu yüzden enerji ormanda dönüp durmaz; güneşten sürekli yenisi gelmelidir."),
        },
      ],
    } as Soru,
  },
}

export const ILISKILER = [
  {
    "canlilar": "Kurt ve kızılgeyik",
    "olay": "Kurt geyiği avlar",
    "bir": "+",
    "iki": "−",
    "ad": "Av-avcı ilişkisi"
  },
  {
    "canlilar": "İki erkek kızılgeyik",
    "olay": "Üreme döneminde eş için yarışırlar",
    "bir": "−",
    "iki": "−",
    "ad": "Tür içi rekabet"
  },
  {
    "canlilar": "Kızılgeyik ve tavşan",
    "olay": "Aynı otları yerler",
    "bir": "−",
    "iki": "−",
    "ad": "Türler arası rekabet"
  },
  {
    "canlilar": "Alakarga ve meşe",
    "olay": "Kuş palamutları toprağa saklar, bir bölümünü yer; unuttukları çimlenir",
    "bir": "+",
    "iki": "+",
    "ad": "Mutualizm"
  },
  {
    "canlilar": "Karayosunu ve meşe",
    "olay": "Karayosunu gövdeye tutunur, ağaca zarar vermez",
    "bir": "+",
    "iki": "0",
    "ad": "Kommensalizm"
  },
  {
    "canlilar": "Kene ve kızılgeyik",
    "olay": "Kene geyiğin kanıyla beslenir",
    "bir": "+",
    "iki": "−",
    "ad": "Parazitlik"
  }
]

export const YANLIS_ISARET = b("Bu canlının payına yeniden bak.", "İlişkiden ne alıyor, ne kaybediyor?")

export const KAPASITE = "Bir ortamın uzun süre besleyip barındırabileceği birey sayısına **taşıma kapasitesi** denir. Besin, su ve yer azlığı, hastalıklar ve avcılar gibi artışı sınırlayan etkenlerin hepsine birden **çevre direnci** denir."

export const KAYITLAR = [
  {
    "canli": "Meşe ve otlar",
    "besin": "Işıkla kendi besinini üretiyor",
    "bicim": "Üretici"
  },
  {
    "canli": "Tavşan",
    "besin": "Ot",
    "bicim": "Otçul"
  },
  {
    "canli": "Kızılgeyik",
    "besin": "Ot, filiz ve yaprak",
    "bicim": "Otçul"
  },
  {
    "canli": "Yaban domuzu",
    "besin": "Palamut, kök ve küçük hayvanlar",
    "bicim": "Hepçil"
  },
  {
    "canli": "Kızıl tilki",
    "besin": "Tavşan, küçük kemirgenler ve meyve",
    "bicim": "Hepçil"
  },
  {
    "canli": "Kurt",
    "besin": "Yaban domuzu, kızılgeyik ve tavşan",
    "bicim": "Etçil"
  },
  {
    "canli": "Mantar ve bakteriler",
    "besin": "Ölü yapraklar ve canlı kalıntıları",
    "bicim": "Ayrıştırıcı"
  }
]

export const YUZDE_KARTI = "Basamaklar arasında ortalama yaklaşık %10 enerji aktarılır. Bu bir ortalamadır; ekosisteme göre çoğunlukla %5 ile %20 arasında değişir."

export const BIRIKIM_KARTI = "Bazı maddeler vücuttan kolay atılamaz. Enerji yukarı çıkıldıkça azalırken böyle bir maddenin dokulardaki yoğunluğu artar. Bu modelde her basamakta 5 kat arttığı varsayıldı. Bu sabit bir kural değildir; gerçekte artış maddeye ve ekosisteme göre değişir."

export const ZINCIR = [
  {
    "neden": "Canlılar birbirine ve cansız çevreye bağlıdır.",
    "sonuc": "Bir bileşendeki değişim, doğrudan bağı olmayan canlılara da ulaşır."
  },
  {
    "neden": "Kurtlar gidince geyiklerin ölüm nedenlerinden biri kalkar.",
    "sonuc": "Geyikler besin yettiği sürece çoğalır."
  },
  {
    "neden": "Çoğalan geyikler bitkileri, yeniden büyümelerinden daha hızlı yer.",
    "sonuc": "Besin azalır; geyik sayısı düşer ve ormanın besleyebileceği sayının çevresinde toplanır."
  },
  {
    "neden": "Yağış, besin ve yer sınırlıdır.",
    "sonuc": "Her ortamın bir taşıma kapasitesi vardır; ortam değişirse o da değişir."
  },
  {
    "neden": "Her basamakta enerjinin çoğu kullanılıp ısıya dönüşür.",
    "sonuc": "Üst basamaklara az enerji kalır; kurtlar geyiklerden çok daha azdır."
  }
]

export const OZET = [
  "Yırtıcı gidince otçul önce artar, sonra besin azaldığı için azalır.",
  "Taşıma kapasitesini başlangıçtaki birey sayısı değil, ortamın koşulları belirler.",
  "Enerji tek yönde akar ve her basamakta azalır. Yaklaşık %10'luk aktarım bir ortalamadır.",
  "Vücuttan atılamayan maddeler ise üst basamaklarda yoğunlaşır."
]

export const MATEMATIK = [
  "Bitkinin bir yıldaki değişimi: büyüme − yenen. Büyüme, bitki orta düzeydeyken en hızlıdır.",
  "Geyiğin bir yıldaki değişimi: doğan − ölen. Bitki azaldıkça doğan azalır; kurt varsa ölen artar.",
  "Başlangıçta kurtlar çıkarılınca geyikler yılda yaklaşık %20 hızla artmaya başlar; bitki azaldıkça bu hız düşer.",
  "Enerji: 10 000 × 0,10 = 1000 kJ; 1000 × 0,10 = 100 kJ. Yani 10 000 × 0,10 × 0,10 = 100 kJ"
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "1944'te Bering Denizi'ndeki St. Matthew Adası'na 29 ren geyiği bırakıldı. Adada onları avlayan bir hayvan yoktu. Sayıları 1957'de 1350, 1963'te 6000 oldu. 1966'da yeniden sayıldıklarında sence kaç geyik bulundu?",
    secenekler: [
      {
        id: "on-bin",
        metin: "10 000'den fazla; avlayan yoktu",
        geriBildirim: b("Kurtsuz ormandaki grafiği hatırla.", "Avcı yoksa artışı durdurabilecek başka ne var?"),
      },
      {
        id: "alti-bin",
        metin: "Yaklaşık 6000; sayı dengelenmişti",
        geriBildirim: b("Sayı dengelenmemişti.", "Altı yılda 1350'den 6000'e çıkmıştı. Bu kadar hayvan, adanın bitkilerine ne yapmış olabilir?"),
      },
      {
        id: "kirk-iki",
        metin: "100'den az",
        dogru: true,
        geriBildirim: b("Doğru.", "1966'da 42 geyik sayıldı. Yedikleri likenler çok azalmıştı, 1963-1964 kışı da çok sert geçti. Araştırmacılar bu iki nedenin payını hâlâ tartışıyor."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Ormandaki zincir bitki → kızılgeyik → kurt. Neden yalnızca kurtla beslenen, kurttan kalabalık bir hayvan popülasyonu görmüyoruz?",
    secenekler: [
      {
        id: "kurt-guclu",
        metin: "Kurtlar çok güçlü olduğu için",
        geriBildirim: b("Güçlü hayvanları yiyen canlılar da vardır; kurdun üzerinde parazitler yaşar.", "Kurt basamağında ne kadar enerji kaldığına bak."),
      },
      {
        id: "enerji-birikmis",
        metin: "Kurtlarda çok enerji biriktiği ve bu enerji dışarı çıkmadığı için",
        geriBildirim: b("Piramidine bak.", "Kurt basamağında enerji en çok mu, en az mı?"),
      },
      {
        id: "az-enerji",
        metin: "Kurtlardan sonraki basamağa çok az enerji kalacağı için",
        dogru: true,
        geriBildirim: b("Doğru.", "%10 aktarımla 10 000 kJ'den kurda 100, sonrakine yalnızca 10 kJ kalırdı. Bu yüzden besin zincirleri kısadır."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: Kurtların gitmesi, sonunda geyikler için de neden kötü oldu?"
