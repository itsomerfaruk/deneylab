import { lazy, useMemo, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { RotateCcw, RotateCw } from 'lucide-react'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge } from '@/bilesenler/sahne'
import { TanecikTuvali } from '@/bilesenler/TanecikTuvali'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { aciYaz, pf } from './bicim'
import { DipolCizimi, K4Sema, LewisCizimi, hucreTarifi, modelTarifi } from './Cizimler'
import { polarMi } from './fizik'
import { MADDE_KARTI, NOT } from './icerik'
import { useLab } from './lab'
import { lewisMi } from './lewis'
import { MOLEKULLER, bagAcisi, elektronGrubu, merkezCifti } from './molekuller'
import { LEVHA, TURLER, esitle } from './tanecikler'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))

/** Modelin üstündeki saydam alan: parmakla, fareyle veya ok tuşlarıyla döndürür */
function DondurmeAlani() {
  const { b, yap } = useLab()
  const son = useRef<[number, number] | null>(null)
  const surukle = (e: PointerEvent) => {
    if (!son.current) return
    const [x, y] = son.current
    son.current = [e.clientX, e.clientY]
    yap((n) => n.cevir((e.clientX - x) * 0.6, (e.clientY - y) * 0.6))
  }
  const tus = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key]
    if (!d) return
    e.preventDefault()
    yap((n) => n.cevir(d[0], d[1]))
  }
  return (
    <div
      role="application"
      tabIndex={0}
      aria-label={`${MOLEKULLER[b.molekul].formul} modeli. Ok tuşlarıyla 15 derece döndürülür.`}
      className="absolute inset-0 cursor-grab touch-none focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-amber-400 active:cursor-grabbing"
      onKeyDown={tus}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        son.current = [e.clientX, e.clientY]
      }}
      onPointerMove={surukle}
      onPointerUp={() => (son.current = null)}
      onPointerCancel={() => (son.current = null)}
    >
      <span className="pointer-events-none absolute right-2 bottom-2 rounded bg-slate-950/80 px-2 py-1 text-xs font-semibold text-white">Sürükle, döndür</span>
    </div>
  )
}

/** Hücre: iki levha arasındaki moleküller */
function LevhaArasi() {
  const { b } = useLab()
  const kutu = useMemo(() => new TanecikKutusu(TURLER, 43), [])
  const g = b.gaz ? MOLEKULLER[b.gaz].formul : ''
  return (
    <TanecikTuvali
      kutu={kutu}
      esitle={(k, hemen, dt) => esitle(k, b, hemen, dt)}
      oynuyor={b.oynuyor}
      surum={`${b.gaz}/${Math.round(b.basinc * 10)}/${b.yonelme.toFixed(1)}/${b.ters}/${b.alan}`}
      etiket={b.gaz ? `Levhaların arasında ${g} molekülleri. ${b.alan ? (b.yoneldi ? 'Moleküller alana göre yöneldi.' : 'Moleküller yönelmedi, her yöne bakıyor.') : 'Alan kapalı, moleküller her yöne bakıyor.'}` : 'Levhaların arası boş.'}
      className="h-56 w-full lg:h-auto lg:min-h-52 lg:grow lg:basis-0"
      zemin={(c, w, h, px) => {
        c.fillStyle = '#f3f7fb'
        c.fillRect(0, 0, w, h)
        const L = LEVHA * px * 0.72
        if (b.alan) {
          // Alan çizgileri: artı levhadan eksi levhaya
          c.strokeStyle = c.fillStyle = 'rgba(190,18,60,.26)'
          c.lineWidth = px * 0.6
          for (let i = 0; i < 7; i++) {
            const x = ((i + 0.5) / 7) * w
            c.beginPath()
            c.moveTo(x, L)
            c.lineTo(x, h - L)
            c.stroke()
            const [uc, y] = b.ters ? [-1, L + px * 5] : [1, h - L - px * 5]
            c.beginPath()
            c.moveTo(x, y + uc * px * 3.4)
            c.lineTo(x - px * 1.8, y)
            c.lineTo(x + px * 1.8, y)
            c.fill()
          }
        }
        for (const [y, ust] of [[0, true], [h - L, false]] as const) {
          const g = c.createLinearGradient(0, y, 0, y + L)
          g.addColorStop(0, '#ffe29a')
          g.addColorStop(1, '#c9921c')
          c.fillStyle = g
          c.fillRect(0, y, w, L)
          if (!b.alan) continue
          const arti = ust !== b.ters
          c.fillStyle = arti ? '#9f1239' : '#1e3a8a'
          c.font = `800 ${L * 1.05}px Inter, Arial, sans-serif`
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          for (let i = 0; i < 9; i++) c.fillText(arti ? '+' : '−', ((i + 0.5) / 9) * w, y + L * 0.54)
        }
      }}
      onde={(c, _w, _h, px) => {
        if (!b.gaz || !polarMi(b.gaz)) return
        c.font = `800 ${px * 4.6}px Inter, Arial, sans-serif`
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.lineWidth = px * 1.1
        c.strokeStyle = '#fff'
        for (const t of kutu.l) {
          const r = TURLER[b.gaz].r * 1.12
          for (const [ad, s, renk] of [['δ⁻', -1, '#1d4ed8'], ['δ⁺', 1, '#b91c1c']] as const) {
            const [x, y] = [(t.x - Math.sin(t.aci) * r * s) * px, (t.y + Math.cos(t.aci) * r * s) * px]
            c.strokeText(ad, x, y)
            c.fillStyle = renk
            c.fillText(ad, x, y)
          }
        }
      }}
    />
  )
}

export function LabSahne() {
  const t = useLab()
  const { b, aktif, v, sinif } = t
  const hucre = b.duzen === 'hucre'
  const m = MOLEKULLER[b.molekul]
  const orbital = aktif === 'g4' && sinif === 12
  const yapiBilinir = !lewisMi(b.molekul) || aktif !== 'g1' || !!v.lewis?.includes(b.molekul)
  const cl = b.molekul === 'ch3cl' || b.molekul === 'hcl'
  const simge = hucre ? (
    b.gaz ? (
      <>
        <p className="font-display text-xl font-semibold">{MOLEKULLER[b.gaz].formul}</p>
        <DipolCizimi id={b.gaz} topla={b.oklar} className="mt-1 w-full" />
        <p className="mt-1 text-sm text-slate-700">Ok, elektronları daha çok çeken atoma doğrudur.</p>
      </>
    ) : (
      <p className="text-slate-700">Hücreye gaz doldurunca formülü ve bağ dipolleri burada görünür.</p>
    )
  ) : (
    <>
      <p className="font-display text-xl font-semibold">{m.formul}</p>
      {lewisMi(b.molekul) && (yapiBilinir && !(cl && !v.lewis?.includes(b.molekul)) ? <LewisCizimi id={b.molekul} className="mx-auto mt-1 max-h-44 w-full" /> : <p className="mt-1 text-slate-700">Lewis yapısını görevdeki tezgâhta kur; doğru olunca burada görünür.</p>)}
      {orbital && (
        <p className="mt-1 text-sm">
          {b.hibrit === null ? 'Karbonun 2s orbitali ile üç tane 2p orbitali ayrı duruyor.' : `Bir karbonda ${b.hibrit} tane ${b.hibritAdi} orbitali${b.kalanP ? ` ve hibritleşmeyen ${b.kalanP} p orbitali` : ''} var.`}
        </p>
      )}
      {!lewisMi(b.molekul) && !orbital && <p className="mt-1 text-sm text-slate-700">Merkez atoma {elektronGrubu(m) - merkezCifti(m)} hidrojen bağlı.</p>}
    </>
  )
  return (
    <KimyaSahnesi
      key={hucre ? 'hucre' : 'model'}
      t={t}
      Sahne3B={Sahne3B}
      Sema={K4Sema}
      etiket={hucre ? 'Laboratuvar masası.' : 'Molekül modeli.'}
      tarif={hucre ? hucreTarifi(b) : modelTarifi(b)}
      buyukAd={hucre ? 'Kapta' : 'Taneciklerde'}
      ortaAd={hucre ? 'Taneciklerde' : 'Kapta'}
      denklemAdi="Simgede"
      dugmeler={
        hucre ? undefined : (
          <>
            {([['Sola döndür', -15, RotateCcw], ['Sağa döndür', 15, RotateCw]] as const).map(([ad, d, S]) => (
              <button key={ad} type="button" aria-label={ad} title={ad} className="grid size-8 cursor-pointer place-items-center rounded-lg bg-white text-slate-900 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-amber-400 max-lg:size-9" onClick={() => t.yap((x) => x.cevir(d, 0))}><S className="size-4.5" aria-hidden /></button>
            ))}
          </>
        )
      }
      ustunde={hucre ? undefined : <DondurmeAlani />}
      gostergeler={
        hucre ? (
          <>
            <Gosterge ad="Sığaölçer">{pf(b.gosterge)}</Gosterge>
            <Gosterge ad="Elektrik alanı">{b.alan ? 'açık' : 'kapalı'}</Gosterge>
            <Gosterge ad="Hücrede">{b.sirada ? 'doluyor' : b.gaz ? MOLEKULLER[b.gaz].formul : 'boş'}</Gosterge>
          </>
        ) : (
          <>
            <Gosterge ad="Molekül">{m.formul}</Gosterge>
            {b.aci && m.merkez !== null && <Gosterge ad="Bağ açısı">{orbital ? 'yaklaşık ' : ''}{aciYaz(bagAcisi(m))}</Gosterge>}
            {b.cift && <Gosterge ad="Merkezde ortaklanmamış">{merkezCifti(m)} çift</Gosterge>}
          </>
        )
      }
      tanecik={hucre ? <LevhaArasi /> : <p className="px-3 pt-3 text-lg">{MADDE_KARTI[b.molekul] ?? 'Bu maddeyi hücrede ölçeceksin.'}</p>}
      tanecikAlti={hucre ? <p>{NOT.yonelme}</p> : <p className="text-slate-700">Bu görevde kapta ölçüm yapılmaz.</p>}
      denklem={simge}
    />
  )
}
