import type { Bildirim, Soru } from '@/sablon/tipler'
import { sayi } from './bicim'

/** Bütün metinler docs/senaryolar/f16.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })

/** Deney boyunca sahnenin altında durur */
export const UYARI = 'Bunlar laboratuvar modelleridir. Sonuçlar gerçek bir binanın güvenliği hakkında bilgi vermez.'

export const ON_BILGI = "Frekans, bir saniyedeki titreşim sayısıdır; birimi hertz'dir (Hz). Genlik, titreşen cismin denge konumundan en çok ne kadar uzaklaştığıdır. Bu simülasyonda gerçek deprem görüntüsü yoktur. Konu seni zorlarsa ara verebilir, öğretmeninle konuşabilirsin."

export const SORU: Soru = {
  id: 'soru',
  metin: 'Bir arkadaşın şöyle diyor: "Yer sallanınca en çok sallanan, her zaman en yüksek binadır." Sen ne düşünürsün?',
  secenekler: [
    {
      id: 'yuksek',
      metin: 'Katılıyorum. Yüksek olan her zaman daha çok sallanır.',
      karsilik: b('Bunu sınayalım.', 'Üç farklı boyda bina modelini aynı tablanın üstünde sallayacaksın. En uzunu hep birinci mi gelecek?'),
      geriBildirim: b('Fikrin her durumda tutmadı.', "Tabla 2 Hz'te sallanırken en çok yüksek model sallandı: 20,1 mm. Ama 6 Hz'te yüksek modelin tepesi yalnızca 0,3 mm oynadı, alçak modelinki 20,1 mm."),
    },
    {
      id: 'alcak',
      metin: 'Katılmıyorum. En çok alçak bina sallanır, çünkü yere daha yakındır.',
      karsilik: b('İlginç bir fikir.', 'Üç modeli yan yana sallayınca hangisinin öne çıktığına dikkat et.'),
      geriBildirim: b('Bu da her durumda tutmadı.', "Alçak model 6 Hz'te en çok sallandı, ama 2 Hz'te en az sallanan oydu. Belirleyici olan, boyun kendisi değil; sarsıntının frekansıyla modelin doğal frekansının uyuşması."),
    },
    {
      id: 'duruma-gore',
      metin: 'Duruma göre değişir. Sarsıntının nasıl olduğu da önemlidir.',
      dogru: true,
      karsilik: b('Peki sarsıntının nesi önemli?', 'Aklındakini bir kenara yaz. Deney bitince karşılaştır.'),
      geriBildirim: b('Doğru yoldaydın.', "Önemli olan sarsıntının frekansıymış. 2 Hz'te yüksek, 4 Hz'te orta, 6 Hz'te alçak model en çok sallandı."),
    },
    {
      id: 'emin-degil',
      metin: 'Emin değilim.',
      karsilik: b('İyi bir başlangıç.', 'Deneyde tablanın frekansını sen ayarlayacaksın. Her değişiklikte hangi modelin öne çıktığını izle.'),
      geriBildirim: b('Artık elinde kanıt var.', "Frekans değişince en çok sallanan model de değişti: 2 Hz'te yüksek, 4 Hz'te orta, 6 Hz'te alçak."),
    },
  ],
}

export const TAHMINLER: Soru[] = [
  {
    id: 'model',
    metin: 'Aynı tablanın üstünde yüksek, orta ve alçak üç bina modeli var. Tablayı hızlı hızlı, saniyede 6 kez sallıyoruz. En çok hangisinin tepesi sallanır?',
    secenekler: [
      {
        id: 'yuksek-model',
        metin: 'Yüksek olan',
        geriBildirim: b("6 Hz'te en az sallanan yüksek modeldi:", "0,3 mm. Kendi doğal frekansı 2 Hz'ti; modelin tepesi, bu kadar hızlı gidip gelen tablaya ayak uyduramadı ve neredeyse yerinde kaldı."),
      },
      {
        id: 'alcak-model',
        metin: 'Alçak olan',
        dogru: true,
        geriBildirim: b('Tahminin tuttu.', "Alçak modelin doğal frekansı 6 Hz'ti. Tabla da 6 Hz'te sallanınca tepesi 20,1 mm oynadı."),
      },
      {
        id: 'esit',
        metin: 'Hepsi eşit; altlarındaki tabla aynı',
        geriBildirim: b('Tabla aynıydı, tepeler aynı değildi:', 'yüksek 0,3 mm, orta 1,6 mm, alçak 20,1 mm. Her model sarsıntıya kendi doğal frekansına göre karşılık verdi.'),
      },
    ],
  },
  {
    id: 'ilce',
    metin: 'Haberlerde "6,0 büyüklüğünde bir deprem oldu" deniyor. Bir ilçe merkez üssünde, öteki 100 km uzakta. Bu iki ilçe için hangisi doğrudur?',
    secenekler: [
      {
        id: 'buyukluk-azalir',
        metin: 'Depremin büyüklüğü uzaktaki ilçede daha azdır.',
        geriBildirim: b('Azalan şey şiddetti.', 'İki ilçede de aynı depremden söz ediyoruz; büyüklüğü 6,0. Merkez üssünde şiddet VII, 100 km uzakta IV çıktı.'),
      },
      {
        id: 'siddet-degisir',
        metin: 'Depremin büyüklüğü ikisi için aynıdır, şiddeti farklıdır.',
        dogru: true,
        geriBildirim: b('Tahminin tuttu.', 'Büyüklük 6,0 olarak kaldı. Şiddet merkez üssünde VII, 100 km uzakta IV çıktı.'),
      },
      {
        id: 'ikisi-ayni',
        metin: 'İki ilçede de her şey aynıdır, çünkü deprem aynı deprem.',
        geriBildirim: b('Deprem aynı, etkisi aynı değil.', "Büyüklük tek bir değerdir: 6,0. Yerin sarsılması ise uzaklaştıkça azaldı; şiddet VII'den IV'e indi."),
      },
    ],
  },
]

export const GOREVLER = {
  g1: {
    baslik: 'Her modelin kendi ritmi',
    metin: 'Tabla dururken her modelin tepesini hafifçe çek ve bırak. Sayaç 2 saniyede kaç kez titreştiğini sayar. Bir saniyeye düşen titreşim sayısını bul.',
    ipucu: "2 saniyedeki sayıyı 2'ye böl.",
    soru: {
      id: 'g1',
      metin: 'Çekip bıraktığın modellerin bir saniyedeki titreşim sayısı neye göre değişti?',
      secenekler: [
        {
          id: 'cekme',
          metin: 'Ne kadar çektiğime göre değişti',
          geriBildirim: b('Yeniden dene.', 'Aynı modeli az ve çok çekip bırak. Genlik değişir, 2 saniyedeki sayı değişmez.'),
        },
        {
          id: 'ayni',
          metin: 'Üç modelde de aynıydı',
          geriBildirim: b('Tabloya bak.', '2 saniyede yüksek model 4, alçak model 12 kez titreşti.'),
        },
        {
          id: 'dogal',
          metin: 'Modelin kendisine göre değişti; yüksek olan daha yavaş titreşti',
          dogru: true,
          geriBildirim: b('Evet.', 'Her modelin kendine özgü bir titreşim frekansı var; buna **doğal titreşim frekansı**, kısaca doğal frekans denir. Bu üç modelde kütle ve şerit aynı, yalnızca boy farklı: boy uzadıkça doğal frekans küçüldü.'),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: 'Tablayı salla',
    metin: 'Şimdi tabla sallanacak. Frekansı 2, 4 ve 6 Hz yap; her birinde üç modelin tepesini oku. Sonra kendin bir frekans daha seç. Hangi model ne zaman öne çıkıyor?',
    ipucu: "Tablanın frekansını Görev 1'deki doğal frekanslarla karşılaştır.",
    soru: {
      id: 'g2',
      metin: "Tablanın genliği hep 2 mm'ydi. En çok sallanan model neden değişti?",
      secenekler: [
        {
          id: 'tabla-guclu',
          metin: 'Tabla yüksek frekansta daha güçlü salladığı için',
          geriBildirim: b("Öyle olsaydı 6 Hz'te üçü de çok sallanırdı.", "6 Hz'te yüksek modelin tepesi yalnızca 0,3 mm oynadı."),
        },
        {
          id: 'boy',
          metin: 'Yüksek olan her zaman daha çok sallandığı için',
          geriBildirim: b('6 Hz sütununa bak.', 'Yüksek model 0,3 mm, alçak model 20,1 mm.'),
        },
        {
          id: 'uyusma',
          metin: 'Tablanın frekansı her seferinde başka bir modelin doğal frekansına denk geldiği için',
          dogru: true,
          geriBildirim: b('Evet.', "Frekanslar denk gelince tabla modeli hep doğru anda itti ve 2 mm'lik hareket 20,1 mm'ye büyüdü. Bu olaya **rezonans** denir."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: 'Modelini geliştir',
    metin: "Orta model 4 Hz'te rezonansa giriyor. Onu daha az sallanır hâle getirmek için altına **izolatör** koyacaksın: yatayda kolayca kayan bir altlık. Sence izolatör nasıl işe yarar? Hipotezini seç.",
    metin2: "İzolatörlü modeli 4 Hz'te ölç. Sonra **sönümleyici** takılı modeli ölç. Son olarak iki modelini 1 Hz'te de sına ve hangisini önereceğine karar ver.",
    ipucu: 'İzolatörlü modeli tabla dururken çekip bırak. Doğal frekansı kaç olmuş?',
    soru: {
      id: 'g3',
      metin: "İzolatör, orta modelin 4 Hz'teki sallanmasını nasıl azalttı?",
      secenekler: [
        {
          id: 'sertlestirdi',
          metin: 'Modeli daha sert yaptı',
          geriBildirim: b('Tersine, model yatayda daha kolay kayar oldu.', "Doğal frekans 4 Hz'ten 1 Hz'e indi. Daha sert olsaydı doğal frekans büyürdü."),
        },
        {
          id: 'durdurdu',
          metin: 'Tablanın sarsıntısını durdurdu',
          geriBildirim: b('Tabla aynı sallandı.', "Genliği yine 2 mm, frekansı yine 4 Hz'ti. Değişen, modelin buna verdiği karşılık."),
        },
        {
          id: 'kaydirdi',
          metin: 'Doğal frekansı tablanın frekansından uzaklaştırdı',
          dogru: true,
          geriBildirim: b('Verin hipotezini destekliyor.', "Doğal frekans 1 Hz'e indi; 4 Hz'lik sarsıntıda tepe 20,1 mm yerine 0,2 mm oynadı. Ama 1 Hz'te bu kez izolatörlü model rezonansa girdi: 10,2 mm. Hiçbir çözüm her frekansta en iyi değil."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: 'Deprem nerede başlar?',
    metin: 'Bu, kurgu bir bölgenin yer kesiti. "Odak noktası" ve "merkez üssü" etiketlerini doğru yere yerleştir.',
    ipucu: 'Biri yerin içinde, öteki yeryüzünde.',
    soru: {
      id: 'g4',
      metin: 'Haritada bir depremin "merkez üssü" gösteriliyor. Bu nokta neyi anlatır?',
      secenekler: [
        {
          id: 'basladigi',
          metin: 'Depremin yerin içinde başladığı noktayı',
          geriBildirim: b('Bu, odak noktasının tanımı.', 'Merkez üssü haritada görünür, çünkü yeryüzündedir.'),
        },
        {
          id: 'tek-yer',
          metin: 'Depremin hissedildiği tek yeri',
          geriBildirim: b('Sarsıntı oradan çevreye yayılır.', 'Uzaktaki yerler de hissedebilir. Bunu birazdan haritada göreceksin.'),
        },
        {
          id: 'ustu',
          metin: 'Odak noktasının tam üstündeki yeryüzü noktasını',
          dogru: true,
          geriBildirim: b('Evet.', 'Deprem 10 km derindeki odakta başladı; merkez üssü onun tam üstündeki noktadır.'),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: 'Büyüklük mü, şiddet mi?',
    metin: 'Dört ilçeye dokun ve sarsıntının oradaki etkisini oku. Etki, **şiddet** ile derecelendirilir ve Roma rakamıyla yazılır. Sonra depremi 5,0 büyüklüğüne getir ve aynı ilçelere yeniden bak.',
    ipucu: 'İlçeden ilçeye geçerken hangi değer değişiyor, hangisi aynı kalıyor?',
    soru: {
      id: 'g5',
      metin: 'Tablona göre hangisi doğru?',
      secenekler: [
        {
          id: 'ayni-sey',
          metin: 'Büyüklük ve şiddet aynı şeyin iki adıdır',
          geriBildirim: b('Bir sütunu yukarıdan aşağı oku.', "Büyüklük 6,0'da kalırken şiddet VII'den IV'e indi."),
        },
        {
          id: 'buyuk-hep-siddetli',
          metin: "6,0'lık deprem en uzak ilçede bile, 5,0'lık depremin merkez üssünde olduğundan daha şiddetli hissedilir",
          geriBildirim: b('Çapraz karşılaştır.', "5,0'lık deprem Akçadüz'de VI, 6,0'lık deprem Uzunova'da IV çıktı. Uzaklık da önemli."),
        },
        {
          id: 'tek-ve-cok',
          metin: 'Bir depremin tek büyüklüğü olur, şiddeti ise yere göre değişir',
          dogru: true,
          geriBildirim: b('Evet.', 'Büyüklük, depremin açığa çıkardığı enerjinin ölçüsüdür; aletlerle hesaplanır. Şiddet, sarsıntının belli bir yerdeki etkisidir.'),
        },
      ],
    } as Soru,
  },
}

/** Görev 2 tablosunun altında */
export const TABLO_ALTI = "Tabla da 2 mm gidip geliyor. Tepe 2 mm dolayında oynuyorsa tablayla birlikte gidiyor demektir. 2 mm'den çok az oynuyorsa tepe neredeyse yerinde kalıyor, altındaki tabla gidip geliyordur."

/** Görev 3: öneri kartının sözleri */
export const ONERI = { model: 'Benim modelim', izolatorlu: 'izolatörlü', sonumleyicili: 'sönümleyicili', azaltti: 'Yalın modele göre sallanmayı en çok azalttığı frekans', yaramadi: 'İşe yaramadığı frekans' } as const
/** Seçilen frekans ölçümle uyuşmuyorsa; yalın ve önerilen modelin o frekanstaki genlikleri (mm) */
export const oneriUyari = (yalin: number, model: number) => b('Tablonla karşılaştır.', `Seçtiğin frekansta yalın model ${sayi(yalin, 1)} mm, bu model ${sayi(model, 1)} mm sallanmıştı.`)

/** Görev 4: etiketler, doğru yerin anlatımı ve yanlış yerdeki karşılıklar */
export const ETIKET = {
  odak: b('Odak noktası', 'Fay üzerinde, 10 km derinde; depremin başladığı yer'),
  merkez: b('Merkez üssü', 'Odak noktasının tam üstünde, yeryüzünde'),
} as const
export const ETIKET_UYARI = {
  odakYuzeyde: b('Deprem yerin içinde başlar.', 'Etiketi fayın üstünde, derinde ara.'),
  merkezDerinde: b('Merkez üssü yeryüzündedir.', 'Odaktan dümdüz yukarı çık.'),
  merkezFayda: b('Yakın, ama değil.', 'Fay eğimli; odağın tam üstünü bul.'),
} as const

/** Görev 5: şiddet kartları */
export const SIDDET_KARTI = {
  III: 'Evdekiler hafif bir titreşim hissedebilir.',
  IV: 'Evdekilerin çoğu hisseder; tabaklar ve camlar tıkırdar.',
  V: 'Hemen herkes hisseder; küçük eşyalar devrilebilir.',
  VI: 'Herkes hisseder; ağır eşyalar yerinden oynayabilir. Yapılarda hafif hasar olabilir.',
  VII: 'Ayakta durmak zorlaşır. Yapılardaki etki, yapının dayanıklılığına göre değişir.',
} as const

export const ZINCIR = [
  { neden: 'Her yapının kendine özgü bir titreşim ritmi vardır.', sonuc: 'Bu ritme doğal titreşim frekansı, kısaca doğal frekans denir. Modellerimizde boy uzadıkça doğal frekans küçüldü.' },
  { neden: 'Sarsıntının frekansı, yapının doğal frekansına denk gelir.', sonuc: 'Her itme doğru anda gelir ve salınım büyür: rezonans.' },
  { neden: 'Sarsıntının frekansı, yapının doğal frekansından uzaktır.', sonuc: 'İtmeler salınımla uyumlu gelmez; yapı rezonanstaki kadar sallanmaz.' },
  { neden: 'Yapıya izolatör veya sönümleyici eklenir.', sonuc: 'İzolatör doğal frekansı sarsıntınınkinden uzaklaştırabilir. Sönümleyici, salınımın enerjisinin bir bölümünü ısıya dönüştürür.' },
  { neden: 'Deprem dalgaları odak noktasından çevreye yayılır.', sonuc: 'Uzaklaştıkça sarsıntı genellikle zayıflar; şiddet azalır. Büyüklük ise depremin kendisine aittir ve değişmez.' },
]

export const OZET = [
  'En çok sallanan her zaman en yüksek olan değildir. Sarsıntının frekansı hangi modelin doğal frekansına denk gelirse o öne çıkar.',
  'Rezonansta küçük itmeler, doğru anda geldikleri için büyük bir salınım oluşturur.',
  'Odak noktası yerin içinde, merkez üssü onun tam üstünde yeryüzündedir.',
  'Bir depremin tek bir büyüklüğü vardır. Şiddeti ise bulunduğun yere göre değişir.',
]

export const GERCEK_NOT = b('Gerçek binalar için not', 'Gerçek depremde birçok frekans bir aradadır. Bir binanın güvenli olup olmadığı yalnızca boyuna bakarak anlaşılmaz; tasarımı, malzemesi, işçiliği ve zemini de önemlidir. Buna ancak uzman mühendisler karar verir. Gerçek izolatörler, o yer için beklenen sarsıntıya göre tasarlanır ve çoğunlukla sönümü artıran parçalarla birlikte kullanılır.')

export const AKTARMALAR: Soru[] = [
  {
    id: 'kopru',
    metin: 'Askerler bir asma köprüden geçerken uygun adım yürümeyi bırakır, her biri kendi adımıyla yürür. Neden?',
    secenekler: [
      {
        id: 'agirlik',
        metin: 'Köprüye binen toplam ağırlık azalsın diye',
        geriBildirim: b('Ağırlık değişmez.', 'Asker sayısı aynı. Değişen, adımların zamanlaması.'),
      },
      {
        id: 'uygun-adim',
        metin: 'Hep birlikte atılan adımların frekansı, köprünün doğal frekansına denk gelirse salınım büyüyebileceği için',
        dogru: true,
        geriBildirim: b('Doğru.', 'Tabla ile model arasındaki durumun aynısı: küçük itmeler hep doğru anda gelirse salınım büyür. Herkes farklı adımla yürüyünce itmeler birbirine uymaz.'),
      },
      {
        id: 'cok-asker',
        metin: 'Köprü yalnızca çok ağır yükte sallandığı için',
        geriBildirim: b("Görev 2'yi hatırla.", 'Tabla hep aynı genlikle, 2 mm sallandı. Modeli 20,1 mm oynatan, itmenin büyüklüğü değil zamanlamasıydı.'),
      },
    ],
  },
  {
    id: 'haber',
    metin: 'Aynı deprem için iki haber okuyorsun. Birincisi: "Depremin büyüklüğü 5,8." İkincisi: "Deprem ilçemizde V, komşu ilçede IV şiddetinde hissedildi." Bu iki haber için ne dersin?',
    secenekler: [
      {
        id: 'celisiyor',
        metin: 'Biri yanlış olmalı; aynı depremin iki farklı değeri olamaz.',
        geriBildirim: b('Değerler farklı şeyleri anlatıyor.', "Görev 5'te 6,0 büyüklüğündeki depremde ilçelerin şiddeti VII, VI, V ve IV'tü."),
      },
      {
        id: 'cevrilir',
        metin: 'İkisi de doğru; 5,8 büyüklüğü "5,8 şiddetinde" diye de söylenebilir.',
        geriBildirim: b('İki haber de doğru olabilir, ama adlar değiştirilemez.', 'Büyüklük, açığa çıkan enerjinin ölçüsü; şiddet, bir yerdeki etkidir.'),
      },
      {
        id: 'ikisi-dogru',
        metin: 'İkisi birlikte doğru olabilir; büyüklük depremin, şiddet yerin değeridir.',
        dogru: true,
        geriBildirim: b('Doğru.', 'Deprem haberlerinde bu iki sözcük sık karışır. Bir haber "5,8 şiddetinde" diyorsa büyük olasılıkla büyüklüğü anlatmak istiyordur.'),
      },
    ],
  },
]

/** Şablon başına "Beş adımı da tamamladın." yazar */
export const KAPANIS = "Şimdi deprem hakkında hâlâ merak ettiğin bir soruyu defterine yaz. İstersen yanıtını AFAD'ın veya Kandilli Rasathanesi'nin sayfasında ara; bulduğun bilginin kaynağını da not et. İki kurum aynı deprem için biraz farklı büyüklük yazabilir; bunun nedeni ölçüm ve hesap yöntemlerinin farklı olmasıdır."

/** Ekranda duruma göre çıkan kısa metinler */
export const NOT = {
  bekle: 'Bekle, hareket yerleşiyor',
  buyut: 'Hareketi 5 kat büyüt',
  buyudu: 'Görüntü 5 kat büyütüldü',
  cek: 'Çek ve bırak',
} as const
