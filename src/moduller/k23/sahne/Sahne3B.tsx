import type * as THREE from 'three'
import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { dortluDuzeni, pilDuzeni } from './duzen'

const duzenAdi = (b: Benzetim) => (b.gorev === 'g1' ? 'dortlu' : 'pil')
// Dışarıda durur: her çizimde yeni işlev verilirse sahne baştan kurulur
const duzenYap = (ad: string, keskin: THREE.CubeTexture) => (ad === 'dortlu' ? dortluDuzeni(keskin) : pilDuzeni(keskin))

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenAdi={duzenAdi} duzenYap={duzenYap} />
}
