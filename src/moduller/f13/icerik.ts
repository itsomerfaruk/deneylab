import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/f13.md dosyasındandır; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })
export const sayi = (x: number, basamak: number) => x.toFixed(basamak).replace('.', ',')
/** Direnç ve eşdeğer direnç: tam sayıysa ondalıksız */
export const om = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')

export const ON_BILGI = "Potansiyel farkın (gerilimin) birimi volt (V), elektrik akımının birimi amper (A), direncin birimi ohm'dur (Ω). Pil ve güç kaynağı birer üreteçtir. Akımı ampermetre, potansiyel farkı voltmetre ölçer."

export const SORU: Soru = {
  id: 'soru',
  metin: 'Bir arkadaşın şöyle diyor: "Pil aynıysa verdiği akım da aynıdır. Ucuna ne bağladığın fark etmez." Sen ne düşünürsün?',
  secenekler: [
    {
      id: 'ayni',
      metin: 'Katılıyorum. Akımı pil belirler; pil aynıysa akım da aynıdır.',
      karsilik: b('Bunu sınayalım.', 'Üreteci hiç değiştirmeden ucuna farklı dirençler bağlayacaksın. Ampermetre hep aynı değeri mi gösterecek?'),
      geriBildirim: b('Fikrin ölçümlerle uyuşmadı.', "Aynı 6 V'luk güç kaynağı 10 Ω'luk dirence 0,60 A, 20 Ω'luk dirence 0,30 A verdi. Üretecin sabit tuttuğu şey akım değil, potansiyel farktı. Akımı devrenin direnci de belirliyor."),
    },
    {
      id: 'yenilik',
      metin: 'Akım yalnızca pilin yeni veya eski olmasına bağlıdır. Ucundaki devre önemli değildir.',
      karsilik: b('Pilin etkisi olabilir.', 'Peki ya devrenin? Deneyde önce üreteci sabit tutacaksın, sonra devreyi.'),
      geriBildirim: b('Yarısını yakaladın.', "Üreteç önemli: 10 Ω'luk dirençten 2 V'ta 0,20 A, 6 V'ta 0,60 A geçti. Ama üreteç hiç değişmeden direnç 10 Ω'dan 20 Ω'a çıkınca da akım 0,60 A'den 0,30 A'e indi."),
    },
    {
      id: 'devre',
      metin: 'Katılmıyorum. Akım, pile bağlanan devreye göre de değişir.',
      dogru: true,
      karsilik: b('Peki nasıl değişir?', 'Aklındaki kuralı bir kenara yaz. Deney bitince karşılaştır.'),
      geriBildirim: b('Doğru yoldaydın.', "Üreteç 6 V'ta sabitken direnç iki katına çıkınca akım yarıya indi: 0,60 A'den 0,30 A'e. Akımı, potansiyel fark ile direnç birlikte belirliyor."),
    },
    {
      id: 'emin-degil',
      metin: 'Emin değilim.',
      karsilik: b('İyi bir başlangıç.', 'Birazdan aynı üreteçle birkaç devre kuracaksın. Ampermetreyi dikkatle izle.'),
      geriBildirim: b('Artık elinde kanıt var.', "Aynı 6 V'ta 10 Ω'dan 0,60 A, 20 Ω'dan 0,30 A, 30 Ω'dan 0,20 A geçti. Üreteç aynı kaldı, akım değişti."),
    },
  ],
}

export const TAHMINLER: Soru[] = [
{
  id: 'ana-kol',
  metin: "6 V'luk güç kaynağına 10 Ω'luk bir direnç bağlı. Bu direnci yerinde bırakıp yanına, kendi yolu olacak biçimde 20 Ω'luk bir direnç daha bağlıyoruz. Güç kaynağından çıkan toplam akım (ana kol akımı) nasıl değişir?",
  secenekler: [
    {
      id: 'azalir',
      metin: 'Azalır. Direnç eklendi, akımın geçmesi zorlaştı.',
      geriBildirim: b('Bu, seri bağlamada doğru; burada değil.', "20 Ω'u aynı yola ekleyince akım gerçekten 0,60 A'den 0,20 A'e indi. Ama ona ayrı bir yol açınca ana kol akımı 0,90 A'e çıktı. Direncin nereye eklendiği önemli."),
    },
    {
      id: 'degismez',
      metin: 'Değişmez. Güç kaynağı aynı; akım iki yola paylaşılır.',
      geriBildirim: b("Ana kol akımı değişti: 0,60 A'den 0,90 A'e çıktı.", "Eski akım iki yola paylaşılsaydı 10 Ω'un akımı azalırdı. Oysa o hâlâ 0,60 A'di. 20 Ω'luk yol, üstüne 0,30 A daha geçirdi."),
    },
    {
      id: 'artar',
      metin: 'Artar. Akıma ikinci bir yol açıldı.',
      dogru: true,
      geriBildirim: b('Tahminin tuttu.', "10 Ω'un akımı 0,60 A'de kaldı, 20 Ω kendi yolundan 0,30 A geçirdi. Ana kolda ikisi toplandı: 0,90 A."),
    },
  ],
},
{
  id: 'iki-pil',
  metin: 'Bir direnci önce bir pil besliyor. Sonra bu pilin yanına aynısından bir tane daha koyup iki pilin artı uçlarını birbirine, eksi uçlarını birbirine bağlıyoruz. Dirençten geçen akım nasıl değişir? (Pillerin iç direncini hesaba katma.)',
  secenekler: [
    {
      id: 'iki-kat',
      metin: 'İki katına çıkar. İki pil, iki kat akım verir.',
      geriBildirim: b('Bu, seri bağlamada oldu.', "Piller art arda bağlanınca akım 0,15 A'den 0,30 A'e çıktı. Paralel bağlanınca dirençteki potansiyel fark 1,5 V'ta, akım da 0,15 A'de kaldı. İkinci pil dirençten geçen akımı artırmadı; bu akımın yarısını üstlendi."),
    },
    {
      id: 'degismez',
      metin: 'Değişmez.',
      dogru: true,
      geriBildirim: b('Tahminin tuttu.', "Dirençteki potansiyel fark 1,5 V'ta kaldığı için akım da 0,15 A'de kaldı. Değişen şey her pilin verdiği akımdı: 0,150 A yerine 0,075 A. Bu yüzden piller iki kat uzun dayandı."),
    },
    {
      id: 'yari',
      metin: 'Yarıya iner. Akım iki pile bölünür.',
      geriBildirim: b('Bölünen şey dirençten geçen akım değil.', 'Dirençten yine 0,15 A geçti. Bu akımın yarısını bir pil, yarısını öteki pil verdi: 0,075 A + 0,075 A.'),
    },
  ],
},
]

export const GOREVLER = {
  g1: {
    baslik: 'Üreteç aynı, direnç farklı',
    metin: "Güç kaynağı 6 V'a ayarlı; bu görevde hiç değişmeyecek. Önce ampermetreyi ve voltmetreyi devreye yerleştir. Sonra sırayla 10 Ω, 20 Ω ve 30 Ω dirençleri tak ve akımı oku.",
    ipucu: 'Ampermetre, içinden geçen akımı ölçer; akımın yolunun üstünde olmalı. Voltmetre, iki nokta arasındaki potansiyel farkı ölçer; uçları direncin iki ucuna değmeli.',
    soru: {
  id: 'g1',
  metin: "Güç kaynağı hep 6 V'taydı. Akım neden değişti?",
  secenekler: [
    {
      id: 'uretec-zayif',
      metin: 'Güç kaynağı giderek zayıfladığı için',
      geriBildirim: b('Voltmetreye bak.', "Üç ölçümde de 6,00 V gösterdi. İstersen 10 Ω'u yeniden tak: yine 0,60 A okursun."),
    },
    {
      id: 'harcandi',
      metin: 'Büyük direnç akımın bir bölümünü harcadığı için',
      geriBildirim: b('Bunu sınayabilirsin.', 'Ampermetreyi direncin öbür yanına al. Akım harcansaydı orada daha küçük bir değer okurdun.'),
    },
    {
      id: 'direnc',
      metin: 'Devrenin direnci değiştiği için',
      dogru: true,
      geriBildirim: b('Evet.', 'Direnç iki katına çıkınca akım yarıya, üç katına çıkınca üçte birine indi. Güç kaynağı aynı akımı değil, aynı potansiyel farkı verdi.'),
    },
  ],
} as Soru,
  },
  g2: {
    baslik: 'Direnç aynı, potansiyel fark farklı',
    metin: "Şimdi direnci sabit tut, güç kaynağını değiştir. 10 Ω'luk direncin akımını 2 V'ta ve 4 V'ta ölç. Sonra aynısını 20 Ω ile yap. Noktalar grafiğe kendiliğinden yerleşir.",
    ipucu: "6 V'taki ölçümlerin hazır. Her satırda potansiyel farkı akıma bölersen ne çıkıyor?",
    soru: {
  id: 'g2',
  metin: 'Potansiyel farkı akıma bölünce ne buldun?',
  secenekler: [
    {
      id: 'hep-ayni',
      metin: 'İki dirençte de aynı sayı çıktı',
      geriBildirim: b('İki sütunu karşılaştır.', "2 V'ta 10 Ω için 2 ÷ 0,20 = 10, 20 Ω için 2 ÷ 0,10 = 20 çıktı."),
    },
    {
      id: 'buyuyor',
      metin: 'Potansiyel fark arttıkça çıkan sayı da büyüdü',
      geriBildirim: b('Akım da büyüdü.', '10 Ω için 2 ÷ 0,20 = 10; 6 ÷ 0,60 = 10. Bölüm değişmedi.'),
    },
    {
      id: 'direncin-degeri',
      metin: 'Aynı dirençte hep aynı sayı çıktı: direncin değeri',
      dogru: true,
      geriBildirim: b('Evet.', 'Potansiyel fark iki katına çıkınca akım da iki katına çıktı; oranları hep direnci verdi. Bu ilişkiye **Ohm Yasası** denir.'),
    },
  ],
} as Soru,
  },
  g3: {
    baslik: 'Bir direnç daha ekle',
    metin: "Güç kaynağı yine 6 V'ta, devrede 10 Ω var. 20 Ω'luk direnci önce aynı yolun üstüne, 10 Ω'un arkasına ekle (seri bağlama). Sonra oradan alıp 10 Ω'un yanına, kendi yolu olacak biçimde bağla (paralel bağlama). Her devrede iki dirence de dokunup değerlerini oku.",
    ipucu: 'Devreyi kurunca ana kol akımı tabloya yazılır. Bir dirence dokununca ölçü aletleri ona taşınır.',
    soru: {
  id: 'g3',
  metin: 'Paralel bağlayınca devreye bir direnç daha eklenmiş oldu, ama ana kol akımı arttı. Neden?',
  secenekler: [
    {
      id: 'uretec-artirdi',
      metin: 'Güç kaynağı potansiyel farkı artırdığı için',
      geriBildirim: b("Voltmetre 6,00 V'ta kaldı.", 'Güç kaynağının ayarı değişmedi. İki direncin akımlarını topla, sonra ana kolla karşılaştır.'),
    },
    {
      id: 'paylasti',
      metin: 'Aynı akım iki dirence paylaştırıldığı için',
      geriBildirim: b("Paylaşılsaydı 10 Ω'un akımı azalırdı.", 'Tabloya bak: 20 Ω eklenmeden önce de sonra da 0,60 A.'),
    },
    {
      id: 'yeni-yol',
      metin: '20 Ω kendi yolundan ek akım geçirdiği için',
      dogru: true,
      geriBildirim: b('Evet.', "10 Ω'un akımı 0,60 A'de kaldı, 20 Ω'luk yoldan 0,30 A daha geçti. Toplam 0,90 A oldu. Aynı 6 V daha çok akım geçirdiğine göre eşdeğer direnç küçüldü: yaklaşık 6,7 Ω, iki dirençten de küçük."),
    },
  ],
} as Soru,
  },
  g4: {
    baslik: 'Üç dirençle kendi devreni kur',
    metin: 'İki tane 10 Ω ve bir tane 20 Ω direncin var. Birazdan üçünü birden kullanıp farklı devreler kuracaksın.',
    hipotezMetni: 'Sence eşdeğer direnç için hangi cümle doğru çıkacak? Hipotezini seç.',
    metin2: 'Önce üçünü seri, sonra üçünü paralel bağla. Ardından seri ve paraleli birlikte kullan (birleşik bağlama) ve ana kol akımını tam 0,24 A yapan devreyi bul.',
    ipucu: "Hedef için eşdeğer direnç kaç ohm olmalı? 6 V'u 0,24 A'e böl.",
    soru: {
  id: 'g4',
  metin: 'Verine göre hangisi doğru?',
  secenekler: [
    {
      id: 'sayi',
      metin: 'Direnç sayısı arttıkça eşdeğer direnç hep artar.',
      geriBildirim: b('Verin bunu desteklemiyor.', 'Aynı üç direnç seri bağlanınca 40 Ω, paralel bağlanınca 4 Ω etti. Sayı aynı, sonuç on kat farklı.'),
    },
    {
      id: 'arada',
      metin: 'Eşdeğer direnç her zaman en küçük ve en büyük direncin arasında kalır.',
      geriBildirim: b('Verin bunu desteklemiyor.', 'Dirençlerin en küçüğü 10 Ω, en büyüğü 20 Ω. Seri bağlayınca 40 Ω, paralel bağlayınca 4 Ω buldun; ikisi de bu aralığın dışında.'),
    },
    {
      id: 'sinir',
      metin: 'Hepsi seriyse en büyük dirençten büyük, hepsi paralelse en küçük dirençten küçük olur.',
      dogru: true,
      geriBildirim: b('Verin hipotezini destekliyor.', "Seri: 40 Ω, en büyük olan 20 Ω'dan büyük. Paralel: 4 Ω, en küçük olan 10 Ω'dan küçük. Birleşik bağlamada ise sonuç, hangisinin nerede olduğuna göre değişti."),
    },
  ],
} as Soru,
  },
  g5: {
    baslik: 'Pilleri bağla',
    metin: "Güç kaynağını kaldırdık; yerine 1,5 V'luk özdeş piller geldi. Direnç hep 10 Ω. Dört bağlantıyı da dene: tek pil, seri iki pil, biri ters çevrilmiş seri iki pil, paralel iki pil. Her birinde ölçümleri oku, sonra \"Pil bitene kadar çalıştır\" düğmesine bas.",
    ipucu: 'Pilin ne kadar dayanacağını, dirençten değil o pilden geçen akım belirler.',
    soru: {
  id: 'g5',
  metin: 'İki pille aynı direnci en uzun süre çalıştırmak istiyorsun. Pilleri nasıl bağlarsın?',
  secenekler: [
    {
      id: 'seri',
      metin: 'Seri, çünkü potansiyel farkları toplanır',
      geriBildirim: b('Potansiyel fark toplandı, ama akım da iki katına çıktı.', 'Bu akımın tamamı her iki pilden de geçti; 5 saatte bittiler.'),
    },
    {
      id: 'farketmez',
      metin: 'Fark etmez, ikisinde de iki pil var',
      geriBildirim: b('Son sütunu karşılaştır.', 'Seri 5 saat, paralel 20 saat dayandı. Bir pilden geçen akımlara bak.'),
    },
    {
      id: 'paralel',
      metin: 'Paralel, çünkü akımı iki pil paylaşır',
      dogru: true,
      geriBildirim: b('Evet.', 'Direnç yine 1,50 V ve 0,150 A aldı, ama her pil bunun yarısını verdi. Tek pil 10 saat dayanırken iki paralel pil 20 saat dayandı.'),
    },
  ],
} as Soru,
  },
}

export const ZINCIR = [
  { neden: 'Üreteç, devrenin uçları arasında bir potansiyel fark oluşturur.', sonuc: "Akımın büyüklüğünü bu potansiyel fark ile devrenin direnci birlikte belirler. Aynı 6 V, 10 Ω'dan 0,60 A, 20 Ω'dan 0,30 A geçirdi." },
  { neden: 'Seri bağlamada akımın tek yolu vardır; her direnç bu yolu zorlaştırır.', sonuc: 'Eşdeğer direnç büyür, akım küçülür. Akım yolun her yerinde aynıdır.' },
  { neden: 'Dirençler üretece paralel bağlanınca her birinin kendi yolu olur ve uçlarında üretecin potansiyel farkı bulunur.', sonuc: 'Akıma yeni yollar açıldığı için eşdeğer direnç küçülür. Yolların akımları toplanır, ana kol akımı büyür.' },
  { neden: 'Piller seri ve aynı yönde bağlanır.', sonuc: 'Potansiyel farkları toplanır; aynı dirençten daha büyük akım geçer. Bu akımın tamamı her pilden geçtiği için piller daha çabuk tükenir. Pillerden biri ters çevrilirse potansiyel farkı toplamdan çıkarılır.' },
  { neden: 'Özdeş piller paralel bağlanır.', sonuc: 'Potansiyel fark tek pildeki gibi kalır. Akımı piller paylaşır; daha uzun dayanırlar.' },
]

export const OZET = [
  'Ohm Yasası: Sıcaklığı değişmeyen bir direncin uçlarındaki potansiyel farkın, içinden geçen akıma oranı sabittir. Bu oran direncin değeridir: R = V ÷ I.',
  "Üreteç her devreye aynı akımı vermez. Aynı güç kaynağından 10 Ω'a 0,60 A, 20 Ω'a 0,30 A geçti.",
  'Seri bağlamada eşdeğer direnç en büyük dirençten büyük, paralel bağlamada en küçük dirençten küçüktür.',
  'Seri pil potansiyel farkı artırır, paralel özdeş pil dayanma süresini uzatır. Hangisinin uygun olduğu, cihazın gerektirdiği potansiyel farka bağlıdır.',
]

export const MATEMATIK = [
  'Ohm Yasası: V = I × R. Örnek: 0,60 A × 10 Ω = 6 V',
  'Seri: Reş = R₁ + R₂ + R₃. Örnek: 10 + 10 + 20 = 40 Ω',
  'Paralel: 1/Reş = 1/R₁ + 1/R₂ + 1/R₃. Örnek: 1/10 + 1/10 + 1/20 = 5/20, öyleyse Reş = 20/5 = 4 Ω',
  'Birleşik: Önce paralel iki 10 Ω, 5 Ω eder. Ona seri 20 Ω eklenince 25 Ω olur. 6 V ÷ 25 Ω = 0,24 A',
  'Seri piller: 1,5 V + 1,5 V = 3 V. Biri tersse 1,5 V − 1,5 V = 0',
  "Paralel özdeş piller: potansiyel fark 1,5 V'ta kalır; her pil akımın yarısını verir: 0,150 A ÷ 2 = 0,075 A",
]

export const AKTARMALAR: Soru[] = [
{
  id: 'coklu-priz',
  metin: 'Bir çoklu prizde masa lambası yanıyor. Biri aynı çoklu prize bir elektrikli ısıtıcı da takıp çalıştırırsa çoklu prizin kendi kablosundan geçen akım nasıl değişir?',
  secenekler: [
    {
      id: 'azalir',
      metin: 'Azalır, çünkü bir cihaz daha eklenince devrenin direnci artar.',
      geriBildirim: b('Cihaz hangi yola eklendi?', "Çoklu prizde her cihazın kendi yolu vardır; bağlantı paraleldir. Görev 3'te 20 Ω'a ayrı yol açınca ana kol akımı ne oldu?"),
    },
    {
      id: 'ayni',
      metin: 'Değişmez, çünkü priz her zaman aynı akımı verir.',
      geriBildirim: b('Prizin sabit tuttuğu şey akım değil, potansiyel farktır.', "Görev 1'i hatırla: güç kaynağı hep 6 V'taydı, akım ise bağladığın dirence göre değişti."),
    },
    {
      id: 'artar',
      metin: 'Artar, çünkü ısıtıcı kendi yolundan ek akım çeker.',
      dogru: true,
      geriBildirim: b('Doğru.', 'Cihazlar paralel bağlıdır; akımları çoklu prizin kablosunda toplanır. Isıtıcı gibi çok akım çeken cihazlar bu yüzden çoklu prize değil, doğrudan duvar prizine takılır; yoksa kablo aşırı ısınır ve yangın çıkabilir.'),
    },
  ],
},
{
  id: 'uc-pil',
  metin: "Bir oyuncak, seri bağlı üç tane 1,5 V'luk pille çalışıyor. Pillerden biri yanlışlıkla ters takılmış. Üç pilin devreye sağladığı toplam potansiyel fark kaç volttur? (Pillerin iç direncini hesaba katma.)",
  secenekler: [
    {
      id: 'dort-bucuk',
      metin: '4,5 V. Üç pil var, yönleri önemli değil.',
      geriBildirim: b('Yön önemli.', "Görev 5'te iki pilden birini ters çevirince voltmetre 3,00 V yerine 0,00 V gösterdi."),
    },
    {
      id: 'uc',
      metin: '3 V. Ters pil çalışmaz, kalan ikisi toplanır.',
      geriBildirim: b('Ters pil yalnızca devre dışı kalmaz.', "Görev 5'te tek pil 1,50 V verdi. Yanına ters bir pil eklenince 1,50 V kalmadı, sıfıra indi."),
    },
    {
      id: 'bir-bucuk',
      metin: '1,5 V. Ters pil, öteki pillerden birinin etkisini götürür.',
      dogru: true,
      geriBildirim: b('Doğru.', '1,5 + 1,5 − 1,5 = 1,5 V. Oyuncak bu yüzden zayıf çalışır veya hiç çalışmaz. Gerçekte pili ters takma; ısınabilir ve akabilir.'),
    },
  ],
},
]

/** Şablon başına "Beş adımı da tamamladın." yazar */
export const KAPANIS = 'Şimdi arkadaşına tek cümleyle anlat: Aynı pil neden her devreye aynı akımı vermez?'

export const GUVENLIK = [
  'Bu deney en çok 6 V ile yapılır; evdeki prizle asla deneme',
  'Pilin iki ucunu telle doğrudan birleştirme; tel ve pil tehlikeli biçimde ısınır',
  'Gerçek deneyde dirençler eli yakacak kadar ısınabilir; dokunma',
  'Pili ters bağlamayı burada dene; gerçek pille kendi başına deneme',
]

/** Görev 1: çıkış açılınca bağlantının karşılığı */
export const BAGLANTI = {
  dogru: b('Aletler yerinde.', 'Şimdi dirençleri sırayla dene.'),
  kisaDevre: b('Kısa devre!', 'Ampermetrenin direnci çok küçüktür. Akımın neredeyse tamamı direnç yerine ampermetreden geçti ve aşırı büyüdü. Güç kaynağı kendini korudu. Ampermetreyi yolun üstüne al.'),
  voltYolda: b('Akım neredeyse durdu.', 'Voltmetrenin direnci çok büyüktür; yolun üstüne konunca akımı keser. Voltmetreyi direncin iki ucuna bağla.'),
  ters: b('İki aletin yeri ters.', 'Yoldaki voltmetre akımı kesti. Aletlerin yerini değiştir.'),
  ikisiYolda: b('Akım neredeyse durdu.', 'Ampermetre doğru yerde. Yoldaki voltmetre ise akımı kesti. Voltmetreyi direncin iki ucuna al.'),
  voltYok: b('Voltmetre eksik.', 'Potansiyel farkı da ölçmelisin. Voltmetreyi direncin iki ucuna bağla.'),
  amperYok: b('Ampermetre eksik.', 'Akımı da ölçmelisin. Ampermetreyi yolun üstüne yerleştir.'),
  hicbiri: b('Ölçü aleti yok.', 'Önce ampermetreyi ve voltmetreyi yerleştir.'),
} satisfies Record<string, Bildirim>

export const NOT = {
  grafik: 'Doğrunun eğimi (potansiyel fark ÷ akım) direnci verir. Daha dik doğru, daha büyük direnç demektir.',
  esdeger: 'Bütün dirençlerin yerine geçebilecek tek direnç.',
  sure: 'Süreler basit bir pil modelinden gelir; gerçek pilde değişir. Saatlerin kendisine değil, birbirine oranına bak.',
  model: 'Bu bir modeldir; renkler ve boyutlar temsilîdir',
  akimYok: 'Akım yok; pil çalışmıyor',
} as const
export const PARALEL_TERS = b('Bu bağlantı kısa devre olur.', 'Paralelde artı uçlar artıyla, eksi uçlar eksiyle birleşir. Yoksa piller birbirinin üzerinden çok büyük akım geçirir ve tehlikeli biçimde ısınır.')
export const hedefDisi = (akim: string) => b(`Bu devrede ana kol akımı ${akim} A.`, 'Hedef 0,24 A. Eşdeğer direncin daha büyük olması gerekiyor.')
