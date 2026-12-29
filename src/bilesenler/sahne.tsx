import type { ReactNode } from 'react'
import { Settings2 } from 'lucide-react'
import { cn } from '@/kutuphane/cn'
import { ilkKalite, type Kalite } from '@/sahne3b/cihaz'

/** 3B sahnenin altındaki ortak göstergeler ve düğmeler */
export const Gosterge = ({ ad, children }: { ad: string; children: ReactNode }) => (
  <div className="rounded-lg bg-muted px-2.5 py-1 sm:px-3">
    <dt className="text-xs text-slate-700 sm:text-sm">{ad}</dt>
    <dd className="font-display text-lg leading-tight font-semibold whitespace-nowrap tabular-nums sm:text-xl">{children}</dd>
  </div>
)
export const SahneDugmesi = ({ basili, tikla, ad, className, children }: { basili: boolean; tikla: () => void; ad: ReactNode; className?: string; children: ReactNode }) => (
  <button
    type="button"
    aria-pressed={basili}
    onClick={tikla}
    className={cn('inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-white px-2.5 text-sm font-semibold hover:border-primary hover:bg-primary-soft aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white sm:px-3.5 sm:text-base [&_svg]:size-5', className)}
  >
    {children} {ad}
  </button>
)

/** Görüntü kalitesi: otomatik veya elle. Yalnızca geniş ekranda görünür. */
export function KaliteSecimi({ kalite, otomatik, sec }: { kalite: Kalite; otomatik: boolean; sec: (kalite: Kalite, otomatik: boolean) => void }) {
  return (
    <details className="mt-1 hidden text-slate-700 lg:block">
      <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-1 text-sm font-semibold">
        <Settings2 className="size-4" aria-hidden /> Görüntü kalitesi: {otomatik ? 'otomatik' : ['düşük', 'orta', 'yüksek'][kalite]}
      </summary>
      <div className="flex flex-wrap gap-2 pb-2" role="group" aria-label="Görüntü kalitesi">
        {(['Otomatik', 'Düşük', 'Orta', 'Yüksek'] as const).map((ad, i) => (
          <SahneDugmesi key={ad} ad={ad} basili={i === 0 ? otomatik : !otomatik && kalite === i - 1} tikla={() => sec(i === 0 ? ilkKalite() : ((i - 1) as Kalite), i === 0)}>
            {null}
          </SahneDugmesi>
        ))}
      </div>
    </details>
  )
}
