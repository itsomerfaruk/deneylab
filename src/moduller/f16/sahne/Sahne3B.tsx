import type { SahneOzellik } from '@/sahne3b/SahneTuvali'
import { SahneTuvali } from '@/sahne3b/SahneTuvali'
import type { Benzetim, DuzenAdi, Nokta } from '../benzetim'
import { ILCE_SIRASI } from '../fizik'
import { haritaDuzeni, ilceDokunma } from './duzenHarita'
import { NOKTALAR, kesitDuzeni } from './duzenKesit'
import { tablaDuzeni, tepe } from './duzenTabla'
import { CAPRAZ } from './yerlesim'

const DUZENLER = { tabla: tablaDuzeni, kesit: kesitDuzeni, harita: haritaDuzeni }
const duzenAdi = (b: Benzetim) => b.duzen
const duzenYap = (ad: string) => DUZENLER[ad as DuzenAdi]()

/** Sahnede dokunulan yer (piksel); cm: hareket yönünde 1 cm'nin piksel karşılığı */
export interface Dokunma {
  id: string
  sol: number
  ust: number
  cm: number
}
const yerler = (b: Benzetim) =>
  b.duzen === 'tabla' ? b.modeller.map((id) => ({ id, p: tepe(id) }))
  : b.duzen === 'kesit' ? (Object.keys(NOKTALAR) as Nokta[]).map((id) => ({ id, p: NOKTALAR[id].yer }))
  : ILCE_SIRASI.map((id) => ({ id, p: ilceDokunma(id) }))

type Ozellik = Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi' | 'kare'> & {
  kare: (yansit: Parameters<NonNullable<SahneOzellik<Benzetim>['kare']>>[0], adlar: Parameters<NonNullable<SahneOzellik<Benzetim>['kare']>>[1], dokunma: Dokunma[]) => void
}
export default function Sahne3B({ kare, ...o }: Ozellik) {
  return (
    <SahneTuvali
      {...o}
      duzenAdi={duzenAdi}
      duzenYap={duzenYap}
      kare={(f, l) => kare(f, l, yerler(o.benzetim).map(({ id, p }) => {
        const y = f(p)
        return { id, ...y, cm: y.cm * Math.cos(CAPRAZ) }
      }))}
    />
  )
}
