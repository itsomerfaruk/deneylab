import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Breadcrumb } from '@/bilesenler/ui/breadcrumb'
import { Button } from '@/bilesenler/ui/button'
import { useBaslik } from '@/kutuphane/baslik'
import { cn } from '@/kutuphane/cn'
import { Benzetim, EN_DERIN, type Duzenek } from '@/moduller/f5/benzetim'
import { BEHER_KESIT, CISIMLER, SIVILAR, boyu, type CisimId, type SiviId } from '@/moduller/f5/fizik'
import type { Kalite } from '@/moduller/f5/sahne/Sahne3B'

const Sahne3B = lazy(() => import('@/moduller/f5/sahne/Sahne3B'))

const BIRAK: CisimId[] = ['tahta', 'bilye', 'kucuk-kutu', 'buyuk-kutu', 'saydam-kutu']
const OLC: CisimId[] = ['aluminyum-100', 'aluminyum-50', 'demir-100', 'demir-50']
const sayi = (x: number, n: number) => x.toFixed(n).replace('.', ',').replace(/^-(0,?0*)$/, '$1')

function webglVar() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}
function ilkKalite(): Kalite {
  const telefon = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700
  return telefon || (navigator.hardwareConcurrency ?? 8) <= 4 ? 1 : 2
}

function Secim<T extends string>({ ad, secenekler, deger, sec }: { ad: string; secenekler: { id: T; ad: string }[]; deger: T; sec: (id: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{ad}</legend>
      <div className="flex flex-wrap gap-2">
        {secenekler.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === deger}
            onClick={() => sec(s.id)}
            className={cn('min-h-11 cursor-pointer rounded-lg border px-4 font-semibold transition-colors', s.id === deger ? 'border-primary bg-primary text-white' : 'border-input bg-white hover:bg-muted')}
          >
            {s.ad}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

const Deger = ({ ad, children }: { ad: string; children: ReactNode }) => (
  <div className="rounded-lg border bg-white px-4 py-2.5">
    <dt className="text-sm text-muted-foreground">{ad}</dt>
    <dd className="font-display text-2xl font-semibold tabular-nums">{children}</dd>
  </div>
)

/** Proje ekibi için: F5'in yalnızca 3B sahnesi. Görünüm onayından sonra beş adımlı şablona bağlanacak. */
export function F5Sahne() {
  useBaslik('F5 sahne önizlemesi', '"Yüzer mi, Batar mı?" simülasyonunun 3B sahnesi; görünüm onayı için.', true)
  const [b] = useState(() => new Benzetim('olc', 'aluminyum-100'))
  const [hazir, setHazir] = useState<null | boolean>(null)
  const [kalite, setKalite] = useState<Kalite>(2)
  const [otomatik, setOtomatik] = useState(true)
  const [derinlik, setDerinlik] = useState(-10)
  const [, ciz] = useState(0)
  const uyandir = useRef(() => {})

  useEffect(() => {
    setHazir(webglVar())
    setKalite(ilkKalite())
  }, [])
  // Yazıyla gösterilen değerler saniyede 10 kez yenilenir
  useEffect(() => {
    const t = setInterval(() => b.hareketli && ciz((n) => n + 1), 100)
    return () => clearInterval(t)
  }, [b])
  const degistir = useCallback((is: () => void) => {
    is()
    ciz((n) => n + 1)
    uyandir.current()
  }, [])
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])

  const olc = b.duzenek === 'olc'
  const duzenekSec = (d: Duzenek) =>
    degistir(() => {
      b.yeniDeneme({ duzenek: d, cisim: d === 'olc' ? 'aluminyum-100' : 'buyuk-kutu', sivi: 'su' })
      setDerinlik(-10)
    })
  const enAz = -boyu(b.bicim)
  const disarida = derinlik <= enAz
  const indir = (d: number) =>
    degistir(() => {
      setDerinlik(d)
      b.derinligeIndir(d <= enAz ? -99 : d)
    })

  return (
    <>
      <div className="koyu-zemin bg-gece text-white">
        <div className="kap pt-4 pb-6">
          <Breadcrumb ogeler={[{ ad: 'Ana sayfa', yol: '/' }, { ad: 'F5 sahne önizlemesi' }]} />
          <h1 tabIndex={-1} className="mt-4 text-3xl sm:text-4xl">Yüzer mi, Batar mı? 3B sahne</h1>
          <p className="mt-2 max-w-2xl text-lg">Görünüm onayı için hazırlanan önizlemedir. Ders akışı ve görevler henüz bağlı değil.</p>
        </div>
      </div>
      <div className="kap grid items-start gap-6 py-6 lg:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]">
        <div className="relative h-[min(76vh,140vw)] min-h-96 overflow-hidden rounded-xl bg-[#2a56bd] lg:sticky lg:top-24">
          {hazir === false && <p className="grid h-full place-items-center p-6 text-center text-lg text-white">Bu cihazın tarayıcısı 3B görüntüyü açamıyor.</p>}
          {hazir && (
            <Suspense fallback={<p className="grid h-full place-items-center text-lg text-white">Sahne yükleniyor…</p>}>
              <Sahne3B
                benzetim={b}
                kalite={kalite}
                kaliteDus={kaliteDus}
                sabit={!otomatik}
                uyandir={uyandir}
                etiket={olc ? 'Dinamometreye asılı cisim, taşma borulu cam beher ve taşan sıvıyı toplayan kabın durduğu terazi' : 'Masada dört cisim, su dolu cam beher ve dijital terazi'}
              />
            </Suspense>
          )}
        </div>
        <div className="space-y-6">
          <Secim ad="Düzenek" deger={b.duzenek} sec={duzenekSec} secenekler={[{ id: 'olc', ad: 'Ölç (Görev 3-5)' }, { id: 'birak', ad: 'Tart ve bırak (Görev 1-2)' }]} />
          <Secim ad="Cisim" deger={b.cisim} sec={(id) => degistir(() => { b.yeniDeneme({ cisim: id }); setDerinlik(-10) })} secenekler={(olc ? OLC : BIRAK).map((id) => ({ id, ad: CISIMLER[id].ad }))} />
          {olc ? (
            <>
              <Secim ad="Sıvı" deger={b.sivi} sec={(id: SiviId) => degistir(() => { b.yeniDeneme({ sivi: id }); setDerinlik(-10) })} secenekler={(Object.keys(SIVILAR) as SiviId[]).map((id) => ({ id, ad: SIVILAR[id].ad }))} />
              <div>
                <label htmlFor="derinlik" className="font-semibold">
                  Cismi indir: {disarida ? 'havada' : derinlik < 0 ? 'bir bölümü sıvıda' : `üst yüzü ${sayi(derinlik, 1)} cm derinde`}
                </label>
                <input id="derinlik" type="range" min={enAz} max={EN_DERIN} step={0.5} value={Math.max(enAz, derinlik)} onChange={(e) => indir(+e.target.value)} className="mt-2 h-11 w-full cursor-pointer accent-primary" />
              </div>
            </>
          ) : (
            <>
              {b.cisim === 'saydam-kutu' && (
                <div>
                  <label htmlFor="kutle" className="font-semibold">Kutunun kütlesi: {b.kutle} g</label>
                  <input id="kutle" type="range" min={40} max={160} step={10} value={b.kutle} onChange={(e) => degistir(() => b.yeniDeneme({ kutle: +e.target.value }))} className="mt-2 h-11 w-full cursor-pointer accent-primary" />
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => degistir(() => b.tart())}>Teraziye koy</Button>
                <Button onClick={() => degistir(() => b.birak(b.cisim === 'saydam-kutu' ? 8 : 0))}>Suya bırak</Button>
              </div>
            </>
          )}
          <dl className="grid grid-cols-2 gap-3">
            {olc && <Deger ad="Dinamometre">{sayi(b.gosterge, 2)} N</Deger>}
            <Deger ad={olc ? 'Terazi: taşan sıvı' : 'Terazi'}>{Math.round(b.terazi)} g</Deger>
            <Deger ad="Beherdeki düzey">{Math.round(b.duzey * BEHER_KESIT)} mL</Deger>
          </dl>
          <Secim
            ad="Görüntü kalitesi"
            deger={otomatik ? 'oto' : (String(kalite) as '0' | '1' | '2')}
            sec={(k) => {
              setOtomatik(k === 'oto')
              setKalite(k === 'oto' ? ilkKalite() : (+k as Kalite))
            }}
            secenekler={[{ id: 'oto', ad: 'Otomatik' }, { id: '2', ad: 'Yüksek' }, { id: '1', ad: 'Orta' }, { id: '0', ad: 'Düşük' }]}
          />
        </div>
      </div>
    </>
  )
}
