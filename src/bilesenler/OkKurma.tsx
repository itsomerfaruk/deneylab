import { useId, useState } from 'react'
import { cn } from '@/kutuphane/cn'
import type { Bildirim } from '@/sablon/tipler'
import { Uyari } from './deney'

export interface OkDugumu {
  id: string
  ad: string
  /** Yerin yüzdesi: 0-100 */
  x: number
  y: number
  renk?: string
}
export type Ok = [string, string]
const ayni = (a: Ok, b: Ok) => a[0] === b[0] && a[1] === b[1]
export const okVar = (l: Ok[], o: Ok) => l.some((x) => ayni(x, o))

/** Ok kurma: önce okun başladığı, sonra vardığı kutuya basılır. Sürüklemek gerekmez; klavyeyle de yapılır. */
export function OkKurma({ baslik, dugumler, hazir = [], oklar, ekle, denetle, tamam, oran = 'aspect-[4/3]', sil }: {
  baslik: string
  dugumler: OkDugumu[]
  /** Baştan duran oklar */
  hazir?: Ok[]
  oklar: Ok[]
  ekle: (o: Ok) => void
  /** Yanlış okun bildirimi; doğruysa null */
  denetle: (o: Ok) => Bildirim | null
  tamam: boolean
  oran?: string
  /** Verilirse, var olan ok yeniden kurulunca silinir */
  sil?: (o: Ok) => void
}) {
  const [kaynak, setKaynak] = useState<string | null>(null)
  const [hata, setHata] = useState<Bildirim | null>(null)
  const im = useId()
  const bul = (id: string) => dugumler.find((d) => d.id === id)!
  const bas = (id: string) => {
    setHata(null)
    if (!kaynak) return setKaynak(id)
    setKaynak(null)
    if (kaynak === id) return
    const o: Ok = [kaynak, id]
    if (okVar(hazir, o)) return
    if (okVar(oklar, o)) return sil?.(o)
    const h = denetle(o)
    if (h) setHata(h)
    else ekle(o)
  }
  const ciz = (o: Ok, yeni: boolean) => {
    const [a, b] = [bul(o[0]), bul(o[1])]
    // Karşılıklı iki ok üst üste binmesin diye yana kayar
    const ters = okVar([...hazir, ...oklar], [o[1], o[0]])
    const [dx, dy] = [b.x - a.x, (b.y - a.y) * 0.75]
    const u = Math.hypot(dx, dy) || 1
    const [nx, ny] = ters ? [(-dy / u) * 2.4, (dx / u) * 2.4 / 0.75] : [0, 0]
    // Kutunun kenarından başlar ve biter
    const kes = (p: OkDugumu, s: number) => {
      const k = Math.min(Math.abs(13 / (dx || 0.01)), Math.abs(7.2 / (dy || 0.01)))
      return [p.x + dx * Math.min(k, 0.42) * s + nx, p.y + ((dy * Math.min(k, 0.42)) / 0.75) * s + ny]
    }
    const [x1, y1] = kes(a, 1)
    const [x2, y2] = kes(b, -1)
    return <line key={o.join('>')} x1={x1} y1={y1} x2={x2} y2={y2} stroke={yeni ? '#1d4ed8' : '#475569'} strokeWidth={yeni ? 3.5 : 2.5} vectorEffect="non-scaling-stroke" markerEnd={`url(#${im}-${yeni ? 'y' : 'h'})`} />
  }
  return (
    <section className="mt-4" aria-label={baslik}>
      <p className="font-semibold">{baslik}</p>
      <div className={cn('relative mt-2 w-full overflow-hidden rounded-lg border-2 bg-white', oran, tamam ? 'border-emerald-600' : 'border-slate-300')}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            {([['y', '#1d4ed8'], ['h', '#475569']] as const).map(([k, r]) => (
              <marker key={k} id={`${im}-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill={r} /></marker>
            ))}
          </defs>
          {hazir.map((o) => ciz(o, false))}
          {oklar.map((o) => ciz(o, true))}
        </svg>
        {dugumler.map((d) => (
          <button
            key={d.id}
            type="button"
            disabled={tamam}
            aria-pressed={kaynak === d.id}
            onClick={() => bas(d.id)}
            style={{ left: `${d.x}%`, top: `${d.y}%`, ...(d.renk && kaynak !== d.id ? { borderColor: d.renk } : {}) }}
            className="absolute flex min-h-11 max-w-[31%] min-w-[20%] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border-2 border-slate-500 bg-white px-1.5 py-1 text-center text-[0.8125rem] leading-tight font-semibold hover:bg-primary-soft disabled:cursor-default aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white sm:px-2.5 sm:text-sm"
          >
            {d.ad}
          </button>
        ))}
      </div>
      <p className="mt-1.5 min-h-6 text-sm text-slate-700" aria-live="polite">
        {tamam ? '' : kaynak ? `Ok "${bul(kaynak).ad}" kutusundan çıkıyor. Şimdi vardığı kutuya bas.` : 'Önce okun başladığı kutuya bas.'}
      </p>
      {oklar.length > 0 && <ul className="sr-only" aria-label="Kurulan oklar">{oklar.map((o) => <li key={o.join('>')}>{bul(o[0]).ad} → {bul(o[1]).ad}</li>)}</ul>}
      <div aria-live="polite">{hata && <Uyari b={hata} />}</div>
    </section>
  )
}
