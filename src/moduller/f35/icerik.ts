import type { Bildirim, Soru } from '@/sablon/tipler'
import { ev, volt } from './bicim'

/** Bütün metinler docs/senaryolar/f35.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })

export const ON_BILGI = 'Işık, enerjisini **foton** denen paketler hâlinde taşır. Bir fotonun enerjisi ışığın frekansıyla doğru orantılıdır: E = h × f. Bu enerjiler çok küçük olduğu için elektronvolt (eV) ile yazılır.'

export const SORU: Soru = {
    id: 'soru',
    metin: 'Bir arkadaşın şöyle diyor: "Işık yeterince şiddetliyse rengi önemli değildir; her renk ışık metalden elektron söker." Sen ne düşünürsün?',
    secenekler: [
      {
        id: 'siddet',
        metin: 'Katılıyorum. Şiddet artınca metale daha çok enerji gelir.',
        karsilik: b('Bunu sınayalım.', 'Aynı metale farklı renkte ışıklar tutup her birinin parlaklığını artıracaksın. Ampermetreyi izle.'),
        geriBildirim: b('Fikrin ölçümle uyuşmadı.', "Kırmızı ışığın parlaklığını dört katına çıkardın, akım 0'da kaldı. En sönük mavi-yeşil ışık ise 10 nA verdi. Toplam enerji arttı, ama kırmızı ışığın tek bir fotonu elektronu sökmeye yetmiyordu."),
      },
      {
        id: 'bekleme',
        metin: 'Şiddeti yetmese bile yeterince uzun tutarsak söker. Enerji metalde birikir.',
        karsilik: b('Bunu da deneyebilirsin.', 'Deneyde "1 saat beklet" düğmesi var.'),
        geriBildirim: b('Beklemek işe yaramadı.', "Kırmızı ışığı 1 saat tuttun, akım yine 0'dı. Elektron, enerjisini tek bir fotondan alır; küçük parçaları biriktirmez."),
      },
      {
        id: 'renk',
        metin: 'Katılmıyorum. Rengi uygun değilse şiddetini artırmak yetmez.',
        dogru: true,
        karsilik: b('Peki hangi renk uygun?', 'Aklındaki sıralamayı bir kenara yaz. Deney bitince karşılaştır.'),
        geriBildirim: b('Doğru yoldaydın.', 'Sezyumdan kırmızı ışık hiç elektron sökemedi, mavi-yeşil ve mor söktü. Belirleyici olan, fotonun enerjisi; yani ışığın frekansı.'),
      },
      {
        id: 'emin-degil',
        metin: 'Emin değilim.',
        karsilik: b('İyi bir başlangıç.', 'Önce rengi, sonra parlaklığı değiştireceksin. Hangisi fark yaratacak?'),
        geriBildirim: b('Artık elinde kanıt var.', 'Parlaklığı artırmak kırmızıya yetmedi; rengi değiştirmek yetti.'),
      },
    ],
  }

export const TAHMINLER: Soru[] = [
  {
    id: 'parlaklik',
    metin: 'Mor ışık bir metalden elektron söküyor. Işığın rengini değiştirmeden parlaklığını iki katına çıkarıyoruz. Metalden çıkan en hızlı elektronların kinetik enerjisi nasıl değişir?',
    secenekler: [
      {
        id: 'artar',
        metin: 'Artar. Işık elektronlara daha çok enerji verir.',
        geriBildirim: b('Artan şey elektronların sayısıydı.', "Parlaklık iki katına çıkınca akım 10 nA'den 20 nA'e çıktı. Ama en hızlı elektronları durdurmak için yine 0,90 V yetti; kinetik enerjileri değişmedi."),
      },
      {
        id: 'degismez',
        metin: 'Değişmez.',
        dogru: true,
        geriBildirim: b('Tahminin tuttu.', "Durdurma gerilimi 0,90 V'ta kaldı. Daha parlak ışık daha çok foton demek; her fotonun enerjisi aynı."),
      },
      {
        id: 'azalir',
        metin: 'Azalır. Enerji daha çok elektrona bölünür.',
        geriBildirim: b('Enerji bölünmedi.', "Elektronların sayısı arttı ama durdurma gerilimi 0,90 V'ta kaldı. Her elektron kendi fotonunun enerjisini aldı."),
      },
    ],
  },
  {
    id: 'metal',
    metin: 'Bir elektronu metalden sökmek için gereken en küçük enerjiye **eşik enerjisi** denir. Aynı morötesi ışığı, eşik enerjisi küçük olan sezyuma ve büyük olan kalsiyuma tutuyoruz. İkisinden de elektron çıkıyor. En hızlı elektronlar hangi metalden çıkar?',
    secenekler: [
      {
        id: 'sezyum',
        metin: 'Sezyumdan. Sökmek için daha az enerji harcanır.',
        dogru: true,
        geriBildirim: b('Tahminin tuttu.', "4,00 eV'luk fotonla en hızlı elektronlara sezyumda 1,90 eV, kalsiyumda 1,10 eV kaldı. Fotonun enerjisi aynı, sökmek için harcanan kısım farklı."),
      },
      {
        id: 'kalsiyum',
        metin: 'Kalsiyumdan. Zor sökülen elektron daha hızlı fırlar.',
        geriBildirim: b('Tersi oldu.', 'Kalsiyumda sökmek için 2,90 eV harcandı, geriye 1,10 eV kaldı. Sezyumda 2,10 eV harcandı, 1,90 eV kaldı.'),
      },
      {
        id: 'esit',
        metin: 'İkisinden eşit. Işık aynı ışık.',
        geriBildirim: b('Fotonun enerjisi eşitti, geriye kalan eşit değildi.', "4,00 eV'un sezyumda 2,10 eV'u, kalsiyumda 2,90 eV'u sökmeye gitti."),
      },
    ],
  },
]

export const GOREVLER = {
  g1: {
    baslik: 'Hangi ışık elektron söker?',
    metin: "Metalden elektron çıkarsa karşı uca ulaşır ve ampermetre akım gösterir. Parlaklığı artırmak, metale saniyede daha çok foton göndermek demektir. Önce kırmızı ışığın parlaklığını 1'den 4'e çıkar, sonra 1 saat beklet. Ardından mavi-yeşil ve mor ışığı dene.",
    ipucu: "Kırmızı ışıkta akım okuyamıyorsan parlaklığı 4'e getir. Sonra parlaklığı 1'e indirip yalnızca rengi değiştir.",
    soru: {
    id: 'g1',
    metin: 'Kırmızı ışığın parlaklığını dört katına çıkarmak neden yetmedi?',
    secenekler: [
      {
        id: 'daha-parlak',
        metin: 'Dört kat yetmedi; aynı lamba çok daha parlak olsaydı sökerdi',
        geriBildirim: b('Mavi-yeşil ışığa bak.', 'En sönük ayarında bile elektron söktü. Sorun parlaklık olsaydı kırmızı ışık 4 ayarında onu geçerdi.'),
      },
      {
        id: 'ulasmadi',
        metin: 'Kırmızı ışık metale ulaşmadığı için',
        geriBildirim: b('Işık metale ulaştı.', 'Demeti sahnede görüyorsun. Fotonlar metale çarptı, ama elektron çıkmadı. Bir fotonun enerjisine bak.'),
      },
      {
        id: 'foton',
        metin: "Fotonların sayısı arttı, ama her birinin enerjisi 2,00 eV'ta kaldı",
        dogru: true,
        geriBildirim: b('Evet.', 'Parlaklık, foton sayısını artırır; tek fotonun enerjisini değiştirmez. Bir elektron enerjisini bir fotondan alır. Bu yüzden kırmızı ışık sezyuma yetmedi.'),
      },
    ],
  } as Soru,
  },
  g2: {
    baslik: 'Elektronları durdur',
    metin: "Sezyuma mor ışık düşüyor. Önce gerilimi 0 V'tan +6,00 V'a çıkar, akıma ne oluyor bak. Sonra gerilimi eksiye al; elektronlar geri itilir. Akımın sıfıra düştüğü ilk değere **durdurma gerilimi** denir. Bunu 1, 2 ve 4 parlaklıkta ayrı ayrı bul.",
    ipucu: 'Durdurma gerilimi, en hızlı elektronu bile geri çevirmeye ancak yeten gerilimdir.',
    soru: {
    id: 'g2',
    metin: 'Parlaklığı artırınca akım arttı, durdurma gerilimi ise değişmedi. Bu ne anlama gelir?',
    secenekler: [
      {
        id: 'hizlandi',
        metin: 'Elektronlar hızlandı, bu yüzden akım arttı',
        geriBildirim: b('Hızlansalardı durdurmak zorlaşırdı.', 'Üç parlaklıkta da 0,90 V yetti.'),
      },
      {
        id: 'ohm',
        metin: 'Akımı gerilim belirler; akım arttıysa gerilim de artmıştır',
        geriBildirim: b('Üst üç satıra bak.', "Gerilim 0 V'tan +6,00 V'a çıktı, akım 10 nA'de kaldı. Ohm Yasası burada geçerli değil: akımı, metalden saniyede çıkan elektron sayısı sınırlıyor."),
      },
      {
        id: 'sayi',
        metin: 'Daha çok elektron çıktı, ama en hızlılarının enerjisi aynı kaldı',
        dogru: true,
        geriBildirim: b('Evet.', 'Akım, bir saniyede ulaşan elektron sayısını gösterir. Durdurma gerilimi ise en hızlı elektronların kinetik enerjisini. Parlaklık birincisini artırdı, ikincisini değiştirmedi.'),
      },
    ],
  } as Soru,
  },
  g3: {
    baslik: 'Rengi değiştir, enerjiyi ölç',
    metin: "Metal yine sezyum. Mor ışığın değeri Görev 2'den hazır. Mavi-yeşil ve iki morötesi ışığın durdurma gerilimini bul. Her ölçüm, maksimum kinetik enerji-frekans grafiğine bir nokta ekler.",
    ipucu: 'Son sütunu "Çıkar" düğmesiyle doldur: foton enerjisi − maksimum kinetik enerji.',
    soru: {
    id: 'g3',
    metin: 'Foton enerjisinden maksimum kinetik enerjiyi çıkarınca ne buldun?',
    secenekler: [
      {
        id: 'sifir',
        metin: 'Sıfır. Elektron, fotonun bütün enerjisini kinetik enerji olarak alıyor.',
        geriBildirim: b('Fark sütununa bak.', "Mor ışıkta 3,00 eV'luk foton geldi, elektronda en çok 0,90 eV kaldı. Kalan nereye gitti?"),
      },
      {
        id: 'buyuyor',
        metin: 'Foton enerjisi arttıkça fark da büyüyor',
        geriBildirim: b('Dört satırı karşılaştır.', "Foton enerjisi 2,50 eV'tan 5,00 eV'a çıktı, fark 2,10 eV'ta kaldı."),
      },
      {
        id: 'sabit',
        metin: 'Hep aynı değer: sezyumdan elektron sökmek için harcanan enerji',
        dogru: true,
        geriBildirim: b('Evet.', '2,10 eV, sezyumun **eşik enerjisidir**. Foton enerjisinin en az bu kadarı elektronu sökmeye gider. Kalanı, en hızlı elektronların kinetik enerjisidir.'),
      },
    ],
  } as Soru,
  },
  g4: {
    baslik: 'Metali değiştir',
    metin: 'Sezyumun doğrusunu çizdin. Şimdi kalsiyum ve magnezyum için de aynı grafiği çizeceksin. Sence üç doğru nasıl duracak? Hipotezini seç.',
    metin2: 'Kalsiyum ve magnezyuma sırayla bütün ışıkları tut. Elektron sökenlerin durdurma gerilimini kaydet.',
    ipucu: 'Bir ışık hiç elektron sökmüyorsa "Akım yok" düğmesine bas ve sonraki ışığa geç.',
    soru: {
    id: 'g4',
    metin: 'Üç metalin doğruları nasıl duruyor?',
    secenekler: [
      {
        id: 'ust-uste',
        metin: 'Üst üste. Işıklar aynı olduğu için metal fark etmez.',
        geriBildirim: b('Verin bunu desteklemiyor.', 'Aynı morötesi 1 ışığı sezyumda 1,90 V, magnezyumda 0,32 V verdi.'),
      },
      {
        id: 'egim-farkli',
        metin: 'Aynı noktadan başlar, eğimleri farklı olur.',
        geriBildirim: b('Verin bunu desteklemiyor.', "Doğrular yatay ekseni farklı frekanslarda kesti. Morötesi 1'den 2'ye geçince de üçünde kinetik enerji aynı miktarda, 1,00 eV arttı."),
      },
      {
        id: 'paralel',
        metin: 'Birbirine paralel olur, farklı frekanslarda başlar.',
        dogru: true,
        geriBildirim: b('Verin hipotezini destekliyor.', 'Eğimler aynı; bu eğim Planck sabitidir (h). Başlangıç noktası ise metale göre değişiyor: eşik enerjisi büyük olan metal daha yüksek frekans istiyor.'),
      },
    ],
  } as Soru,
  },
  g5: {
    baslik: 'Gizli metal',
    metin: 'Bu tüpteki metalin adı yazmıyor. Morötesi 1 ışığıyla durdurma gerilimini ölç, eşik enerjisini hesapla ve metali tablodan bul.',
    ipucu: 'Eşik enerjisi = foton enerjisi − maksimum kinetik enerji.',
    soru: {
    id: 'g5',
    metin: 'Aynı metale foton enerjisi 5,00 eV olan morötesi 2 ışığını tutarsan durdurma gerilimi kaç volt olur?',
    secenekler: [
      {
        id: 'oranti',
        metin: 'Yaklaşık 2,13 V. Foton enerjisiyle aynı oranda artar.',
        geriBildirim: b('Doğru orantı kurdun, ama grafikteki çizgi sıfırdan geçmiyor.', "Önce sökmek için gereken 2,30 eV'u ayır, sonra kalana bak."),
      },
      {
        id: 'tamami',
        metin: '5,00 V. Fotonun enerjisi kadar.',
        geriBildirim: b('Eşik enerjisini unuttun.', "5,00 eV'un bir bölümü elektronu metalden sökmeye harcanır."),
      },
      {
        id: 'dogru-hesap',
        metin: '2,70 V',
        dogru: true,
        geriBildirim: b('Evet.', "5,00 eV − 2,30 eV = 2,70 eV. İstersen morötesi 2'yi aç ve ölçerek denetle."),
      },
    ],
  } as Soru,
  },
}

export const ZINCIR = [
  { neden: 'Işığın enerjisi foton denen paketlerle taşınır. Bir elektron, enerjisini tek bir fotondan alır.', sonuc: 'Fotonun enerjisi metalin eşik enerjisinden küçükse elektron çıkmaz; ışığı parlaklaştırmak veya beklemek bunu değiştirmez.' },
  { neden: 'Işığın frekansı artar.', sonuc: 'Her fotonun enerjisi artar. Sökmek için gereken en az enerji aynı olduğu için en hızlı elektronlara daha çok kinetik enerji kalır; durdurma gerilimi büyür.' },
  { neden: 'Aynı renkte ışık parlaklaşır.', sonuc: 'Saniyede gelen foton sayısı artar. Foton enerjisi yetiyorsa daha çok elektron çıkar; akım büyür. En hızlı elektronların enerjisi değişmez.' },
  { neden: 'Metalin eşik enerjisi daha büyüktür.', sonuc: 'Elektron sökmek için daha yüksek frekans gerekir. Aynı ışıkta en hızlı elektronlara daha az kinetik enerji kalır.' },
]

export const OZET = [
  'Elektronun sökülüp sökülmeyeceğini ışığın parlaklığı değil, frekansı ile metalin eşik enerjisi belirler.',
  "Foton enerjisi = eşik enerjisi + maksimum kinetik enerji. Buna **Einstein'ın fotoelektrik denklemi** denir.",
  'Parlaklık, sökülen elektronların sayısını ve akımı artırır; enerjilerini artırmaz.',
  "Hertz 1887'de morötesi ışığın kıvılcım atlamasını kolaylaştırdığını fark etti. Einstein 1905'te olayı fotonla açıkladı.",
]

export const MATEMATIK = [
  'Foton enerjisi: E = h × f = h × c ÷ λ. Kısa yol: E (eV) = 1240 ÷ λ (nm) = 12400 ÷ λ (Å). Örnek: 1240 ÷ 310 = 4,00 eV',
  'Einstein denklemi: h × f = E₀ + K. Örnek (sezyum, morötesi 1): 4,00 = 2,10 + 1,90',
  "Durdurma gerilimi: K = e × V. 1,90 V'luk durdurma gerilimi, 1,90 eV'luk kinetik enerji demektir.",
  "Joule'e çevirme: 1 eV = 1,6 × 10⁻¹⁹ J. Örnek: 0,90 eV = 1,44 × 10⁻¹⁹ J",
  'Eşik frekansı: f₀ = E₀ ÷ h. Örnek (sezyum): 2,10 eV ÷ (4,14 × 10⁻¹⁵ eV·s) ≈ 5,1 × 10¹⁴ Hz',
]

export const AKTARMALAR: Soru[] = [
  {
    id: 'kapi',
    metin: 'Bir kapıda, ışık demeti kesilince kapıyı durduran bir düzenek var. Işık, eşik enerjisi 2,10 eV olan bir metal yüzeye düşüyor ve akım oluşturuyor. Tasarımcı, göze görünmesin diye foton enerjisi 1,30 eV olan kızılötesi ışığa geçti; akım kesildi. Ne yapmalı?',
    secenekler: [
      {
        id: 'parlaklastir',
        metin: 'Kızılötesi ışığı çok daha parlak yapmalı',
        geriBildirim: b("Görev 1'deki kırmızı ışığı hatırla.", "Dört kat parlak yapınca akım kaç oldu? 1,30 eV'luk fotonların sayısını artırmak, tek birini 2,10 eV'a çıkarmaz."),
      },
      {
        id: 'gerilim',
        metin: 'Uçlar arasındaki gerilimi yükseltmeli',
        geriBildirim: b('Gerilim, çıkan elektronları toplar; elektron sökmez.', 'Metalden hiç elektron çıkmıyorsa toplanacak bir şey yoktur.'),
      },
      {
        id: 'yuzey',
        metin: "Eşik enerjisi 1,30 eV'tan küçük olan bir yüzey kullanmalı",
        dogru: true,
        geriBildirim: b('Doğru.', 'O zaman tek bir kızılötesi fotonun enerjisi elektron sökmeye yeter. Bir başka yol, foton enerjisi daha büyük bir ışığa dönmektir.'),
      },
    ],
  },
  {
    id: 'gozluk',
    metin: 'Ucuz bir güneş gözlüğünün camı koyu, ama morötesi ışığı süzmüyor. Bu gözlük neden zararlı olabilir?',
    secenekler: [
      {
        id: 'zararsiz',
        metin: 'Zararlı olmaz; koyu cam ışığı azalttığı için morötesi de zararsız kalır',
        geriBildirim: b('Koyuluk, görünen ışığın azaldığını gösterir.', 'Morötesi süzülmüyorsa göze ulaşmaya devam eder. Bir morötesi fotonun enerjisi görünen ışığınkinden büyük mü, küçük mü?'),
      },
      {
        id: 'parlaklik',
        metin: 'Yalnızca görünen ışığın parlaklığı göze zarar verdiği için',
        geriBildirim: b('Fotonların enerjisini karşılaştır.', "Tablodaki kırmızı ışığın fotonu 2,00 eV, morötesi 1'inki 4,00 eV. Enerjisi büyük foton göz dokusuna daha çok zarar verebilir."),
      },
      {
        id: 'morotesi',
        metin: 'Koyu cam görünen ışığı azaltır; süzülmeyen, enerjisi büyük morötesi fotonlar ise göze ulaşmaya devam eder',
        dogru: true,
        geriBildirim: b('Doğru.', 'Cam koyu diye korunduğunu sanabilirsin, oysa morötesi fotonlar göze girer. Gözlük alırken camın koyuluğuna değil, "%100 morötesi (UV) koruması" yazısına bakılır. Gözlük takılıyken de güneşe doğrudan bakılmaz.'),
      },
    ],
  },
]

/** Şablon başına "Beş adımı da tamamladın." yazar */
export const KAPANIS = 'Şimdi arkadaşına tek cümleyle anlat: Çok parlak kırmızı ışığın sökemediği elektronu, sönük mor ışık nasıl söker?'

export const GUVENLIK = ['Morötesi ışık göze ve cilde zarar verir; gerçek deneyde kaynağa doğrudan bakılmaz, morötesini kesen koruyucu gözlük takılır, cilt örtülür']

/** Ekranda duruma göre çıkan kısa metinler */
export const NOT = {
  model: 'Bu bir modeldir; renkler ve boyutlar temsilîdir',
  gorulmez: 'gözle görülmez',
  parlaklik: 'Parlaklık (ışık şiddeti): metale saniyede gelen foton sayısı',
  akimVar: 'Akım henüz sıfır değil',
  fazla: 'Akım daha önce sıfırlandı. Sıfıra düştüğü ilk değeri bul',
  akimYok: 'Akım yok',
} as const
/** Durdurma gerilimi ile kinetik enerjinin bağı; senaryodaki örnek 0,90 V içindir */
export const durdurmaNotu = (v: number) => `${volt(v)} ile durdurulan elektronun kinetik enerjisi ${ev(v)}'tur.`
export const YENIDEN_HESAPLA = b('Yeniden hesapla.', "4,00 eV'luk fotonun en çok ne kadarı kinetik enerjiye dönüştü? Kalanı eşik enerjisidir.")
