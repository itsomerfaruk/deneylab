import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { ormanDuzeni, ormanOrtami } from './orman'

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenYap={ormanDuzeni} ortamYap={ormanOrtami} />
}
