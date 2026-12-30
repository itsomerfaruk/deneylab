import type * as THREE from 'three'
import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { kapDuzeni, kopyaDuzeni } from './kaplar'

const duzenAdi = (b: Benzetim) => b.gorev
const duzenYap = (ad: string, keskin: THREE.CubeTexture) => (ad === 'g2' ? kopyaDuzeni(keskin) : kapDuzeni(ad, keskin))

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenAdi={duzenAdi} duzenYap={duzenYap} />
}
