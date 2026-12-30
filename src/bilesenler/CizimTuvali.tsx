import { useEffect, useRef } from 'react'

/** Kendi çizimini yapan ortak alan. Hareket sürerken her karede, durağanken yalnızca surum değişince çizer; görünmüyorsa durur. */
export function CizimTuvali({ ciz, oynuyor, surum, etiket, className }: {
  /** w, h ve px aygıt pikselidir; px: 1 CSS pikseli. dt: geçen süre (durağan çizimde 0) */
  ciz: (c: CanvasRenderingContext2D, w: number, h: number, px: number, dt: number) => void
  oynuyor: boolean
  surum: string | number
  /** Boşsa çizim süstür; ekran okuyucu atlar */
  etiket: string
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const son = useRef(ciz)
  son.current = ciz
  useEffect(() => {
    const t = ref.current!
    const c = t.getContext('2d')
    if (!c) return
    let dpr = 1
    const olc = () => {
      dpr = Math.min(2, devicePixelRatio || 1)
      t.width = Math.round(t.clientWidth * dpr)
      t.height = Math.round(t.clientHeight * dpr)
    }
    const bir = (dt: number) => {
      if (!t.width || !t.height) return
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, t.width, t.height)
      son.current(c, t.width, t.height, dpr, dt)
    }
    olc()
    let [kare, once, gorunur] = [0, 0, true]
    const dongu = (z: number) => {
      const dt = Math.min(0.05, (z - once) / 1000 || 0.016)
      once = z
      if (gorunur) bir(dt)
      kare = requestAnimationFrame(dongu)
    }
    if (oynuyor) kare = requestAnimationFrame(dongu)
    else {
      bir(0)
      // Yazı tipi veya resim sonradan gelirse görüntü tamamlanır
      document.fonts?.ready.then(() => bir(0))
    }
    const yeniden = () => !oynuyor && bir(0)
    window.addEventListener('cizim-hazir', yeniden)
    const izle = new ResizeObserver(() => {
      olc()
      bir(0)
    })
    izle.observe(t)
    const goz = new IntersectionObserver(([e]) => (gorunur = e.isIntersecting))
    goz.observe(t)
    return () => {
      cancelAnimationFrame(kare)
      window.removeEventListener('cizim-hazir', yeniden)
      izle.disconnect()
      goz.disconnect()
    }
  }, [oynuyor, oynuyor ? 0 : surum])
  return <canvas ref={ref} {...(etiket ? { role: 'img', 'aria-label': etiket } : { 'aria-hidden': true })} className={className} />
}

/** Çizimlerde kullanılan resim; yüklenince durağan çizimler yenilenir */
export function resim(adres: string) {
  let r: HTMLImageElement | null = null
  return () => {
    if (!r) {
      r = new Image()
      r.onload = () => window.dispatchEvent(new Event('cizim-hazir'))
      r.src = adres
    }
    return r.complete && r.naturalWidth ? r : null
  }
}
export const YAZI = '"Inter Variable", Inter, Arial, sans-serif'
