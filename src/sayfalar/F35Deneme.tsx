import { Secim } from '@/bilesenler/deney'
import { useBaslik } from '@/kutuphane/baslik'
import { BASLA } from '@/moduller/f35/baslangic'
import { GIZLI, METALLER, type MetalId } from '@/moduller/f35/fizik'
import { GerilimAyari, IsikDugmesi, IsikSecimi, ParlaklikSecimi } from '@/moduller/f35/kumanda'
import { SahneKutusu } from '@/moduller/f35/SahneKutusu'
import { useTezgah } from '@/moduller/f35/tezgah'

/** GEÇİCİ: F35 sahnesinin görünüm onayı için. Onaydan sonra silinir. */
export function F35Deneme() {
  useBaslik('F35 sahne denemesi', 'Işık Elektron Söker mi? sahnesinin görünüm denemesi.', true)
  const t = useTezgah(BASLA.g2)
  const metaller: MetalId[] = ['sezyum', 'kalsiyum', 'magnezyum', GIZLI]
  return (
    <div className="kap py-6">
      <h1 tabIndex={-1} className="text-2xl sm:text-3xl">Işık Elektron Söker mi? Sahne denemesi</h1>
      <p className="mt-1">Geçici sayfa: yalnızca görünüm onayı için. Görevler onaydan sonra eklenecek.</p>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(22rem,1fr)] lg:gap-8">
        <div className="z-10 max-lg:-mx-4 sm:max-lg:-mx-8 sticky top-18 lg:top-22 max-lg:bg-white max-lg:pb-2">
          <SahneKutusu {...t} />
        </div>
        <div>
          <IsikDugmesi {...t} />
          <Secim ad="Tüpteki metal" deger={t.b.metal} sec={(m) => t.yap((x) => { x.metalSec(m); x.gizli = m === GIZLI })} secenekler={metaller.map((m) => ({ id: m, ad: m === GIZLI ? 'Gizli metal' : METALLER[m].ad }))} />
          <IsikSecimi {...t} />
          <ParlaklikSecimi {...t} />
          <GerilimAyari {...t} />
        </div>
      </div>
    </div>
  )
}
