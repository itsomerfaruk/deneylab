import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ClipboardList, Presentation, ShieldCheck, UserRoundX } from 'lucide-react'
import { ADIMLAR } from '@/bilesenler/adimlar'
import { DEPO } from '@/bilesenler/AltBilgi'
import { DersKarti } from '@/bilesenler/DersKarti'
import { DERS_STILI } from '@/bilesenler/dersler'
import { DurumRozeti } from '@/bilesenler/DurumRozeti'
import { DusunceSorusu } from '@/bilesenler/DusunceSorusu'
import { Button } from '@/bilesenler/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/bilesenler/ui/tabs'
import pilotGenis from '@/gorseller/yuzer-mi-genis.webp'
import pilotKare from '@/gorseller/yuzer-mi-kare.webp'
import { cn } from '@/kutuphane/cn'
import { useBaslik } from '@/kutuphane/baslik'
import { DERSLER, DERS_ADI, SINIFLAR, ilkSurum, siradaki, simulasyonlar, sinifMi, vitrin, yayinda, yol } from '@/veri/simulasyonlar'

export function Karsilama() {
  useBaslik(
    'DeneyLab: lise fen simülasyonları',
    'Lise öğrencileri için ücretsiz Fizik, Kimya ve Biyoloji simülasyonları. Önce tahmin et, sonra dene, nedenini keşfet.',
  )
  return (
    <>
      <Giris />
      <SinifSecimi />
      <NasilCalisir />
      <IlkSimulasyonlar />
      <Ozellikler />
      <Hakkinda />
    </>
  )
}

function Giris() {
  return (
    <section
      className="relative"
      // Yükseklik, görselin üstünden en çok beşte biri kırpılacak biçimde seçilir (görselin eni boyunun 100/55 katı)
      style={{ '--giris': 'max(38rem, 44vw, min(44rem, 100svh - 9rem))' } as CSSProperties}
    >
      <div className="koyu-zemin kareli relative overflow-hidden text-white lg:h-(--giris)">
        <picture className="hidden lg:block">
          <img
            src={pilotGenis}
            width={2400}
            height={1320}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-right-bottom"
          />
        </picture>
        <div className="kap relative flex flex-col justify-center pt-12 pb-10 lg:h-full lg:pt-8 lg:pb-[calc(max(55vw,var(--giris))*0.215+2.75rem)]">
          <div className="lg:w-[44%]">
            <h1 tabIndex={-1} className="text-[2.75rem] leading-[1.04] sm:text-6xl lg:text-5xl xl:text-[4rem]">
              Tahmin et, dene, nedenini keşfet
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed sm:text-xl">
              Lise Fizik, Kimya ve Biyoloji için ücretsiz simülasyonlar. Önce ne olacağını söylersin, sonra deneyip kendin
              görürsün.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="beyaz">
                <Link to="/#siniflar">
                  Sınıfını seç <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="cizgi">
                <Link to="/#nasil-calisir">Nasıl çalışır?</Link>
              </Button>
            </div>
          </div>
        </div>
        <img
          src={pilotKare}
          width={1100}
          height={1100}
          alt=""
          className="aspect-square w-full object-cover sm:aspect-[5/4] sm:object-[50%_85%] lg:hidden"
          style={{ maskImage: 'linear-gradient(transparent, #000 14%)' }}
        />
      </div>
      {vitrin && (
        <div className="kap relative z-10 -mt-7 sm:-mt-12 lg:-mt-20">
          <DusunceSorusu
            s={vitrin}
            className="rounded-2xl bg-white p-6 text-foreground shadow-[0_18px_50px_-18px_rgb(15_23_42/0.45)] sm:p-8 lg:min-h-56"
            yan={
              <div className="flex flex-col items-start gap-2 border-t pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
                <DurumRozeti s={vitrin} />
                <p className="font-display text-xl font-semibold">{vitrin.ad}</p>
                {yayinda(vitrin) ? (
                  <>
                    <p className="text-slate-700">{vitrin.siniflar.join(' ve ')}. sınıf {DERS_ADI[vitrin.ders]}. Önce tahmin et, sonra laboratuvarda dene.</p>
                    <DeneDugmesi yol={yol(vitrin)} />
                  </>
                ) : (
                  <PilotBaglantisi ad="Simülasyonun sayfası" yol={yol(vitrin)} />
                )}
              </div>
            }
            ek={yayinda(vitrin) ? <DeneDugmesi yol={yol(vitrin)} /> : <PilotBaglantisi ad={`Simülasyon: ${vitrin.ad}`} yol={yol(vitrin)} kucuk />}
          />
        </div>
      )}
    </section>
  )
}

function DeneDugmesi({ yol }: { yol: string }) {
  return (
    <Button asChild className="mt-3">
      <Link to={yol}>
        Simülasyonu aç <ArrowRight aria-hidden />
      </Link>
    </Button>
  )
}

function PilotBaglantisi({ ad, yol, kucuk }: { ad: string; yol: string; kucuk?: boolean }) {
  return (
    <Link
      to={yol}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline',
        kucuk ? 'mt-1 underline' : 'font-display text-xl text-primary',
      )}
    >
      {ad} <ArrowRight className="size-5" aria-hidden />
    </Link>
  )
}

const SON_SINIF = 'deneylab:son-sinif'

function SinifSecimi() {
  const [sinif, setSinif] = useState('9')
  useEffect(() => {
    try {
      const son = localStorage.getItem(SON_SINIF)
      if (son && sinifMi(son)) setSinif(son)
    } catch {
      // Saklama kapalıysa 9. sınıfla açılır
    }
  }, [])
  const sec = (s: string) => {
    setSinif(s)
    try {
      localStorage.setItem(SON_SINIF, s)
    } catch {
      // Hatırlanmaması kullanımı engellemez
    }
  }
  return (
    <section id="siniflar" tabIndex={-1} className="kap pt-20 pb-20 lg:pt-24">
      <h2 className="text-4xl sm:text-5xl">Sınıfını seç</h2>
      <p className="mt-4 max-w-2xl text-lg text-slate-700">
        Konular MEB kazanımlarına göre seçildi. Bir derse dokun, o sınıfın simülasyon listesini gör.
      </p>
      <Tabs value={sinif} onValueChange={sec} className="mt-8">
        <TabsList aria-label="Sınıflar" className="yalniz-js max-w-2xl">
          {SINIFLAR.map((s) => (
            <TabsTrigger key={s} value={String(s)}>
              {s}
              <span className="max-sm:sr-only">. sınıf</span>
            </TabsTrigger>
          ))}
        </TabsList>
        {SINIFLAR.map((s) => (
          <TabsContent
            key={s}
            value={String(s)}
            forceMount
            className="sekme-paneli mt-6 grid gap-6 data-[state=inactive]:hidden md:grid-cols-2 lg:grid-cols-3"
          >
            {DERSLER.map((d) => (
              <DersKarti key={d} sinif={s} ders={d} />
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}

function NasilCalisir() {
  return (
    <section id="nasil-calisir" tabIndex={-1} className="koyu-zemin bg-gece text-white">
      <div className="kap py-20 lg:py-24">
        <h2 className="text-4xl sm:text-5xl">Nasıl çalışır?</h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-200">
          Her simülasyon aynı beş adımı izler. Konu anlatımı sona kalır, çünkü önce kendi gözlemin gelir.
        </p>
        <ol className="mt-12 grid gap-y-2 lg:grid-cols-5 lg:gap-x-8">
          {ADIMLAR.map((a, i) => (
            <li key={a.kisa} className="relative flex gap-5 pb-8 last:pb-0 lg:block lg:pb-0">
              {i < ADIMLAR.length - 1 && (
                <span
                  className="absolute top-14 bottom-0 left-7 w-0.5 bg-accent/60 lg:top-7 lg:right-[-2rem] lg:bottom-auto lg:left-14 lg:h-0.5 lg:w-auto"
                  aria-hidden
                />
              )}
              <span className="relative grid size-14 shrink-0 place-items-center rounded-full border-2 border-accent bg-gece">
                <a.Simge className="size-7 text-accent" aria-hidden />
              </span>
              <div>
                <h3 className="pt-3 text-2xl lg:mt-4 lg:pt-0">
                  {i + 1}. {a.ad}
                </h3>
                <p className="mt-2 text-lg text-slate-200">{a.anlatim}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function IlkSimulasyonlar() {
  return (
    <section id="ilk-simulasyonlar" tabIndex={-1} className="kap py-20 lg:py-24">
      <h2 className="text-4xl sm:text-5xl">İlk 15 simülasyon</h2>
      <p className="mt-4 max-w-2xl text-lg text-slate-700">
        Toplam {simulasyonlar.length} simülasyon planlandı. Her dersten önce bu beşi yapılıyor; hazır oldukça burada açılıyor.
      </p>
      <div className="mt-10 grid gap-x-10 gap-y-12 lg:grid-cols-3">
        {DERSLER.map((d) => {
          const { Simge, metin, cizgi } = DERS_STILI[d]
          return (
            <div key={d}>
              <h3 className={cn('flex items-center gap-2.5 border-b-2 pb-3 text-2xl', cizgi)}>
                <Simge className={cn('size-6', metin)} aria-hidden /> {DERS_ADI[d]}
              </h3>
              <ol>
                {ilkSurum(d).map((s) => (
                  <li key={s.id} className="border-b">
                    <Link to={yol(s)} className="group flex min-h-18 items-center justify-between gap-4 py-3 hover:bg-muted">
                      <span>
                        <span className="block font-display text-lg font-semibold group-hover:text-primary">{s.ad}</span>
                        <span className="text-slate-700">{s.siniflar.join(' ve ')}. sınıf</span>
                      </span>
                      <DurumRozeti s={s} />
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </div>
    </section>
  )
}

const OZELLIKLER = [
  { Simge: Presentation, ad: 'Telefonda da akıllı tahtada da', metin: 'Yazılar ve düğmeler büyük ekranda kendiliğinden büyür. Dokunarak da klavyeyle de kullanılır.' },
  { Simge: UserRoundX, ad: 'Üyelik yok, ücret yok', metin: 'Ad, e-posta veya okul bilgisi sorulmaz. Seçimlerin yalnızca kendi cihazında kalır.' },
  { Simge: ClipboardList, ad: 'MEB kazanımlarına göre', metin: 'Her simülasyonun sayfasında hangi kazanım için hazırlandığı ve yıllık plandaki haftası yazar.' },
  { Simge: ShieldCheck, ad: 'Önce öğretmen kontrolü', metin: 'Bir simülasyon, branş öğretmeni bilimsel doğruluğunu onaylamadan açılmaz.' },
]

function Ozellikler() {
  return (
    <section aria-labelledby="ozellikler" className="bg-primary-soft">
      <div className="kap py-20 lg:py-24">
        <h2 id="ozellikler" className="text-4xl sm:text-5xl">
          Evde de sınıfta da
        </h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OZELLIKLER.map((o) => (
            <li key={o.ad} className="rounded-2xl bg-white p-6">
              <o.Simge className="size-9 text-primary" strokeWidth={1.75} aria-hidden />
              <h3 className="mt-5 text-xl">{o.ad}</h3>
              <p className="mt-2 text-slate-700">{o.metin}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Hakkinda() {
  const acik = simulasyonlar.filter(yayinda).length
  return (
    <section id="hakkinda" tabIndex={-1} className="kap grid gap-12 py-20 lg:grid-cols-[1.3fr_1fr] lg:gap-20 lg:py-24">
      <div>
        <h2 className="text-4xl sm:text-5xl">Hakkında</h2>
        <div className="mt-6 max-w-2xl space-y-4 text-lg text-slate-700">
          <p>
            Her okulda laboratuvar yok; bazı konular da laboratuvarda bile gözle görülmüyor. DeneyLab bu deneyleri, internete
            bağlanan her öğrencinin kendi başına yapabilmesi için hazırlanıyor.
          </p>
          <p>
            Bir bilişim teknolojileri öğretmeninin gönüllü projesidir. Ticari değildir, kaynak kodu herkese açıktır. Eksik veya
            hatalı bir şey görürsen bize bildirebilirsin.
          </p>
        </div>
        <Button asChild variant="outline" className="mt-8">
          <a href={`${DEPO}/issues`} target="_blank" rel="noreferrer">
            Hata veya öneri bildir
          </a>
        </Button>
      </div>
      <div className="self-start rounded-2xl border p-6 sm:p-8">
        <h3 className="text-2xl">Şu an neredeyiz?</h3>
        <dl className="mt-5 divide-y">
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt>Planlanan simülasyon</dt>
            <dd className="font-display text-2xl font-bold">{simulasyonlar.length}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt>Açık simülasyon</dt>
            <dd className="font-display text-2xl font-bold">{acik}</dd>
          </div>
          {siradaki && (
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 py-3">
              <dt>Sıradaki</dt>
              <dd className="font-display text-lg font-semibold">{siradaki.ad}</dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  )
}
