import { rastgele } from '@/kutuphane/rastgele'
import { KOLONI } from './fizik'

/** Kabın içindeki yerler: -1 ile 1 arası (1 besi yerinin kenarı). Numaralar üstten alta, soldan sağa gider. */
export const KOLONI_YERI: [number, number][] = (() => {
  const r = rastgele(41)
  const SATIR = [6, 9, 11, 12, 12, 12, 12, 11, 9, 6]
  const l = SATIR.flatMap((n, i) => {
    const y = -0.86 + (i * 1.72) / 9
    const en = Math.sqrt(1 - y * y) * 0.93
    return Array.from({ length: n }, (_, k): [number, number] => [-en + (2 * en * (k + 0.5)) / n + (r() - 0.5) * 0.025, y + (r() - 0.5) * 0.06])
  })
  if (l.length !== KOLONI) throw new Error('Koloni sayısı yanlış')
  return l
})()
