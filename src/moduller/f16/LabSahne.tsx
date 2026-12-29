import { lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Maximize2, Pause, Play, ZoomIn } from 'lucide-react'
import type * as THREE from 'three'
import { KaliteSecimi, SahneDugmesi } from '@/bilesenler/sahne'
import { adlariYaz } from '@/sahne3b/adlar'
import { ilkKalite, webglVar, type Kalite } from '@/sahne3b/cihaz'
import type { Yansit } from '@/sahne3b/SahneTuvali'
import { cn } from '@/kutuphane/cn'
import type { SahneProps } from '@/sablon/tipler'
import type { Nokta } from './benzetim'
import { modelAdi, sayi } from './bicim'
import type { IlceId, ModelId } from './fizik'
import { NOT } from './icerik'
import { useIslemler } from './islemler'
import { useLab } from './lab'
import type { Dokunma } from './sahne/Sahne3B'
import { Sema, tarif } from './Sema'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
/** Telefonda kısa, geniş ekranda tam ad; ekran okuyucu hep tamını okur */
const Ad = ({ tam, kisa }: { tam: string; kisa: string }) => (
  <><span className="max-sm:sr-only">{tam}</span><span aria-hidden className="sm:hidden">{kisa}</span></>
)

/** 3B düzenek, sahnenin üstündeki kısa yazılar ve görüntü düğmeleri */
export function LabSahne(ozellik: SahneProps) {
  const { b, yap, uyandir, cizimYok, aktif } = useLab()
  const { etiketKoy, ilceOku } = useIslemler(ozellik)
  const [hazir, setHazir] = useState<null | boolean>(null)
  const [kalite, setKalite] = useState<Kalite>(2)
  const [otomatik, setOtomatik] = useState(true)
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  const adlar = useRef<HTMLDivElement>(null)
  const dokunma = useRef<HTMLDivElement>(null)
  const olcek = useRef(10)
  const tutulan = useRef<{ id: ModelId; x: number } | null>(null)
  const kare = useCallback((f: Yansit, l: Record<string, THREE.Vector3>, d: Dokunma[]) => {
    if (adlar.current) adlariYaz(adlar.current, f, l)
    for (const n of d) {
      const e = dokunma.current?.querySelector<HTMLElement>(`[data-yer="${n.id}"]`)
      if (e) e.style.transform = `translate(${n.sol}px, ${n.ust}px) translate(-50%, -50%)`
    }
    // Rozetlerin ve çizgilerin boyu bir önceki çizimin ölçeğine göredir; ölçek değiştiyse bir kez daha çizilir
    if (d[0] && Math.abs(d[0].cm - olcek.current) > 0.02) {
      olcek.current = d[0].cm
      requestAnimationFrame(() => uyandir.current())
    }
  }, [uyandir])
  useEffect(() => {
    const v = webglVar()
    cizimYok.current = !v
    setKalite(ilkKalite())
    setHazir(v)
    // Şemada hareket değil aralık çizilir
    if (!v) yap((x) => (x.oynuyor = false))
  }, [cizimYok, yap])
  // Dokunulan yerler değişince ilk çizim beklenmeden yerlerine otursunlar
  useEffect(() => uyandir.current())

  const tabla = b.duzen === 'tabla'
  const cekilir = tabla && !b.acik && (aktif === 'g1' || (aktif === 'g3' && !!ozellik.secimler.g3))
  const s = b.sayac
  const birak = () => {
    if (tutulan.current) yap((x) => x.birak())
    tutulan.current = null
  }
  const yer = 'pointer-events-auto absolute top-0 left-0 cursor-pointer rounded-full'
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
            <Sahne3B benzetim={b} kalite={kalite} kaliteDus={kaliteDus} sabit={!otomatik} uyandir={uyandir} kare={kare} etiket={`Laboratuvar masası. ${tarif(b)}`} />
            <div ref={adlar} aria-hidden className="pointer-events-none absolute inset-0" />
            {/* Sahnede dokunma ve sürükleme; aynı işler paneldeki düğmelerle klavyeden de yapılır */}
            <div ref={dokunma} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              {cekilir && b.modeller.map((m) => (
                <div
                  key={m}
                  data-yer={m}
                  className={`${yer} size-16 cursor-ew-resize touch-none sm:size-20`}
                  onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
                    e.currentTarget.setPointerCapture(e.pointerId)
                    tutulan.current = { id: m, x: e.clientX }
                  }}
                  onPointerMove={(e) => {
                    const t = tutulan.current
                    if (t) yap((x) => x.cek(t.id, ((e.clientX - t.x) / olcek.current) * (10 / x.buyutme)))
                  }}
                  onPointerUp={birak}
                  onPointerCancel={birak}
                />
              ))}
              {b.duzen === 'kesit' && (['fay-cikisi', 'ust', 'odak'] as Nokta[]).map((n) => <div key={n} data-yer={n} onClick={() => etiketKoy(n)} className={`${yer} size-12 sm:size-14`} />)}
              {b.duzen === 'harita' && (['akcaduz', 'pinarli', 'taskoy', 'uzunova'] as IlceId[]).map((i) => <div key={i} data-yer={i} onClick={() => ilceOku(i)} className={`${yer} h-13 w-16 sm:h-20 sm:w-24`} />)}
            </div>
          </Suspense>
        )}
        {tabla && (
          <div className={cn('pointer-events-none absolute inset-x-2 flex flex-wrap items-start justify-between gap-1.5 text-xs font-semibold text-white sm:text-base', hazir === false ? 'top-15' : 'top-2')}>
            <span role="status">{b.acik && !b.yerlesti && <span className="inline-block rounded bg-slate-950/90 px-2 py-1">{NOT.bekle}</span>}</span>
            {s && <span className="rounded bg-slate-950/90 px-2 py-1 tabular-nums">Sayaç · {modelAdi(s.model, aktif === 'g3')}: {s.n} titreşim, {sayi(Math.min(2, s.t), 1)}{'\u00A0'}s</span>}
            {b.buyutme > 1 && <span className="ml-auto rounded bg-amber-300 px-2 py-1 text-slate-950">{NOT.buyudu}</span>}
          </div>
        )}
      </div>
      {tabla && (
        <div className="mt-1.5 flex flex-wrap gap-1.5 max-lg:px-4 sm:gap-2 sm:max-lg:px-8">
          <SahneDugmesi ad={<Ad tam={NOT.buyut} kisa="5 kat büyüt" />} basili={b.buyutme > 1} tikla={() => yap((x) => (x.buyutme = x.buyutme > 1 ? 1 : 5))}><Maximize2 aria-hidden /></SahneDugmesi>
          {hazir && (
            <>
              <SahneDugmesi ad={b.oynuyor ? <Ad tam="Hareketi durdur" kisa="Durdur" /> : <Ad tam="Hareketi göster" kisa="Oynat" />} basili={false} tikla={() => yap((x) => (x.oynuyor = !x.oynuyor))}>{b.oynuyor ? <Pause aria-hidden /> : <Play aria-hidden />}</SahneDugmesi>
              <SahneDugmesi ad={<Ad tam="Yakından bak" kisa="Yakın" />} basili={b.yakin} tikla={() => yap((x) => (x.yakin = !x.yakin))}><ZoomIn aria-hidden /></SahneDugmesi>
            </>
          )}
        </div>
      )}
      {hazir && <KaliteSecimi kalite={kalite} otomatik={otomatik} sec={(k, o) => { setOtomatik(o); setKalite(k) }} />}
    </div>
  )
}
