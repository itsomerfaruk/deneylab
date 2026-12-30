import type { ComponentType, PropsWithChildren } from 'react'

export interface Bildirim {
  baslik: string
  metin: string
}
/** Modülün deneyde topladığı veri. Yalnızca öğrencinin tarayıcısında saklanır. */
export type Veri = Record<string, unknown>

export interface Secenek {
  id: string
  metin: string
  dogru?: boolean
  /** Seçilir seçilmez çıkan, sonucu söylemeyen karşılık */
  karsilik?: Bildirim
  /** Bu yanıta özel geri bildirim. İşlev verilirse öğrencinin kendi ölçümleriyle yazılır. */
  geriBildirim?: Bildirim | ((veri: Veri) => Bildirim)
}

export interface Soru {
  id: string
  metin: string
  secenekler: Secenek[]
}

/** Deney sahnesinin ve görev panellerinin şablondan aldığı bilgiler. */
export interface SahneProps {
  /** Ekranda açık olan görevin kimliği */
  aktif: string
  /** Öğrenci görevin ölçümlerini gerçekten yaptığında çağrılır. */
  gorevTamamla: (id: string) => void
  tamamlananlar: string[]
  /** 2. adımdaki tahminler: soru kimliği → seçenek kimliği */
  tahminler: Record<string, string>
  /** Görev sorularına verilen son yanıtlar: görev kimliği → seçenek kimliği */
  secimler: Record<string, string>
  veri: Veri
  veriYaz: (yeni: (eski: Veri) => Veri) => void
}

export interface Gorev {
  id: string
  baslik?: string
  metin: string
  ipucu?: string
  /** Görevin düğmeleri ve ölçüm tablosu; sahnenin yanında, görev metninin altında durur */
  Panel?: ComponentType<SahneProps>
  /** Görevi bitiren, yanıtı denetlenen soru. Ölçümler bitince açılır. */
  soru?: Soru
  /** Soru ölçümden önce hipotez olarak sorulur; geri bildirimi ölçümden sonra gelir. */
  hipotez?: boolean
  /** Hipotezden önce, seçeneklerin üstünde görünen soru. Verilmezse soru görev metninin içindedir. */
  hipotezMetni?: string
}

/** Bir simülasyonun bütün içeriği. Metinler öğretmen onaylı senaryodan gelir. */
export interface Modul {
  /** İlerleme bu adla yalnızca öğrencinin tarayıcısında saklanır */
  id: string
  /** Deneyin sonucunu söylemeyen kısa hatırlatma */
  onBilgi?: string
  /** Atom, molekül, alan gibi temsilî görüntülerde true */
  modelUyarisi?: boolean
  /** Modüle özel uyarı; deney boyunca sahnenin altında durur (F16: sonuç gerçek bir binanın güvenliğini anlatmaz) */
  uyari?: string
  /** Hazır 3B modelin sahibi, lisansı ve adresi; sahnenin altında küçük yazar (ayrıntı docs/KAYNAKLAR.md) */
  modelKaynagi?: { metin: string; adres: string }
  /** Kimya: gözlük, eldiven, "Bunu evde denemeyin" gibi uyarılar */
  guvenlik?: string[]
  soru: Soru
  tahminler: Soru[]
  deney: {
    /** Sahne ile panellerin ortak durumunu tutar */
    Saglayici?: ComponentType<PropsWithChildren<SahneProps>>
    Sahne: ComponentType<SahneProps>
    /** Kimya: sahne üç görünümden oluşur (KimyaSahnesi). Telefonda yalnızca "Kapta" ekranda kalır, ötekiler altında akar. */
    ucGorunum?: boolean
    gorevler: Gorev[]
  }
  aciklama: {
    zincir: { neden: string; sonuc: string }[]
    ozet: string[]
    /** İsteyen öğrencinin açtığı bölüm */
    matematik?: string[]
    /** Özetten sonra ayrı bir kutuda duran not (F16: gerçek binalar için not) */
    not?: Bildirim
    /** İsteyen öğrencinin açtığı ek bilgi (B26: direncin bakteriler arasında aktarılması) */
    ek?: Bildirim
  }
  aktarmalar: Soru[]
  /** Aktarma soruları yanıtlanmadan da simülasyon biter (K4, 12. sınıf: örnekler program sınırının dışında) */
  aktarmaIstegeBagli?: boolean
  kapanis?: string
}

/**
 * İki sınıfta işlenen simülasyon, içeriğini sayfanın açıldığı sınıfa göre verebilir. İlerleme modülün kimliğiyle saklandığı için
 * her sınıfın kimliği ayrı olmalıdır (örneğin "k4-9" ve "k4-12").
 */
export type ModulKaynagi = Modul | ((sinif: number) => Modul)
export const modulSec = (k: ModulKaynagi, sinif: number): Modul => (typeof k === 'function' ? k(sinif) : k)
