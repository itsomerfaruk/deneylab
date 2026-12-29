import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, BatteryWarning, CircleCheck, CircuitBoard, Settings2, TriangleAlert, ZoomIn } from 'lucide-react'
import { cn } from '@/kutuphane/cn'
import type { SahneProps } from '@/sablon/tipler'
import { useAdlar } from './Adlar'
import { DevreSemasi, tarif } from './DevreSemasi'
import { NOT, sayi } from './icerik'
import { useLab } from './lab'
import type { Isin, Kalite, Yansit } from './sahne/Sahne3B'
import { useTutamaklar } from './tutamaklar'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))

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

const Gosterge = ({ ad, children }: { ad: string; children: ReactNode }) => (
  <div className="rounded-lg bg-muted px-2.5 py-1 sm:px-3">
    <dt className="text-xs text-slate-700 sm:text-sm">{ad}</dt>
    <dd className="font-display text-lg leading-tight font-semibold whitespace-nowrap tabular-nums sm:text-xl">{children}</dd>
  </div>
)
const Ac = ({ basili, tikla, ad, className, children }: { basili: boolean; tikla: () => void; ad: ReactNode; className?: string; children: ReactNode }) => (
  <button
    type="button"
    aria-pressed={basili}
    onClick={tikla}
    className={cn('inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-white px-2.5 text-sm font-semibold hover:border-primary hover:bg-primary-soft aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white sm:px-3.5 sm:text-base [&_svg]:size-5', className)}
  >
    {children} {ad}
  </button>
)

/** 3B sahne, göstergeler, devre şeması ve parmakla/fareyle taşınan parçalar */
export function LabSahne({ aktif, secimler }: SahneProps) {
  const lab = useLab()
  const { b, uyandir, cizimYok, yap, uyari } = lab
  const [hazir, setHazir] = useState<null | boolean>(null)
  const [kalite, setKalite] = useState<Kalite>(2)
  const [otomatik, setOtomatik] = useState(true)
  const [semaAcik, setSemaAcik] = useState(false)
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  const kutu = useRef<HTMLDivElement>(null)
  const { adlar, tazele: adTazele } = useAdlar(b)
  const { katman, tazele: tutTazele } = useTutamaklar(kutu, aktif, lab, aktif === 'g4' && !secimler.g4)
  const kare = useCallback((y: Yansit, i: Isin) => {
    adTazele(y)
    tutTazele(y, i)
  }, [adTazele, tutTazele])

  useEffect(() => {
    const v = webglVar()
    cizimYok.current = !v
    setKalite(ilkKalite())
    setHazir(v)
  }, [cizimYok])

  // Alttaki yazı devrenin üstünü örtmesin
  const yazili = !!uyari || b.bitti
  useEffect(() => yap((x) => (x.altBosluk = yazili ? 50 : 0)), [yazili, yap])

  const k = b.kurulum
  const pilli = k.uretec.tur === 'pil'
  const basamak = pilli ? 3 : 2
  const bagli = (alet: 'amper' | 'volt') => k[alet] !== 'yok' && k.yuvalar.some(Boolean)
  return (
    <div>
      <div ref={kutu} className="relative h-[34svh] min-h-64 overflow-hidden bg-[#2a56bd] select-none sm:h-[44svh] lg:h-[min(56vh,40rem)] lg:rounded-xl">
        {hazir === false && (
          <div className="flex h-full flex-col bg-white">
            <p className="bg-primary-soft px-4 py-2 text-center text-sm text-blue-950 sm:text-base">
              Bu cihazın tarayıcısı 3B görüntüyü açamıyor. Deneyi şema, düğmeler ve tabloyla yine yapabilirsin.
            </p>
            <DevreSemasi k={k} className="min-h-0 w-full grow p-2" />
          </div>
        )}
        {hazir && (
          <Suspense fallback={<p className="grid h-full place-items-center text-lg text-white">Laboratuvar hazırlanıyor…</p>}>
            <Sahne3B benzetim={b} kalite={kalite} kaliteDus={kaliteDus} sabit={!otomatik} uyandir={uyandir} kare={kare} etiket={`Laboratuvar masası. ${tarif(k)}`} />
            {adlar}
            {katman}
            {semaAcik && (
              <div className="absolute inset-0 bg-white p-2 lg:hidden">
                <DevreSemasi k={k} className="size-full" />
              </div>
            )}
          </Suspense>
        )}
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center">
          {uyari && (
            <p className={cn('flex items-center gap-2 rounded-lg px-3.5 py-2 font-semibold text-white', uyari.iyi ? 'bg-emerald-800' : 'bg-slate-950/90')}>
              {uyari.iyi ? <CircleCheck className="size-5 shrink-0" aria-hidden /> : <TriangleAlert className="size-5 shrink-0 text-amber-300" aria-hidden />}
              {uyari.b.baslik}
            </p>
          )}
          {!uyari && b.bitti && (
            <p className="flex items-center gap-2 rounded-lg bg-slate-950/90 px-3.5 py-2 font-semibold text-white">
              <BatteryWarning className="size-5 shrink-0 text-amber-300" aria-hidden /> Pil bitti: {sayi(b.saat, 0)} saat
            </p>
          )}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 max-lg:px-4 max-sm:justify-between sm:max-lg:px-8">
        <dl className="flex gap-2">
          <Gosterge ad="Ampermetre">{bagli('amper') ? `${sayi(b.ampermetre, basamak)} A` : 'bağlı değil'}</Gosterge>
          <Gosterge ad="Voltmetre">{bagli('volt') ? `${sayi(b.voltmetre, 2)} V` : 'bağlı değil'}</Gosterge>
          {pilli && <Gosterge ad="Geçen süre">{sayi(b.saat, 1)} saat</Gosterge>}
        </dl>
        {hazir && (
          <div className="flex gap-1.5 sm:ml-auto sm:gap-2">
            <Ac ad="Şema" className="lg:hidden" basili={semaAcik} tikla={() => setSemaAcik((x) => !x)}><CircuitBoard aria-hidden /></Ac>
            <Ac ad={<span>Yakın<span className="max-sm:hidden">dan bak</span></span>} basili={b.yakin} tikla={() => yap((x) => (x.yakin = !x.yakin))}><ZoomIn aria-hidden /></Ac>
            <Ac ad={<span>Akım<span className="max-sm:hidden"> okları</span></span>} basili={b.oklar} tikla={() => yap((x) => (x.oklar = !x.oklar))}><ArrowRight aria-hidden /></Ac>
          </div>
        )}
      </div>
      {hazir && b.oklar && <p className="mt-1.5 text-sm text-slate-700 max-lg:px-4 sm:max-lg:px-8">Oklar akımın yönünü, kalınlıkları akımın büyüklüğünü gösterir. {NOT.model}.</p>}
      {hazir && (
        <div className="mt-2 hidden rounded-xl border lg:block">
          <DevreSemasi k={k} className="h-[min(20vh,13rem)] w-full p-2" />
        </div>
      )}
      <details className="mt-1 hidden text-slate-700 lg:block">
        <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-1 text-sm font-semibold">
          <Settings2 className="size-4" aria-hidden /> Görüntü kalitesi: {otomatik ? 'otomatik' : ['düşük', 'orta', 'yüksek'][kalite]}
        </summary>
        <div className="flex flex-wrap gap-2 pb-2" role="group" aria-label="Görüntü kalitesi">
          {(['Otomatik', 'Düşük', 'Orta', 'Yüksek'] as const).map((ad, i) => (
            <Ac
              key={ad}
              ad={ad}
              basili={i === 0 ? otomatik : !otomatik && kalite === i - 1}
              tikla={() => {
                setOtomatik(i === 0)
                setKalite(i === 0 ? ilkKalite() : ((i - 1) as Kalite))
              }}
            >
              {null}
            </Ac>
          ))}
        </div>
      </details>
    </div>
  )
}
