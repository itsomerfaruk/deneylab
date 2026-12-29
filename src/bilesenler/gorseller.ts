import biyoloji from '@/gorseller/biyoloji.webp'
import fizik from '@/gorseller/fizik.webp'
import kimya from '@/gorseller/kimya.webp'
import type { Ders } from '@/veri/simulasyonlar'

/** Görsellerin tamamı araclar/gorseller klasöründeki betiklerle üretildi (docs/KAYNAKLAR.md). */
export const DERS_GORSELI: Record<Ders, string> = { fizik, kimya, biyoloji }
