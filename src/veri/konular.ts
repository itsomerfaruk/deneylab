import type { Ders, Sinif } from './simulasyonlar'

/** 2026-2027 yıllık planlarındaki konular. Kaynak: arsiv/eski-karsilama/NOTLAR.md */
export const KONULAR: Record<Sinif, Record<Ders, string[]>> = {
  9: {
    fizik: ['Kuvvet ve hareket', 'Akışkanlar', 'Enerji'],
    kimya: ['Atom ve periyodik tablo', 'Kimyasal bağlar', 'Katı ve sıvılar'],
    biyoloji: ['Yaşamın molekülleri', 'Hücre', 'Sınıflandırma'],
  },
  10: {
    fizik: ['Kuvvet ve hareket', 'Enerji', 'Elektrik', 'Dalgalar'],
    kimya: ['Kimyasal tepkimeler', 'Mol', 'Gazlar', 'Çözeltiler'],
    biyoloji: ['Fotosentez', 'Solunum', 'Ekoloji'],
  },
  11: {
    fizik: ['Kuvvet ve hareket', 'Elektrik ve manyetizma', 'Optik'],
    kimya: ['Enerji', 'Tepkime hızı', 'Denge', 'Asitler ve bazlar'],
    biyoloji: ['Tepki (sinir, kas, bağışıklık)', 'Homeostazi'],
  },
  12: {
    fizik: ['Çembersel ve harmonik hareket', 'Dalga mekaniği', 'Atom fiziği', 'Modern fizik'],
    kimya: ['Kimya ve elektrik', 'Karbon kimyası', 'Organik bileşikler'],
    biyoloji: ['Genden proteine', 'Enerji dönüşümleri', 'Bitki biyolojisi'],
  },
}
