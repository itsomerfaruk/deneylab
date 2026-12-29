import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, ZoomIn } from 'lucide-react'
import type * as THREE from 'three'
import { Gosterge, KaliteSecimi, SahneDugmesi } from '@/bilesenler/sahne'
import { adlariYaz } from '@/sahne3b/adlar'
import { ilkKalite, webglVar, type Kalite } from '@/sahne3b/cihaz'
import type { Yansit } from '@/sahne3b/SahneTuvali'
import type { SahneProps } from '@/sablon/tipler'
import { akimYaz, gerilimYaz } from './bicim'
import { NOT } from './icerik'
import { useLab } from './lab'
import { Sema, tarif } from './Sema'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))

const FotonSimgesi = () => (
  <svg viewBox="0 0 44 16" className="h-3.5 w-9 shrink-0" aria-hidden>
    <path d="M2 8c3-9 6-9 9 0s6 9 9 0 6-9 9 0h4" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M42 8l-9-5v10z" fill="#0f172a" />
  </svg>
)
const ElektronSimgesi = () => (
  <svg viewBox="0 0 18 18" className="size-4 shrink-0" aria-hidden>
    <circle cx="9" cy="9" r="7.8" fill="#ffd84a" stroke="#0f172a" strokeWidth="1.4" />
    <path d="M5 9h8" stroke="#0f172a" strokeWidth="2.2" />
  </svg>
)

/** "1 saat beklet" sürerken: yelkovanı bir tur dönen saat */
const Bekleme = ({ oran }: { oran: number }) => (
  <div className="pointer-events-none absolute inset-x-2 top-2 flex justify-center">
    <p role="status" className="flex items-center gap-2.5 rounded-lg bg-slate-950/90 px-3.5 py-2 font-semibold text-white">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <circle cx="16" cy="16" r="14" fill="#fff" />
        {[0, 90, 180, 270].map((a) => <path key={a} d="M16 4v3" stroke="#0f172a" strokeWidth="2" transform={`rotate(${a} 16 16)`} />)}
        <path d="M16 17V6" stroke="#c4192b" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${oran * 360} 16 16)`} />
      </svg>
      1 saat geçiyor
    </p>
  </div>
)

/** 3B düzenek, model uyarısı, göstergeler ve görüntü düğmeleri */
export function LabSahne(_: SahneProps) {
  const { b, yap, uyandir, cizimYok } = useLab()
  const [hazir, setHazir] = useState<null | boolean>(null)
  const [kalite, setKalite] = useState<Kalite>(2)
  const [otomatik, setOtomatik] = useState(true)
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  const adlar = useRef<HTMLDivElement>(null)
  const tazele = useCallback((f: Yansit, l: Record<string, THREE.Vector3>) => {
    if (adlar.current) adlariYaz(adlar.current, f, l)
  }, [])
  useEffect(() => {
    const v = webglVar()
    cizimYok.current = !v
    setKalite(ilkKalite())
    setHazir(v)
  }, [cizimYok])

  return (
    <div>
      <div className="relative h-[34svh] min-h-64 overflow-hidden bg-[#2a56bd] select-none sm:h-[44svh] lg:h-[min(56vh,40rem)] lg:rounded-xl">
        {hazir === false && (
          <div className="flex h-full flex-col bg-white">
            <p className="bg-primary-soft px-4 py-2 text-center text-sm text-blue-950 sm:text-base">
              Bu cihazın tarayıcısı 3B görüntüyü açamıyor. Deneyi şema, düğmeler ve tabloyla yine yapabilirsin.
            </p>
            <Sema b={b} className="min-h-0 w-full grow p-2" />
          </div>
        )}
        {hazir && (
          <Suspense fallback={<p className="grid h-full place-items-center text-lg text-white">Laboratuvar hazırlanıyor…</p>}>
            <Sahne3B benzetim={b} kalite={kalite} kaliteDus={kaliteDus} sabit={!otomatik} uyandir={uyandir} kare={tazele} etiket={`Laboratuvar masası. ${tarif(b)}`} />
            <div ref={adlar} aria-hidden className="pointer-events-none absolute inset-0" />
          </Suspense>
        )}
        {b.bekleme !== null && <Bekleme oran={b.bekleme} />}
      </div>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-sm text-slate-700 max-lg:px-4 sm:max-lg:px-8">
        <span className="inline-flex items-center gap-1.5 font-semibold"><FotonSimgesi /> foton</span>
        <span className="inline-flex items-center gap-1.5 font-semibold"><ElektronSimgesi /> elektron</span>
        <span>{NOT.model}.</span>
      </p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2 max-lg:px-4 max-sm:justify-between sm:max-lg:px-8">
        <dl className="flex flex-wrap gap-2">
          <Gosterge ad="Akım">{akimYaz(b.akim)}</Gosterge>
          <Gosterge ad="Gerilim">{gerilimYaz(b.gerilim)}</Gosterge>
        </dl>
        {hazir && (
          <div className="flex gap-1.5 sm:ml-auto sm:gap-2">
            <SahneDugmesi className="max-sm:gap-1 max-sm:px-2" ad={<span>Yakın<span className="max-sm:hidden">dan bak</span></span>} basili={b.yakin} tikla={() => yap((x) => (x.yakin = !x.yakin))}><ZoomIn aria-hidden /></SahneDugmesi>
            <SahneDugmesi className="max-sm:gap-1 max-sm:px-2" ad={b.oynuyor ? 'Durdur' : 'Oynat'} basili={false} tikla={() => yap((x) => x.oynat(!x.oynuyor))}>{b.oynuyor ? <Pause aria-hidden /> : <Play aria-hidden />}</SahneDugmesi>
          </div>
        )}
      </div>
      {hazir && (
        <figure className="mt-2 hidden rounded-xl border lg:block">
          <Sema b={b} className="h-[min(24vh,15rem)] w-full p-2" />
          <figcaption className="px-3 pb-2 text-sm text-slate-700">Şema. {NOT.model}.</figcaption>
        </figure>
      )}
      {hazir && <KaliteSecimi kalite={kalite} otomatik={otomatik} sec={(k, o) => { setOtomatik(o); setKalite(k) }} />}
    </div>
  )
}
