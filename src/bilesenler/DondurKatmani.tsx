import { useRef, type KeyboardEvent, type PointerEvent } from 'react'

/** Sahnenin üstündeki saydam alan: model parmakla, fareyle veya sağ-sol ok tuşlarıyla kendi ekseninde döner. */
export function DondurKatmani({ ad, cevir }: { ad: string; cevir: (derece: number) => void }) {
  const son = useRef<number | null>(null)
  const surukle = (e: PointerEvent) => {
    if (son.current === null) return
    cevir((e.clientX - son.current) * 0.45)
    son.current = e.clientX
  }
  const tus = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -15, ArrowRight: 15 }[e.key]
    if (!d) return
    e.preventDefault()
    cevir(d)
  }
  return (
    <div
      role="application"
      tabIndex={0}
      aria-label={`${ad}. Sağ ve sol ok tuşlarıyla döndürülür.`}
      className="absolute inset-0 cursor-grab touch-pan-y focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-amber-400 active:cursor-grabbing"
      onKeyDown={tus}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        son.current = e.clientX
      }}
      onPointerMove={surukle}
      onPointerUp={() => (son.current = null)}
      onPointerCancel={() => (son.current = null)}
    >
      <span className="pointer-events-none absolute right-2 bottom-2 rounded bg-slate-950/80 px-2 py-1 text-xs font-semibold text-white">Sürükle, döndür</span>
    </div>
  )
}
