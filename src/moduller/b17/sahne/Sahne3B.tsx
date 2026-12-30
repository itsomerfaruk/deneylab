import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { govdeDuzeni, studyo } from './govde'
import { kilcalDuzeni } from './kilcal'

const duzenAdi = (b: Benzetim) => (b.gorunum === 'kilcal' ? 'kilcal' : 'govde')
const duzenYap = (ad: string) => (ad === 'kilcal' ? kilcalDuzeni() : govdeDuzeni())

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenAdi={duzenAdi} duzenYap={duzenYap} ortamYap={studyo} />
}
