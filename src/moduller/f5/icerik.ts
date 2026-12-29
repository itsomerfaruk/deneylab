import type { Bildirim, Soru, Veri } from '@/sablon/tipler'
import { CISIMLER, SIVILAR, hacim, kaldirma, type CisimId } from './fizik'
import type { F5Veri, Olcum } from './veri'

/** Bütün metinler docs/senaryolar/f5.md dosyasındandır; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })
export const n2 = (x: number) => (Math.round(x * 100 + 1e-6) / 100).toFixed(2).replace('.', ',')

export const ON_BILGI = "Yoğunluk (özkütle), bir maddenin 1 cm³'ünün kütlesidir. 1 cm³ ile 1 mL aynı hacimdir."

export const SORU: Soru = {
  id: 'soru',
  metin: 'Bir arkadaşın şöyle diyor: "Ağır cisimler batar, hafif cisimler yüzer." Sen ne düşünürsün?',
  secenekler: [
    {
      id: 'agirlik',
      metin: 'Katılıyorum. Ağır olan batar, hafif olan yüzer.',
      karsilik: b('Bunu sınayalım.', 'Ağırlığı farklı dört cismi tartıp suya bırakacaksın. Sonuçlar bu cümleye uyacak mı?'),
      geriBildirim: b('Fikrin deneyle uyuşmadı.', "120 g'lık büyük kutu yüzdü, 20 g'lık bilye battı. Batıp yüzmeye ağırlık tek başına karar vermiyor; ağırlık ile kaldırma kuvveti yarışıyor."),
    },
    {
      id: 'boyut',
      metin: 'Katılmıyorum. Ağırlık değil, cismin büyüklüğü önemlidir.',
      karsilik: b('İlginç bir fikir.', 'Deneyde büyüklüğü hiç değişmeyen bir kutu da var. Ona dikkat et.'),
      geriBildirim: b('Yarısını yakaladın.', "Hacim önemli, ama tek başına yetmiyor: kapaklı kutunun hacmi hep 100 cm³'tü; 60 g iken yüzdü, 140 g iken battı."),
    },
    {
      id: 'birlikte',
      metin: 'Ağırlık tek başına yetmez. Başka bir şeye daha bakmak gerekir.',
      dogru: true,
      karsilik: b('Peki neye?', 'Aklındaki şeyi bir kenara yaz. Deney bitince karşılaştır.'),
      geriBildirim: b('Doğru yoldaydın.', 'Bakılması gereken öteki şey kaldırma kuvvetiymiş. Onu da batan hacim ve sıvının yoğunluğu belirliyor.'),
    },
    {
      id: 'emin-degil',
      metin: 'Emin değilim.',
      karsilik: b('İyi bir başlangıç.', 'Deneyde dört cisim var. Bakalım bir kural bulabilecek misin?'),
      geriBildirim: b('Artık elinde kanıt var.', 'Ağır kutu yüzdü, hafif bilye battı. Sonucu ağırlık tek başına değil, ağırlık ile kaldırma kuvvetinin yarışı belirliyor.'),
    },
  ],
}

export const TAHMINLER: Soru[] = [
  {
    id: 'kutular',
    metin: 'Masada aynı plastikten iki kapalı kutu var. Büyük kutu 120 g, küçük kutu 60 g. İçlerinde ne olduğunu görmüyorsun. İkisini de suya bırakırsak ne olur?',
    secenekler: [
      {
        id: 'kucuk-yuzer',
        metin: 'Küçük kutu yüzer, büyük kutu batar.',
        geriBildirim: b('Tam tersi oldu.', "Büyük kutu iki kat ağırdı ama yüzdü. Ağırlığı 1,20 N'du. Tamamen batmadan 120 g suyun yerini değiştirdi; bu suyun ağırlığı da 1,20 N. Kuvvetler dengelendi. Küçük kutunun ağırlığı 0,60 N'du, ama hacmi 50 cm³ olduğundan en çok 50 g, yani 0,50 N suyun yerini değiştirebildi. Bu yetmedi."),
      },
      {
        id: 'ikisi-batar',
        metin: 'İkisi de batar.',
        geriBildirim: b('Yarısı doğru: küçük kutu battı.', "Büyük kutuyu ağırlığı batırmadı, çünkü suyun içinde 120 cm³ yer kaplayınca 1,20 N'luk kaldırma kuvveti oluştu ve 1,20 N'luk ağırlığını dengeledi. Kutunun geri kalanı suyun üstünde kaldı."),
      },
      {
        id: 'buyuk-yuzer',
        metin: 'Büyük kutu yüzer, küçük kutu batar.',
        dogru: true,
        geriBildirim: b('Tahminin tuttu.', "Nedenine dikkat et: büyük kutu yalnızca büyük olduğu için yüzmedi. Batan kısmının yerini değiştirdiği suyun ağırlığı 1,20 N'a, yani kendi ağırlığına ulaştı. Aynı kutunun kütlesi 200 g'ı aşsaydı o da batardı."),
      },
      {
        id: 'ikisi-yuzer',
        metin: 'İkisi de yüzer.',
        geriBildirim: b('Yarısı doğru: büyük kutu yüzdü.', "Küçük kutu daha hafifti ama battı. Hacmi 50 cm³ olduğundan en çok 50 g, yani 0,50 N suyun yerini değiştirebildi; bu, kutunun 0,60 N'luk ağırlığına yetmedi."),
      },
    ],
  },
  {
    id: 'derinlik',
    metin: 'Metal bir cisim dinamometreye asılı ve tamamen suyun içinde. Üst yüzü 1 cm derindeyken dinamometreyi okuyoruz. Sonra cismi, tabana değdirmeden 8 cm derine indiriyoruz. Dinamometrenin gösterdiği değer ne olur?',
    secenekler: [
      {
        id: 'azalir',
        metin: 'Azalır. Derinde su cismi yukarı daha çok iter.',
        geriBildirim: b('Dinamometre değişmedi.', 'Seni yanıltan şey gerçek bir gözlem olabilir: cisim suya girerken kaldırma kuvveti artar, çünkü batan hacim büyür. Cisim tamamen battıktan sonra batan hacim artık büyümez. Alttan iten kuvvet derinde gerçekten artar, ama üstten bastıran da aynı miktarda artar.'),
      },
      {
        id: 'degismez',
        metin: 'Değişmez.',
        dogru: true,
        geriBildirim: b('Tahminin tuttu.', 'Derinde hem üst hem alt yüzeye etki eden kuvvet büyüdü, ama ikisi de aynı miktarda. Aradaki fark 1,00 N kaldı. Kaldırma kuvveti işte bu farktır.'),
      },
      {
        id: 'artar',
        metin: 'Artar. Derinde üstteki su cismi aşağı bastırır.',
        geriBildirim: b('Dinamometre değişmedi.', "Üstteki suyun daha çok bastırdığı doğru: 0,20 N'dan 1,60 N'a çıktı. Ama alttaki su da yukarı aynı miktarda daha çok itti: 1,20 N'dan 2,60 N'a. Aradaki fark hiç değişmedi."),
      },
    ],
  },
]

const veri = (v: Veri) => v as F5Veri
const F = (o: Olcum) => n2(kaldirma(hacim(CISIMLER[o.cisim].bicim), SIVILAR[o.sivi].yogunluk))
const cm3 = (id: CisimId) => (id.endsWith('100') ? 100 : 50)

export const GOREVLER = {
  g1: {
    baslik: 'Tart, sonra suya bırak',
    metin: 'Dört cismi de önce teraziye koy, sonra suya bırak. Tabloya bak: Ağır olan hep battı mı?',
    ipucu: 'Bıraktıktan sonra beherin ölçek çizgisine de bak. Su ne kadar yükseldi?',
  },
  g2: {
    baslik: 'Kutuyu askıda bırak',
    metin: 'Saydam kutunun hacmi hep 100 cm³. İçine bilye koyarak kütlesini değiştir. Kutu hangi kütlede ne batar ne de yüzer, suyun neresine bırakırsan orada kalır?',
    ipucu: 'Önce yüzen bir değer, sonra batan bir değer bul. Aradığın değer ikisinin arasında.',
    soru: {
      id: 'g2',
      metin: '100 g bu kutu için neden sınır oldu?',
      secenekler: [
        { id: 'sabit-sinir', metin: "100 g'dan ağır her cisim battığı için", geriBildirim: b('Tabloya geri dön.', "Küçük kutu yalnızca 60 g'dı ama battı. Büyük kutu 120 g'dı ama yüzdü. Demek ki 100 g her cismin sınırı değil. Bu kutuda 100 olan başka ne var?") },
        { id: 'esit-hacim', metin: 'Kutunun hacmi kadar suyun kütlesi 100 g olduğu için', dogru: true, geriBildirim: b('Evet.', '100 cm³ suyun kütlesi 100 g. Kutu, kendi hacmi kadar sudan hafifse yüzdü, ağırsa battı, eşitse askıda kaldı.') },
        { id: 'kaptaki-su', metin: "Beherdeki bütün suyun kütlesi 100 g'a yakın olduğu için", geriBildirim: b('Ölçeği oku.', 'Bu görevde beherde 700 mL su var; kütlesi 700 g eder. Kutunun kendi hacmine ve terazideki 100 cm³ suya bak.') },
      ],
    } as Soru,
  },
  g3: {
    baslik: 'Suyun itmesini ölç',
    metin: 'Alüminyum cismi dinamometreye as ve havada oku. Cismi suya indirince gösterge değişirse, bu değişim sence neye eşit olur? Hipotezini seç.',
    metin2: 'Şimdi cismi önce yarısına kadar, sonra tamamen batır. Her seferinde dinamometreyi ve terazide biriken suyu oku.',
    ipucu: 'Kütleyi ağırlığa çevir: 100 g = 0,100 kg; 0,100 kg × 10 N/kg = 1,00 N.',
    soru: {
      id: 'g3',
      metin: 'Verine göre dinamometredeki azalma neye eşit?',
      secenekler: [
        { id: 'cismin-agirligi', metin: 'Cismin kendi ağırlığına', geriBildirim: b('Verin bunu desteklemiyor.', 'Cismin ağırlığı 2,70 N, azalma ise 1,00 N. Tabloda 1,00 N olan başka bir değer ara.') },
        { id: 'kalan-su', metin: 'Kapta kalan suyun ağırlığına', geriBildirim: b('Verin bunu desteklemiyor.', 'Kap 900 mL doluydu, 100 mL taştı. Kapta 800 g su kaldı; ağırlığı 8,00 N. Azalma yalnızca 1,00 N. Kaptan çıkan suya bak.') },
        { id: 'tasan-su', metin: 'Taşan suyun ağırlığına', dogru: true, geriBildirim: b('Verin hipotezini destekliyor.', 'Yarısı suda: azalma 0,50 N, taşan su 0,50 N. Tamamı suda: ikisi de 1,00 N. Bu azalmaya kaldırma kuvveti denir.') },
      ],
    } as Soru,
  },
  g4: {
    baslik: 'Neye bağlı? Deneyini sen tasarla',
    metin: 'Kaldırma kuvvetini neler değiştirir? Her karşılaştırmada yalnızca bir şeyi değiştir, ötekileri aynı tut. Hacmi, cismin maddesini ve sıvıyı sırayla sına.',
    ipucu: 'İlk deneyin hazır: 100 cm³ alüminyum, su. Şimdi yalnızca hacmi 50 cm³ yap.',
    soru: {
      id: 'g4',
      metin: 'Verine göre, tamamen batmış bir cisimde kaldırma kuvvetini hangileri değiştirdi?',
      secenekler: [
        {
          id: 'kutle-hacim',
          metin: 'Cismin kütlesi ve hacmi',
          geriBildirim: (v) => {
            const m = veri(v).kars?.madde?.[0]
            const c = m ? cm3(m.cisim) : 50
            return b('Hacim doğru, kütleyi yeniden sına.', `${c} cm³ alüminyum ile ${c} cm³ demiri karşılaştır: demirin kütlesi neredeyse üç kat, ama kaldırma kuvveti ikisinde de ${m ? F(m) : '0,50'} N.`)
          },
        },
        {
          id: 'yalniz-sivi',
          metin: 'Yalnızca sıvının yoğunluğu',
          geriBildirim: (v) => {
            const h = veri(v).kars?.hacim
            const [k, y] = h ? [...h].sort((p, q) => cm3(p.cisim) - cm3(q.cisim)) : []
            const ayni = k && k.sivi !== 'su' ? 'Aynı sıvıda' : 'Aynı suda'
            return b('Sıvı doğru, ama eksik.', `${ayni} 50 cm³ cisme ${k ? F(k) : '0,50'} N, 100 cm³ cisme ${y ? F(y) : '1,00'} N etki etti. Bu iki deneyde ne farklıydı?`)
          },
        },
        {
          id: 'hacim-sivi',
          metin: 'Batan hacim ve sıvının yoğunluğu',
          dogru: true,
          geriBildirim: b('Evet.', 'Hacim iki katına çıkınca kuvvet de iki katına çıktı. Yoğun sıvıda kuvvet büyüdü. Cismin kütlesi değişince ise kuvvet aynı kaldı. Dikkat: bu, tamamen batmış cisimler için geçerli. Yüzen cismin kütlesi artarsa cisim daha çok batar; batan hacim ve kaldırma kuvveti de artar.'),
        },
        {
          id: 'kutle-sivi',
          metin: 'Cismin kütlesi ve sıvının yoğunluğu',
          geriBildirim: (v) => {
            const m = veri(v).kars?.madde?.[0]
            return b('Sıvı doğru, kütleyi yeniden sına.', `Alüminyum yerine aynı hacimde demir kullanınca dinamometre değişti ama azalma değişmedi: ikisinde de ${m ? F(m) : '0,50'} N.`)
          },
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: 'Derine indir',
    metin: '100 cm³ alüminyum cismi tamamen batır. Üst yüzünü 1 cm, 4 cm ve 8 cm derine getir; her birinde dinamometreyi oku. Sonra "Suyun kuvvetlerini göster" düğmesine bas.',
    ipucu: 'Terazide biriken su, cisim derine indikçe değişiyor mu?',
    soru: {
      id: 'g5',
      metin: "Cisim 1 cm'den 8 cm'ye inince suyun uyguladığı kuvvetler nasıl değişti?",
      secenekler: [
        { id: 'ikisi-esit', metin: 'Alttan ve üstten etki eden kuvvetler aynı miktarda büyüdü.', dogru: true, geriBildirim: b('Evet.', 'İkisi de 1,40 N büyüdü. Bu yüzden aralarındaki fark, yani kaldırma kuvveti 1,00 N kaldı.') },
        { id: 'yalniz-alt', metin: 'Yalnızca alttan iten kuvvet büyüdü.', geriBildirim: b('Üstteki oka da bak.', "O da 0,20 N'dan 1,60 N'a çıktı. Yalnızca alttaki büyüseydi dinamometre 1,70 N'da kalır mıydı?") },
        { id: 'hicbiri', metin: 'İki kuvvet de hiç değişmedi.', geriBildirim: b('Değişmeyen şey aralarındaki fark.', "Oklara bak: alttaki 1,20 N'dan 2,60 N'a, üstteki 0,20 N'dan 1,60 N'a çıktı. Sen de farklarını hesapla.") },
      ],
    } as Soru,
  },
}

export const ZINCIR = [
  { neden: 'Sıvı basıncı derinlikle artar. Cismin alt yüzü üst yüzünden daha derindedir.', sonuc: 'Sıvı, alt yüzü yukarı doğru daha büyük kuvvetle iter. Yan yüzlere etki eden sıvı basınç kuvvetleri birbirini dengeler. Alt ve üst arasındaki farka kaldırma kuvveti denir.' },
  { neden: 'Cismin suya batan hacmi büyür veya sıvı daha yoğundur.', sonuc: 'Yer değiştiren sıvı ağırlaşır; kaldırma kuvveti de o kadar büyür.' },
  { neden: 'Tamamen batmış cisim daha derine iner.', sonuc: 'Alt ve üst yüzdeki kuvvetler aynı miktarda büyür; kaldırma kuvveti değişmez.' },
  { neden: 'Cisim bütünüyle batınca bile kaldırma kuvveti ağırlığından küçük kalır.', sonuc: 'Cisim batar. Eşit olursa askıda kalır, büyük olabilirse yüzeye çıkar ve yüzer.' },
]
export const OZET = [
  'Kaldırma kuvveti, cismin yerini değiştirdiği sıvının ağırlığına eşittir. Ölçtün: taşan su 1,00 N, dinamometredeki azalma 1,00 N.',
  'Kaldırma kuvveti batan hacimle ve sıvının yoğunluğuyla doğru orantılıdır. Batan hacim iki katına çıkarsa o da iki katına çıkar.',
  "Yüzen cisimde kaldırma kuvveti cismin ağırlığına eşittir. 120 g'lık kutu yüzerken su 120 mL yükseldi: tam kendi kütlesi kadar suyun yerini değiştirdi.",
]
export const MATEMATIK = [
  'Kaldırma kuvveti = batan hacim × sıvının yoğunluğu × yer çekimi ivmesi',
  'Sıvının bir yüzeye uyguladığı kuvvet = derinlik × sıvının yoğunluğu × yer çekimi ivmesi × yüzey alanı',
  'Alt yüzdeki kuvvetten üst yüzdekini çıkarınca derinlik farkı kalır; bu da cismin boyudur. Boy × alan = hacim. İki model aynı sonucu verir.',
]

export const AKTARMALAR: Soru[] = [
  {
    id: 'gemi',
    metin: 'Küçücük bir çelik çivi suda batar. Binlerce tonluk çelik gemi ise yüzer. Neden?',
    secenekler: [
      { id: 'buyukluk', metin: 'Gemi çok büyük olduğu için. Büyük cisimler yüzer.', geriBildirim: b('Büyüklük tek başına yetmez.', 'Gemi kadar büyük ama içi tamamen dolu bir çelik blok düşün: o batardı. Kapaklı kutuyu hatırla; hacmi hiç değişmeden hem yüzdü hem battı.') },
      { id: 'bosluk', metin: 'İçi boşluklu gövdesi, geminin ağırlığı kadar suyun yerini değiştirebildiği için.', dogru: true, geriBildirim: b('Doğru.', 'Boşluklu gövde, tamamen batmadan ağırlığı kadar suyun yerini değiştirir. Çivi ise tamamen batsa bile kendi ağırlığı kadar suyun yerini değiştiremez.') },
      { id: 'hava', metin: 'İçi hava dolu olduğu için. Hava gemiyi yukarı kaldırır.', geriBildirim: b('Havanın payı var, ama kaldıran o değil.', 'Gemiyi yukarı iten kuvvet sudan gelir. Hava çok hafif olduğu için gövde büyük bir hacim kaplar ama gemi pek ağırlaşmaz. Böylece gemi, tamamen batmadan kendi ağırlığı kadar suyun yerini değiştirebilir.') },
      { id: 'cok-su', metin: 'Denizde çok fazla su olduğu için.', geriBildirim: b('Toplam su miktarı belirleyici değil.', "Görev 1'de 700 mL su, 120 g'lık kutuyu yüzdürmeye yetti. Kaptaki bütün suya değil, cismin yerini değiştirdiği suya bak.") },
    ],
  },
  {
    id: 'denizalti',
    metin: "Bir denizaltı, sabit hacimle tamamen batmış hâldeyken 50 m'den 100 m derine iniyor. Deniz suyunun yoğunluğu değişmiyor kabul edelim. Denizaltıya etki eden kaldırma kuvveti nasıl değişir?",
    secenekler: [
      { id: 'iki-kat', metin: 'İki katına çıkar, çünkü derinlik iki katına çıktı.', geriBildirim: b('İki katına çıkan şey suyun kendi basıncı (hidrostatik basınç).', "Ama bu basınç denizaltının hem altında hem üstünde aynı miktarda artar. Görev 5'teki iki oku hatırla: büyüdüler, farkları ne oldu?") },
      { id: 'azalir', metin: 'Azalır, çünkü üstündeki su onu aşağı bastırır.', geriBildirim: b('Üstteki kuvvet gerçekten artar.', "Ama alttan iten kuvvet de aynı miktarda artar. Görev 5'te dinamometre 8 cm'de kaç gösterdi?") },
      { id: 'degismez', metin: 'Değişmez, çünkü batan hacim ve sıvının yoğunluğu aynı kaldı.', dogru: true, geriBildirim: b('Doğru.', 'Kaldırma kuvvetini derinlik değil, batan hacim ve sıvının yoğunluğu belirler.') },
    ],
  },
]
export const KAPANIS = 'Şimdi arkadaşına tek cümleyle anlat: Bir cisim neden yüzer?'

/** Görev 4: iki deneyi karşılaştırırken verilen deney tasarımı uyarıları */
export const TASARIM = {
  cok: (adlar: string[]) => b('Hangisi etkiledi?', `Bu iki deneyde ${adlar.map((a) => `hem ${a}`).join(' ')} farklı. Farkın hangisinden geldiğini bilemezsin. Yalnızca birini değiştir.`),
  ayni: b('Bu iki deney aynı.', 'Bir şeyi değiştir ki etkisini görebilesin.'),
  batmadi: b('Cisim tam batmadı.', 'Karşılaştırmanın adil olması için cismi tamamen batır.'),
}
export const DISARIDA = b('Cismin bir bölümü hâlâ dışarıda.', 'Önce tamamen batır; yoksa hem derinliği hem batan hacmi değiştirmiş olursun.')
