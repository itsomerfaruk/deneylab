import { Lightbulb, LightbulbOff } from 'lucide-react'
import { Secim } from '@/bilesenler/deney'
import { Button } from '@/bilesenler/ui/button'
import { ev, gerilimYaz } from './bicim'
import { GERILIM, ISIKLAR, ISIK_SIRASI, PARLAKLIKLAR, morotesiMi, type IsikId } from './fizik'
import type { Tezgah } from './tezgah'

type P = Pick<Tezgah, 'b' | 'yap'>

/** Rengin yanında adı, dalga boyu ve foton enerjisi hep yazar */
export const IsikSecimi = ({ b, yap, kapali = [] }: P & { kapali?: IsikId[] }) => (
  <Secim
    ad="Işığın rengi"
    deger={b.isik}
    sec={(i) => yap((x) => x.isikSec(i))}
    secenekler={ISIK_SIRASI.map((i) => ({ id: i, ad: ISIKLAR[i].ad, alt: `${ISIKLAR[i].nm} nm · ${ev(ISIKLAR[i].enerji)}${morotesiMi(i) ? ' · gözle görülmez' : ''}`, kapali: kapali.includes(i) }))}
  />
)
export const ParlaklikSecimi = ({ b, yap }: P) => (
  <>
    <Secim ad="Parlaklık" deger={b.parlaklik} sec={(p) => yap((x) => x.degistir({ parlaklik: p }))} secenekler={PARLAKLIKLAR.map((p) => ({ id: p, ad: String(p) }))} />
    <p className="mt-1.5 text-sm text-slate-700">Parlaklık (ışık şiddeti): metale saniyede gelen foton sayısı</p>
  </>
)
export const IsikDugmesi = ({ b, yap }: P) => (
  <Button className="mt-4" variant={b.acik ? 'outline' : 'default'} onClick={() => yap((x) => x.degistir({ acik: !x.acik }))}>
    {b.acik ? <LightbulbOff aria-hidden /> : <Lightbulb aria-hidden />} {b.acik ? 'Işığı kapat' : 'Işığı aç'}
  </Button>
)
/** Gerilim: çubukla, 0,10 V ve 0,01 V'luk düğmelerle */
export function GerilimAyari({ b, yap }: P) {
  const ayarla = (v: number) => yap((x) => x.degistir({ gerilim: v }))
  return (
    <fieldset className="mt-4">
      <legend className="font-semibold">Gerilim: <span className="tabular-nums">{gerilimYaz(b.gerilim)}</span></legend>
      <input
        type="range"
        aria-label="Gerilim"
        aria-valuetext={gerilimYaz(b.gerilim)}
        min={GERILIM.enAz}
        max={GERILIM.enCok}
        step={GERILIM.adim}
        value={b.gerilim}
        onChange={(e) => ayarla(+e.target.value)}
        className="mt-1 h-11 w-full cursor-pointer accent-primary"
      />
      <div className="-mt-1.5 flex justify-between text-sm text-slate-700 tabular-nums" aria-hidden>
        <span>−3 V</span>
        <span>+6 V</span>
      </div>
      <div className="mt-1.5 grid grid-cols-5 gap-1.5">
        {[-0.1, -0.01, 0, 0.01, 0.1].map((d) => (
          <button
            key={d}
            type="button"
            aria-label={d ? `Gerilimi ${gerilimYaz(d)} değiştir` : 'Gerilimi 0 V yap'}
            onClick={() => ayarla(d ? b.gerilim + d : 0)}
            className="min-h-11 cursor-pointer rounded-lg border border-input bg-white text-sm font-semibold tabular-nums hover:border-primary hover:bg-primary-soft"
          >
            {d ? gerilimYaz(d).replace(' V', '') : '0 V'}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
