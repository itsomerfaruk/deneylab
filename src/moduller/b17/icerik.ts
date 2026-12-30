import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/b17.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })


export const ON_BILGI = "Kalpte dört boşluk vardır: üstte iki **kulakçık**, altta iki **karıncık**. Kalbin sağı ve solu, kalbin sahibine göre söylenir; kalbe karşıdan baktığında onun sağı senin solunda kalır. Kan, kalbin ve damarların içinde dolaşır. Akciğerlerde oksijen alır, öteki dokulara oksijen verir."

export const SORU: Soru = {
  id: "soru",
  metin: "Bir arkadaşın şöyle diyor: \"Atardamarlar her zaman oksijence zengin kan taşır.\" Sen ne düşünürsün?",
  secenekler: [
    {
      id: "hep-zengin",
      metin: "Katılıyorum. Atardamar temiz, toplardamar kirli kan taşır.",
      karsilik: b("Bunu sınayalım.", "Beş damarda oksijeni ölçeceksin. Atardamarların hepsi aynı değeri gösterecek mi?"),
      geriBildirim: b("Ölçümün bunu desteklemedi.", "Akciğer atardamarında oksijen doygunluğu %75, akciğer toplardamarında %98 çıktı. \"Kirli\" sözü de yanıltır: Kan kirlenmez, içindeki oksijen ve atık miktarı değişir."),
    },
    {
      id: "renk",
      metin: "Katılmıyorum. Damarın türünü rengi belirler: kırmızılar atardamar, maviler toplardamardır.",
      karsilik: b("Renge dikkatle bak.", "Ölçüm yaparken her damarın içindeki kanın rengini de yaz."),
      geriBildirim: b("Katılmamakta haklıydın, ama ayıran şey renk değil.", "Beş damarda da kan kırmızıydı; yalnızca tonu değişti. Koyu kırmızı kan bir atardamarda da vardı."),
    },
    {
      id: "yon",
      metin: "Katılmıyorum. Damarın adı, kanın kalpten uzaklaşmasına veya kalbe dönmesine göre verilir.",
      dogru: true,
      karsilik: b("O hâlde bir istisna bulabilmelisin.", "Ölçerken yönü ve oksijeni yan yana yaz."),
      geriBildirim: b("Doğru yoldaydın.", "Akciğer atardamarı kanı kalpten uzaklaştırır, ama taşıdığı kan oksijence fakirdir: %75."),
    },
    {
      id: "emin-degil",
      metin: "Emin değilim.",
      karsilik: b("İyi bir başlangıç.", "Önce kanın yolunu izleyecek, sonra beş damarda oksijeni ölçeceksin."),
      geriBildirim: b("Artık elinde kanıt var.", "Aort ve akciğer atardamarının ikisi de atardamar. Birinde oksijen doygunluğu %98, ötekinde %75."),
    },
  ],
}

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "Akciğer atardamarının içini görebilseydin kanı hangi renkte görürdün?",
    secenekler: [
      {
        id: "mavi",
        metin: "Mavi; bu damardaki kan oksijence fakir.",
        geriBildirim: b("Oksijen konusunda haklıydın, renkte değil.", "Oksijen doygunluğu %75 çıktı, ama kan koyu kırmızıydı. Şemalardaki mavi, iki kanı ayırmak için kullanılan bir gösterimdir."),
      },
      {
        id: "parlak",
        metin: "Parlak kırmızı; atardamarda oksijence zengin kan bulunur.",
        geriBildirim: b("Bu atardamar farklı çıktı.", "Kanı akciğere oksijen almaya götürüyor; bu yüzden doygunluk %75 ve renk koyu kırmızı."),
      },
      {
        id: "koyu",
        metin: "Koyu kırmızı; bu damardaki kan oksijence fakir.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Oksijen doygunluğu %75, renk koyu kırmızı. Kan akciğerden geçince %98'e çıktı ve parlaklaştı."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Kan aorttan çıkıyor, damarlar dallandıkça dallanıyor ve kan sonunda kılcal damarlara varıyor. Kanın akış hızı nasıl değişir?",
    secenekler: [
      {
        id: "hizlanir",
        metin: "Hızlanır; dar hortumda su hızlı akar.",
        geriBildirim: b("Tek bir hortum olsaydı haklıydın.", "Kan milyarlarca kılcal damara birden dağılıyor. Hepsinin toplam kesit alanı aortun 1000 katı; hız 387 mm/s'den 0,39 mm/s'ye indi."),
      },
      {
        id: "ayni",
        metin: "Değişmez; akan hep aynı kan.",
        geriBildirim: b("Bir dakikada geçen kan gerçekten aynı, hızı değil.", "Aynı kan 1000 kat geniş bir toplam kesitten geçince 1000 kat yavaşladı."),
      },
      {
        id: "yavaslar",
        metin: "Yavaşlar.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Hız aortta 387 mm/s, kılcal damarlarda 0,39 mm/s çıktı. Neden, damarların toplam kesit alanının büyümesi."),
      },
    ],
  },
]

export const OKSIJEN_TANIM = "Oksijen doygunluğu, kanın taşıyabileceği oksijenin yüzde kaçını o anda taşıdığını gösterir."

export const SAGLIK = "Buradaki değerler sağlıklı bir yetişkin için örnektir. Kendi nabzını veya kan basıncını bu sayılarla karşılaştırıp sonuç çıkarma. Merak ettiğin bir şey varsa bir sağlık çalışanına sor."

export const GOREVLER = {
  g1: {
    baslik: "Modelini kur",
    metin: "Kan, sağ karıncıktan yola çıkıyor ve yeniden sağ karıncığa dönüyor. Sence hangi duraklardan geçer? Dokuz kartı sıraya koyup kendi modelini öner.",
    metin2: "Şimdi bir alyuvarın yanında kalbe gir ve yolu baştan sona izle. Modelini gördüğünle karşılaştır, yanlış yerdeki kartları düzelt. Yolda bir kapakçık seçip \"Kanı geri it\" düğmesine bas.",
    ipucu: "Alyuvar her boşluktan çıkarken şunu sor: Şimdi kalpten uzaklaşıyor mu, kalbe mi dönüyor?",
    soru: {
      id: "g1",
      metin: "Sağ karıncıktan çıkan kan, vücudun öteki organlarına nasıl ulaşır?",
      secenekler: [
        {
          id: "akcigerden-dogrudan",
          metin: "Akciğere gider, oradan doğrudan öteki organlara geçer",
          geriBildirim: b("Akciğerden çıkan damarı izle.", "Akciğer toplardamarları nereye açılıyor?"),
        },
        {
          id: "ikiye-bolunur",
          metin: "Yarısı akciğere, yarısı öteki organlara pompalanır",
          geriBildirim: b("Sağ karıncığın çıkışına bak.", "Oradan yalnızca akciğer atardamarına geçiliyor."),
        },
        {
          id: "kalbe-doner",
          metin: "Akciğere gider, kalbe döner, sonra sol karıncıktan organlara pompalanır",
          dogru: true,
          geriBildirim: b("Evet.", "Kalp ile akciğerler arasındaki yola **küçük dolaşım**, kalp ile öteki organlar arasındaki yola **büyük dolaşım** denir. Kan her turda kalpten iki kez geçer."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Oksijeni ölç",
    metin: "Damarların bir kısmına atardamar, bir kısmına toplardamar diyoruz. Sence bir damara \"atardamar\" dememizin ölçütü nedir? Hipotezini seç.",
    metin2: "Algılayıcıyı işaretli beş damara sırayla tak. Her damarda kanın yönünü, oksijen doygunluğunu ve rengini kaydet.",
    ipucu: "Önce yön sütununu doldur, sonra oksijen sütunuyla karşılaştır.",
    soru: {
      id: "g2",
      metin: "Bir damara \"atardamar\" dememizin ölçütü nedir?",
      secenekler: [
        {
          id: "oksijen",
          metin: "Oksijence zengin kan taşıması",
          geriBildirim: b("Verin bunu desteklemiyor.", "Akciğer atardamarında doygunluk %75, akciğer toplardamarında %98. Ölçüt oksijen olsaydı ikisinin adı yer değiştirirdi."),
        },
        {
          id: "sol-yan",
          metin: "Kalbin sol yanına bağlı olması",
          geriBildirim: b("Sol yandaki iki damara bak.", "Aort bir atardamar, akciğer toplardamarı bir toplardamar; ikisi de sol yana bağlı."),
        },
        {
          id: "uzaklastirir",
          metin: "Kanı kalpten uzaklaştırması",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Üç atardamarda da kan kalpten uzaklaşıyor. Oksijen doygunluğu ise ikisinde %98, birinde %75."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Damar boyunca",
    metin: "Algılayıcıyı aorttan ana toplardamarlara doğru kaydır. Her durakta basıncı, o türden bütün damarların toplam kesit alanını ve kanın hızını kaydet. Damar duvarına da yaklaş.",
    ipucu: "Tek bir kılcal damarın kesitine değil, bütün kılcal damarların toplam kesitine bak.",
    soru: {
      id: "g3",
      metin: "Kan kılcal damarlarda neden bu kadar yavaş akıyor?",
      secenekler: [
        {
          id: "darlik",
          metin: "Her kılcal damar çok dar olduğu ve kanı zor geçirdiği için",
          geriBildirim: b("Damarları tek tek değil, birlikte düşün.", "Kılcal damarların toplam kesit alanı 2500 cm², aortunki 2,5 cm². Aynı kan 1000 kat geniş bir yere yayılıyor."),
        },
        {
          id: "basinc",
          metin: "Kan basıncı orada çok düştüğü için",
          geriBildirim: b("Ana toplardamarlara bak.", "Basınç orada daha da düşük, ama kan yeniden hızlanıyor: 121 mm/s."),
        },
        {
          id: "toplam-alan",
          metin: "Kılcal damarların toplam kesit alanı çok büyük olduğu için",
          dogru: true,
          geriBildirim: b("Evet.", "Bir dakikada her damar türünden aynı miktarda kan geçer. Toplam alan büyüyünce hız azalır; madde alışverişine zaman kalır."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Kılcal damarda alışveriş",
    metin: "Kılcal damarda iki basınç çekişir. **Kan basıncı** sıvıyı damardan dışarı iter. Damardan çıkamayan proteinlerin oluşturduğu **ozmotik basınç** ise suyu damara geri çeker. Üç noktada ikisini karşılaştır, net basıncı bul ve sıvının yönünü işaretle. Sonra lenf damarını kapatıp doku sıvısını izle.",
    ipucu: "Net basınç = kan basıncı − ozmotik basınç. Artıysa sıvı dışarı çıkar, eksiyse içeri girer.",
    soru: {
      id: "g4",
      metin: "Kılcal damarlara geri dönmeyen 3,6 litre sıvı sağlıklı bir vücutta nereye gider?",
      secenekler: [
        {
          id: "hucreler-bitirir",
          metin: "Hücreler onu kullanıp bitirir",
          geriBildirim: b("Lenf damarını kapattığında ne olduğuna bak.", "Hücreler bitirseydi sıvı birikmezdi. 24 saatte 3,6 litre birikti."),
        },
        {
          id: "dokuda-kalir",
          metin: "Dokularda kalır; doku sıvısı her gün artar",
          geriBildirim: b("Lenf damarı açıkken tabloya bak.", "24 saat sonra birikme yok. Fazla sıvıyı toplayan bir yol olmalı."),
        },
        {
          id: "lenf-toplar",
          metin: "Lenf damarları toplar ve kana geri verir",
          dogru: true,
          geriBildirim: b("Evet.", "Lenf damarları fazla sıvıyı toplar, kalbe yakın toplardamarlara boşaltır. Böylece kanın ve dokuların su dengesi korunur."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Dengeyi koru",
    metin: "Modeldeki kişi dinleniyor, hafif egzersiz yapıyor, ağır egzersiz yapıyor. Her durumda kalbin bir dakikada pompaladığı kanı ve organlara giden payı kaydet. Sonra ağır egzersizde kalp atış hızını dinlenmedeki değerde tut: Kaslar yeterince kan alabiliyor mu?",
    ipucu: "Bir dakikada pompalanan kan = kalp atış hızı × bir atışta pompalanan kan.",
    soru: {
      id: "g5",
      metin: "Egzersizde kalp atış hızının artması homeostaziyle nasıl ilişkilidir?",
      secenekler: [
        {
          id: "bozulma",
          metin: "Homeostazinin bozulduğunu gösterir; kalp atış hızı hep aynı kalmalıydı",
          geriBildirim: b("Hızı 80'de tuttuğunda ne oldu?", "Kaslar ihtiyacının yalnızca %24'ünü aldı. Bir değerin değişmesi, başka bir dengeyi korumak için olabilir."),
        },
        {
          id: "hepsi-artar",
          metin: "Bütün organlara giden kan aynı oranda artar; ilişki budur",
          geriBildirim: b("Beyin ve böbrek satırlarına bak.", "Beyne giden kan 750 mL'de kaldı, böbreklere giden 1100 mL'den 600 mL'ye indi."),
        },
        {
          id: "ihtiyac",
          metin: "Çalışan hücrelere daha çok oksijen ve besin ulaştırır, atıkları uzaklaştırır; iç denge korunur",
          dogru: true,
          geriBildirim: b("Evet.", "Kaslara giden kan 1200 mL'den 12 500 mL'ye çıktı. Kalp atış hızı değişti ki hücrelerin çevresi fazla değişmesin."),
        },
      ],
    } as Soru,
  },
}

export const DURAKLAR = [
  {
    "ad": "Sağ karıncık",
    "sonra": "Akciğer atardamarına",
    "dolasim": "Küçük dolaşım başlar"
  },
  {
    "ad": "Akciğer atardamarı",
    "sonra": "Akciğerlere",
    "dolasim": "Küçük"
  },
  {
    "ad": "Akciğer kılcal damarları",
    "sonra": "Akciğer toplardamarlarına",
    "dolasim": "Küçük"
  },
  {
    "ad": "Akciğer toplardamarları",
    "sonra": "Sol kulakçığa",
    "dolasim": "Küçük"
  },
  {
    "ad": "Sol kulakçık",
    "sonra": "Sol karıncığa",
    "dolasim": "Küçük dolaşım biter"
  },
  {
    "ad": "Sol karıncık",
    "sonra": "Aorta",
    "dolasim": "Büyük dolaşım başlar"
  },
  {
    "ad": "Aort ve öteki atardamarlar",
    "sonra": "Vücudun dokularına",
    "dolasim": "Büyük"
  },
  {
    "ad": "Vücudun kılcal damarları",
    "sonra": "Toplardamarlara",
    "dolasim": "Büyük"
  },
  {
    "ad": "Ana toplardamarlar",
    "sonra": "Sağ kulakçığa",
    "dolasim": "Büyük"
  },
  {
    "ad": "Sağ kulakçık",
    "sonra": "Sağ karıncığa",
    "dolasim": "Büyük dolaşım biter"
  }
]

export const KAPAK_KAPANDI = b("Kapakçık kapandı.", "Kan geri dönemedi. Kalpteki dört kapakçık, kanın tek yönde akmasını sağlar.")

export const YANLIS_SIRA = b("İşaretli kartta yol kopuyor.", "Alyuvarı o duraktan yeniden izle: Çıktığı damar nereye açılıyor?")

export const KAPAK_KARTI = "Kapakçığı bir kas açmaz; iki yanındaki basınç farkı açar ve kapatır. Kalbin sol yanında dört an:"

export const NOT = {
  "renk": "Oksijence fakir kan mavi değil, koyu kırmızıdır. Derinin altındaki toplardamarlar, ışığın deride dağılması ve soğurulması yüzünden mavimsi görünür. İstersen \"Şema renkleri\" düğmesine bas: Kitaplardaki mavi ve kırmızı yalnızca bir gösterimdir.",
  "duvar": "Atardamar duvarı yüksek basınca dayanacak kadar kalındır. Kol ve bacaklardaki toplardamarlarda basınç düşüktür; içlerindeki kapakçıklar kanın geri kaçmasını önler. Kılcal damarın duvarı ise madde geçebilecek kadar incedir.",
  "alisveris": "Besinler ve oksijen doku sıvısına, atıklar kana geçer. Küçük moleküllerin çoğu bunu difüzyonla yapar. Çıkan ve geri dönen sıvı ise kan ile dokular arasındaki su dengesini kurar.",
  "gun": "Bütün vücutta kılcal damarlardan günde yaklaşık 24 litre sıvı çıkar, 20,4 litresi kılcal damarlara geri döner. Geriye 3,6 litre kalır."
}

export const MODEL = {
  metin: "Görev 1'deki modeline dön. Üç ok ekle: kılcal damardan doku sıvısına, doku sıvısından kılcal damara, doku sıvısından lenf damarına.",
  cumle: "Dolaşım sistemi {hücrelerin çevresindeki sıvının} dengede kalmasına yardım eder. {Madde alışverişi} kılcal damarlarda olur. İhtiyaç artınca {bir dakikada pompalanan kan} artar.",
  ek: ["kalbin büyüklüğünün", "Basıncın en yüksek olduğu yer", "damarların sayısı"],
  yanlis: b("Ölçümlerine bak.", "Bu cümleyi hangi görevin tablosu destekliyor?"),
}

export const ZINCIR = [
  {
    "neden": "Damarlar, kanın yönüne göre adlandırılır.",
    "sonuc": "Akciğer atardamarı oksijence fakir, akciğer toplardamarı oksijence zengin kan taşır."
  },
  {
    "neden": "Kalbin iki yanı iki ayrı yola kan pompalar.",
    "sonuc": "Kan küçük dolaşımda oksijen alır, büyük dolaşımda oksijen verir; her turda kalpten iki kez geçer."
  },
  {
    "neden": "Kılcal damarların toplam kesit alanı çok büyük, duvarı çok incedir.",
    "sonuc": "Kan yavaşlar; maddelerin geçmesi için zaman ve yer oluşur."
  },
  {
    "neden": "Kan basıncı kılcal damar boyunca düşer, ozmotik basınç hemen hemen aynı kalır.",
    "sonuc": "Sıvı atardamar ucunda dışarı çıkar, toplardamar ucunda içeri döner; kalanını lenf damarları toplar."
  },
  {
    "neden": "Çalışan hücrelerin oksijen ve besin ihtiyacı artar.",
    "sonuc": "Bir dakikada pompalanan kan artar ve ihtiyacı olan organa daha çok kan gider; iç denge korunur."
  }
]

export const OZET = [
  "Atardamar kanı kalpten uzaklaştırır, toplardamar kalbe getirir. Damarın adını kandaki oksijen belirlemez.",
  "Oksijence fakir kan mavi değil, koyu kırmızıdır.",
  "Madde alışverişi kılcal damarlarda olur. Kan orada yavaştır, çünkü kılcal damarların toplam kesit alanı büyüktür.",
  "Dolaşım ve lenf sistemi, hücrelerin çevresindeki sıvının dengede kalmasına yardım eder."
]

export const MATEMATIK = [
  "Bir dakikada pompalanan kan = kalp atış hızı × bir atışta pompalanan kan. Örnek: 80 × 72,5 mL = 5800 mL",
  "Hız = bir saniyede geçen kan ÷ toplam kesit alanı. Bir saniyede 5800 ÷ 60 ≈ 96,7 cm³ kan geçer.",
  "Aort: 96,7 ÷ 2,5 ≈ 38,7 cm/s = 387 mm/s. Kılcal damarlar: 96,7 ÷ 2500 ≈ 0,039 cm/s = 0,39 mm/s",
  "Net basınç = kan basıncı − ozmotik basınç. Örnek: 18 − 25 = −7 mmHg"
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Anne karnındaki bebek akciğeriyle soluk almaz; oksijeni plasentadan gelir. Bebeğin kalbinden çıkan kanın bir bölümü, göbek kordonundaki iki damarla plasentaya oksijen almaya gider. Bu iki damar için hangisi doğrudur?",
    secenekler: [
      {
        id: "toplardamar-fakir",
        metin: "Toplardamardır, çünkü oksijence fakir kan taşır",
        geriBildirim: b("Kanın oksijence fakir olduğu doğru, adı yanlış.", "Kan bebeğin kalbinden uzaklaşıyor mu, kalbine mi dönüyor?"),
      },
      {
        id: "atardamar-zengin",
        metin: "Atardamardır, bu yüzden oksijence zengin kan taşır",
        geriBildirim: b("Adı doğru, gerekçesi yanlış.", "Kan plasentaya oksijen almaya gidiyor. Akciğer atardamarını hatırla."),
      },
      {
        id: "atardamar-fakir",
        metin: "Atardamardır ve oksijence fakir kan taşır",
        dogru: true,
        geriBildirim: b("Doğru.", "Göbek atardamarları kanı kalpten uzaklaştırır. Plasentada oksijen alan kan, göbek toplardamarıyla geri döner."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Soluk borusu akciğerde binlerce ince bronşçuğa ayrılır. Bir modelde bütün bronşçukların toplam kesit alanı, soluk borusununkinin 100 katı olsun. Soluk alırken hava bronşçuklarda nasıl akar?",
    secenekler: [
      {
        id: "dar-hizli",
        metin: "Daha hızlı; her bronşçuk soluk borusundan dar",
        geriBildirim: b("Tek bronşçuğu değil, hepsini birlikte düşün.", "Kılcal damarlarda kanın hızı ne olmuştu?"),
      },
      {
        id: "ayni-hiz",
        metin: "Aynı hızda; geçen hava aynı hava",
        geriBildirim: b("Geçen hava miktarı aynı, ama yayıldığı alan 100 katına çıktı.", "Aort ile kılcal damarları karşılaştır."),
      },
      {
        id: "yuz-kat-yavas",
        metin: "Yaklaşık 100 kat yavaş; aynı hava 100 kat geniş alana yayılır",
        dogru: true,
        geriBildirim: b("Doğru.", "Kılcal damarlarda da böyle olmuştu. Yavaşlayan hava ve kan, alışveriş için zaman kazandırır."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: Akciğer atardamarı oksijence fakir kan taşıdığı hâlde neden \"atardamar\" adını alır?"
