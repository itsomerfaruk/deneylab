import type { ComponentType } from 'react'

export interface Secenek {
  id: string
  metin: string
}

/** Deney sahnesinin şablondan aldığı bilgiler. */
export interface SahneProps {
  /** Öğrenci bir görevi gerçekten yaptığında çağrılır. */
  gorevTamamla: (id: string) => void
  tamamlananlar: string[]
  /** 2. adımda seçilen tahminin kimliği */
  tahmin: string
}

/** Bir simülasyonun bütün içeriği. Metinler öğretmen onaylı senaryodan gelir. */
export interface Modul {
  /** İlerleme bu adla yalnızca öğrencinin tarayıcısında saklanır */
  id: string
  /** Deneyin sonucunu söylemeyen kısa hatırlatma */
  onBilgi?: string
  /** Atom, molekül, alan gibi temsilî görüntülerde true */
  modelUyarisi?: boolean
  /** Kimya: gözlük, eldiven, "Bunu evde denemeyin" gibi uyarılar */
  guvenlik?: string[]
  soru: { metin: string; secenekler: Secenek[] }
  tahmin: { metin: string; secenekler: Secenek[] }
  deney: {
    Sahne: ComponentType<SahneProps>
    gorevler: { id: string; metin: string; ipucu?: string }[]
  }
  aciklama: {
    /** Tahmin seçeneğinin kimliğine göre o yanılgıya özel geri bildirim */
    geriBildirim: Record<string, string>
    zincir: { neden: string; sonuc: string }[]
    ozet: string[]
  }
  aktarma: {
    metin: string
    secenekler: (Secenek & { dogru: boolean; geriBildirim: string })[]
  }
}
