import { SahneTuvali, type SahneOzellik } from '@/sahne3b/SahneTuvali'
import type { Benzetim, Duzenek } from '../benzetim'
import { alanDuzeni, uretecDuzeni } from './duzenKutu'
import { rayDuzeni } from './duzenRay'
import { trafoDuzeni } from './duzenTrafo'
import type { Duzen } from './ortak'

const KUR: Record<Duzenek, () => Duzen> = { alan: alanDuzeni, bobin: rayDuzeni, uretec: uretecDuzeni, trafo: trafoDuzeni }

const duzenAdi = (b: Benzetim) => b.duzenek
function duzenYap(ad: string): Duzen {
  const d = KUR[ad as Duzenek]()
  return { ...d, adlar: (b) => (b.yakin ? {} : d.adlar(b)) }
}
/** Az hareket isteyen öğrencide çerçeve gerçek hızda dönmez, durağan görünür */
const oncesi = (b: Benzetim, azHareket: boolean) => {
  if (b.donus === 'gercek' && azHareket) b.aci = 0
}

export default function Sahne3B(o: Omit<SahneOzellik<Benzetim>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>) {
  return <SahneTuvali {...o} duzenAdi={duzenAdi} duzenYap={duzenYap} oncesi={oncesi} />
}
