import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/b4.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })


export const ON_BILGI = "Bir çözeltide belli bir hacimdeki çözünmüş madde miktarına **konsantrasyon (derişim)** denir. Tanecikler rastgele hareket eder; çok oldukları yerden az oldukları yere yayılırlar. Hücreyi saran **hücre zarı** bazı maddeleri geçirir, bazılarını geçirmez."

export const SORU: Soru = {
  id: "soru",
  metin: "Bir bardak suya bir damla gıda boyası damlattın. Ertesi gün renk her yerde aynıydı. Bir arkadaşın şöyle diyor: \"Boya eşit dağıldı, denge kuruldu. Artık boya molekülleri hareket etmiyor.\" Sen ne düşünürsün?",
  secenekler: [
    {
      id: "durdu",
      metin: "Katılıyorum. Renk değişmiyorsa moleküller de durmuştur.",
      karsilik: b("Bunu sınayalım.", "İki bölmeli bir kapta zardan geçen her taneciği sayacaksın. Sayılar eşitlenince geçiş bitecek mi?"),
      geriBildirim: b("Sayaçların bunu desteklemedi.", "20. dakikada iki yanda 320'şer tanecik vardı. Yine de dakikada 160 tanecik karşıya geçiyordu: 80 bir yöne, 80 öteki yöne."),
    },
    {
      id: "yavasladi",
      metin: "Tam katılmıyorum. Hareket ederler, ama denge kurulunca çok yavaşlarlar.",
      karsilik: b("Hareketi izle.", "Başlangıçta ve sonda tek bir taneciği işaretleyip karşılaştır."),
      geriBildirim: b("Taneciklerin hızı değişmedi.", "Sıcaklık aynı kaldığı için aynı hızda hareket ettiler. Değişen, iki yöne geçenlerin farkıydı."),
    },
    {
      id: "iki-yon",
      metin: "Katılmıyorum. Moleküller hareketini sürdürür.",
      dogru: true,
      karsilik: b("O hâlde renk neden aynı kalıyor?", "Aklındakini bir kenara yaz. Deney bitince karşılaştır."),
      geriBildirim: b("Doğru yoldaydın.", "Dengede soldan sağa da sağdan sola da dakikada 80 tanecik geçti. Net geçiş sıfır olduğu için sayılar değişmedi."),
    },
    {
      id: "emin-degil",
      metin: "Emin değilim.",
      karsilik: b("İyi bir başlangıç.", "Önce tanecikleri sayacak, sonra gerçek hücrelere bakacaksın."),
      geriBildirim: b("Artık elinde kanıt var.", "Dengede geçiş bitmedi; iki yöndeki geçiş eşitlendi: 80 ve 80."),
    },
  ],
}

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "İnsan alyuvarını (kırmızı kan hücresi) saf suya koyuyoruz. Ne olur?",
    secenekler: [
      {
        id: "buzusur",
        metin: "Büzüşür; içindeki maddeler suya karışır.",
        geriBildirim: b("Büzüşme tuzlu suda oldu, saf suda değil.", "Saf suda alyuvara su girdi; hücre şişti ve zarı yırtıldı."),
      },
      {
        id: "degismez",
        metin: "Değişmez; su zararsızdır.",
        geriBildirim: b("Su da zardan geçiyor.", "Hücrenin içinde çözünmüş madde vardı, dışında yoktu. İçeri net olarak su girdi ve hücre patladı."),
      },
      {
        id: "siser",
        metin: "Şişer ve patlar.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "İçeri giren su, dışarı çıkandan fazlaydı. Alyuvarı destekleyen bir duvar olmadığı için zar yırtıldı."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Bu kez saf suya kırmızı soğanın bir hücresini koyuyoruz. Ne olur?",
    secenekler: [
      {
        id: "patlar",
        metin: "Patlar; ona da su girer.",
        geriBildirim: b("Su gerçekten girdi, ama hücre patlamadı.", "Hacmi yalnızca %7 arttı. Hücre duvarı, içeriden gelen basıncı karşıladı."),
      },
      {
        id: "su-girmez",
        metin: "Hiç su almaz; hücre duvarı suyu geçirmez.",
        geriBildirim: b("Duvar suyu geçiriyor.", "Hücre su aldı ve hacmi %7 arttı. Duvar suyu değil, hücrenin genişlemesini durdurdu."),
      },
      {
        id: "sertlesir",
        metin: "Biraz su alır, sertleşir, ama patlamaz.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Hacim %107'ye çıktı ve orada kaldı. Hücre duvarı fazlasına izin vermedi."),
      },
    ],
  },
]

export const GUVENLIK = [
  "Bu sayfadaki deneyler modeldir. Okulda patates veya soğan deneyi yalnızca öğretmenle yapılır; bıçağı öğretmen kullanır",
  "Kan alınmaz, kanla deney yapılmaz",
  "Deneyde kullanılan yiyecekler yenmez, çözeltiler içilmez"
]

export const GOREVLER = {
  g1: {
    baslik: "İki yönü de say",
    metin: "Zarın solunda 640 boya taneciği var, sağında hiç yok. Süreyi başlat. Her dakika iki yandaki taneciklerle iki yöne geçenleri kaydet. 20. dakikada bir taneciği işaretle ve izle.",
    ipucu: "Net geçiş = soldan sağa geçen − sağdan sola geçen.",
    soru: {
      id: "g1",
      metin: "20. dakikada iki yandaki sayılar neden artık değişmiyor?",
      secenekler: [
        {
          id: "hareket-bitti",
          metin: "Tanecikler yerlerinde durduğu için",
          geriBildirim: b("İşaretlediğin taneciği izle.", "Hâlâ hareket ediyor. Sayaçlar da dakikada 80 ve 80 gösteriyor."),
        },
        {
          id: "zar-kapandi",
          metin: "Zar artık tanecik geçirmediği için",
          geriBildirim: b("Sayaçlara bak.", "20. dakikadan sonra da iki yöne tanecik geçiyor."),
        },
        {
          id: "esit-gecis",
          metin: "İki yöne eşit sayıda tanecik geçtiği için",
          dogru: true,
          geriBildirim: b("Evet.", "80 gidiyor, 80 geliyor. Hareket sürüyor, net geçiş sıfır."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Zardan kim, nasıl geçer?",
    metin: "Sekiz maddenin zardan geçişini izle. Her biri için dört şeyi kaydet: büyük mü, hangi yöne geçiyor, bir proteine gerek duyuyor mu, enerji kesilince geçiş sürüyor mu? Sonra kartları gruplara ayır ve grupları adlandır.",
    ipucu: "Önce enerjiyi kes. Duranlarla sürenleri iki ayrı kutuya koy.",
    soru: {
      id: "g2",
      metin: "Hücre hangi geçişlerde enerji harcar?",
      secenekler: [
        {
          id: "protein-varsa",
          metin: "Taşıyıcı protein kullanılan bütün geçişlerde",
          geriBildirim: b("Glikoz kartına bak.", "Taşıyıcı protein kullanıyor, ama enerji kesilince geçiş sürdü."),
        },
        {
          id: "kucukler-hayir",
          metin: "Büyük maddelerde; küçükler hep enerjisiz geçer",
          geriBildirim: b("Sodyum ve potasyum küçük.", "Yine de enerji kesilince geçişleri durdu."),
        },
        {
          id: "azdan-coga",
          metin: "Madde azdan çoğa taşınıyorsa veya zarın kesecikleriyle geçecek kadar büyükse",
          dogru: true,
          geriBildirim: b("Evet.", "Çoktan aza geçişte konsantrasyon farkı yeter. Azdan çoğa taşımak ve kesecik oluşturmak için hücre enerji harcar."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Alyuvar üç ayrı suda",
    metin: "Alyuvarı şimdi %0,9'luk tuzlu suda görüyorsun. Birazdan onu iki kat tuzlu suya koyacaksın. Sence hücre zarından ne geçecek? Hipotezini seç.",
    metin2: "Alyuvarı sırayla %1,8'lik tuzlu suya, %0,6'lık tuzlu suya ve saf suya koy. Hacmini ölç. Tanecik görünümünde zardan geçen suyu ve tuzu iki yönde de say.",
    ipucu: "Tuz sayacına da bak. Zardan geçen su mu, tuz mu?",
    soru: {
      id: "g3",
      metin: "Alyuvar %1,8'lik tuzlu suya konunca hücre zarından ne geçer?",
      secenekler: [
        {
          id: "tuz-girer",
          metin: "Dışarıdaki tuz hücreye girer",
          geriBildirim: b("Verin bunu desteklemiyor.", "Hücreye giren tuz yok denecek kadar az. Hücrenin hacmini değiştiren, su."),
        },
        {
          id: "tek-yon",
          metin: "Su yalnızca bir yönde geçer; öteki yönde hiç geçmez",
          geriBildirim: b("Su sayacının iki yönüne de bak.", "Hem içeri hem dışarı su geçiyor. Dışarı çıkan daha fazla olduğu için hücre küçüldü."),
        },
        {
          id: "net-su",
          metin: "Su iki yönde de geçer, ama bir yöne daha çok geçer",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Çözünmüş madde dışarıda daha çoktu; net geçiş dışarıya oldu. Hacim %70'e indi."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Duvarı olan hücre",
    metin: "Kırmızı soğanın hücresini önce 0,6 M şekerli suya, sonra saf suya koy. Hücre zarının içinde kalan bölümün hacmini ölç; hücre duvarına da bak. Alyuvarın tablosuyla karşılaştır.",
    ipucu: "İki çizgi ara: dıştaki hücre duvarı, içteki renkli bölümün kenarı.",
    soru: {
      id: "g4",
      metin: "Alyuvar saf suda patladı, soğan hücresi patlamadı. Neden?",
      secenekler: [
        {
          id: "su-gecmedi",
          metin: "Hücre duvarı suyu geçirmediği için",
          geriBildirim: b("Hacim ölçümüne bak.", "Hücre su aldı: %100'den %107'ye çıktı. Şekerli suda da su kaybetti."),
        },
        {
          id: "koful-atti",
          metin: "Koful fazla suyu dışarı attığı için",
          geriBildirim: b("Kofula yaklaş.", "Koful küçülmedi, su alıp büyüdü. Büyümeyi durduran başka bir yapı var."),
        },
        {
          id: "duvar-destekledi",
          metin: "Hücre duvarı, içeriden gelen basıncı karşıladığı için",
          dogru: true,
          geriBildirim: b("Evet.", "İkisine de su girdi. Soğanda hücre duvarı zarı destekledi; alyuvarda hücre duvarı yok."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Kendi deneyini tasarla",
    metin: "Patates hücrelerinin içindeki çözünmüş maddenin konsantrasyonunu nasıl bulursun? Elinde sekiz farklı çözelti ve patates parçaları var. Deney planı kartını doldur.",
    metin2: "Parçaları tart, çözeltilere koy, 30 dakika bekle, kurula ve yeniden tart. Kütledeki değişimin yüzdesini hesapla ve grafiği çiz. Çözeltilerde sorbitol var: Bazı meyvelerde de bulunan, şekere benzer bir madde.",
    ipucu: "Parçaların ilk kütleleri farklı. Bu yüzden gram farkını değil, yüzdeyi karşılaştır.",
    soru: {
      id: "g5",
      metin: "Patates hücrelerinin içi, yaklaşık hangi çözeltiye denktir?",
      secenekler: [
        {
          id: "saf-su",
          metin: "Saf suya; patates en çok onda ağırlaştı",
          geriBildirim: b("En büyük değişim, en büyük farkı gösterir.", "İçerisi dışarıya denk olsaydı kütle ne olurdu?"),
        },
        {
          id: "en-derisik",
          metin: "0,7 M çözeltiye; patates en çok onda hafifledi",
          geriBildirim: b("0,7 M'de patates su kaybetti.", "Demek ki dışarıda çözünmüş madde daha çoktu. Kütlenin değişmediği yeri ara."),
        },
        {
          id: "arada",
          metin: "0,4 M ile 0,5 M arasındaki bir çözeltiye; değişim orada artıdan eksiye geçiyor",
          dogru: true,
          geriBildirim: b("Evet.", "Kütle değişmiyorsa giren su ile çıkan su eşittir. Grafiğin sıfırı kestiği yer bu değeri verir."),
        },
      ],
    } as Soru,
  },
}

export const MADDELER_TABLO = [
  {
    "ad": "Oksijen",
    "buyukluk": "Küçük",
    "yon": "Çoktan aza",
    "protein": "Hayır",
    "enerji": "Sürer",
    "yol": "Basit difüzyon"
  },
  {
    "ad": "Karbondioksit",
    "buyukluk": "Küçük",
    "yon": "Çoktan aza",
    "protein": "Hayır",
    "enerji": "Sürer",
    "yol": "Basit difüzyon"
  },
  {
    "ad": "Su",
    "buyukluk": "Küçük",
    "yon": "Çözünmüş maddenin az olduğu yandan çok olduğu yana",
    "protein": "Gerekmez; su kanalı hızlandırır",
    "enerji": "Sürer",
    "yol": "Ozmoz"
  },
  {
    "ad": "Glikoz (alyuvara)",
    "buyukluk": "Zardan tek başına geçemez",
    "yon": "Çoktan aza",
    "protein": "Evet",
    "enerji": "Sürer",
    "yol": "Kolaylaştırılmış difüzyon"
  },
  {
    "ad": "Sodyum iyonu (dışarı)",
    "buyukluk": "Küçük, yüklü",
    "yon": "Azdan çoğa",
    "protein": "Evet",
    "enerji": "Durur",
    "yol": "Aktif taşıma"
  },
  {
    "ad": "Potasyum iyonu (içeri)",
    "buyukluk": "Küçük, yüklü",
    "yon": "Azdan çoğa",
    "protein": "Evet",
    "enerji": "Durur",
    "yol": "Aktif taşıma"
  },
  {
    "ad": "Salgı proteini",
    "buyukluk": "Çok büyük",
    "yon": "Hücreden dışarı",
    "protein": "Kesecikle taşınır",
    "enerji": "Durur",
    "yol": "Ekzositoz"
  },
  {
    "ad": "Bakteri (akyuvara)",
    "buyukluk": "Çok büyük",
    "yon": "Hücreye içeri",
    "protein": "Zarın cebiyle alınır",
    "enerji": "Durur",
    "yol": "Endositoz"
  }
]

export const PLAN = {
  cumle: "Deneyde {çözeltinin konsantrasyonunu} ben değiştireceğim. {Patatesin kütlesindeki değişimi} ölçeceğim. {Bekleme süresini, sıcaklığı ve parçaların biçimini} aynı tutacağım.",
  ek: ["beherin rengini", "patatesin adını", "çözeltinin konsantrasyonunu ve süreyi birlikte"],
  yanlis: b("Adil bir deney mi?", "Aynı anda iki şey değişirse sonucun nedenini bilemezsin."),
}

export const GRUPLAR = {
  metin: "**Pasif taşıma** (enerji harcanmaz): basit difüzyon, kolaylaştırılmış difüzyon, ozmoz. **Enerji harcanan geçişler:** aktif taşıma, endositoz, ekzositoz.",
  yanlis: b("Kaydına bak.", "Enerji kesilince bu geçiş sürdü mü?"),
}

export const ADLAR = "Çözünmüş maddesi hücreninkine denk olan ortama **izotonik**, daha fazla olana **hipertonik**, daha az olana **hipotonik** ortam denir. Bitki hücresinin içinin duvardan ayrılmasına **plazmoliz**, su alan hücrede duvara yapılan basınca **turgor basıncı** denir. Bu adlar sorularda sorulmaz."

export const NOT = {
  "difuzyon": "Taneciklerin çok oldukları yerden az oldukları yere net geçişine **difüzyon** denir. Tek tek tanecikler ise hep rastgele hareket eder; hangi yanda daha çok tanecik olduğunu bilmezler.",
  "iyon": "Enerji açıkken sodyum hücrenin dışında (145), potasyum içinde (140) çoktur; ötekilerde sayılar yalnızca 12 ve 5'tir. Sayılar milimolar (mM) birimindedir.",
  "ozmoz": "Suyun hücre zarından net geçişine **ozmoz** denir. Su, zardan geçemeyen çözünmüş maddelerin **az** olduğu yandan **çok** olduğu yana net olarak geçer. %0,9'luk tuzlu suda da su geçişi durmaz: Her saniye alyuvarın hacminin yaklaşık 100 katı kadar su girer, aynı miktarda su çıkar.",
  "duvar": "Saf suda içeri giren su duvarı iter, gerilen duvar da içeridekini geri iter. Bu itme, içeri ve dışarı su geçişini eşitler; hacim artık büyümez. Otların dik durmasını sağlayan da bu basınçtır."
}

export const ZINCIR = [
  {
    "neden": "Tanecikler sürekli ve rastgele hareket eder.",
    "sonuc": "Çok oldukları yandan az oldukları yana daha çok tanecik geçer; iki yan eşitlenince iki yöne geçiş de eşit olur."
  },
  {
    "neden": "Zar suyu geçirir, çözünmüş maddelerin çoğunu geçirmez.",
    "sonuc": "Su, çözünmüş maddenin az olduğu yandan çok olduğu yana net olarak geçer."
  },
  {
    "neden": "Alyuvarın hücre duvarı yoktur.",
    "sonuc": "Saf suda şişer ve patlar."
  },
  {
    "neden": "Bitki hücresinin hücre duvarı vardır.",
    "sonuc": "Su alınca sertleşir, patlamaz; su kaybedince içi duvardan ayrılır."
  },
  {
    "neden": "Bazı maddeler azdan çoğa taşınır veya zardan geçemeyecek kadar büyüktür.",
    "sonuc": "Hücre bunlar için enerji harcar: aktif taşıma, endositoz ve ekzositoz."
  }
]

export const OZET = [
  "Denge, hareketin bitmesi değildir. İki yöne geçiş eşittir, net geçiş sıfırdır.",
  "Difüzyon ve ozmoz enerji harcanmadan olur. Kolaylaştırılmış difüzyonda protein vardır, ama enerji harcanmaz.",
  "Hücrenin su alıp almayacağını, içerideki ve dışarıdaki çözünmüş maddenin konsantrasyonu belirler.",
  "Hücre duvarı, bitki hücresini saf suda patlamaktan korur."
]

export const MATEMATIK = [
  "Bir dakikada geçen tanecik = o yandaki tanecik sayısı ÷ 4. Örnek: 480 ÷ 4 = 120",
  "Net geçiş = soldan sağa − sağdan sola. Örnek: 120 − 40 = 80",
  "Kütledeki değişim (%) = (son kütle − ilk kütle) ÷ ilk kütle × 100. Örnek: (11,6 − 12,0) ÷ 12,0 × 100 ≈ −3,3",
  "Alyuvarın hacmi (%) = 40 + 60 × (hücrenin içine denk konsantrasyon ÷ dışarıdaki konsantrasyon). Örnek (%1,8): 40 + 60 × (0,9 ÷ 1,8) = 70"
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Diyaliz makinesinde kan ile temiz bir sıvı, ince bir zarın iki yanından akar. Kandaki üre zardan sıvıya geçer. Makinede sıvı sürekli yenilenir. Neden?",
    secenekler: [
      {
        id: "ure-durur",
        metin: "Denge kurulursa üre molekülleri hareket etmeyi bırakır; yeni sıvı onları yeniden harekete geçirir",
        geriBildirim: b("Görev 1'in 20. dakikasını hatırla.", "Denge kurulunca tanecikler durmuş muydu?"),
      },
      {
        id: "sivi-ceker",
        metin: "Temiz sıvı, üreyi mıknatıs gibi kendine çeker",
        geriBildirim: b("Tanecikler hangi yanda ne olduğunu bilmez.", "Net geçişi belirleyen, iki yandaki konsantrasyon farkıydı."),
      },
      {
        id: "fark-korunur",
        metin: "Denge kurulursa iki yöne geçen üre eşitlenir ve net geçiş biter; yeni sıvı konsantrasyon farkını korur",
        dogru: true,
        geriBildirim: b("Doğru.", "Fark korundukça kandan sıvıya net geçiş sürer."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Salata için doğranan soğana tuz serptin. Bir süre sonra tabakta su birikti ve soğan yumuşadı. Neden?",
    secenekler: [
      {
        id: "tuz-iter",
        metin: "Tuz hücrelere girip suyu dışarı ittiği için",
        geriBildirim: b("Alyuvarın tuz sayacını hatırla.", "Hücreye giren tuz yok denecek kadar azdı. Yer değiştiren neydi?"),
      },
      {
        id: "hucre-patlar",
        metin: "Hücreler şişip patladığı ve içlerindeki su aktığı için",
        geriBildirim: b("Dışarıda çözünmüş madde az mı, çok mu?", "Hücre su alsaydı şişerdi; burada soğan yumuşadı."),
      },
      {
        id: "ozmoz-disari",
        metin: "Dışarıda çözünmüş madde çoğaldığı ve hücrelerden dışarı net olarak su geçtiği için",
        dogru: true,
        geriBildirim: b("Doğru.", "0,6 M şekerli sudaki soğan hücresi gibi. Su kaybeden hücreler sertliğini yitirir."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: Moleküller hareket etmeyi sürdürüyorsa dengede sayılar neden değişmez?"
