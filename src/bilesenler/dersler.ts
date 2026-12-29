import { FlaskConical, Leaf, Magnet, type LucideIcon } from 'lucide-react'
import type { Ders } from '@/veri/simulasyonlar'

/** Ders kimliği: renk tek başına bırakılmaz, her zaman simge ve adla birlikte kullanılır. */
export const DERS_STILI: Record<Ders, { Simge: LucideIcon; metin: string; kutu: string; bant: string; cizgi: string }> = {
  fizik: { Simge: Magnet, metin: 'text-sky-700', kutu: 'bg-sky-100 text-sky-800', bant: 'bg-sky-800', cizgi: 'border-sky-600' },
  kimya: { Simge: FlaskConical, metin: 'text-violet-700', kutu: 'bg-violet-100 text-violet-800', bant: 'bg-violet-800', cizgi: 'border-violet-600' },
  biyoloji: { Simge: Leaf, metin: 'text-emerald-700', kutu: 'bg-emerald-100 text-emerald-800', bant: 'bg-emerald-800', cizgi: 'border-emerald-600' },
}
