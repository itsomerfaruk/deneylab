import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/k6.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })

export const ON_BILGI = "Hava, üzerindeki her şeye basınç uygular; buna **dış basınç** diyeceğiz. Yükseğe çıktıkça üstümüzdeki hava azalır ve dış basınç düşer. Sıvıların yüzeyinden her sıcaklıkta tanecik ayrılır; bu olaya buharlaşma denir."

export const SORU: Soru = {
    id: "soru",
    metin: "Bir arkadaşın şöyle diyor: \"Su nerede olursa olsun 100 °C'ta kaynar.\" Sen ne düşünürsün?",
    secenekler: [
      {
        id: "hep-yuz",
        metin: "Katılıyorum. 100 °C suyun değişmeyen bir özelliğidir.",
        karsilik: b("Bunu sınayalım.", "Aynı çaydanlığı deniz kıyısında, dağda ve düdüklü tencerede kaynatacaksın. Termometreyi izle."),
        geriBildirim: b("100 °C yalnızca bir durumda çıktı.", "Deniz kıyısında 100,0 °C ölçtün. 4000 m'de 86,6 °C, düdüklüde 117 °C'ta kaynadı. Su aynı su, dış basınç farklıydı."),
      },
      {
        id: "ates-belirler",
        metin: "Katılmıyorum. Ateşin gücüne göre değişir.",
        karsilik: b("Ateşi de deneyeceksin.", "Ocağı iki katına çıkaracak ve sıcaklığa bakacaksın."),
        geriBildirim: b("Katılmamakta haklıydın, ama nedeni ateş değildi.", "Ocağı iki katına çıkarınca su daha çabuk kaynadı, sıcaklığı yine 100,0 °C'ta kaldı. Kaynama sıcaklığını dış basınç değiştirdi."),
      },
      {
        id: "basinc-belirler",
        metin: "Katılmıyorum. Bulunduğu yerin basıncına göre değişir.",
        dogru: true,
        karsilik: b("Peki hangi yönde değişir?", "Tahminini bir kenara yaz. Deney bitince karşılaştır."),
        geriBildirim: b("Doğru yoldaydın.", "Basınç 101,3 kPa'dan 61,6 kPa'a inince kaynama sıcaklığı 100,0 °C'tan 86,6 °C'a indi. 181 kPa'da ise 117 °C'a çıktı."),
      },
      {
        id: "emin-degil",
        metin: "Emin değilim.",
        karsilik: b("İyi bir başlangıç.", "Aynı suyu farklı yerlerde kaynatacaksın. Hangi iki sayı birlikte değişiyor?"),
        geriBildirim: b("Artık elinde kanıt var.", "Dış basınç düşünce kaynama sıcaklığı düştü, basınç artınca yükseldi."),
      },
    ],
  }

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "Çaydanlıktaki su fokur fokur kaynıyor. Ocağı iki kat açıyoruz. Suyun sıcaklığı ne olur?",
    secenekler: [
      {
        id: "yukselir",
        metin: "Yükselir; suya daha çok ısı veriyoruz.",
        geriBildirim: b("Isı arttı, sıcaklık artmadı.", "Termometre 100,0 °C'ta kaldı. Fazladan verilen enerji daha çok suyu buharlaştırdı: dakikada 27 g yerine 53 g."),
      },
      {
        id: "ayni-kalir",
        metin: "Aynı kalır.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Termometre 100,0 °C'ta kaldı. Yalnızca buharlaşan su arttı: dakikada 27 g yerine 53 g."),
      },
      {
        id: "duser",
        metin: "Biraz düşer; buhar suyu soğutur.",
        geriBildirim: b("Buharlaşma ısı götürür, ama ocak bunu karşıladı.", "Termometre 100,0 °C'ta kaldı; dakikada buharlaşan su 27 g'dan 53 g'a çıktı."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Havası alınmış kapalı bir şişede 50 mL su var. Üstündeki su buharının yaptığı basınca **buhar basıncı** denir. Aynı sıcaklıkta şişeye 50 mL yerine 100 mL su koysaydık buhar basıncı ne olurdu?",
    secenekler: [
      {
        id: "iki-kat",
        metin: "Yaklaşık iki katına çıkardı.",
        geriBildirim: b("Miktar iki katına çıktı, basınç değişmedi.", "25 °C'ta 50 mL suda da 100 mL suda da 3,2 kPa okudun."),
      },
      {
        id: "yariya-iner",
        metin: "Azalırdı; buhara daha az yer kalır.",
        geriBildirim: b("Yer azaldı, ama basınç değişmedi.", "25 °C'ta iki şişede de 3,2 kPa okudun. Yer daralınca buharın bir bölümü yeniden sıvıya döner."),
      },
      {
        id: "ayni",
        metin: "Aynı kalırdı.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "İki şişede de 3,2 kPa okudun. Buhar basıncını sıvının miktarı değil, cinsi ve sıcaklığı belirledi."),
      },
    ],
  },
]

export const GOREVLER = {
  g1: {
    baslik: "Buhar basıncını ne değiştirir?",
    metin: "Kapalı şişede sıvının **miktarını**, **sıcaklığını** ve **cinsini** değiştirebilirsin. Sence buhar basıncını hangileri değiştirir? Hipotezini seç.",
    metin2: "Her seferinde yalnızca bir şeyi değiştir. Basınçölçerdeki sayı sabitlenince oku; bu değere **denge buhar basıncı** denir. Neyi değiştirdiğini, neyi ölçtüğünü ve neyi aynı tuttuğunu kartta işaretle.",
    ipucu: "Miktarı sınarken sıcaklık ve sıvı aynı kalmalı.",
    soru: {
      id: "g1",
      metin: "Kapalı şişede buhar basıncını hangileri değiştirdi?",
      secenekler: [
        {
          id: "ucu-de",
          metin: "Üçü de: miktar, sıcaklık ve cins",
          geriBildirim: b("Verin bunu desteklemiyor.", "Suyun miktarını iki katına çıkardın, basınç 3,2 kPa'da kaldı."),
        },
        {
          id: "yalniz-sicaklik",
          metin: "Yalnızca sıcaklık",
          geriBildirim: b("Sıcaklık doğru, ama eksik.", "25 °C'ta su 3,2 kPa, etanol 7,9 kPa verdi. Sıvının cinsi de önemli."),
        },
        {
          id: "cins-ve-sicaklik",
          metin: "Sıcaklık ve sıvının cinsi",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Isınan suda daha çok molekül sıvıdan kopar. Etanol molekülleri arasındaki çekim sudakinden zayıftır; bu yüzden daha kolay buharlaşır."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Kıyıda çay suyu",
    metin: "Deniz kıyısındasın. Ocağı 1000 W'a getir ve suyu kaynat. Termometreyi ve suyun buhar basıncını izle. Su kaynarken ocağı 2000 W yap. Ne değişti?",
    ipucu: "Suyun buhar basıncı dış basınca ulaştığı anda kaba bak.",
    soru: {
      id: "g2",
      metin: "Ocağın gücü iki katına çıktı, kaynayan suyun sıcaklığı değişmedi. Fazladan verilen enerji ne yaptı?",
      secenekler: [
        {
          id: "suya-gecmedi",
          metin: "Suya geçmedi, hepsi havaya gitti",
          geriBildirim: b("Buharlaşan suya bak.", "Dakikada 27 g'dan 53 g'a çıktı. Enerji suya geçti, ama sıcaklığı yükseltmedi."),
        },
        {
          id: "termometre",
          metin: "Suyu ısıttı, ama termometre 100 °C'tan yukarısını gösteremiyor",
          geriBildirim: b("Termometrenin ölçeği 150 °C'a kadar gidiyor.", "100 °C'ta durmasının nedeni başka. Dakikada buharlaşan su miktarlarını karşılaştır."),
        },
        {
          id: "buharlastirdi",
          metin: "Daha çok su molekülünü sıvıdan ayırıp buharlaştırdı",
          dogru: true,
          geriBildirim: b("Evet.", "Kaynarken verilen enerji molekülleri birbirinden ayırmaya gider. Su daha çabuk azalır, daha sıcak olmaz."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Dağa çık",
    metin: "Aynı çaydanlıkla önce 2000 m'ye, sonra 4000 m'ye çıkacaksın. Sence kaynama sıcaklığı (kaynama noktası) nasıl değişir? Hipotezini seç.",
    metin2: "Her yükseklikte önce barometreyi oku, sonra suyu kaynat. Çayı 5 dakika demle ve bardaklara bak.",
    ipucu: "Görev 2'de kaynama hangi iki basınç eşit olunca başlamıştı?",
    soru: {
      id: "g3",
      metin: "Yükseğe çıkınca kaynama sıcaklığı nasıl değişti ve neden?",
      secenekler: [
        {
          id: "yukselir-soguk",
          metin: "Yükselir; dağda hava soğuk, su daha zor kaynar",
          geriBildirim: b("Verin bunu desteklemiyor.", "4000 m'de su 86,6 °C'ta kaynadı. Soğuk hava ısınmayı geciktirebilir, ama kaynama sıcaklığını basınç belirler."),
        },
        {
          id: "degismez-su",
          metin: "Değişmez; su aynı su",
          geriBildirim: b("Verin bunu desteklemiyor.", "Aynı su 100,0 °C, 93,3 °C ve 86,6 °C'ta kaynadı."),
        },
        {
          id: "duser-basinc",
          metin: "Düşer; dış basınç azaldığı için",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Dış basınç küçükse suyun buhar basıncı ona daha düşük sıcaklıkta ulaşır. Çay da daha soğuk suda daha yavaş demlenir."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Basıncı sen ayarla",
    metin: "Dağa çıkmadan da basıncı değiştirebilirsin. Önce 60 °C'taki, sonra 20 °C'taki suyu vakum kabına koy ve havayı çekerek kaynat. Sonra düdüklü tencereyi çalıştır.",
    ipucu: "Vakum kabının altında ocak yok. Suyu ısıtmıyorsun, üstündeki basıncı düşürüyorsun.",
    soru: {
      id: "g4",
      metin: "Vakum kabındaki su 20 °C'ta fokurduyor. Bu olay için hangisi doğru?",
      secenekler: [
        {
          id: "kaynama-degil",
          metin: "Kaynama değil; suyun içindeki hava çıkıyor",
          geriBildirim: b("Kabarcığın içine bak.", "Tanecik görünümünde su molekülleri var. Çözünmüş hava ilk anda çıkar, kabarcıklar ise sürüyor."),
        },
        {
          id: "isindi",
          metin: "Basınç düşünce su 100 °C'a ulaştı",
          geriBildirim: b("Termometreye bak.", "20 °C gösteriyor. Kaynamak için 100 °C gerekmedi."),
        },
        {
          id: "kaynama",
          metin: "Gerçekten kaynıyor; buhar basıncı, üstündeki düşük basınca eşit",
          dogru: true,
          geriBildirim: b("Evet.", "20 °C'taki suyun buhar basıncı 2,3 kPa. Üstündeki basınç da 2,3 kPa'a inince su kaynadı. Kaynayan su her zaman sıcak değildir."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Aynı basınç, farklı sıvı",
    metin: "Dış basınç hep 101,3 kPa. Kanıt kartlarını aç, maddeleri kaynama sıcaklığına göre sırala. Su neden bu kadar yüksekte?",
    ipucu: "Önce mol kütlelerine, sonra \"Hidrojen bağı var mı?\" satırına bak.",
    soru: {
      id: "g5",
      metin: "H₂O, H₂S'den çok daha yüksek sıcaklıkta kaynıyor. En iyi açıklama hangisi?",
      secenekler: [
        {
          id: "daha-agir",
          metin: "H₂O molekülü daha ağır olduğu için",
          geriBildirim: b("Mol kütlelerine bak.", "H₂O 18, H₂S 34 g/mol. Hafif olan daha yüksek sıcaklıkta kaynadı."),
        },
        {
          id: "bag-kopuyor",
          metin: "Kaynarken H₂O'nun içindeki güçlü O–H bağlarını koparmak gerektiği için",
          geriBildirim: b("Tanecik görünümüne bak.", "Kabarcıktaki moleküller hâlâ H₂O. Kaynarken molekülün içindeki bağlar değil, moleküller arasındaki çekim yenilir."),
        },
        {
          id: "hidrojen-bagi",
          metin: "H₂O molekülleri arasında hidrojen bağı olduğu için; molekülleri ayırmak daha zor",
          dogru: true,
          geriBildirim: b("Evet.", "İkinci kart da bunu destekliyor: mol kütleleri eşit iki maddeden hidrojen bağı olan 78 °C'ta, olmayan −25 °C'ta kaynıyor."),
        },
      ],
    } as Soru,
  },
}

export const GUVENLIK = [
  "Koruyucu gözlük ve ısıya dayanıklı eldiven tak. Kaynar su ve buhar yakar",
  "Etanol çok kolay tutuşur; açık alevle değil, su banyosuyla ısıtılır",
  "Kapalı bir kabı asla ısıtma. Görev 1'deki ısıtma yalnızca simülasyonda yapılır. Düdüklü tencerenin kapağı, basıncı düşmeden açılmaz. Havası alınmış cam kap çatlarsa içe doğru patlayabilir",
  "Bunu evde denemeyin",
]

export const ZINCIR = [
  { neden: "Sıvı ısınır; tanecikleri daha hızlı hareket eder.", sonuc: "Daha çok tanecik sıvıdan kopar, buhar basıncı artar." },
  { neden: "Moleküller arasındaki çekim güçlüdür.", sonuc: "Tanecikler zor kopar. Aynı sıcaklıkta buhar basıncı daha küçük, kaynama sıcaklığı daha yüksek olur." },
  { neden: "Sıvının buhar basıncı dış basınca eşit olur.", sonuc: "Kabarcıklar sıvının içinde de oluşur: sıvı kaynar." },
  { neden: "Yükseğe çıkınca dış basınç azalır.", sonuc: "Bu eşitliğe daha düşük sıcaklıkta ulaşılır; su 100 °C'ın altında kaynar." },
  { neden: "Kaynayan suya daha çok enerji verilir.", sonuc: "Sıcaklık değişmez, buharlaşma hızlanır." },
]

export const OZET = [
  "Bir sıvı, buhar basıncı dış basınca eşit olunca kaynar.",
  "Dış basınç düşerse kaynama sıcaklığı düşer, artarsa yükselir. Su yalnızca dış basınç 1 atm iken 100 °C'ta kaynar.",
  "Kapalı kapta buhar basıncını sıvının cinsi ve sıcaklığı belirler; miktarı belirlemez.",
  "Ateşi açmak suyu daha çabuk kaynatır, ama kaynayan suyu daha sıcak yapmaz.",
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Bir dağcı 4000 m'deki kampta makarna pişiriyor. Su fokur fokur kaynıyor, ama makarna bir türlü yumuşamıyor. Daha çabuk pişsin diye ne yapmalı?",
    secenekler: [
      {
        id: "atesi-ac",
        metin: "Ateşi sonuna kadar açmalı",
        geriBildirim: b("Görev 2'yi hatırla.", "Ocağı iki katına çıkarınca sıcaklık kaç oldu? Su daha çabuk biter, makarna daha çabuk pişmez."),
      },
      {
        id: "tuz-at",
        metin: "Suya biraz tuz atmalı; tuzlu su daha sıcakta kaynar",
        geriBildirim: b("Etkisi çok küçük.", "1 L suya 10 g tuz, kaynama sıcaklığını yalnızca 0,2 °C kadar yükseltir. Eksik olan yaklaşık 13 °C."),
      },
      {
        id: "duduklu-kullan",
        metin: "Düdüklü tencere kullanmalı",
        dogru: true,
        geriBildirim: b("Doğru.", "Kapalı kapta basınç artar, su daha yüksek sıcaklıkta kaynar. 4000 m'de 80 kPa'lık bir düdüklüde su yaklaşık 110 °C'ta kaynar."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Eline eşit miktarda kolonya ve su damlatıyorsun. Kolonya çok daha çabuk kuruyor. Kolonyanın büyük bölümü etanoldür. Neden?",
    secenekler: [
      {
        id: "elde-kaynadi",
        metin: "Etanol el sıcaklığında kaynadığı için",
        geriBildirim: b("Etanolün kaynama sıcaklığını hatırla.", "101,3 kPa'da 78 °C. Elin bundan çok daha soğuk. Bu olay kaynama değil, buharlaşma."),
      },
      {
        id: "agir-molekul",
        metin: "Etanol molekülleri daha ağır olduğu için",
        geriBildirim: b("Ağır olmak buharlaşmayı kolaylaştırmaz.", "Görev 1'de aynı sıcaklıkta su ile etanolün basınçlarını karşılaştır."),
      },
      {
        id: "zayif-cekim",
        metin: "Etanol molekülleri arasındaki çekim daha zayıf, aynı sıcaklıkta buhar basıncı daha büyük olduğu için",
        dogru: true,
        geriBildirim: b("Doğru.", "25 °C'ta etanolün buhar basıncı 7,9 kPa, suyunki 3,2 kPa. Etanol daha kolay buharlaşır."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: Dağda su neden daha düşük sıcaklıkta kaynar?"


/** Ekranda görevlerin dışında duran metinler */
export const NOT = {
  birim: 'Deniz kıyısında 101,3 kPa = 1 atm = 760 mmHg',
  hal: '(s) sıvı, (g) gaz demektir. Kaynarken su molekülleri parçalanmaz; birbirinden uzaklaşır. Kabarcıkların içinde su buharı vardır.',
  kaynama: 'Suyun buhar basıncı dış basınca eşit oldu. Artık kabarcıklar suyun içinde de oluşup büyüyebiliyor. Bu olaya **kaynama** denir.',
  bekle: 'Bekle, su ısınıyor',
  kesisme: 'burada kaynar',
  kart3: "Üçünde de hidrojen bağı var, mol kütleleri de birbirine yakın. H₂O daha çok hidrojen bağı kurabildiği için en yüksek sıcaklıkta kaynar. HF ile NH₃'te sayı aynıdır; HF'nin hidrojen bağları daha güçlü olduğu için HF daha yüksek sıcaklıkta kaynar.",
}
export const DENKLEM = { su: 'H₂O(s) → H₂O(g)', etanol: 'C₂H₅OH(s) → C₂H₅OH(g)' }
export const DEGISKEN = {
  bas: 'Bu denemede değiştirdiğim (bağımsız değişken):',
  olctugum: 'Ölçtüğüm (bağımlı değişken):',
  olcum: 'buhar basıncı',
  kontrol: 'Aynı tuttuklarım (kontrol değişkenleri):',
}
export const ADIL_DEGIL = b('Adil karşılaştırma değil.', 'İki şey birden değişirse farkı hangisinin yarattığını bilemezsin.')

/** Görev 5'in kanıt kartları: madde, mol kütlesi, hidrojen bağı, kaynama sıcaklığı */
export const KARTLAR = [
  {
    baslik: 'oksijenin grubundaki elementlerin hidrojenli bileşikleri',
    sutunlar: ['Madde', 'Mol kütlesi', 'Moleküller arasında hidrojen bağı', 'Kaynama sıcaklığı (101,3 kPa)'],
    satirlar: [
      ['H₂O', '18 g/mol', 'Var', '100 °C'],
      ['H₂S', '34 g/mol', 'Yok', '−61 °C'],
      ['H₂Se', '81 g/mol', 'Yok', '−42 °C'],
      ['H₂Te', '130 g/mol', 'Yok', '−2 °C'],
    ],
  },
  {
    baslik: 'formülü aynı iki madde (C₂H₆O)',
    sutunlar: ['Madde', 'Mol kütlesi', 'Moleküller arasında hidrojen bağı', 'Kaynama sıcaklığı (101,3 kPa)'],
    satirlar: [
      ['Etanol, C₂H₅OH', '46 g/mol', 'Var', '78 °C'],
      ['Dimetil eter, CH₃OCH₃', '46 g/mol', 'Yok', '−25 °C'],
    ],
  },
  {
    baslik: 'hidrojen bağının sayısı',
    sutunlar: ['Madde', 'Mol kütlesi', 'Bir molekülün ortalama kurabildiği hidrojen bağı (en çok)', 'Kaynama sıcaklığı (101,3 kPa)'],
    satirlar: [
      ['H₂O', '18 g/mol', '4', '100 °C'],
      ['HF', '20 g/mol', '2', '20 °C'],
      ['NH₃', '17 g/mol', '2', '−33 °C'],
    ],
  },
]
