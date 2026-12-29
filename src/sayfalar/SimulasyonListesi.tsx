import { Link, useParams } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { Bulunamadi } from './Bulunamadi'
import { sayiMetni } from '@/bilesenler/DersKarti'
import { DERS_STILI } from '@/bilesenler/dersler'
import { DurumRozeti } from '@/bilesenler/DurumRozeti'
import { Breadcrumb } from '@/bilesenler/ui/breadcrumb'
import { cn } from '@/kutuphane/cn'
import { useBaslik } from '@/kutuphane/baslik'
import { KONULAR } from '@/veri/konular'
import {
  DERSLER,
  DERS_ADI,
  dersMi,
  haftalar,
  kazanimlar,
  listele,
  sinifMi,
  yayinda,
  yol,
  type Ders,
  type Simulasyon,
  type Sinif,
} from '@/veri/simulasyonlar'

export function SimulasyonListesi() {
  const p = useParams()
  const sinif = sinifMi(p.sinif)
  const ders = dersMi(p.ders)
  return sinif && ders ? <Icerik sinif={sinif} ders={ders} /> : <Bulunamadi />
}

function Satir({ s, sinif }: { s: Simulasyon; sinif: Sinif }) {
  return (
    <li className="group relative grid gap-x-8 gap-y-3 border-b px-2 py-6 transition-colors focus-within:bg-muted hover:bg-muted sm:px-4 md:grid-cols-[minmax(0,1fr)_15rem]">
      <div>
        <h3 className="text-2xl">
          <Link to={yol(s, sinif)} className="after:absolute after:inset-0 group-hover:text-primary">
            {s.ad}
          </Link>
        </h3>
        <p className="mt-2 max-w-2xl text-slate-700">{s.ogrenciNeYapar}.</p>
        <p className="mt-3 text-sm text-muted-foreground">
          Kazanım: {kazanimlar(s, sinif).join(', ')}
          <span className="mx-2" aria-hidden>
            |
          </span>
          Yıllık planda hafta: {haftalar(s, sinif)}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 md:justify-end">
        <DurumRozeti s={s} />
        <ChevronRight className="size-6 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
      </div>
    </li>
  )
}

function Icerik({ sinif, ders }: { sinif: Sinif; ders: Ders }) {
  const { Simge, bant, cizgi } = DERS_STILI[ders]
  const liste = listele(sinif, ders)
  const gruplar = [
    { ad: 'Açık simülasyonlar', liste: liste.filter(yayinda) },
    { ad: 'İlk sürümde açılacaklar', liste: liste.filter((s) => !yayinda(s) && s.ilkSurumSirasi !== null) },
    { ad: 'Sonraki simülasyonlar', liste: liste.filter((s) => !yayinda(s) && s.ilkSurumSirasi === null) },
  ].filter((g) => g.liste.length)
  useBaslik(
    `${sinif}. sınıf ${DERS_ADI[ders]} simülasyonları`,
    `${sinif}. sınıf ${DERS_ADI[ders]}: ${KONULAR[sinif][ders].join(', ')}. ${liste.length} simülasyonun listesi ve kazanımları.`,
  )
  return (
    <>
      <div className={cn('koyu-zemin text-white', bant)}>
        <div className="kap pt-4 pb-10 sm:pb-12">
          <Breadcrumb
            ogeler={[{ ad: 'Ana sayfa', yol: '/' }, { ad: `${sinif}. sınıf`, yol: `/sinif/${sinif}` }, { ad: DERS_ADI[ders] }]}
          />
          <h1 tabIndex={-1} className="mt-6 flex items-center gap-4 text-4xl sm:text-5xl">
            <Simge className="size-10 shrink-0 sm:size-12" aria-hidden />
            {sinif}. sınıf {DERS_ADI[ders]}
          </h1>
          <p className="mt-4 max-w-2xl text-lg">{KONULAR[sinif][ders].join(', ')}</p>
          <p className="mt-1 text-lg font-semibold">{sayiMetni(sinif, ders)}</p>
          <nav aria-label="Ders değiştir" className="mt-8 flex flex-wrap gap-2">
            {DERSLER.map((d) => {
              const S = DERS_STILI[d].Simge
              return (
                <Link
                  key={d}
                  to={`/sinif/${sinif}/${d}`}
                  aria-current={d === ders ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-2 rounded-lg px-4 font-semibold',
                    d === ders ? 'bg-white text-foreground' : 'border border-white/60 hover:bg-white/15',
                  )}
                >
                  <S className="size-5" aria-hidden />
                  {DERS_ADI[d]}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
      <div className="kap py-12">
        {gruplar.map((g) => (
          <section key={g.ad} className="mb-14 last:mb-6">
            <h2 className={cn('border-b-2 pb-3 text-xl', cizgi)}>{g.ad}</h2>
            <ul>
              {g.liste.map((s) => (
                <Satir key={s.id} s={s} sinif={sinif} />
              ))}
            </ul>
          </section>
        ))}
        <p className="max-w-3xl text-slate-700">
          Bu liste taslaktır ve branş öğretmenlerinin onayına sunulacaktır. Bir simülasyon, öğretmeni bilimsel kontrolünü
          yapmadan açılmaz.
        </p>
      </div>
    </>
  )
}
