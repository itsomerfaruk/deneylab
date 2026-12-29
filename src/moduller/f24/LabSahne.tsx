import { lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { CircuitBoard, Magnet, TriangleAlert, ZoomIn } from 'lucide-react'
import type * as THREE from 'three'
import { Gosterge, KaliteSecimi, SahneDugmesi } from '@/bilesenler/sahne'
import { adlariYaz } from '@/sahne3b/adlar'
import { ilkKalite, webglVar, type Kalite } from '@/sahne3b/cihaz'
import type { Tutamak, Yansit } from '@/sahne3b/SahneTuvali'
import type { SahneProps } from '@/sablon/tipler'
import type { Benzetim } from './benzetim'
import { tepe } from './fizik'
import { NOT, akiYaz, sayi, voltYaz, yonlu } from './icerik'
import { useLab } from './lab'
import { Sema, tarif } from './Sema'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))

const mWb = (x: number) => (akiYaz(x) === '0' ? '0 mWb' : `${akiYaz(x)} mWb`)

/** Göstergeler ve altındaki kısa açıklama */
function gostergeler(b: Benzetim): { l: [string, string][]; not: string } {
  if (b.duzenek === 'alan') return { l: [['Akı', mWb(b.aki)]], not: '' }
  if (b.duzenek === 'bobin') {
    const v = b.sonuc?.gerilim ?? null
    return {
      l: [['Akı', mWb(b.aki)], ['Ortalama gerilim', v !== null ? `${yonlu(v)} V` : b.konum > 0 && b.konum < 1 && b.hareketli ? 'ölçülüyor' : '0 V']],
      not: `${NOT.tekSarim}${v !== null && v < 0 ? ` ${NOT.tersYon}` : ''}`,
    }
  }
  if (b.duzenek === 'uretec') {
    if (b.donus === 'gercek') return { l: [['Akı', '−1,00 ile 1,00 mWb arası'], ['En büyük gerilim', `${sayi(tepe(b.cerceveSarim, b.hiz), 2)} V`]], not: NOT.tekSarim }
    return { l: [['Akı', mWb(Math.round(b.aki * 100) / 100)], ['Gerilim', `${yonlu(b.gerilim)} V`]], not: `${NOT.tekSarim}${b.aki < -0.005 ? ` ${NOT.oburYuz}` : ''}` }
  }
  const t = b.trafo
  return { l: [['Akı göstergesi', t ? (b.kaynak === 'ac' ? NOT.degisiyor : NOT.sabit) : 'Kaynak kapalı'], ['İkinci gerilim', t ? voltYaz(t.volt2) : '0 V']], not: '' }
}

/** Aletlerin adları ve sürüklenen mıknatısın tutamağı, sahnenin üstünde. Dönen işlev her çizimde yerlerini tazeler. */
function useKatman(b: Benzetim, yap: (is: (b: Benzetim) => void) => void) {
  const adlar = useRef<HTMLDivElement>(null)
  const el = useRef<HTMLDivElement>(null)
  const yolPx = useRef({ x: 1, y: 0 })
  const tut = useRef<{ x: number; y: number; k: number } | null>(null)
  const tazele = useCallback((f: Yansit, l: Record<string, THREE.Vector3>, t: Tutamak | null) => {
    const k = adlar.current
    if (k) adlariYaz(k, f, l)
    const h = el.current
    if (!h) return
    h.hidden = !t || (!b.suruklenebilir && !tut.current)
    if (!t) return
    const [p, a, c] = [f(t.yer), f(t.dis), f(t.ic)]
    yolPx.current = { x: c.sol - a.sol, y: c.ust - a.ust }
    h.style.width = `${Math.max(56, p.cm * 11)}px`
    h.style.height = `${Math.max(48, p.cm * 4)}px`
    h.style.transform = `translate(${p.sol}px, ${p.ust}px) translate(-50%, -50%) rotate(${Math.atan2(yolPx.current.y, yolPx.current.x)}rad)`
  }, [b])
  const birak = () => {
    if (!tut.current) return
    tut.current = null
    yap((x) => x.birak())
  }
  const katman = (
    <>
      <div ref={adlar} aria-hidden className="pointer-events-none absolute inset-0" />
      <div
        ref={el}
        hidden
        aria-hidden
        data-parca="miknatis"
        className="absolute top-0 left-0 cursor-grab touch-none rounded-full border-2 border-dashed border-white/0 hover:border-white/90 active:cursor-grabbing"
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
          if (!b.suruklenebilir) return
          e.currentTarget.setPointerCapture(e.pointerId)
          tut.current = { x: e.clientX, y: e.clientY, k: b.konum }
        }}
        onPointerMove={(e) => {
          const t = tut.current
          if (!t) return
          const { x, y } = yolPx.current
          const k = t.k + ((e.clientX - t.x) * x + (e.clientY - t.y) * y) / (x * x + y * y)
          yap((z) => z.surukle(k))
        }}
        onPointerUp={birak}
        onPointerCancel={birak}
      />
    </>
  )
  return { katman, tazele }
}

/** 3B sahne, göstergeler ve şema */
export function LabSahne(_: SahneProps) {
  const { b, uyandir, cizimYok, yap } = useLab()
  const [hazir, setHazir] = useState<null | boolean>(null)
  const [kalite, setKalite] = useState<Kalite>(2)
  const [otomatik, setOtomatik] = useState(true)
  const [semaAcik, setSemaAcik] = useState(false)
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  const { katman, tazele } = useKatman(b, yap)

  useEffect(() => {
    const v = webglVar()
    cizimYok.current = !v
    setKalite(ilkKalite())
    setHazir(v)
  }, [cizimYok])
  // Alttaki yazı düzeneğin üstünü örtmesin
  const { yarida } = b
  useEffect(() => yap((x) => (x.altBosluk = yarida ? 50 : 0)), [yarida, yap])

  const g = gostergeler(b)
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
            {katman}
            {semaAcik && (
              <div className="absolute inset-0 bg-white p-2 lg:hidden">
                <Sema b={b} className="size-full" />
              </div>
            )}
          </Suspense>
        )}
        {yarida && (
          <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center">
            <p className="flex items-center gap-2 rounded-lg bg-slate-950/90 px-3.5 py-2 font-semibold text-white">
              <TriangleAlert className="size-5 shrink-0 text-amber-300" aria-hidden /> {NOT.tamamla}
            </p>
          </div>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 max-lg:px-4 max-sm:justify-between sm:max-lg:px-8">
        <dl className="flex flex-wrap gap-2">
          {g.l.map(([ad, x]) => <Gosterge key={ad} ad={ad}>{x}</Gosterge>)}
        </dl>
        {hazir && (
          <div className="flex gap-1.5 sm:ml-auto sm:gap-2">
            <SahneDugmesi ad="Şema" className="lg:hidden" basili={semaAcik} tikla={() => setSemaAcik((x) => !x)}><CircuitBoard aria-hidden /></SahneDugmesi>
            <SahneDugmesi ad={<span>Yakın<span className="max-sm:hidden">dan bak</span></span>} basili={b.yakin} tikla={() => yap((x) => (x.yakin = !x.yakin))}><ZoomIn aria-hidden /></SahneDugmesi>
            {b.duzenek !== 'trafo' && <SahneDugmesi ad={<><span className="max-sm:hidden">Alan çizgileri</span><span className="sm:hidden">Çizgiler</span></>} basili={b.cizgiler} tikla={() => yap((x) => (x.cizgiler = !x.cizgiler))}><Magnet aria-hidden /></SahneDugmesi>}
          </div>
        )}
      </div>
      {g.not && <p className="mt-1.5 text-sm text-slate-700 max-lg:px-4 sm:max-lg:px-8">{g.not}</p>}
      {b.duzenek !== 'trafo' && (b.cizgiler || semaAcik || hazir === false) && <p className="mt-1.5 text-sm text-slate-700 max-lg:px-4 sm:max-lg:px-8">{NOT.model}.</p>}
      {hazir && (
        <figure className="mt-2 hidden rounded-xl border lg:block">
          <Sema b={b} className="h-[min(20vh,13rem)] w-full p-2" />
          <figcaption className="px-3 pb-2 text-sm text-slate-700">Şema. {NOT.model}.</figcaption>
        </figure>
      )}
      <KaliteSecimi kalite={kalite} otomatik={otomatik} sec={(k, o) => { setOtomatik(o); setKalite(k) }} />
    </div>
  )
}
