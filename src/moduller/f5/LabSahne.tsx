import { lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { MoveVertical, Settings2 } from 'lucide-react'
import { cn } from '@/kutuphane/cn'
import type { SahneProps } from '@/sablon/tipler'
import { EN_DERIN } from './benzetim'
import { BEHER, CISIMLER, boyu, duzeydenBoy, type CisimId } from './fizik'
import { n2 } from './icerik'
import { enAz, useLab } from './lab'
import type { Kalite, Yansit } from './sahne/Sahne3B'
import { MASADA as MASA, TERAZI_X } from './masa'
import { DORT } from './veri'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const HEPSI: CisimId[] = [...DORT, 'saydam-kutu']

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
  <div className="rounded-lg bg-white/92 px-2.5 py-1 text-slate-950 sm:px-3 sm:py-1.5">
    <dt className="text-xs sm:text-sm">{ad}</dt>
    <dd className="font-display text-lg leading-tight font-semibold tabular-nums sm:text-xl">{children}</dd>
  </div>
)

/** 3B sahne, üstündeki göstergeler ve parmakla/fareyle sürüklenen tutamaklar */
export function LabSahne({ aktif, secimler }: SahneProps) {
  const lab = useLab()
  const { b, uyandir, cizimYok, yap, kaydir, indir, tart, suyaBirak, soyle, mesaj } = lab
  const [hazir, setHazir] = useState<null | boolean>(null)
  const [kalite, setKalite] = useState<Kalite>(2)
  const [otomatik, setOtomatik] = useState(true)
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  const kutu = useRef<HTMLDivElement>(null)
  const yansit = useRef<Yansit | null>(null)
  const tutamak = useRef(new Map<string, HTMLDivElement>())
  const olc = b.duzenek === 'olc'

  useEffect(() => {
    const v = webglVar()
    cizimYok.current = !v
    setKalite(ilkKalite())
    setHazir(v)
  }, [cizimYok])

  // Tutamaklar her çizimde cisimlerin üstüne taşınır
  const kare = useCallback((f: Yansit) => {
    yansit.current = f
    for (const [id, el] of tutamak.current) {
      let x = 0
      let y = 0
      let z = 0
      const c = id === 'asili' ? b.bicim : CISIMLER[id as CisimId].bicim
      const h = boyu(c)
      if (id === 'asili' || (b.cisim === id && b.yer === 'serbest')) y = BEHER.taban + b.y + h / 2
      else if (b.cisim === id && b.yer === 'terazide') [x, y] = [TERAZI_X, 3.25 + h / 2]
      else if (b.cisim === id && b.yer === 'elde') [x, y, z] = [b.elX, b.elY, 6.6]
      else [x, y, z] = [MASA[id as CisimId]![0], h / 2, MASA[id as CisimId]![1]]
      const p = f(x, y, z)
      const en = Math.max(44, (c.tur === 'prizma' ? c.en * 1.15 : 2 * c.yaricap) * p.cm + 8)
      const boy = Math.max(44, h * p.cm + 8)
      el.style.width = `${en}px`
      el.style.height = `${boy}px`
      el.style.transform = `translate(${p.sol - en / 2}px, ${p.ust - boy / 2}px)`
    }
  }, [b])

  const bagla = (id: string) => (el: HTMLDivElement | null) => {
    if (el) tutamak.current.set(id, el)
    else tutamak.current.delete(id)
  }

  /** Ekrandaki noktanın sahnedeki yeri (cm), verilen uzaklıktaki düzlemde */
  const yer = (e: PointerEvent, z: number) => {
    const r = kutu.current!.getBoundingClientRect()
    const o = yansit.current!(0, 0, z)
    return { x: (e.clientX - r.left - o.sol) / o.cm, y: (o.ust - (e.clientY - r.top)) / o.cm }
  }

  // Asılı cisim: yukarı aşağı
  const surukle = useRef<{ y0: number; d0: number; d: number } | null>(null)
  const asiliDerinlik = () => Math.max(enAz(b), Math.min(EN_DERIN, duzeydenBoy(BEHER.tasmaMl) - b.y - boyu(b.bicim)))
  const kilitli = aktif === 'g3' && !secimler.g3
  const asiliOlay = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (!yansit.current) return
      if (kilitli) return soyle({ baslik: 'Önce hipotezini seç', metin: 'Sonra ölçmeye başlayabilirsin.' })
      e.currentTarget.setPointerCapture(e.pointerId)
      const d = asiliDerinlik()
      surukle.current = { y0: yer(e, 0).y, d0: d, d }
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const s = surukle.current
      if (!s) return
      const ham = s.d0 + s.y0 - yer(e, 0).y
      s.d = Math.round(Math.max(enAz(b), Math.min(EN_DERIN, ham)) * 2) / 2
      kaydir(s.d)
    },
    onPointerUp: () => {
      if (surukle.current) indir(surukle.current.d)
      surukle.current = null
    },
    onPointerCancel: () => {
      surukle.current = null
    },
  }

  // Masadaki cisimler: teraziye veya suya
  const tasinan = useRef<CisimId | null>(null)
  const cisimOlay = (id: CisimId) => ({
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (!yansit.current) return
      e.currentTarget.setPointerCapture(e.pointerId)
      tasinan.current = id
      lab.sec(id)
      const p = yer(e, 6.6)
      yap((x) => x.al(p.x, p.y))
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      if (tasinan.current !== id) return
      const p = yer(e, 6.6)
      yap((x) => x.al(p.x, Math.max(boyu(x.bicim) / 2, p.y)))
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      if (tasinan.current !== id) return
      tasinan.current = null
      const p = yer(e, 0)
      if (Math.abs(p.x) < 5.6 && p.y > 2) {
        // Askıda deneyi: kutu, bırakıldığı derinlikte serbest kalır
        const h = boyu(b.bicim)
        const ust = duzeydenBoy(800) + BEHER.taban - (p.y + h / 2)
        suyaBirak(id, id === 'saydam-kutu' ? Math.max(h + 0.6, Math.min(duzeydenBoy(800) - 0.8, ust + h)) : 0)
      } else if (Math.abs(p.x - TERAZI_X) < 7) tart(id)
      else yap((x) => x.masayaKoy())
    },
    onPointerCancel: () => {
      tasinan.current = null
      yap((x) => x.masayaKoy())
    },
  })
  const tasinabilir = aktif === 'g1' ? DORT : aktif === 'g2' ? (['saydam-kutu'] as CisimId[]) : []

  return (
    <div>
      <div ref={kutu} className="relative h-[44svh] min-h-72 overflow-hidden bg-[#2a56bd] select-none lg:h-[min(72vh,46rem)] lg:rounded-xl">
        {hazir === false && (
          <p className="grid h-full place-items-center p-8 text-center text-lg text-white">
            Bu cihazın tarayıcısı 3B görüntüyü açamıyor. Deneyi düğmelerle ve tabloyla yine yapabilirsin.
          </p>
        )}
        {hazir && (
          <Suspense fallback={<p className="grid h-full place-items-center text-lg text-white">Laboratuvar hazırlanıyor…</p>}>
            <Sahne3B
              benzetim={b}
              kalite={kalite}
              kaliteDus={kaliteDus}
              sabit={!otomatik}
              uyandir={uyandir}
              kare={kare}
              etiket={olc ? 'Dinamometreye asılı cisim, taşma borulu cam beher ve taşan sıvıyı toplayan kabın durduğu terazi' : 'Masada cisimler, su dolu cam beher ve dijital terazi'}
            />
            {/* Dokunma ve fare için; klavyeyle aynı işler görev panelindeki düğmelerle yapılır */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {olc ? (
                <div ref={bagla('asili')} {...asiliOlay} className="pointer-events-auto absolute top-0 left-0 cursor-ns-resize touch-none">
                  <span className="absolute top-1/2 -left-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white text-primary shadow-md">
                    <MoveVertical className="size-5" />
                  </span>
                </div>
              ) : (
                HEPSI.map((id) => (
                  <div
                    key={id}
                    ref={bagla(id)}
                    {...(tasinabilir.includes(id) ? cisimOlay(id) : {})}
                    className={cn('absolute top-0 left-0 rounded-lg', tasinabilir.includes(id) && 'pointer-events-auto cursor-grab touch-none active:cursor-grabbing')}
                  />
                ))
              )}
            </div>
          </Suspense>
        )}
        <dl className="pointer-events-none absolute top-2.5 right-2.5 flex flex-col items-end gap-1.5 text-right">
          {olc && <Gosterge ad="Dinamometre">{n2(b.gosterge)} N</Gosterge>}
          <Gosterge ad={olc ? 'Taşan sıvı' : 'Terazi'}>{Math.round(b.terazi)} g</Gosterge>
          {!olc && <Gosterge ad="Su düzeyi">{Math.round(b.duzeyMl)} mL</Gosterge>}
        </dl>
        <div aria-live="polite" className="pointer-events-none absolute inset-x-2.5 bottom-2.5">
          {mesaj && (
            <p className="mx-auto w-fit max-w-lg rounded-lg bg-slate-950/90 px-4 py-2.5 text-center text-white">
              <strong>{mesaj.baslik}</strong> {mesaj.metin}
            </p>
          )}
        </div>
      </div>
      <details className="mt-1 hidden text-slate-700 lg:block">
        <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-1 text-sm font-semibold">
          <Settings2 className="size-4" aria-hidden /> Görüntü kalitesi: {otomatik ? 'otomatik' : ['düşük', 'orta', 'yüksek'][kalite]}
        </summary>
        <div className="flex flex-wrap gap-2 pb-2" role="group" aria-label="Görüntü kalitesi">
          {(['Otomatik', 'Düşük', 'Orta', 'Yüksek'] as const).map((ad, i) => (
            <button
              key={ad}
              type="button"
              aria-pressed={i === 0 ? otomatik : !otomatik && kalite === i - 1}
              onClick={() => {
                setOtomatik(i === 0)
                setKalite(i === 0 ? ilkKalite() : ((i - 1) as Kalite))
              }}
              className="min-h-11 cursor-pointer rounded-lg border border-input px-4 text-sm font-semibold hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
            >
              {ad}
            </button>
          ))}
        </div>
      </details>
    </div>
  )
}
