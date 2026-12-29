import { lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { CircuitBoard, Magnet, Settings2, TriangleAlert, ZoomIn } from 'lucide-react'
import type * as THREE from 'three'
import { cn } from '@/kutuphane/cn'
import type { SahneProps } from '@/sablon/tipler'
import type { Benzetim } from './benzetim'
import { tepe } from './fizik'
import { NOT, akiYaz, sayi, voltYaz, yonlu } from './icerik'
import { useLab } from './lab'
import type { Kalite, Yansit } from './sahne/Sahne3B'
import type { Tutamak } from './sahne/ortak'
import { Sema, tarif } from './Sema'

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
    if (k) {
      const l2 = Object.entries(l)
      while (k.children.length < l2.length) k.appendChild(Object.assign(document.createElement('span'), { className: 'absolute top-0 left-0 rounded bg-slate-950/85 px-1.5 py-0.5 text-[0.6875rem] font-semibold whitespace-nowrap text-white sm:px-2 sm:text-sm' }))
      ;[...k.children].forEach((e, i) => {
        const s = e as HTMLElement
        s.hidden = !l2[i]
        if (!l2[i]) return
        const p = f(l2[i][1])
        s.textContent = l2[i][0]
        s.style.transform = `translate(${p.sol}px, ${p.ust}px) translate(-50%, -100%)`
      })
    }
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
            <Ac ad="Şema" className="lg:hidden" basili={semaAcik} tikla={() => setSemaAcik((x) => !x)}><CircuitBoard aria-hidden /></Ac>
            <Ac ad={<span>Yakın<span className="max-sm:hidden">dan bak</span></span>} basili={b.yakin} tikla={() => yap((x) => (x.yakin = !x.yakin))}><ZoomIn aria-hidden /></Ac>
            {b.duzenek !== 'trafo' && <Ac ad={<><span className="max-sm:hidden">Alan çizgileri</span><span className="sm:hidden">Çizgiler</span></>} basili={b.cizgiler} tikla={() => yap((x) => (x.cizgiler = !x.cizgiler))}><Magnet aria-hidden /></Ac>}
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
