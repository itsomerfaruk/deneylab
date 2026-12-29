import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, ZoomIn } from 'lucide-react'
import type * as THREE from 'three'
import { Gosterge, KaliteSecimi, SahneDugmesi } from '@/bilesenler/sahne'
import { adlariYaz } from '@/sahne3b/adlar'
import { ilkKalite, webglVar, type Kalite } from '@/sahne3b/cihaz'
import type { Yansit } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from './benzetim'
import { akimYaz, gerilimYaz } from './bicim'
import { METALLER } from './fizik'
import type { Tezgah } from './tezgah'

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

const tarif = (b: Benzetim) =>
  `Fotosel: ${b.gizli ? 'adı yazmayan metal' : METALLER[b.metal].ad}. Işık ${b.acik ? `açık: ${b.isikAdi}, parlaklık ${b.parlaklik}` : 'kapalı'}. Gerilim ${gerilimYaz(b.gerilim)}, akım ${akimYaz(b.akim)}.`

/** 3B düzenek, model uyarısı, göstergeler ve görüntü düğmeleri */
export function SahneKutusu({ b, yap, uyandir, cizimYok }: Tezgah) {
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
        {hazir && (
          <Suspense fallback={<p className="grid h-full place-items-center text-lg text-white">Laboratuvar hazırlanıyor…</p>}>
            <Sahne3B benzetim={b} kalite={kalite} kaliteDus={kaliteDus} sabit={!otomatik} uyandir={uyandir} kare={tazele} etiket={`Laboratuvar masası. ${tarif(b)}`} />
            <div ref={adlar} aria-hidden className="pointer-events-none absolute inset-0" />
          </Suspense>
        )}
      </div>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-sm text-slate-700 max-lg:px-4 sm:max-lg:px-8">
        <span className="inline-flex items-center gap-1.5 font-semibold"><FotonSimgesi /> foton</span>
        <span className="inline-flex items-center gap-1.5 font-semibold"><ElektronSimgesi /> elektron</span>
        <span>Bu bir modeldir; renkler ve boyutlar temsilîdir.</span>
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
      {hazir && <KaliteSecimi kalite={kalite} otomatik={otomatik} sec={(k, o) => { setOtomatik(o); setKalite(k) }} />}
    </div>
  )
}
