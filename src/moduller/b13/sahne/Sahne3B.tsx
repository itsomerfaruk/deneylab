import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import { studyo } from '@/sahne3b/organ'
import type { Benzetim } from '../benzetim'
import { icDuzeni } from './ic'
import { dikDuzeni, masaDuzeni } from './kol'

const duzenAdi = (b: Benzetim) => (b.gorev === 'g5' ? `ic${b.duzey}` : b.gorev === 'g3' || b.gorev === 'g4' ? b.gorev : 'masa')
// Anatomi modeli koyu stüdyoda durur; masa deneyi laboratuvardadır
let ortam: ReturnType<typeof studyo> | null = null
const duzenYap = (ad: string) => (ad === 'masa' ? masaDuzeni() : Object.assign(ad.startsWith('ic') ? icDuzeni(+ad[2]) : dikDuzeni(ad), { ortam: (ortam ??= studyo('#3b5488', '#101b34')) }))

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenAdi={duzenAdi} duzenYap={duzenYap} />
}
