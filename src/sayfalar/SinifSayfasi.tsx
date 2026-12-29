import { Link, useParams } from 'react-router'
import { Bulunamadi } from './Bulunamadi'
import { DersKarti } from '@/bilesenler/DersKarti'
import { Breadcrumb } from '@/bilesenler/ui/breadcrumb'
import { cn } from '@/kutuphane/cn'
import { useBaslik } from '@/kutuphane/baslik'
import { DERSLER, SINIFLAR, simulasyonlar, sinifMi, type Sinif } from '@/veri/simulasyonlar'

export function SinifSayfasi() {
  const sinif = sinifMi(useParams().sinif)
  return sinif ? <Icerik sinif={sinif} /> : <Bulunamadi />
}

function Icerik({ sinif }: { sinif: Sinif }) {
  const sayi = simulasyonlar.filter((s) => s.siniflar.includes(sinif)).length
  useBaslik(`${sinif}. sınıf dersleri`, `${sinif}. sınıf Fizik, Kimya ve Biyoloji simülasyonları. MEB kazanımlarına göre hazırlanır.`)
  return (
    <>
      <div className="kareli koyu-zemin text-white">
        <div className="kap pt-4 pb-10 sm:pb-14">
          <Breadcrumb ogeler={[{ ad: 'Ana sayfa', yol: '/' }, { ad: `${sinif}. sınıf` }]} />
          <h1 tabIndex={-1} className="mt-6 text-4xl sm:text-5xl">
            {sinif}. sınıf: dersini seç
          </h1>
          <p className="mt-4 max-w-2xl text-lg">
            Bu sınıf için üç derste {sayi} simülasyon planlandı. Bir ders seç, içindeki simülasyonları gör.
          </p>
          <nav aria-label="Sınıf değiştir" className="mt-8 flex flex-wrap gap-2">
            {SINIFLAR.map((s) => (
              <Link
                key={s}
                to={`/sinif/${s}`}
                aria-current={s === sinif ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-lg px-4 font-semibold',
                  s === sinif ? 'bg-white text-blue-700' : 'border border-white/70 bg-blue-700/60 hover:bg-blue-800',
                )}
              >
                {s}. sınıf
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="kap grid gap-6 py-12 md:grid-cols-2 lg:grid-cols-3">
        {DERSLER.map((d) => (
          <DersKarti key={d} sinif={sinif} ders={d} Baslik="h2" />
        ))}
      </div>
    </>
  )
}
