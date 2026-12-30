import type * as THREE from 'three'
import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { alyuvarDuzeni } from './alyuvarlar'
import { kapDuzeni } from './kap'
import { patatesDuzeni } from './patates'
import { soganDuzeni } from './sogan'
import { zarDuzeni } from './zar'

const DUZEN: Record<string, (keskin: THREE.CubeTexture) => ReturnType<typeof kapDuzeni>> = { g1: kapDuzeni, g2: zarDuzeni, g3: alyuvarDuzeni, g4: soganDuzeni, g5: patatesDuzeni }
const duzenAdi = (b: Benzetim) => b.gorev
const duzenYap = (ad: string, keskin: THREE.CubeTexture) => DUZEN[ad](keskin)

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenAdi={duzenAdi} duzenYap={duzenYap} />
}
