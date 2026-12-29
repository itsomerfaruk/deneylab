import { Check, Minus, Play, Plus, Square } from 'lucide-react'
import { Button } from '@/bilesenler/ui/button'
import { ZamanGrafigi } from '@/bilesenler/ZamanGrafigi'
import { KAYIT } from './benzetim'
import { modelAdi, sayi } from './bicim'
import { FREKANS, FREKANSLAR, type ModelId } from './fizik'
import { useLab } from './lab'
import { MODEL_RENK } from './renk'

export const Bitti = () => <Check className="size-4 shrink-0" aria-label="tamam" />

const kucuk = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg border border-input bg-white hover:border-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground [&_svg]:size-5'
/** Tablanın frekansı: çubukla ve artı/eksi düğmeleriyle, 1 Hz'lik adımlarla */
export function FrekansAyari() {
  const { b, yap } = useLab()
  const sec = (f: number) => yap((x) => x.frekansSec(f))
  return (
    <fieldset className="mt-4">
      <legend className="font-semibold">Tablanın frekansı: <span className="tabular-nums">{b.frekans}{'\u00A0'}Hz</span></legend>
      <div className="mt-1 flex items-start gap-2">
        <button type="button" aria-label="Frekansı 1 Hz azalt" disabled={b.frekans === FREKANS.enAz} onClick={() => sec(b.frekans - 1)} className={kucuk}><Minus aria-hidden /></button>
        <div className="grow">
          <input
            type="range"
            aria-label="Tablanın frekansı"
            aria-valuetext={`${b.frekans} Hz`}
            min={FREKANS.enAz}
            max={FREKANS.enCok}
            step={1}
            value={b.frekans}
            onChange={(e) => sec(+e.target.value)}
            className="h-11 w-full cursor-pointer touch-pan-y accent-primary"
          />
          {/* Rakamlar çubuğun durduğu yerlerin altına gelir */}
          <div className="-mt-2 flex justify-between px-1 text-sm text-slate-700 tabular-nums" aria-hidden>
            {FREKANSLAR.map((f) => <span key={f} className="w-2 text-center">{f}</span>)}
          </div>
        </div>
        <button type="button" aria-label="Frekansı 1 Hz artır" disabled={b.frekans === FREKANS.enCok} onClick={() => sec(b.frekans + 1)} className={kucuk}><Plus aria-hidden /></button>
      </div>
    </fieldset>
  )
}
export function TablaDugmesi() {
  const { b, yap } = useLab()
  return (
    <Button className="mt-3" variant={b.acik ? 'outline' : 'default'} onClick={() => yap((x) => x.calistir(!x.acik))}>
      {b.acik ? <Square aria-hidden /> : <Play aria-hidden />} {b.acik ? 'Tablayı durdur' : 'Tablayı çalıştır'}
    </Button>
  )
}

/** Konum algılayıcının kaydı. Hareket yerleşince 1 saniye, çekip bırakınca 2 saniye çizer ve durur; kendiliğinden akmaz. */
export function KonumGrafigi({ modeller }: { modeller: readonly ModelId[] }) {
  const { b, aktif } = useLab()
  const k = b.kayit
  if (!k) return null
  const sure = KAYIT[k.tur]
  const enCok = 25
  const seriler = modeller.filter((m) => k.iz[m]).map((m) => ({
    ad: modelAdi(m, aktif === 'g3'),
    birim: 'mm',
    renk: MODEL_RENK[m],
    enAz: -enCok,
    enCok,
    yaz: (x: number) => sayi(x, 0),
    noktalar: k.iz[m]!,
  }))
  const anlatim = seriler.map((s) => `${s.ad}: ${sayi(Math.max(...s.noktalar.map(([, y]) => Math.abs(y))), 1)} mm`).join('; ')
  return (
    <figure className="mt-4">
      <figcaption className="mb-1.5 font-semibold">Tepenin yeri</figcaption>
      <ZamanGrafigi
        baslik="Tepenin yeri-zaman grafiği"
        anlatim={anlatim}
        x={{ ad: 'Zaman (s)', enAz: 0, enCok: sure, isaretler: Array.from({ length: 5 }, (_, i) => ({ t: (i * sure) / 4, ad: sayi((i * sure) / 4, sure > 1 ? 1 : 2) })) }}
        seriler={seriler}
      />
    </figure>
  )
}
