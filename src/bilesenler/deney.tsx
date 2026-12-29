import { Fragment, type ReactNode } from 'react'
import { CircleCheck, TriangleAlert } from 'lucide-react'
import { cn } from '@/kutuphane/cn'
import type { Bildirim } from '@/sablon/tipler'

/** Görev panellerinin ortak parçaları */
export const Bos = () => <span className="text-slate-500" aria-label="henüz ölçülmedi">?</span>
/** Senaryodaki **kalın** sözleri kalın yazar */
export const Kalin = ({ children }: { children: string }) => <>{children.split('**').map((x, i) => (i % 2 ? <strong key={i}>{x}</strong> : <Fragment key={i}>{x}</Fragment>))}</>

export function Uyari({ b, iyi }: { b: Bildirim; iyi?: boolean }) {
  return (
    <div className={cn('mt-3 flex gap-3 rounded-lg border-2 px-3.5 py-2.5', iyi ? 'border-emerald-600 bg-emerald-50 text-emerald-950' : 'border-amber-500 bg-amber-50 text-amber-950')}>
      {iyi ? <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden /> : <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />}
      <p><strong>{b.baslik}</strong> {b.metin}</p>
    </div>
  )
}

export interface Satir {
  id: string
  ad: ReactNode
  hucreler: ReactNode[]
  vurgu?: boolean
}
/** Yer varsa tablo, dar alanda satır başına bir kart */
export function Olcumler({ baslik, basliklar, satirlar, kart = true, dar, sikisik, KartIci }: {
  baslik: string
  basliklar: ReactNode[]
  satirlar: Satir[]
  /** false: her genişlikte tablo */
  kart?: boolean
  /** Tablo biraz daha dar alana da sığar; karta daha geç geçilir */
  dar?: boolean
  /** Yazı ve boşluk küçülür; çok sütunlu tabloda kendiliğinden */
  sikisik?: boolean
  /** Kartın içi başka düzende çizilecekse */
  KartIci?: (s: { hucreler: ReactNode[] }) => ReactNode
}) {
  // Çok sütunlu tabloda yazı ve boşluk biraz küçülür; yana kaydırma gerekmez
  const sik = sikisik || basliklar.length > 6
  return (
    <div className="@container mt-4">
      <div className={cn('overflow-x-auto rounded-lg border', kart && (dar ? 'hidden @md:block' : 'hidden @lg:block'))} tabIndex={0} role="region" aria-label={baslik}>
        <table className={cn('w-full text-left tabular-nums', sik ? 'text-[0.8125rem]' : 'text-sm sm:text-[0.95rem]')}>
          <caption className="sr-only">{baslik}</caption>
          <thead className={cn('bg-muted text-xs', !sik && 'sm:text-sm')}>
            <tr>
              {basliklar.map((b, i) => (
                <th key={i} scope="col" className={cn('py-2 align-bottom font-semibold', sik ? 'px-1 first:pl-2' : 'px-1.5 first:pl-3 sm:px-2')}>{b}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {satirlar.map((s) => (
              <tr key={s.id} data-satir={s.id} className={cn(s.vurgu && 'bg-emerald-50')}>
                <th scope="row" className={cn('py-2 pr-1 font-semibold', sik ? 'pl-2' : 'pl-3')}>{s.ad}</th>
                {s.hucreler.map((h, i) => <td key={i} className={cn('py-2', sik ? 'px-1' : 'px-1.5 sm:px-2')}>{h}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {kart && (
        <ul className={cn('space-y-2.5', dar ? '@md:hidden' : '@lg:hidden')} aria-label={baslik}>
          {satirlar.map((s) => (
            <li key={s.id} data-satir={s.id} className={cn('rounded-lg border px-3.5 py-2.5', s.vurgu && 'border-emerald-600 bg-emerald-50')}>
              <p className="font-semibold">{s.ad}</p>
              {KartIci ? <KartIci hucreler={s.hucreler} /> : (
              <dl className="mt-1 text-[0.95rem] tabular-nums">
                {s.hucreler.map((h, i) => (
                  <div key={i} className="flex justify-between gap-4 py-0.5">
                    <dt className="text-slate-700">{basliklar[i + 1]}</dt>
                    <dd className="shrink-0 text-right font-semibold">{h}</dd>
                  </div>
                ))}
              </dl>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function Secim<T extends string | number>({ ad, secenekler, deger, sec }: { ad: string; secenekler: { id: T; ad: ReactNode; alt?: string; kapali?: boolean; simge?: ReactNode }[]; deger: T | null; sec: (id: T) => void }) {
  return (
    <fieldset className="mt-4">
      <legend className="mb-1.5 font-semibold">{ad}</legend>
      <div className="flex flex-wrap gap-2">
        {secenekler.map((s) => (
          <button
            key={s.id}
            type="button"
            disabled={s.kapali}
            aria-pressed={s.id === deger}
            onClick={() => sec(s.id)}
            className="min-h-11 cursor-pointer rounded-lg border border-input bg-white px-3.5 py-1.5 text-left font-semibold transition-colors hover:border-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
          >
            {s.simge ? <span className="flex items-center gap-2">{s.simge}{s.ad}</span> : s.ad}
            {s.alt && <span className="block text-sm font-normal">{s.alt}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
