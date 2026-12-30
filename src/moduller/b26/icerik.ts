import type { Bildirim, Soru } from '@/sablon/tipler'

/** Bütün metinler docs/senaryolar/b26.md dosyasından betikle çıkarıldı; icerik.test.ts ikisinin aynı kaldığını denetler. */
const b = (baslik: string, metin: string): Bildirim => ({ baslik, metin })


export const ON_BILGI = "Antibiyotik, bakterileri öldüren veya çoğalmasını durduran maddedir. Bakteriler bölünerek çoğalır; DNA'sını eşleyen bakteri ikiye ayrılır. Eşleme sırasında ara sıra rastgele değişiklikler olur; bunlara **mutasyon** denir."

export const SORU: Soru = {
  id: "soru",
  metin: "Eskiden çok etkili olan bir antibiyotik, bugün bazı bakterilere etki etmiyor. Bir arkadaşın şöyle diyor: \"Bakteriler antibiyotiğe alışıp direnç kazanmış.\" Sen ne düşünürsün?",
  secenekler: [
    {
      id: "alisti",
      metin: "Katılıyorum. Bakteri antibiyotikle karşılaştıkça ona alışır.",
      karsilik: b("Bunu sınayalım.", "Bakterileri tek tek işaretleyip antibiyotikten önce ve sonra inceleyeceksin. Değişen olacak mı?"),
      geriBildirim: b("İzlediğin hiçbir bakteri değişmedi.", "Duyarlı olanlar öldü, dirençli olan baştan dirençliydi. Kopya kaplarda da direnç, antibiyotikle hiç karşılaşmamış kolonilerde çıktı."),
    },
    {
      id: "vucut",
      metin: "Katılmıyorum. Alışan bakteri değil, insan vücududur.",
      karsilik: b("Peki direnci nerede aramalı?", "Deneyde insan vücudu yok, yalnızca bakteriler var. Direnç görecek misin?"),
      geriBildirim: b("Direnç vücutta değil, bakterideydi.", "Kapta insan hücresi yoktu; yine de dirençli bakteriler vardı."),
    },
    {
      id: "onceden",
      metin: "Katılmıyorum. Dirençli bakteriler önceden vardı; antibiyotik ötekileri eledi.",
      dogru: true,
      karsilik: b("Bunu nasıl kanıtlarsın?", "\"Önceden vardı\" ile \"sonradan oluştu\" nasıl ayırt edilir? Bir yol düşün."),
      geriBildirim: b("Doğru yoldaydın.", "Üç kopya kapta hep aynı üç koloni büyüdü. Demek ki direnç, antibiyotikten önce oradaydı."),
    },
    {
      id: "emin-degil",
      metin: "Emin değilim.",
      karsilik: b("İyi bir başlangıç.", "Önce tek bir bakteriyi, sonra milyonlarcasını izleyeceksin."),
      geriBildirim: b("Artık elinde kanıt var.", "Tek tek bakteriler değişmedi. Değişen, topluluktaki dirençlilerin oranıydı."),
    },
  ],
}

export const TAHMINLER: Soru[] = [
  {
    id: "tahmin1",
    metin: "Bir kapta 1 000 000 bakteri var; yalnızca 10'u antibiyotiğe dirençli. Kapta sürekli antibiyotik bulunursa 20 nesil sonra ne görürüz?",
    secenekler: [
      {
        id: "hepsi-olur",
        metin: "Hiç bakteri kalmaz; antibiyotik hepsini öldürür.",
        geriBildirim: b("Başlangıçta sayı gerçekten çok düştü.", "1 000 000'dan 260'a indi. Ama kalan dirençliler çoğaldı ve 17. nesilde kap yeniden doldu."),
      },
      {
        id: "on-kalir",
        metin: "Yalnızca 10 dirençli bakteri kalır.",
        geriBildirim: b("Onlar da bölünüyor.", "10 dirençli bakteri her nesilde ikiye katlandı ve 17 nesilde kabı doldurdu."),
      },
      {
        id: "direncli-dolar",
        metin: "Kap yine bakteriyle dolar; neredeyse hepsi dirençlidir.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "17. nesilde 1 000 000 bakteri vardı ve hepsi dirençliydi."),
      },
    ],
  },
  {
    id: "tahmin2",
    metin: "Soğuk algınlığına virüsler yol açar. Vücudumuzda her zaman zararsız bakteriler de yaşar. Soğuk algınlığında antibiyotik kullanılırsa ne olur?",
    secenekler: [
      {
        id: "virus-olur",
        metin: "Virüsler de ölür; hastalık daha çabuk geçer.",
        geriBildirim: b("Virüs sayısı iki durumda da aynı gitti.", "Antibiyotik bakterinin yapılarına etki eder, virüste bu yapılar yoktur."),
      },
      {
        id: "etki-yok",
        metin: "Hiçbir şey değişmez; ne yararı olur ne zararı.",
        geriBildirim: b("Virüse etkisi olmadı, ama bakterilere oldu.", "Zararsız bakterilerin içinde dirençli olanların oranı %0,001'den %100'e çıktı."),
      },
      {
        id: "bakteriler",
        metin: "Virüsler etkilenmez; bakterilerin arasında dirençli olanların oranı artar.",
        dogru: true,
        geriBildirim: b("Tahminin tuttu.", "Virüs sayısı değişmedi. Dirençli bakterilerin oranı %0,001'den %100'e çıktı."),
      },
    ],
  },
]

export const GUVENLIK = [
  "Antibiyotik yalnızca hekim yazınca ve hekimin söylediği gibi kullanılır.",
  "Bu bir modeldir. Bakteri üretme ve antibiyotik deneyi evde yapılmaz; yalnızca uzman laboratuvarlarda yapılır."
]

export const GOREVLER = {
  g1: {
    baslik: "Beş bakteriyi izle",
    metin: "İşaretli beş bakterinin DNA'sına bak ve direnç geni olanı bul. Sonra ortama antibiyotik ver. Hayatta kalanın DNA'sına yeniden bak. Değişen bir şey var mı?",
    ipucu: "Aynı bakterinin iki satırını, önceki ve sonrakini karşılaştır.",
    soru: {
      id: "g1",
      metin: "C bakterisi neden hayatta kaldı?",
      secenekler: [
        {
          id: "cabaladi",
          metin: "Antibiyotikle karşılaşınca kendini değiştirdiği için",
          geriBildirim: b("C'nin iki satırını karşılaştır.", "Direnç geni antibiyotikten önce de vardı. DNA'sı değişmedi."),
        },
        {
          id: "guclu",
          metin: "Ötekilerden daha büyük ve daha güçlü olduğu için",
          geriBildirim: b("Boylarını ölç.", "Beşi de aynı boyda. Fark, DNA'larında."),
        },
        {
          id: "gen-vardi",
          metin: "Direnç geni zaten bulunduğu için",
          dogru: true,
          geriBildirim: b("Evet.", "Antibiyotik C'yi dirençli yapmadı; dirençli olmayanları öldürdü."),
        },
      ],
    } as Soru,
  },
  g2: {
    baslik: "Önce mi, sonra mı?",
    metin: "Ana kapta 100 koloni var; hiçbiri antibiyotikle karşılaşmadı. Kabın yüzeyine kadife bir damga bastırıp kolonileri aynı yerleriyle üç antibiyotikli kaba kopyalayacaksın. Sence kopya kaplarda koloniler nerede büyür? Hipotezini seç.",
    metin2: "Üç kopyayı yap ve büyüyen kolonilerin numarasını yaz. Sonra ana kaba dön: Aynı numaralı kolonilerin genine bak.",
    ipucu: "Üç kapta çıkan numaraları alt alta yaz.",
    soru: {
      id: "g2",
      metin: "Kopya kaplarda koloniler nerede büyür?",
      secenekler: [
        {
          id: "farkli-yerler",
          metin: "Her kapta başka yerlerde; alışabilen koloniler büyür",
          geriBildirim: b("Verin bunu desteklemiyor.", "Direnç antibiyotikle karşılaşınca oluşsaydı üç kapta farklı numaralar beklerdik. Üçünde de 17, 42 ve 88 büyüdü."),
        },
        {
          id: "her-yer",
          metin: "Hepsi büyür, ama daha yavaş",
          geriBildirim: b("100 koloninin 97'si hiç büyümedi.", "Büyüyen üçü ise üç kapta da aynıydı."),
        },
        {
          id: "ayni-yerler",
          metin: "Üç kapta da aynı yerlerde; dirençli olanlar baştan bellidir",
          dogru: true,
          geriBildirim: b("Verin hipotezini destekliyor.", "Üstelik ana kaptaki 17, 42 ve 88 hiç antibiyotik görmemişti. Yine de direnç geni taşıyorlardı."),
        },
      ],
    } as Soru,
  },
  g3: {
    baslik: "Yirmi nesil",
    metin: "İki kapta da 1 000 000 bakteri var ve yalnızca 10'u dirençli. Birine antibiyotik ver, ötekine verme. Nesil nesil ilerlet; toplam sayıyı ve dirençlilerin oranını kaydet.",
    ipucu: "Oran = dirençli ÷ toplam. Toplam sayı düşerken oran ne yapıyor?",
    soru: {
      id: "g3",
      metin: "Antibiyotikli kapta dirençlilerin oranı neden bu kadar arttı?",
      secenekler: [
        {
          id: "duyarli-dondu",
          metin: "Duyarlı bakteriler zamanla dirençliye dönüştüğü için",
          geriBildirim: b("Duyarlı sütununa bak.", "999 990 bakteri dönüşmedi, öldü. Dirençliler ise 10, 40, 160 diye kendi bölünmeleriyle arttı."),
        },
        {
          id: "antibiyotik-besin",
          metin: "Antibiyotik dirençli bakterileri hızla çoğalttığı için",
          geriBildirim: b("Dirençliler her nesilde yalnızca ikiye katlandı.", "Antibiyotik onlara bir şey vermedi; rakiplerini ortadan kaldırdı."),
        },
        {
          id: "secildi",
          metin: "Duyarlılar öldüğü, dirençliler hayatta kalıp özelliklerini yavrularına aktardığı için",
          dogru: true,
          geriBildirim: b("Evet.", "Ortamda avantaj sağlayan kalıtsal özelliği taşıyan bireylerin daha çok yavru bırakmasına **doğal seçilim** denir."),
        },
      ],
    } as Soru,
  },
  g4: {
    baslik: "Aynı ilaç yeniden",
    metin: "Antibiyotikli kap 20. nesilde yeniden doldu. Önce antibiyotiği ortamdan kaldır ve 20 nesil bekle. Sonra aynı antibiyotiği yeniden ver. İlk verdiğin zamanla karşılaştır.",
    ipucu: "İki denemenin en düşük bakteri sayısına bak.",
    soru: {
      id: "g4",
      metin: "Aynı antibiyotik ikinci kez neden işe yaramadı?",
      secenekler: [
        {
          id: "ilac-zayif",
          metin: "Antibiyotik zamanla gücünü yitirdiği için",
          geriBildirim: b("Antibiyotik aynı.", "Duyarlı bakterilerin olduğu yeni bir kapta hâlâ etkili. Değişen, kaptaki topluluk."),
        },
        {
          id: "ogrendi",
          metin: "Bakteriler ilk karşılaşmayı hatırlayıp hazırlandığı için",
          geriBildirim: b("İlk karşılaşan bakterilerin çoğu öldü.", "Bugünküler, baştan dirençli olan 10 bakterinin yavruları."),
        },
        {
          id: "topluluk-degisti",
          metin: "Topluluğun tamamı artık dirençli bakterilerden oluştuğu için",
          dogru: true,
          geriBildirim: b("Evet.", "Tek tek bakteriler değil, topluluk değişti. Antibiyotik kalkınca da direnç kendiliğinden kaybolmadı."),
        },
      ],
    } as Soru,
  },
  g5: {
    baslik: "Yanlış hedef",
    metin: "İki özdeş model var. İkisinde de soğuk algınlığı virüsleri ve zararsız bakteriler bulunuyor. Yalnızca birine antibiyotik ver. Virüslerin sayısını ve bakterilerdeki dirençlilerin oranını karşılaştır.",
    ipucu: "Önce yalnızca virüs sütunlarını, sonra yalnızca oran sütunlarını karşılaştır.",
    soru: {
      id: "g5",
      metin: "Virüsün yol açtığı bir hastalıkta antibiyotik kullanmak neden sakıncalıdır?",
      secenekler: [
        {
          id: "virus-direnc",
          metin: "Virüsler antibiyotiğe direnç kazandığı için",
          geriBildirim: b("Virüs sütunlarına bak.", "İki modelde de aynı. Antibiyotik virüse hiç etki etmedi ki direnç seçilsin."),
        },
        {
          id: "yalniz-bosuna",
          metin: "Yalnızca boşuna olduğu için; başka bir sonucu yoktur",
          geriBildirim: b("Oran sütunlarını karşılaştır.", "Antibiyotikli modelde bakterilerin dirençli oranı %0,001'den %100'e çıktı."),
        },
        {
          id: "yararsiz-secer",
          metin: "Virüse etki etmediği, buna karşın dirençli bakterileri öne çıkardığı için",
          dogru: true,
          geriBildirim: b("Evet.", "Dirençli bakteriler başka insanlara da geçebilir. Bu yüzden antibiyotiğe hekim karar verir."),
        },
      ],
    } as Soru,
  },
}

export const NOT = {
  "varyasyon": "Bir topluluktaki bireyler arasında görülen farklılıklara **varyasyon** denir. C bakterisinin farkı, antibiyotikten önce oluşmuş bir mutasyondan geliyor.",
  "lederberg": "Joshua ve Esther Lederberg 1952'de bu düşünceyle yaptıkları deneyle, dirençli bakterilerin antibiyotikle karşılaşmadan önce de var olduğunu gösterdi.",
  "model": "Virüsleri iki modelde de bağışıklık sistemi azalttı. Modelde bir gün iki nesil sayıldı ve tek tür bakteri var. Vücudumuzda çok sayıda tür yaşar; hepsi aynı antibiyotikten etkilenmez, oranlar da bu kadar keskin değişmeyebilir."
}

export const ZINCIR = [
  {
    "neden": "Bakteriler bölünürken DNA'larında rastgele mutasyonlar olur.",
    "sonuc": "Topluluk içinde varyasyon oluşur; birkaç bakteri dirençli olabilir."
  },
  {
    "neden": "Ortama antibiyotik girer.",
    "sonuc": "Duyarlılar ölür, dirençliler yaşar. Antibiyotik direnci yaratmaz, dirençli olanları ayıklar."
  },
  {
    "neden": "Hayatta kalanlar bölünür ve genlerini yavrularına aktarır.",
    "sonuc": "Nesiller geçtikçe dirençlilerin oranı artar."
  },
  {
    "neden": "Topluluk artık dirençlilerden oluşur.",
    "sonuc": "Aynı antibiyotik yeniden verilince işe yaramaz."
  },
  {
    "neden": "Antibiyotik gerekmeyen durumlarda da kullanılır.",
    "sonuc": "Dirençli bakteriler gereksiz yere öne çıkar."
  }
]

export const OZET = [
  "Direnç, antibiyotikle karşılaşmadan önce birkaç bakteride rastgele oluşmuş olabilir.",
  "Tek bir bakteri yaşarken antibiyotiğe alışmaz. Değişen, topluluktaki dirençlilerin oranıdır.",
  "Dirençli olan insan vücudu değil, bakteridir.",
  "Antibiyotik virüslere etki etmez. Yalnızca hekim yazınca ve hekimin söylediği gibi kullanılır."
]

export const MATEMATIK = [
  "Antibiyotikli ortamda duyarlı bakteri sayısı her nesilde onda birine iner. Örnek: 999 990 → 99 999 → 10 000",
  "Dirençli bakteri sayısı her nesilde ikiye katlanır: 10 × 2ⁿ. Örnek (4. nesil): 10 × 16 = 160",
  "17. nesilde 10 × 131 072 = 1 310 720 olurdu; kap en çok 1 000 000 bakteri taşıdığı için sayı orada durur.",
  "Oran (%) = dirençli ÷ toplam × 100. Örnek: 160 ÷ 260 × 100 ≈ 62"
]

export const KAVRAM = "**Adaptasyon**, bir canlının yaşadığı ortamda yaşama ve üreme şansını artıran kalıtsal özelliktir; nesiller boyunca doğal seçilimle yaygınlaşır. **Yapay seçilimde** ise hangi bireylerin üreyeceğini insan bilerek seçer. Antibiyotikte insan dirençli bakterileri seçmek istemez; bu bir doğal seçilimdir."

export const EK_BILGI = "Bakteriler direnç genini başka bakterilerden de alabilir. Bu genler çoğunlukla **plazmit** denen küçük, halka biçimli DNA parçalarıyla taşınır. Bu yolla direnç, yeni bir mutasyon olmadan da yayılabilir. Bizim modelimizde bu yol yoktur."

export const AKTARMALAR: Soru[] = [
  {
    id: "aktarma1",
    metin: "Bir çiftçi tarlasındaki zararlı böceklere her yıl aynı böcek ilacını kullanıyor. İlk yıl böceklerin çoğu öldü, altıncı yıl pek azı ölüyor. Aynı ilaç, hiç kullanılmadığı komşu tarlada hâlâ çok etkili. En iyi açıklama hangisi?",
    secenekler: [
      {
        id: "bocek-alisti",
        metin: "Böcekler ilaca alıştı ve bu alışkanlığı yavrularına öğretti",
        geriBildirim: b("Alışan bir böcek mi var, sağ kalan bir böcek mi?", "Beş bakterini hatırla: Hayatta kalan değişmiş miydi?"),
      },
      {
        id: "ilac-bozuldu",
        metin: "İlacın formülü yıllar içinde bozuldu",
        geriBildirim: b("Komşu tarlaya bak.", "İlaç orada hâlâ etkili. Değişen ilaç değil."),
      },
      {
        id: "direncliler-kaldi",
        metin: "Baştan beri dirençli olan birkaç böcek sağ kaldı ve çoğaldı",
        dogru: true,
        geriBildirim: b("Doğru.", "Her ilaçlama duyarlı olanları eledi. Yabani otları öldüren ilaçlar da aynı nedenle zamanla etkisini yitirebilir."),
      },
    ],
  },
  {
    id: "aktarma2",
    metin: "Hayali bir kapta 1 000 000 duyarlı bakteri var. Hiçbiri dirençli değil ve deney boyunca hiç mutasyon olmuyor. Antibiyotik verirsek ne beklersin?",
    secenekler: [
      {
        id: "mecbur-kalir",
        metin: "Hayatta kalmak zorunda oldukları için direnç geliştirirler",
        geriBildirim: b("Gereksinim, gen oluşturmaz.", "Görev 1'deki A, B, D ve E'nin de yaşaması gerekiyordu. Ne oldu?"),
      },
      {
        id: "az-az",
        metin: "Antibiyotik azar azar verilirse alışır ve kurtulurlar",
        geriBildirim: b("Alışmanın yavrulara geçmesi için kalıtsal bir fark gerekir.", "Bu kapta hiçbir fark yok."),
      },
      {
        id: "hepsi-olur",
        metin: "Hepsi ölür; seçilecek bir farklılık yok",
        dogru: true,
        geriBildirim: b("Doğru.", "Doğal seçilim var olan varyasyon üzerinde işler. Varyasyon yoksa seçilecek bir şey de yoktur."),
      },
    ],
  },
]

export const KAPANIS = "Şimdi arkadaşına tek cümleyle anlat: \"Bakteriler antibiyotiğe alıştı\" cümlesinin yerine ne demek gerekir?"
