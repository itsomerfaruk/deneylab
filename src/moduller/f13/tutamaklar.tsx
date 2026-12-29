import { useCallback, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { cn } from '@/kutuphane/cn'
import type { DirencId } from './fizik'
import type { Lab } from './lab'
import type { Isin, Yansit } from './sahne/Sahne3B'
import { ALTLIK, BEKLEME, METRE, PILLIK, PIL_BEKLEME, metreMatrisi, pilYeri, yuvaYeri } from './sahne/yerlesim'
import { YUVA_SAYISI } from './devre'

type Nokta = [number, number, number]
interface Hedef {
  ad: string
  yer: Nokta
  en: number
  birak: () => void
  /** Taşınan yokken de görünsün (boş yuva) */
  hep?: boolean
}
interface Tutamak {
  ad: string
  yer: Nokta
  en: number
  boy: number
  dokun?: () => void
  surukle?: { hedefler: Hedef[]; parca?: DirencId | 'pil'; al?: () => void; hayalet?: string }
}

/** Sahnede dokunulan ve taşınan parçalar. Aynı işlerin hepsi görev panelindeki düğmelerle de yapılır. */
function listele(aktif: string, lab: Lab, kilitli: boolean): { tutamaklar: Tutamak[]; hedefler: Hedef[] } {
  const { b } = lab
  const k = b.kurulum
  const t: Tutamak[] = []
  const direnc = (r: DirencId, ek: Partial<Tutamak>) => {
    const i = k.yuvalar.indexOf(r)
    const [x, z] = i >= 0 ? yuvaYeri(k, i) : BEKLEME[r]
    t.push({ ad: r, yer: [x, 1.2, z], en: ALTLIK.en, boy: 4.4, ...ek })
  }
  const hedefler: Hedef[] = []
  if (aktif === 'g1' || aktif === 'g2') {
    const [x, z] = yuvaYeri(k, 0)
    for (const r of b.masada) direnc(r, { dokun: () => lab.kur({ yuvalar: [r] }), surukle: { parca: r, hedefler: [{ ad: 'Devreye tak', yer: [x, 1, z], en: 8, birak: () => lab.kur({ yuvalar: [r] }) }] } })
    if (aktif === 'g1')
      for (const [ad, h] of [['amper', 'A'], ['volt', 'V']] as const) {
        const m = metreMatrisi(h, true).elements
        const yer: Nokta = [m[12] + m[4] * METRE.boy * 0.5, m[13] + m[5] * METRE.boy * 0.5, m[14] + m[6] * METRE.boy * 0.5]
        t.push({
          ad, yer, en: METRE.en, boy: METRE.boy * 0.92,
          surukle: {
            hayalet: h === 'A' ? 'Ampermetre' : 'Voltmetre',
            hedefler: [
              { ad: 'Akımın yolunun üstüne', yer: [-12.5, 1, 8.5], en: 8, birak: () => lab.kur(h === 'A' ? { amper: 'ana' } : { volt: 'yol' }) },
              { ad: 'Direncin iki ucuna', yer: [x, 1, z + 0.5], en: 8, birak: () => lab.kur(h === 'A' ? { amper: 'uc' } : { volt: 0 }) },
            ],
          },
        })
      }
  }
  if (aktif === 'g3') {
    k.yuvalar.forEach((r, i) => r && k.duzen !== 'tek' && r !== 'r20' && direnc(r, { dokun: () => lab.olc(i) }))
    const yerler = (['seri', 'paralel'] as const).map((y): Hedef => {
      const [x, z] = yuvaYeri({ duzen: `${y}2`, uretec: k.uretec }, 1)
      return { ad: y === 'seri' ? 'Aynı yola (seri)' : 'Kendi yoluna (paralel)', yer: [x, 1, z], en: 8, birak: () => lab.ikinci(y) }
    })
    const devrede = k.duzen !== 'tek'
    direnc('r20', { dokun: devrede ? () => lab.olc(1) : undefined, surukle: { parca: 'r20', al: devrede ? () => lab.ikinci('yok') : undefined, hedefler: yerler } })
  }
  if (aktif === 'g4' && !kilitli) {
    const bos = Array.from({ length: YUVA_SAYISI[k.duzen] }, (_, i) => i).filter((i) => !k.yuvalar[i])
    const yuvalar = (r?: DirencId) =>
      bos.map((i): Hedef => {
        const [x, z] = yuvaYeri(k, i)
        return { ad: `${i + 1}`, yer: [x, 0.4, z], en: ALTLIK.en + 0.6, hep: true, birak: () => r && lab.yerlestir(r, i) }
      })
    hedefler.push(...yuvalar())
    for (const r of b.takim) {
      const i = k.yuvalar.indexOf(r)
      direnc(r, i < 0 ? { dokun: () => lab.yerlestir(r), surukle: { parca: r, hedefler: yuvalar(r) } } : bos.length ? { dokun: () => lab.cikar(r) } : { dokun: () => lab.olc(k.amper === i ? null : i) })
    }
  }
  if (aktif === 'g5' && k.uretec.tur === 'pil') {
    const { bag } = k.uretec
    const devrede = bag !== 'tek'
    const [x, z] = pilYeri(bag, 1) ?? PIL_BEKLEME
    const yerler = (['seri', 'paralel'] as const).map((y): Hedef => {
      const [X, Z] = pilYeri(y, 1)!
      return { ad: y === 'seri' ? 'Seri' : 'Paralel', yer: [X, 1, Z], en: PILLIK.en, birak: () => lab.pil(y) }
    })
    t.push({ ad: 'pil', yer: [x, 1.2, z], en: PILLIK.en, boy: 4, dokun: devrede ? () => lab.pil(bag === 'seri' ? 'seri-ters' : bag === 'seri-ters' ? 'seri' : 'paralel-ters') : undefined, surukle: { parca: 'pil', al: devrede ? () => lab.pil('tek') : undefined, hedefler: yerler } })
  }
  return { tutamaklar: t, hedefler }
}

export function useTutamaklar(kutu: RefObject<HTMLDivElement | null>, aktif: string, lab: Lab, kilitli: boolean) {
  const { yap } = lab
  const [tasinan, setTasinan] = useState<{ t: Tutamak; x: number; y: number } | null>(null)
  const { tutamaklar, hedefler } = listele(aktif, lab, kilitli)
  const gorunen = tasinan?.t.surukle?.hedefler ?? hedefler
  const cevir = useRef<{ yansit: Yansit; isin: Isin } | null>(null)
  const ogeler = useRef(new Map<string, HTMLElement>())
  const basla = useRef<{ x: number; y: number; t: Tutamak; tasiniyor: boolean } | null>(null)
  const yerler = useRef<{ ad: string; yer: Nokta; en: number; boy: number }[]>([])
  yerler.current = [...tutamaklar.map((t) => ({ ...t, ad: `t-${t.ad}` })), ...gorunen.map((h) => ({ ad: `h-${h.ad}`, yer: h.yer, en: h.en, boy: 4.6 }))]

  const tazele = useCallback((yansit: Yansit, isin: Isin) => {
    cevir.current = { yansit, isin }
    for (const { ad, yer, en, boy } of yerler.current) {
      const el = ogeler.current.get(ad)
      if (!el) continue
      const p = yansit(...yer)
      const w = Math.max(44, en * p.cm)
      const h = Math.max(44, boy * p.cm)
      el.style.width = `${w}px`
      el.style.height = `${h}px`
      el.style.transform = `translate(${p.sol - w / 2}px, ${p.ust - h / 2}px)`
    }
  }, [])

  const bagla = (ad: string) => (el: HTMLElement | null) => {
    if (el) {
      ogeler.current.set(ad, el)
      if (cevir.current) tazele(cevir.current.yansit, cevir.current.isin)
    } else ogeler.current.delete(ad)
  }
  const konum = (e: PointerEvent) => {
    const r = kutu.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const tasi = (t: Tutamak, p: { x: number; y: number }) => {
    setTasinan({ t, ...p })
    const parca = t.surukle?.parca
    if (parca && cevir.current) {
      const { x, z } = cevir.current.isin(p.x, p.y)
      yap((s) => (s.elde = { ad: parca, x: Math.max(-24, Math.min(22, x)), z: Math.max(3, Math.min(24, z)) }))
    }
  }
  const bitir = (e: PointerEvent | null) => {
    const s = basla.current
    basla.current = null
    if (!s) return
    if (!s.tasiniyor) {
      if (e) s.t.dokun?.()
      return
    }
    setTasinan(null)
    yap((x) => (x.elde = null))
    // Bırakılan yere en yakın hedef; uzaktaysa parça masaya döner
    const c = cevir.current
    const p = e && konum(e)
    let en: { d: number; h: Hedef } | null = null
    if (c && p)
      for (const h of s.t.surukle!.hedefler) {
        const y = c.yansit(...h.yer)
        const d = Math.hypot(y.sol - p.x, y.ust - p.y)
        if (d < Math.max(48, h.en * y.cm * 0.75) && d < (en?.d ?? Infinity)) en = { d, h }
      }
    if (en) en.h.birak()
    else lab.kur({})
  }

  const katman = (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {gorunen.map((h) => (
        <div key={h.ad} ref={bagla(`h-${h.ad}`)} className={cn('absolute top-0 left-0 grid place-items-center rounded-lg border-2 border-dashed border-white bg-slate-950/45', tasinan && 'bg-blue-700/60')}>
          <span className={cn('rounded bg-slate-950/85 px-2 py-0.5 text-center leading-tight font-semibold text-white', h.hep ? 'text-lg' : 'text-xs sm:text-sm')}>{h.ad}</span>
        </div>
      ))}
      {tutamaklar.map((t) => (
        <div
          key={t.ad}
          ref={bagla(`t-${t.ad}`)}
          data-parca={t.ad}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            basla.current = { ...konum(e), t, tasiniyor: false }
          }}
          onPointerMove={(e) => {
            const s = basla.current
            if (!s?.t.surukle) return
            const p = konum(e)
            if (!s.tasiniyor) {
              if (Math.hypot(p.x - s.x, p.y - s.y) < 7) return
              s.tasiniyor = true
              s.t.surukle.al?.()
            }
            tasi(s.t, p)
          }}
          onPointerUp={bitir}
          onPointerCancel={() => bitir(null)}
          className={cn('pointer-events-auto absolute top-0 left-0 rounded-lg', t.surukle ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-pointer')}
        />
      ))}
      {tasinan?.t.surukle?.hayalet && (
        <span className="absolute top-0 left-0 rounded-lg bg-primary px-3 py-1.5 font-semibold text-white shadow-lg" style={{ transform: `translate(${tasinan.x}px, ${tasinan.y}px) translate(-50%, -130%)` }}>
          {tasinan.t.surukle.hayalet}
        </span>
      )}
    </div>
  )
  return { katman, tazele }
}
