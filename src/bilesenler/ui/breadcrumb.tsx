import { Fragment } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/kutuphane/cn'

export interface Kirinti {
  ad: string
  yol?: string
}

/** Neredeyim? Ana sayfa > sınıf > ders > simülasyon. Son öge bulunulan sayfadır. */
export function Breadcrumb({ ogeler, className }: { ogeler: Kirinti[]; className?: string }) {
  return (
    <nav aria-label="Sayfa yolu" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1 text-base">
        {ogeler.map((o, i) => (
          <Fragment key={o.ad}>
            {i > 0 && <ChevronRight className="size-4 shrink-0 opacity-70" aria-hidden />}
            <li className={cn('min-w-0', i === ogeler.length - 1 && 'font-semibold')}>
              {o.yol ? (
                <Link to={o.yol} className="inline-flex min-h-11 items-center px-1 underline-offset-4 hover:underline">
                  {o.ad}
                </Link>
              ) : (
                <span aria-current="page" className="inline-flex min-h-11 items-center px-1">
                  {o.ad}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  )
}
