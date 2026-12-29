import { useEffect, useRef } from 'react'
import { tanecikCiz, type TanecikKutusu, type TurCizimi } from '@/kutuphane/tanecik'

/** Tanecik modelini çizen ortak alan. Yalnızca hareket varken çizer; görünmüyorsa durur. */
export function TanecikTuvali({ kutu, esitle, oynuyor, surum, etiket, zemin, onde, className }: {
  kutu: TanecikKutusu
  /** Her karede: tanecik sayılarını hesapla eşitler. hemen: hareket yok, değişiklik doğrudan görünür */
  esitle: (k: TanecikKutusu, hemen: boolean, dt: number) => void
  oynuyor: boolean
  /** Değişince durağan görüntü yeniden çizilir */
  surum: string | number
  etiket: string
  zemin?: (c: CanvasRenderingContext2D, w: number, h: number, px: number) => void
  onde?: (c: CanvasRenderingContext2D, w: number, h: number, px: number) => void
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const son = useRef({ esitle, zemin, onde })
  son.current = { esitle, zemin, onde }
  useEffect(() => {
    const t = ref.current!
    const c = t.getContext('2d')
    if (!c) return
    let [W, H, dpr] = [0, 0, 1]
    const olc = () => {
      dpr = Math.min(2, devicePixelRatio || 1)
      W = t.clientWidth
      H = t.clientHeight
      if (!W || !H) return
      t.width = Math.round(W * dpr)
      t.height = Math.round(H * dpr)
      kutu.boy = (100 * H) / W
    }
    const ciz = () => {
      if (!W) return
      const px = (W / 100) * dpr
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, t.width, t.height)
      son.current.zemin?.(c, t.width, t.height, px)
      for (const p of kutu.l) {
        const tur: TurCizimi = kutu.turler[p.tur]
        const k = p.boy < 1 ? 0.4 + 0.6 * p.boy : 1
        tanecikCiz(c, tur, p.tur, p.x * px, p.y * px, px * k, p.aci)
      }
      son.current.onde?.(c, t.width, t.height, px)
    }
    olc()
    let kare = 0
    let once = 0
    let gorunur = true
    const dongu = (z: number) => {
      const dt = Math.min(0.05, (z - once) / 1000 || 0.016)
      once = z
      if (gorunur && W) {
        son.current.esitle(kutu, false, dt)
        kutu.ilerle(dt)
        ciz()
      }
      kare = requestAnimationFrame(dongu)
    }
    const duragan = () => {
      son.current.esitle(kutu, true, 0)
      kutu.dagit(40)
      ciz()
    }
    if (oynuyor) kare = requestAnimationFrame(dongu)
    else {
      duragan()
      // Yazı tipi sonradan gelirse simgeler doğru çizilsin
      document.fonts?.ready.then(ciz)
    }
    const izle = new ResizeObserver(() => {
      olc()
      if (!oynuyor) duragan()
    })
    izle.observe(t)
    const goz = new IntersectionObserver(([e]) => (gorunur = e.isIntersecting))
    goz.observe(t)
    return () => {
      cancelAnimationFrame(kare)
      izle.disconnect()
      goz.disconnect()
    }
  }, [kutu, oynuyor, oynuyor ? 0 : surum])
  return <canvas ref={ref} role="img" aria-label={etiket} className={className} />
}

/** Taneciğin adını gösteren küçük simge (açıklama satırı ve sayaçlar için) */
export function TanecikSimgesi({ tur, ad, boy = 22 }: { tur: TurCizimi; ad: string; boy?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const t = ref.current!
    const c = t.getContext('2d')
    if (!c) return
    const d = Math.min(3, devicePixelRatio || 1)
    t.width = t.height = boy * d
    const ciz = () => {
      c.clearRect(0, 0, t.width, t.height)
      const olcek = (boy * d) / 2 / (tur.ciz ? 1.25 : 1.08)
      tanecikCiz(c, { ...tur, r: 1 }, `simge-${ad}`, t.width / 2, t.height / 2, olcek)
    }
    ciz()
    document.fonts?.ready.then(ciz)
  }, [tur, ad, boy])
  return <canvas ref={ref} aria-hidden style={{ width: boy, height: boy }} className="shrink-0" />
}
