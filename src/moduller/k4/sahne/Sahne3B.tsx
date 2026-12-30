import type * as THREE from 'three'
import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { hucreDuzeni } from './hucre'
import { modelDuzeni } from './model'

const duzenAdi = (b: Benzetim) => b.duzen
const duzenYap = (ad: string, keskin: THREE.CubeTexture) => (ad === 'hucre' ? hucreDuzeni(keskin) : modelDuzeni())

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenAdi={duzenAdi} duzenYap={duzenYap} />
}
