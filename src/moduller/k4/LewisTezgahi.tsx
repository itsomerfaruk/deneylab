import { useState, type KeyboardEvent } from 'react'
import { CircleCheck, Eraser, Link2, MoreHorizontal } from 'lucide-react'
import { Uyari } from '@/bilesenler/deney'
import { Button } from '@/bilesenler/ui/button'
import { cn } from '@/kutuphane/cn'
import { ARA, LewisIci, cizimAlani } from './Cizimler'
import { DENETIM } from './icerik'
import { EN_COK_BAG, EN_COK_TEK, KAGIT, bosYapi, cevre, denetle, dogruYapi, kalan, type LewisId, type Sonuc, type Yapi } from './lewis'
import { MOLEKULLER } from './molekuller'

type Yer = { tur: 'bag' | 'tek'; i: number }

/** Lewis yapısını kurma tezgâhı: önce yere dokunulur, sonra çift konur. Sürükleme gerekmez. */
export function LewisTezgahi({ id, tamam, dogrulandi }: { id: LewisId; tamam: boolean; dogrulandi: () => void }) {
  const m = MOLEKULLER[id]
  const [y, setY] = useState<Yapi>(() => (tamam ? dogruYapi(id) : bosYapi(id)))
  const [secili, setSecili] = useState<Yer | null>(null)
  const [sonuc, setSonuc] = useState<Sonuc | null>(null)
  const a = cizimAlani(id)
  const k = KAGIT[id]
  const boS = kalan(id, y)
  const adet = (s: Yer) => (s.tur === 'bag' ? y.bag[s.i] : y.tek[s.i])
  const degis = (s: Yer, n: number) => {
    if (tamam) return
    const enCok = s.tur === 'bag' ? EN_COK_BAG : EN_COK_TEK
    if (n > 0 && (adet(s) >= enCok || boS < 2)) return
    if (n < 0 && adet(s) === 0) return
    setSonuc(null)
    setY((e) => ({ ...e, [s.tur]: e[s.tur].map((x, i) => (i === s.i ? x + n : x)) }))
  }
  const tus = (e: KeyboardEvent, s: Yer) => {
    if (e.key !== 'Delete' && e.key !== 'Backspace') return
    e.preventDefault()
    degis(s, -1)
  }
  const yerler: { s: Yer; x: number; y: number; ad: string }[] = [
    ...m.baglar.map(([p, q], i) => ({ s: { tur: 'bag', i } as Yer, x: (a.x(k[p][0]) + a.x(k[q][0])) / 2, y: (a.y(k[p][1]) + a.y(k[q][1])) / 2, ad: `${m.atomlar[p].e} ile ${i + 1}. ${m.atomlar[q].e} arası: ${y.bag[i]} bağlayıcı çift` })),
    ...m.atomlar.map((t, i) => ({ s: { tur: 'tek', i } as Yer, x: a.x(k[i][0]), y: a.y(k[i][1]), ad: `${i ? `${i}. ` : ''}${t.e} atomu: ${y.tek[i]} ortaklanmamış çift, çevresinde ${cevre(id, y, i)} elektron` })),
  ]
  const genis = Math.min(420, a.w * 1.25)
  return (
    <section className="mt-4 rounded-lg border-2 border-primary/40 p-3" aria-label={`${m.formul} kurma tezgâhı`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h5 className="font-display text-xl font-semibold">{m.formul}</h5>
        <p className="rounded-lg bg-muted px-2.5 py-1 text-sm font-semibold" aria-live="polite">Yerleştirilecek elektron: <span className="tabular-nums">{boS}</span></p>
      </div>
      <div className="relative mx-auto mt-2" style={{ maxWidth: genis, aspectRatio: `${a.w} / ${a.h}` }}>
        <svg viewBox={`0 0 ${a.w} ${a.h}`} className="absolute inset-0 size-full" aria-hidden>
          <LewisIci id={id} y={y} bos={!tamam} isaretli={sonuc?.atomlar} />
        </svg>
        {yerler.map(({ s, x, y: yy, ad }) => {
          const bu = !tamam && secili?.tur === s.tur && secili.i === s.i
          const bag = s.tur === 'bag'
          return (
            <button
              key={`${s.tur}${s.i}`}
              type="button"
              aria-label={ad}
              aria-pressed={bu}
              disabled={tamam}
              onClick={() => (bu ? degis(s, 1) : setSecili(s))}
              onKeyDown={(e) => tus(e, s)}
              className={cn('absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 border-dashed disabled:cursor-default disabled:border-transparent', bu ? 'border-solid border-primary bg-blue-500/15' : bag ? 'border-slate-300 hover:border-primary' : 'border-transparent hover:border-primary')}
              style={{ left: `${(x / a.w) * 100}%`, top: `${(yy / a.h) * 100}%`, width: `${((bag ? ARA * 0.42 : ARA * 0.62) / a.w) * 100}%`, aspectRatio: '1' }}
            />
          )
        })}
      </div>
      {!tamam && (
        <>
          <p className="mt-2 text-sm text-slate-700">{secili ? yerler.find(({ s }) => s.tur === secili.tur && s.i === secili.i)!.ad : 'Mavi noktalar yerleştirilecek elektronlardır. Önce bir atoma veya iki atomun arasına dokun.'}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="outline" className="px-3.5" disabled={secili?.tur !== 'bag' || boS < 2 || adet(secili) >= EN_COK_BAG} onClick={() => degis(secili!, 1)}><Link2 aria-hidden /> Bağlayıcı çift</Button>
            <Button variant="outline" className="px-3.5" disabled={secili?.tur !== 'tek' || boS < 2 || adet(secili) >= EN_COK_TEK} onClick={() => degis(secili!, 1)}><MoreHorizontal aria-hidden /> Ortaklanmamış çift</Button>
            <Button variant="outline" className="px-3.5" disabled={!secili || adet(secili) === 0} onClick={() => degis(secili!, -1)}><Eraser aria-hidden /> Çifti kaldır</Button>
            <Button
              onClick={() => {
                const r = denetle(id, y)
                setSonuc(r)
                if (r.durum === 'dogru') dogrulandi()
              }}
            >
              <CircleCheck aria-hidden /> Denetle
            </Button>
          </div>
        </>
      )}
      <div aria-live="polite">{tamam ? <Uyari iyi b={DENETIM.dogru} /> : sonuc && <Uyari b={DENETIM[sonuc.durum]} />}</div>
    </section>
  )
}
