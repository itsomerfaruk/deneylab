import { yayinda, type Simulasyon } from './simulasyonlar'

export type Yanit = 'dogru' | 'yanlis' | 'emin-degil'
export interface Karsilik {
  baslik: string
  metin: string
}

/**
 * Tanıtım sorusuna verilen karşılıklar. Sorulan cümle her zaman veri dosyasındaki bir yanılgıdır:
 * öğrenciye doğru yolda olup olmadığı söylenir, nedeni söylenmez. Neden, deneyin işidir.
 */
const GENEL: Record<Yanit, Karsilik> = {
  dogru: {
    baslik: 'Dikkat, burada bir tuzak var',
    metin: 'Çoğu kişi böyle düşünür ama bu cümle yanlış. Neresi yanlış olabilir? Simülasyon açılınca deneyip bulacaksın.',
  },
  yanlis: {
    baslik: 'İyi yakaladın',
    metin: 'Bu, çok yaygın bir yanılgı. Peki doğrusu ne? Kendi açıklamanı düşün; simülasyon açılınca sınayacaksın.',
  },
  'emin-degil': {
    baslik: 'Emin olmamak iyi bir başlangıç',
    metin: 'Bilim de böyle başlar: önce soru, sonra deney. Simülasyon açılınca deneyip kendin karar vereceksin.',
  },
}

/** Simülasyona özel karşılıklar; yoksa genel metin kullanılır. Öğretmen onayı bekler. */
const OZEL: Record<string, Record<Yanit, Karsilik>> = {
  F5: {
    dogru: {
      baslik: 'Dikkat, burada bir tuzak var',
      metin: 'Tonlarca ağırlıktaki gemi yüzer, küçücük çivi batar. Demek ki ağırlık tek başına yetmiyor. Sence başka ne önemli?',
    },
    yanlis: {
      baslik: 'İyi yakaladın',
      metin: 'Bu, çok yaygın bir yanılgı. Peki ağırlık tek başına yetmiyorsa bir cismin yüzmesini ne belirler?',
    },
    'emin-degil': {
      baslik: 'Emin olmamak iyi bir başlangıç',
      metin: 'Şunu düşün: Tonlarca ağırlıktaki gemi yüzer, küçücük çivi batar. Sence neden?',
    },
  },
}

export function karsilik(s: Simulasyon, y: Yanit): Karsilik {
  const k = (OZEL[s.id] ?? GENEL)[y]
  // Simülasyon açıldıysa "açılınca" denmez
  return yayinda(s) ? { ...k, metin: k.metin.replace(/([Ss])imülasyon açılınca/, '$1imülasyonda') } : k
}
