import { useRef } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { ZarKutusu, ZarTanecigi } from '@/kutuphane/zarKutusu'
import { CizimTuvali, YAZI } from './CizimTuvali'

export interface ZarTuru {
  renk: string
  bicim: 'daire' | 'kare' | 'altigen' | 'su'
  /** Kutunun birimiyle yarıçap */
  r: number
}
export function zarSekli(c: CanvasRenderingContext2D, t: ZarTuru, x: number, y: number, px: number) {
  const r = t.r * px
  c.fillStyle = t.renk
  c.beginPath()
  if (t.bicim === 'daire') c.arc(x, y, r, 0, 7)
  else if (t.bicim === 'kare') c.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76)
  else if (t.bicim === 'altigen') for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos((i * Math.PI) / 3) * r, y + Math.sin((i * Math.PI) / 3) * r)
  else {
    // Su: bir oksijen, iki hidrojen
    c.arc(x, y - r * 0.15, r * 0.72, 0, 7)
    c.fill()
    c.beginPath()
    c.fillStyle = '#ffffff'
    for (const s of [-1, 1]) {
      c.moveTo(x + s * r * 0.66 + r * 0.42, y + r * 0.42)
      c.arc(x + s * r * 0.66, y + r * 0.42, r * 0.42, 0, 7)
    }
  }
  c.closePath()
  c.fill()
  c.stroke()
}
/** Açıklama satırındaki küçük simge */
export const ZarSimgesi = ({ tur }: { tur: ZarTuru }) => (
  <CizimTuvali oynuyor={false} surum="" etiket="" className="size-5 shrink-0" ciz={(c, w, h, px) => {
    c.strokeStyle = 'rgba(15,23,42,.7)'
    c.lineWidth = px
    zarSekli(c, { ...tur, r: 1 }, w / 2, h / 2, w * 0.36)
  }} />
)

/** Zarın düşey kesiti: iki kat baş, arada kuyruklar */
function zarCiz(c: CanvasRenderingContext2D, x: number, kalin: number, h: number, px: number) {
  const ara = kalin * 0.36
  c.fillStyle = '#fbeccb'
  c.fillRect(x - kalin * 0.36, 0, kalin * 0.72, h)
  c.strokeStyle = '#c9a357'
  c.lineWidth = Math.max(1, px * 0.9)
  c.beginPath()
  for (let y = ara / 2; y < h; y += ara) for (const s of [-1, 1]) for (const e of [-0.2, 0.2]) {
    c.moveTo(x + s * kalin * 0.4, y + e * ara)
    c.lineTo(x + s * kalin * 0.04, y + e * ara * 1.3)
  }
  c.stroke()
  c.fillStyle = '#e07a5f'
  c.strokeStyle = 'rgba(110,40,25,.7)'
  c.beginPath()
  for (let y = ara / 2; y < h; y += ara) for (const s of [-1, 1]) {
    c.moveTo(x + s * kalin * 0.42 + ara * 0.46, y)
    c.arc(x + s * kalin * 0.42, y, ara * 0.46, 0, 7)
  }
  c.fill()
  c.stroke()
}

/** Zarın iki yanındaki tanecikler. esitle, her karede geçmesi gerekenleri kutuya bildirir. */
export function ZarTuvali({ kutu, turler, esitle, oynuyor, surum, etiket, solAd, sagAd, isaretli, className, zemin = ['#e8f4fa', '#fdeee6'] }: {
  kutu: ZarKutusu
  turler: Record<string, ZarTuru>
  esitle: (k: ZarKutusu, hemen: boolean, dt: number) => void
  oynuyor: boolean
  surum: string | number
  etiket: string
  solAd: string
  sagAd: string
  /** İzlenen tanecik; arkasında bıraktığı iz de çizilir */
  isaretli?: ZarTanecigi | null
  className?: string
  zemin?: [string, string]
}) {
  const iz = useRef<[number, number][]>([])
  return (
    <CizimTuvali
      className={className}
      oynuyor={oynuyor}
      surum={surum}
      etiket={etiket}
      ciz={(c, w, h, dpr, dt) => {
        const px = w / 100
        kutu.boy = h / px
        esitle(kutu, dt === 0, dt)
        if (dt) kutu.ilerle(dt)
        else for (const t of kutu.l) t.y = Math.min(t.y, kutu.boy - 1)
        c.fillStyle = zemin[0]
        c.fillRect(0, 0, w / 2, h)
        c.fillStyle = zemin[1]
        c.fillRect(w / 2, 0, w / 2, h)
        zarCiz(c, w / 2, kutu.zarKalinligi * px, h, dpr)
        c.strokeStyle = 'rgba(15,23,42,.55)'
        c.lineWidth = Math.max(0.7, dpr * 0.7)
        for (const t of kutu.l) if (t !== isaretli) zarSekli(c, turler[t.tur], t.x * px, t.y * px, px)
        if (isaretli) {
          const l = iz.current
          if (dt) l.push([isaretli.x, isaretli.y])
          if (l.length > 150) l.shift()
          c.strokeStyle = '#0f172a'
          c.lineWidth = 2.2 * dpr
          c.setLineDash([5 * dpr, 4 * dpr])
          c.beginPath()
          l.forEach(([x, y], i) => (i ? c.lineTo(x * px, y * px) : c.moveTo(x * px, y * px)))
          c.stroke()
          c.setLineDash([])
          c.strokeStyle = '#0f172a'
          c.lineWidth = 2 * dpr
          zarSekli(c, { ...turler[isaretli.tur], renk: '#fde047', r: turler[isaretli.tur].r * 1.9 }, isaretli.x * px, isaretli.y * px, px)
        } else iz.current = []
        c.font = `700 ${13 * dpr}px ${YAZI}`
        c.textBaseline = 'top'
        c.lineWidth = 4 * dpr
        c.strokeStyle = 'rgba(255,255,255,.92)'
        c.fillStyle = '#0f172a'
        for (const [s, x, yer] of [[solAd, 8 * dpr, 'left'], [sagAd, w - 8 * dpr, 'right']] as const) {
          c.textAlign = yer
          c.strokeText(s, x, 7 * dpr)
          c.fillText(s, x, 7 * dpr)
        }
      }}
    />
  )
}

/** İki yönü ayrı ayrı gösteren sayaç */
export function IkiYonSayaci({ satirlar, saga, sola }: { satirlar: { ad: string; saga: string; sola: string }[]; saga: string; sola: string }) {
  return (
    <table className="w-full text-left tabular-nums">
      <caption className="sr-only">Zardan geçenler</caption>
      <thead>
        <tr className="text-xs text-slate-700">
          <th scope="col" className="py-1 font-semibold">Zardan geçen</th>
          <th scope="col" className="px-1 py-1 font-semibold"><span className="inline-flex items-center gap-1">{saga} <ArrowRight className="size-3.5" aria-hidden /></span></th>
          <th scope="col" className="px-1 py-1 font-semibold"><span className="inline-flex items-center gap-1"><ArrowLeft className="size-3.5" aria-hidden /> {sola}</span></th>
        </tr>
      </thead>
      <tbody>
        {satirlar.map((s) => (
          <tr key={s.ad} data-sayac={s.ad} className="border-t">
            <th scope="row" className="py-1 text-sm font-semibold">{s.ad}</th>
            <td className="px-1 py-1 font-display text-lg font-semibold">{s.saga}</td>
            <td className="px-1 py-1 font-display text-lg font-semibold">{s.sola}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
