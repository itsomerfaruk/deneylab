import { SU, type TanecikKutusu, type Tanecik, type TurCizimi } from '@/kutuphane/tanecik'
import type { Benzetim } from './benzetim'
import { tanecikSayisi } from './fizik'

export const TURLER: Record<'h' | 'oh' | 'na' | 'cl' | 'su', TurCizimi> = {
  h: { r: 3.5, renk: '#ffb52e', simge: 'H⁺' },
  oh: { r: 4.5, renk: '#79c2ff', simge: 'OH⁻' },
  na: { r: 4, renk: '#c3b2ff', simge: 'Na⁺' },
  cl: { r: 5.1, renk: '#93e3a0', simge: 'Cl⁻' },
  su: SU,
}

/** Tanecikleri hesaptaki sayılarla eşitler: gelen OH⁻ (veya H⁺), kaptaki eşiyle buluşup suya dönüşür. */
export function esitle(k: TanecikKutusu, b: Benzetim, hemen: boolean) {
  const h = tanecikSayisi(b.durum)
  k.bulusunca = (x, y) => {
    x.tur = 'su'
    k.sil(y)
  }
  const yeni = k.l.length === 0 || (k as { sayac?: number }).sayac !== b.sayac
  ;(k as { sayac?: number }).sayac = b.sayac
  if (yeni) {
    k.l = []
    for (const tur of ['na', 'cl', 'h', 'oh', 'su'] as const) for (let i = 0; i < h[tur]; i++) k.ekle(tur)
    k.dagit()
    return
  }
  // Büretten gelenler yukarıdan girer
  const gir = (tur: string) => (hemen ? k.ekle(tur) : k.ekle(tur, k.en * (0.3 + 0.4 * k.r()), 3, 0))
  for (const tur of ['na', 'cl'] as const) for (let i = k.say(tur); i < h[tur]; i++) gir(tur)
  const bos = (tur: string) => k.l.filter((t) => t.tur === tur && !t.es)
  const yolda = k.l.filter((t) => t.tur === 'h' && t.es).length
  for (let i = k.say('su') + yolda; i < h.su; i++) {
    const [a, c] = (['h', 'oh'] as const).map((tur): Tanecik => bos(tur)[0] ?? gir(tur))
    a.es = c
    c.es = a
  }
  for (const tur of ['h', 'oh'] as const) {
    const l = bos(tur)
    for (let i = l.length; i < h[tur]; i++) gir(tur)
    for (const t of l.slice(h[tur])) k.sil(t)
  }
  if (hemen) k.bulustur(true)
}
