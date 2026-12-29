import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Bulunamadi } from './Bulunamadi'
import { ADIMLAR } from '@/bilesenler/adimlar'
import { DERS_STILI } from '@/bilesenler/dersler'
import { DurumRozeti } from '@/bilesenler/DurumRozeti'
import { DusunceSorusu } from '@/bilesenler/DusunceSorusu'
import { Breadcrumb } from '@/bilesenler/ui/breadcrumb'
import { Button } from '@/bilesenler/ui/button'
import pilot from '@/gorseller/yuzer-mi-kare.webp'
import { cn } from '@/kutuphane/cn'
import { useBaslik } from '@/kutuphane/baslik'
import { moduller } from '@/moduller'
import { SimulasyonSablonu } from '@/sablon/SimulasyonSablonu'
import type { Modul } from '@/sablon/tipler'
import {
  DERS_ADI,
  bul,
  dersMi,
  haftalar,
  kazanimlar,
  listele,
  sinifMi,
  yayinda,
  yol,
  type Simulasyon,
  type Sinif,
} from '@/veri/simulasyonlar'

export function SimulasyonSayfasi() {
  const p = useParams()
  const sinif = sinifMi(p.sinif)
  const ders = dersMi(p.ders)
  const s = sinif && ders && bul(sinif, ders, p.id)
  return s ? <Icerik key={s.id} s={s} sinif={sinif} /> : <Bulunamadi />
}

function Icerik({ s, sinif }: { s: Simulasyon; sinif: Sinif }) {
  const { bant, Simge } = DERS_STILI[s.ders]
  const yukle = yayinda(s) ? moduller[s.id] : undefined
  useBaslik(`${s.ad} (${sinif}. sınıf ${DERS_ADI[s.ders]})`, `${s.ad}: ${s.ogrenciNeYapar}.`)
  return (
    <>
      <div className={cn('koyu-zemin text-white', bant)}>
        <div className="kap pt-4 pb-8">
          <Breadcrumb
            ogeler={[
              { ad: 'Ana sayfa', yol: '/' },
              { ad: `${sinif}. sınıf`, yol: `/sinif/${sinif}` },
              { ad: DERS_ADI[s.ders], yol: `/sinif/${sinif}/${s.ders}` },
              { ad: s.ad },
            ]}
          />
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <h1 tabIndex={-1} className="flex items-center gap-4 text-4xl sm:text-5xl">
              <Simge className="size-9 shrink-0 sm:size-11" aria-hidden />
              {s.ad}
            </h1>
            <DurumRozeti s={s} className="text-base" />
          </div>
        </div>
      </div>
      <div className="kap py-10 sm:py-12">
        {yukle ? <HazirModul yukle={yukle} /> : <Tanitim s={s} sinif={sinif} />}
        <OgretmenBilgisi s={s} sinif={sinif} />
      </div>
    </>
  )
}

function HazirModul({ yukle }: { yukle: () => Promise<Modul> }) {
  const [modul, setModul] = useState<Modul | null>(null)
  const [hata, setHata] = useState(false)
  useEffect(() => {
    let gecerli = true
    yukle().then(
      (m) => gecerli && setModul(m),
      () => gecerli && setHata(true),
    )
    return () => {
      gecerli = false
    }
  }, [yukle])
  if (hata) return <p className="text-xl">Simülasyon yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.</p>
  return modul ? <SimulasyonSablonu modul={modul} /> : <p className="min-h-96 text-xl">Simülasyon yükleniyor…</p>
}

/** Hazır olmayan simülasyonun sayfası: boş kalmaz, sonucu söylemeden konuya hazırlar. */
function Tanitim({ s, sinif }: { s: Simulasyon; sinif: Sinif }) {
  const diger = listele(sinif, s.ders).filter((x) => x.id !== s.id)
  const pilotMu = s.id === 'F5'
  return (
    <>
      <p className="max-w-3xl text-lg text-slate-700">
        Bu simülasyon henüz hazır değil. Açılana kadar üzerinde düşünmen için sorusunu şimdiden bırakıyoruz.
      </p>
      {/* Yalnızca deneme bağlantısında: proje ekibi 3B sahneyi buradan açar */}
      {pilotMu && import.meta.env.MODE === 'deneme' && (
        <Button asChild className="mt-5">
          <Link to="/f5-sahne">3B sahne önizlemesini aç</Link>
        </Button>
      )}
      <div className={cn('mt-8 grid items-start gap-10', pilotMu && 'lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16')}>
        <div>
          <DusunceSorusu s={s} className="rounded-2xl bg-primary-soft p-6 sm:p-8" />
          <h2 className="mt-12 text-2xl">Bu simülasyonda öğrenci ne yapacak?</h2>
          <p className="mt-3 max-w-2xl text-lg">{s.ogrenciNeYapar}.</p>
        </div>
        {pilotMu && (
          <figure>
            <img
              src={pilot}
              width={1100}
              height={1100}
              alt="Su dolu cam kabın üzerinde iplerle asılı büyük bir tahta blok ve küçük bir çelik bilye"
              className="w-full rounded-2xl"
            />
            <figcaption className="mt-3 text-slate-700">Tanıtım görseli; simülasyonun kendisi değildir.</figcaption>
          </figure>
        )}
      </div>

      <h2 className="mt-14 text-2xl">Beş adımda ilerleyecek</h2>
      <ol className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
        {ADIMLAR.map((a, i) => (
          <li key={a.kisa} className="border-t-4 border-slate-300 pt-3">
            <p className="font-display text-lg font-semibold">
              {i + 1}. {a.ad}
            </p>
            <p className="mt-1 text-slate-700">{a.anlatim}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12 flex flex-wrap items-center gap-3">
        <Button asChild>
          <Link to={`/sinif/${sinif}/${s.ders}`}>
            <ArrowLeft aria-hidden /> {sinif}. sınıf {DERS_ADI[s.ders]} listesine dön
          </Link>
        </Button>
        {diger[0] && (
          <Button asChild variant="outline">
            <Link to={yol(diger[0], sinif)}>Başka bir soru: {diger[0].ad}</Link>
          </Button>
        )}
      </div>
    </>
  )
}

function OgretmenBilgisi({ s, sinif }: { s: Simulasyon; sinif: Sinif }) {
  return (
    <section className="mt-14 border-t pt-8">
      <h2 className="text-xl">Öğretmenler için</h2>
      <dl className="mt-4 grid gap-x-10 gap-y-4 sm:grid-cols-[auto_auto_1fr]">
        <div>
          <dt className="text-muted-foreground">Kazanım kodları</dt>
          <dd className="font-semibold">{kazanimlar(s, sinif).join(', ')}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Yıllık planda hafta</dt>
          <dd className="font-semibold">{haftalar(s, sinif)}</dd>
        </div>
        {sinif === 12 && s.yeniProgramKarsiligi && (
          <div>
            <dt className="text-muted-foreground">Yeni programdaki karşılığı</dt>
            <dd className="font-semibold">{s.yeniProgramKarsiligi === 'yok' ? 'Karşılığı yok' : s.yeniProgramKarsiligi}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}
