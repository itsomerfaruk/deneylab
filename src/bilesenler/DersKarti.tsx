import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { DERS_STILI } from './dersler'
import { DERS_GORSELI } from './gorseller'
import { cn } from '@/kutuphane/cn'
import { KONULAR } from '@/veri/konular'
import { DERS_ADI, listele, yayinda, type Ders, type Sinif } from '@/veri/simulasyonlar'

export function sayiMetni(sinif: Sinif, ders: Ders) {
  const liste = listele(sinif, ders)
  const acik = liste.filter(yayinda).length
  return acik ? `${acik} simülasyon açık, ${liste.length - acik} tanesi yakında` : `${liste.length} simülasyon, hepsi yakında`
}

/** Bir sınıfın dersi. Kartın tamamı o ders ve sınıfın simülasyon listesine gider. */
export function DersKarti({ sinif, ders, Baslik = 'h3' }: { sinif: Sinif; ders: Ders; Baslik?: 'h2' | 'h3' }) {
  const { Simge, metin } = DERS_STILI[ders]
  const adlar = listele(sinif, ders)
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors focus-within:border-primary hover:border-primary">
      <img src={DERS_GORSELI[ders]} alt="" width={960} height={600} loading="lazy" decoding="async" className="aspect-[16/10] w-full bg-slate-100 object-cover" />
      <div className="flex grow flex-col p-6">
        <Baslik className="flex items-center gap-2.5 text-2xl">
          <Simge className={cn('size-6 shrink-0', metin)} aria-hidden />
          <Link to={`/sinif/${sinif}/${ders}`} className="after:absolute after:inset-0">
            {sinif}. sınıf {DERS_ADI[ders]}
          </Link>
        </Baslik>
        <p className="mt-3 text-slate-700">{KONULAR[sinif][ders].join(', ')}</p>
        <ul className="mt-4 space-y-1.5">
          {adlar.slice(0, 3).map((s) => (
            <li key={s.id} className="flex items-center gap-2.5 font-medium">
              <span className={cn('size-1.5 shrink-0 rounded-full bg-current', metin)} aria-hidden />
              {s.ad}
            </li>
          ))}
          {adlar.length > 3 && <li className="pl-4 text-slate-700">ve {adlar.length - 3} simülasyon daha</li>}
        </ul>
        <p className="mt-auto flex items-center justify-between gap-3 pt-6 font-semibold text-primary">
          {sayiMetni(sinif, ders)}
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
        </p>
      </div>
    </article>
  )
}
