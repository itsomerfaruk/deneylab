import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/k21.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })

export const ON_BILGI = "Hidroklorik asit (HCl) suda H⁺ ve Cl⁻, sodyum hidroksit (NaOH) suda Na⁺ ve OH⁻ iyonlarına ayrılır. İkisi de sulu çözeltide neredeyse tümüyle iyonlaşır; bu yüzden kuvvetli asit ve kuvvetli bazdır. H⁺ suda tek başına durmaz; bir su molekülüne bağlanıp H₃O⁺ olur. Burada kısaca H⁺ yazacağız."

export const SORU: Soru = {
    id: "soru",
    metin: "Bir arkadaşın şöyle diyor: \"Asit ile baz birbirini tam nötrleştirince kapta iyon kalmaz, yalnızca su kalır.\" Sen ne düşünürsün?",
    secenekler: [
      {
        id: "yalniz-su",
        metin: "Katılıyorum. H⁺ ile OH⁻ birleşip su olur, geriye bir şey kalmaz.",
        karsilik: b("Bunu sınayalım.", "İyon yoksa çözelti elektriği neredeyse hiç iletmez. İletkenlik ölçeri izle."),
        geriBildirim: b("Yarısı doğru.", "H⁺ ile OH⁻ birleşip su oldu. Ama eş değerlik noktasında iletkenlik sıfıra inmedi; 6,3 mS/cm okudun. Kapta Na⁺ ve Cl⁻ iyonları duruyordu."),
      },
      {
        id: "yan-yana",
        metin: "Katılmıyorum. Asit ve baz tanecikleri kapta karışık olarak durur.",
        karsilik: b("Bunu da sınayalım.", "Asit ve baz olduğu gibi dursaydı H⁺ ve OH⁻ sayıları nasıl değişirdi? Sayaçlara bak."),
        geriBildirim: b("Katılmamakta haklıydın, ama gerekçen tutmadı.", "H⁺ ile OH⁻ yan yana kalmadı, tepkimeye girip su oluşturdu. Kapta kalanlar Na⁺ ve Cl⁻ iyonlarıydı."),
      },
      {
        id: "tuz-iyonu",
        metin: "Katılmıyorum. Asitten ve bazdan gelen öteki iyonlar kapta kalır.",
        dogru: true,
        karsilik: b("Peki hangi iyonlar?", "Adlarını bir kenara yaz. Deney bitince karşılaştır."),
        geriBildirim: b("Doğru yoldaydın.", "Eş değerlik noktasında 2,50 milimol Na⁺ ve 2,50 milimol Cl⁻ vardı; iletkenlik 6,3 mS/cm'de kaldı."),
      },
      {
        id: "emin-degil",
        metin: "Emin değilim.",
        karsilik: b("İyi bir başlangıç.", "Aynı titrasyonu bir kez pH metreyle, bir kez iletkenlik ölçerle yapacaksın."),
        geriBildirim: b("Artık elinde kanıt var.", "Eş değerlik noktasında pH 7,00'ydi, ama iletkenlik sıfır değildi."),
      },
    ],
  }

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "25,00 mL 0,100 M HCl çözeltisine büretten azar azar 0,100 M NaOH ekliyoruz. pH nasıl yükselir?",
    secenekler: [
      {
        id: "duz",
        metin: "Baştan sona aynı hızla",
        geriBildirim: b("Eğri düz çıkmadı.", "İlk 20 mL'de pH yalnızca 1,00'den 1,95'e çıktı. Eş değerlik noktasında ise iki damlada 4,00'ten 10,00'a atladı."),
      },
      {
        id: "basta-hizli",
        metin: "Başta çok hızlı, sonra giderek yavaş",
        geriBildirim: b("Tersine, başı yavaştı.", "İlk 20 mL'de pH 1,00'den 1,95'e çıktı. Kapta hâlâ çok H⁺ vardı."),
      },
      {
        id: "birden",
        metin: "Uzun süre az, sonra birden çok hızlı",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "pH 20 mL'de 1,95'ti. 24,95 mL'de 4,00, 25,05 mL'de 10,00 oldu. Sonra yükseliş yeniden yavaşladı: 30 mL'de 11,96."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "25,00 mL HCl çözeltisinin derişimi 0,140 M. Bunu 0,100 M NaOH ile nötrleştireceğiz. Kaç mL NaOH gerekir?",
    secenekler: [
      {
        id: "esit-hacim",
        metin: "25,00 mL; asitle baz eşit hacimde nötrleşir.",
        geriBildirim: b("Eşit hacim ancak derişimler de eşitse yeter.", "Bu asitte 3,50 milimol H⁺ vardı; 0,100 M bazdan 35,00 mL gerekti; renk bir damla sonra, 35,05 mL'de döndü."),
      },
      {
        id: "daha-cok",
        metin: "25,00 mL'den çok.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "3,50 milimol H⁺ için 3,50 milimol OH⁻ gerekti: 35,00 mL. Renk bir damla sonra, 35,05 mL'de döndü."),
      },
      {
        id: "daha-az",
        metin: "25,00 mL'den az; derişik asit daha çabuk biter.",
        geriBildirim: b("Tersi oldu.", "Derişik asitte daha çok H⁺ vardır: 3,50 milimol. Onu bitirmek için 35,00 mL baz gerekti; renk bir damla sonra, 35,05 mL'de döndü."),
      },
    ],
  },
]

export const GOREVLER = {
  g1: {
    baslik: "Damla damla",
    metin: "Büretin musluğunu aç. 20 mL'ye kadar hızlı git, sonra yavaşla, 24,5 mL'den sonra damla damla ekle. pH metreye ve renge bak. Pembe renk ilk ne zaman kalıcı oldu?",
    ipucu: "Pembe renk karıştırınca kayboluyorsa henüz bitmemiştir.",
    soru: {
      id: "g1",
      metin: "24,95 mL ile 25,05 mL arasında yalnızca iki damla ekledin, pH 4,00'ten 10,00'a çıktı. Neden?",
      secenekler: [
        {
          id: "indikator-yapti",
          metin: "Fenolftalein renk değiştirirken pH'ı yükselttiği için",
          geriBildirim: b("İndikatör yalnızca haber verir.", "İki damla fenolftalein baştan beri kaptaydı. Değişen, kaptaki H⁺ ve OH⁻ miktarı."),
        },
        {
          id: "damla-derisik",
          metin: "Son damlalar daha derişik olduğu için",
          geriBildirim: b("Bütün damlalar aynı büretten geldi.", "Hepsi 0,100 M. H⁺ sütununda son satırlara bak."),
        },
        {
          id: "az-kaldi",
          metin: "Kapta çok az H⁺ kaldığı için; bir damla hepsini bitirdi, sonraki damla OH⁻ fazlası yarattı",
          dogru: true,
          geriBildirim: b("Evet.", "Başta 2,50 mmol H⁺ varken bir damla neredeyse hiçbir şeyi değiştirmiyordu. 24,95 mL'de yalnızca 0,005 mmol kalmıştı; bir damlada tam bu kadar OH⁻ vardı."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Kapta kim kaldı?",
    metin: "Aynı titrasyonu bu kez iletkenlik ölçerle yapacaksın. Çözeltide hareket edebilen iyon varsa elektriği iletir. Sence eş değerlik noktasında iletkenlik ne olur? Hipotezini seç.",
    metin2: "0, 10, 20, 25, 30 ve 40 mL'de iletkenliği oku. Her seferinde iyon sayaçlarına da bak.",
    ipucu: "Bir iyon azalırken yerine hangi iyon geliyor?",
    soru: {
      id: "g2",
      metin: "Eş değerlik noktasında iletkenlik ne oldu?",
      secenekler: [
        {
          id: "sifir",
          metin: "Sıfıra indi; iyon kalmadı",
          geriBildirim: b("Verin bunu desteklemiyor.", "6,3 mS/cm okudun, saf su 0,0 gösterir. Sayaçlarda 2,50 mmol Na⁺ ve 2,50 mmol Cl⁻ var."),
        },
        {
          id: "hic-degismez",
          metin: "Baştan sona aynı kaldı; iyon sayısı değişmiyor",
          geriBildirim: b("İyonların türü değişti.", "25 mL'ye kadar her H⁺'nın yerini bir Na⁺ aldı. H⁺ elektriği çok daha iyi iletir; iletkenlik 42,6'dan 6,3 mS/cm'ye indi."),
        },
        {
          id: "en-kucuk",
          metin: "En küçük değerine indi, ama sıfır olmadı",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Hızlı hareket eden H⁺ iyonları suya dönüştü. Kalan Na⁺ ve Cl⁻ elektriği yine iletir. Fazla baz ekleyince OH⁻ iletkenliği yeniden artırdı."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Kaç mililitre yeter?",
    metin: "Aynı hacimde, farklı derişimde iki asit daha titre et: 0,060 M ve 0,140 M. İlk kalıcı pembeye kadar kaç mL NaOH harcadın? Milimolleri \"Hesapla\" düğmesiyle bul.",
    ipucu: "Milimol = derişim (M) × hacim (mL).",
    soru: {
      id: "g3",
      metin: "Üç titrasyonun üçünde de renk dönerken eşit olan neydi?",
      secenekler: [
        {
          id: "hacimler",
          metin: "Asidin ve bazın hacimleri",
          geriBildirim: b("Yalnızca bir satırda neredeyse eşitti.", "Hepsinde 25,00 mL asit vardı; harcanan baz 15,05, 25,05 ve 35,05 mL oldu."),
        },
        {
          id: "derisimler",
          metin: "Asidin ve bazın derişimleri",
          geriBildirim: b("Baz hep 0,100 M'ydi.", "Asitler ise 0,060, 0,100 ve 0,140 M'ydi. Üçü de nötrleşti."),
        },
        {
          id: "mol-sayilari",
          metin: "H⁺ ile OH⁻'nin mol sayıları (bir damlalık farkla)",
          dogru: true,
          geriBildirim: b("Evet.", "0,005 mmol'lük fark, indikatörün renk değiştirmesi için gereken son damladır. Eş değerlik noktasında M(asit) × V(asit) = M(baz) × V(baz)."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Bilinmeyen asit",
    metin: "Planın hazır. Önce kaba bir deneme yap, sonra iki kez dikkatle titre et. Ortalamadan asidin derişimini hesapla.",
    ipucu: "Kaba denemede 1 mL aralıklarla git. Dikkatli denemelerde o değerin 2 mL öncesine kadar hızlı, sonra damla damla ekle.",
    soru: {
      id: "g4",
      metin: "Musluğu geç kapatıp 1,00 mL fazla NaOH ekleseydin asidin derişimini nasıl bulurdun?",
      secenekler: [
        {
          id: "kucuk-bulurdum",
          metin: "Gerçekten küçük; fazla baz asidi seyreltir",
          geriBildirim: b("Hesapta asidin hacmini 25,00 mL alıyorsun.", "Büyüyen, eklenen baz hacmi. 21,55 mL ile yeniden hesapla."),
        },
        {
          id: "ayni-bulurdum",
          metin: "Aynı; pembe renk zaten oluşmuştu",
          geriBildirim: b("Renk aynı görünebilir, büretteki sayı aynı değil.", "Hesaba 21,55 mL girer."),
        },
        {
          id: "buyuk-bulurdum",
          metin: "Gerçekten büyük; hesaba daha çok baz girer",
          dogru: true,
          geriBildirim: b("Evet.", "21,55 mL ile 0,0862 M bulurdun. Bu yüzden sona doğru damla damla eklenir ve ölçüm yinelenir."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Rolleri değiştir",
    metin: "Bu kez bilinmeyen, baz. 20,00 mL NaOH çözeltisi fenolftaleinle pembe. Büretten 0,100 M HCl ekle ve pembenin kaybolduğu ilk damlayı bul.",
    ipucu: "Hesap aynı: asitle bazın yerleri değişti.",
    soru: {
      id: "g5",
      metin: "Pembe kaybolduğunda, eş değerlik noktasında kapta neler var?",
      secenekler: [
        {
          id: "sadece-su",
          metin: "Yalnızca su molekülleri",
          geriBildirim: b("Görev 2'yi hatırla.", "Eş değerlik noktasında iletkenlik sıfır değildi."),
        },
        {
          id: "hcl-naoh",
          metin: "Yan yana duran HCl ve NaOH tanecikleri",
          geriBildirim: b("Tanecik görünümüne bak.", "H⁺ ile OH⁻ su oldu. HCl ve NaOH suda baştan beri iyonlarına ayrılmıştı."),
        },
        {
          id: "su-ve-iyonlar",
          metin: "Su molekülleri ile Na⁺ ve Cl⁻ iyonları",
          dogru: true,
          geriBildirim: b("Evet.", "3,000 mmol Na⁺ ve 3,000 mmol Cl⁻ var. Suyu buharlaştırsaydın geriye yemek tuzu (NaCl) kalırdı."),
        },
      ],
    } as Soru,
  },
}

export const GUVENLIK = [
  "Koruyucu gözlük, eldiven ve önlük tak. Asit ve baz çözeltileri göze ve cilde zarar verir",
  "Pipet ağızla çekilmez, pompa kullanılır. Büret göz hizasının altındayken doldurulur",
  "Dökülürse hemen öğretmenine haber ver, bol suyla yıka",
  "Bunu evde denemeyin",
]

export const ZINCIR = [
  { neden: "Büretten gelen OH⁻, kaptaki H⁺ ile birleşir.", sonuc: "Su oluşur, H⁺ azalır, pH yükselir." },
  { neden: "Kapta çok H⁺ varken bir damla baz eklenir.", sonuc: "H⁺'nın çok küçük bir bölümü biter; pH az değişir." },
  { neden: "Eş değerlik noktasına gelinir; H⁺ neredeyse bitmiştir.", sonuc: "Bir damla baz bile pH'ı çok değiştirir." },
  { neden: "Na⁺ ve Cl⁻ tepkimeye girmez.", sonuc: "Eş değerlik noktasında çözeltide kalırlar; iletkenlik en küçük değerine iner, sıfır olmaz." },
  { neden: "Asidin derişimi büyüktür.", sonuc: "Aynı hacimde daha çok mol H⁺ vardır; daha çok mol OH⁻ gerekir." },
]

export const OZET = [
  "Kuvvetli asit ile kuvvetli bazın nötralleşmesinde H⁺ ve OH⁻ birleşip su oluşturur.",
  "Eş değerlik noktasında H⁺ ile OH⁻'nin mol sayıları eşittir; hacimlerin veya derişimlerin eşit olması gerekmez.",
  "Eş değerlik noktasında kapta iyon kalır: Na⁺ ve Cl⁻. Bu yüzden çözelti elektriği iletir.",
  "Derişimi bilinen bir çözelti ve harcanan hacim, bilinmeyen derişimi bulmaya yeter.",
]

export const MATEMATIK = [
  "Mol sayısı: n = M × V. Örnek: 0,100 M × 25,00 mL = 2,50 mmol",
  "Eş değerlik noktası (H⁺ ve OH⁻ veren maddeler bire bir tepkimeye girince): M(asit) × V(asit) = M(baz) × V(baz)",
  "pH = −log[H⁺]. Örnek (20,00 mL baz eklenince): 0,50 mmol ÷ 45,00 mL = 0,0111 M; pH = 1,95",
  "Baz fazlasında önce [OH⁻] bulunur, sonra pH = 14 − pOH. Örnek (30,00 mL): 0,50 mmol ÷ 55,00 mL = 0,00909 M; pOH = 2,04; pH = 11,96",
  "Bir mol asit iki mol H⁺ veriyorsa (örnek: H₂SO₄) H⁺'nın mol sayısı asidinkinin iki katıdır.",
]

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Bir fabrikanın hidroklorik asitli atık suyu, tam gereken kadar sodyum hidroksitle nötrleştirildi. pH 7 oldu. Bir çalışan \"Artık saf su, içilebilir bile\" diyor. Ne dersin?",
    secenekler: [
      {
        id: "saf-su",
        metin: "Haklı; asit ve baz birbirini yok etti",
        geriBildirim: b("Yok olan H⁺ ve OH⁻'ydi.", "Görev 2'de eş değerlik noktasında hangi iyonların sayacı sıfır değildi?"),
      },
      {
        id: "ph-yeter",
        metin: "Haklı; pH 7 olan her su saftır",
        geriBildirim: b("pH yalnızca H⁺ hakkında bilgi verir.", "Tuzlu suyun pH'ı da 7 dolayında olabilir. Çözünmüş öteki maddeleri göstermez."),
      },
      {
        id: "iyonlar-duruyor",
        metin: "Yanılıyor; Na⁺ ve Cl⁻ iyonları suda duruyor",
        dogru: true,
        geriBildirim: b("Doğru.", "Su artık asidik değil, ama tuzludur. İçinde başka zararlı maddeler de olabilir. İçilebilirliğe pH'a bakarak karar verilmez."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "20,00 mL 0,050 M HCl çözeltisini tam nötrleştirmek için 0,100 M KOH çözeltisinden kaç mL gerekir?",
    secenekler: [
      {
        id: "yirmi",
        metin: "20,00 mL",
        geriBildirim: b("Eşit hacim aldın.", "Baz, asidin iki katı derişik. Önce asitteki H⁺'nın milimolünü bul."),
      },
      {
        id: "kirk",
        metin: "40,00 mL",
        geriBildirim: b("Oranı ters kurdun.", "Daha derişik bazdan daha çok değil, daha az hacim gerekir."),
      },
      {
        id: "on",
        metin: "10,00 mL",
        dogru: true,
        geriBildirim: b("Doğru.", "0,050 × 20,00 = 1,00 mmol H⁺. 1,00 mmol OH⁻ için 1,00 ÷ 0,100 = 10,00 mL. Kapta bu kez K⁺ ve Cl⁻ iyonları kalır."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: Eş değerlik noktasında pH 7'yken çözelti neden hâlâ elektriği iletir?"


/** Ekranda görevlerin dışında duran metinler */
export const NOT = {
  donum: 'Asitten gelen H⁺ ile eklenen OH⁻ mol sayıları eşit olduğu ana **eş değerlik noktası** denir. Burada 25,00 mL\'dir. İndikatör bir damla sonra, 25,05 mL\'de renk değiştirdi. İkisi aynı şey değildir, ama aralarındaki fark yalnızca bir damladır.',
  sifir: 'Tablodaki "0", sayacın gösteremeyeceği kadar az demektir; suda her zaman çok az H⁺ ve OH⁻ bulunur. Karşılaştırma için: saf su 0,0 mS/cm.',
  seyirci: 'Na⁺ ve Cl⁻ tepkimeye girmez, çözeltide kalır. Böyle iyonlara **seyirci iyon** denir.',
  etiket: 'Etiketteki değer 0,0820 M. Aradaki fark, renk dönümü için eklenen son damladan gelir.',
}
export const DENKLEM = {
  molekul: 'HCl(suda) + NaOH(suda) → NaCl(suda) + H₂O(s)',
  net: 'H⁺(suda) + OH⁻(suda) → H₂O(s)',
}
export const TANIM = {
  metin: 'Kuvvetli asit ile kuvvetli bazın nötralleşmesinde {H⁺ ile OH⁻} birleşip {su} oluşturur. Eş değerlik noktasında {mol sayıları} eşittir.',
  ek: ['Na⁺ ile Cl⁻', 'tuz', 'hacimleri'],
  yanlis: b('Tablona bak.', 'Üç satırda da birbirine neredeyse eşit çıkan iki sütun hangisi?'),
}
export const PLAN = {
  metin: "Bu erlenmayerdeki HCl'nin derişimi yazmıyor. Onu titrasyonla bulacaksın. Beş kartı doğru sıraya koy:",
  kartlar: [
    'Büreti 0,100 M NaOH ile doldur, 25,00 mL asidi pipetle erlenmayere al',
    'Asidin içine iki damla fenolftalein damlat',
    'Kaba bir deneme yap, rengin yaklaşık nerede döndüğünü bul',
    'İki dikkatli deneme yap, sona doğru damla damla ekle',
    'Dikkatli denemelerin ortalamasıyla derişimi hesapla',
  ],
  yanlis: b('Sırayı yeniden düşün.', 'Renk dönümünü görmek için kapta önceden ne olmalı? Damla damla eklemeye nerede başlayacağını nereden bileceksin?'),
}
export const YENIDEN_HESAPLA = b('Yeniden hesapla.', "Önce eklenen OH⁻'nin milimolünü bul, sonra asidin hacmine böl.")
