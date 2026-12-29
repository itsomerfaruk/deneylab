import { Check, Lightbulb, LightbulbOff } from 'lucide-react'
import { Secim } from '@/bilesenler/deney'
import { Button } from '@/bilesenler/ui/button'
import { ev, gerilimYaz } from './bicim'
import { GERILIM, ISIKLAR, ISIK_SIRASI, PARLAKLIKLAR, morotesiMi, type IsikId, type Parlaklik } from './fizik'
import { NOT } from './icerik'
import { useLab } from './lab'

export const Bitti = () => <Check className="size-4 shrink-0" aria-label="tamam" />

/** Rengin yanında adı, dalga boyu ve foton enerjisi hep yazar. biten: bu ışığın ölçümü tabloda */
export function IsikSecimi({ isiklar = ISIK_SIRASI, kapali = [], biten }: { isiklar?: readonly IsikId[]; kapali?: IsikId[]; biten?: (i: IsikId) => boolean }) {
  const { b, yap } = useLab()
  return (
    <Secim
      ad="Işığın rengi"
      deger={b.isik}
      sec={(i) => yap((x) => x.isikSec(i))}
      secenekler={isiklar.map((i) => ({
        id: i,
        ad: ISIKLAR[i].ad,
        alt: `${ISIKLAR[i].nm} nm · ${ev(ISIKLAR[i].enerji)}${morotesiMi(i) ? ` · ${NOT.gorulmez}` : ''}`,
        kapali: kapali.includes(i),
        simge: biten?.(i) ? <Bitti /> : undefined,
      }))}
    />
  )
}
export function ParlaklikSecimi({ biten }: { biten?: (p: Parlaklik) => boolean }) {
  const { b, yap } = useLab()
  return (
    <>
      <Secim ad="Parlaklık" deger={b.parlaklik} sec={(p) => yap((x) => x.degistir({ parlaklik: p }))} secenekler={PARLAKLIKLAR.map((p) => ({ id: p, ad: String(p), simge: biten?.(p) ? <Bitti /> : undefined }))} />
      <p className="mt-1.5 text-sm text-slate-700">{NOT.parlaklik}</p>
    </>
  )
}
export function IsikDugmesi() {
  const { b, yap } = useLab()
  return (
    <Button className="mt-4" variant={b.acik ? 'outline' : 'default'} onClick={() => yap((x) => x.degistir({ acik: !x.acik }))}>
      {b.acik ? <LightbulbOff aria-hidden /> : <Lightbulb aria-hidden />} {b.acik ? 'Işığı kapat' : 'Işığı aç'}
    </Button>
  )
}

const kucuk = 'min-h-11 cursor-pointer rounded-lg border border-input bg-white px-1 text-sm font-semibold tabular-nums hover:border-primary hover:bg-primary-soft aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white'
/** Gerilim: çubukla, 0,10 V ve 0,01 V'luk düğmelerle. hazir: tek dokunuşla gidilen gerilimler */
export function GerilimAyari({ hazir }: { hazir?: readonly number[] }) {
  const { b, yap } = useLab()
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
        className="mt-1 h-11 w-full cursor-pointer touch-pan-y accent-primary"
      />
      <div className="-mt-1.5 flex justify-between text-sm text-slate-700 tabular-nums" aria-hidden>
        <span>−3 V</span>
        <span>+6 V</span>
      </div>
      <div className="mt-1.5 grid grid-cols-5 gap-1.5">
        {[-0.1, -0.01, 0, 0.01, 0.1].map((d) => (
          <button key={d} type="button" aria-label={d ? `Gerilimi ${gerilimYaz(d)} değiştir` : 'Gerilimi 0 V yap'} onClick={() => ayarla(d ? b.gerilim + d : 0)} className={kucuk}>
            {d ? gerilimYaz(d).replace(' V', '') : '0 V'}
          </button>
        ))}
      </div>
      {hazir && (
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Tablodaki gerilimler">
          {hazir.map((v) => (
            <button key={v} type="button" aria-pressed={b.gerilim === v} onClick={() => ayarla(v)} className={`${kucuk} grow px-2`}>
              {gerilimYaz(v).replace(' ', '\u00A0')}
            </button>
          ))}
        </div>
      )}
    </fieldset>
  )
}
