import type { SahneOzellik } from '@/sahne3b/SahneTuvali'
import { SahneTuvali } from '@/sahne3b/SahneTuvali'
import type { Benzetim, DuzenAdi } from '../benzetim'
import { haritaDuzeni } from './duzenHarita'
import { kesitDuzeni } from './duzenKesit'
import { tablaDuzeni } from './duzenTabla'

const DUZENLER = { tabla: tablaDuzeni, kesit: kesitDuzeni, harita: haritaDuzeni }

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenAdi={(b) => b.duzen} duzenYap={duzenYap} />
}
const duzenYap = (ad: string) => DUZENLER[ad as DuzenAdi]()
