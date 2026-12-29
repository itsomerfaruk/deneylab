import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { titrasyonDuzeni } from './duzen'

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenYap={titrasyonDuzeni} />
}
