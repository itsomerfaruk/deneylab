import { useRef } from 'react'
import { CizimTuvali, YAZI } from '@/bilesenler/CizimTuvali'
import { rastgele } from '@/kutuphane/rastgele'
import { BOY, BakteriAlani, EN, type Bakteri } from './bakteriler'

/** Dirençli bakterinin işareti: renk, halka ve "D" harfi birlikte */
export const RENK = { duyarli: '#5b8f9c', direncli: '#c2570c' }
const yol = (c: CanvasRenderingContext2D, L: number, r: number) => {
  c.beginPath()
  c.arc(-L / 2 + r, 0, r, Math.PI / 2, -Math.PI / 2)
  c.arc(L / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2)
  c.closePath()
}
/** Bakterinin DNA'sı: halka biçimli, katlanmış tek iplik. gen: direnç geni görünür */
function dna(c: CanvasRenderingContext2D, L: number, k: number, faz: number, gen: boolean) {
  const n = 90
  const nokta = (i: number): [number, number] => {
    const a = (i / n) * 2 * Math.PI
    const d = 1 + 0.42 * Math.sin(a * 7 + faz * 0.6) + 0.2 * Math.sin(a * 11 + 2)
    return [Math.cos(a) * (L / 2 - EN * 0.75) * k * (0.86 + 0.14 * d), Math.sin(a) * EN * 0.24 * k * d]
  }
  const ciz = (a: number, b: number) => {
    c.beginPath()
    for (let i = a; i <= b; i++) c.lineTo(...nokta(i))
    c.stroke()
  }
  c.strokeStyle = 'rgba(49,46,129,.62)'
  c.lineWidth = 0.34 * k
  ciz(0, n)
  if (!gen) return
  c.strokeStyle = '#fff'
  c.lineWidth = 1.5 * k
  ciz(38, 52)
  c.strokeStyle = '#c2410c'
  c.lineWidth = 1.0 * k
  ciz(38, 52)
}
export function bakteriCiz(c: CanvasRenderingContext2D, b: Pick<Bakteri, 'direncli' | 'bol' | 'olum' | 'ad' | 'faz'>, k: number, o: { isaret?: boolean; gen?: boolean; aci: number; secili?: boolean }) {
  const sol = 1 - (b.olum ?? 0)
  c.globalAlpha = sol
  const u = b.bol ?? 0
  const L = BOY * (1 + u)
  const r = (EN / 2) * k * (b.olum === undefined ? 1 : 1 + 0.12 * b.olum)
  const g = c.createLinearGradient(0, -r, 0, r)
  const soluk = b.olum !== undefined
  const [acik, orta, koyu] = soluk ? ['#f1f5f7', '#dfe6ea', '#c3cdd3'] : o.isaret && b.direncli ? ['#ffd9b3', '#f0a765', '#c56a24'] : ['#d3ebee', '#93bfc8', '#5b8f9c']
  g.addColorStop(0, koyu)
  g.addColorStop(0.3, acik)
  g.addColorStop(0.62, orta)
  g.addColorStop(1, koyu)
  yol(c, L * k, r)
  c.fillStyle = g
  c.fill()
  c.lineWidth = 0.42 * k
  c.strokeStyle = soluk ? '#94a3b8' : o.isaret && b.direncli ? '#7c2d12' : '#28505b'
  c.setLineDash(soluk ? [1.2 * k, 1 * k] : [])
  c.stroke()
  c.setLineDash([])
  if (u > 0) {
    dna(c, BOY, k, b.faz, !!o.gen && b.direncli)
    // Ortada yeni duvar oluşur, iki yavru ayrılır
    const d = r * Math.max(0, (u - 0.35) / 0.65)
    c.fillStyle = '#e9eee9'
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(-d * 0.9, s * r * 1.1)
      c.quadraticCurveTo(0, s * (r - d), d * 0.9, s * r * 1.1)
      c.fill()
    }
  } else if (!soluk) dna(c, BOY, k, b.faz, !!o.gen && b.direncli)
  if ((o.isaret && b.direncli && !soluk) || o.secili) {
    c.beginPath()
    c.ellipse(0, 0, (L * k) / 2 + 1.5 * k, r + 1.5 * k, 0, 0, 7)
    c.strokeStyle = o.secili ? '#1d4ed8' : '#9a3412'
    c.lineWidth = (o.secili ? 0.9 : 0.55) * k
    c.stroke()
  }
  const yazi = b.ad ?? (o.isaret && b.direncli && !soluk ? 'D' : '')
  if (yazi) {
    c.rotate(-o.aci)
    // Harfli bakteride yazı yanda durur; DNA'sı görünür kalır
    if (b.ad) c.translate(0, -(Math.abs(Math.sin(o.aci)) * BOY * 0.5 + 3.6) * k)
    c.font = `800 ${3.9 * k}px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineWidth = 1.1 * k
    c.strokeStyle = 'rgba(255,255,255,.95)'
    c.strokeText(yazi, 0, 0.2 * k)
    c.fillStyle = b.direncli && o.isaret ? '#7c2d12' : '#0f172a'
    c.fillText(yazi, 0, 0.2 * k)
  }
  c.globalAlpha = 1
}
/** Virüs: çevresi çıkıntılı küçük küre; ölçeği bilerek büyütülmüştür */
function virusCiz(c: CanvasRenderingContext2D, k: number, faz: number) {
  c.rotate(faz)
  c.strokeStyle = '#86198f'
  c.fillStyle = '#86198f'
  c.lineWidth = 0.28 * k
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283
    c.beginPath()
    c.moveTo(Math.cos(a) * 1.2 * k, Math.sin(a) * 1.2 * k)
    c.lineTo(Math.cos(a) * 1.75 * k, Math.sin(a) * 1.75 * k)
    c.stroke()
    c.beginPath()
    c.arc(Math.cos(a) * 1.8 * k, Math.sin(a) * 1.8 * k, 0.24 * k, 0, 7)
    c.fill()
  }
  const g = c.createRadialGradient(-0.4 * k, -0.4 * k, 0, 0, 0, 1.3 * k)
  g.addColorStop(0, '#f5d0fe')
  g.addColorStop(1, '#c026d3')
  c.beginPath()
  c.arc(0, 0, 1.25 * k, 0, 7)
  c.fillStyle = g
  c.fill()
}

/** Mikroskop alanı. Hareket sürerken kendi saatiyle akar; durağanken hedef sayıları doğrudan gösterir. */
export function MikroskopTuvali({ alan, hazirla, oynuyor, surum, isaret, genGoster, secili, virus = 0, etiket, className }: {
  alan: BakteriAlani
  /** Her kareden önce: sayıları benzetime uydurur. hemen: durağan görüntü */
  hazirla: (a: BakteriAlani, hemen: boolean, dt: number) => void
  oynuyor: boolean
  surum: string
  /** Dirençliler halka ve D ile işaretlenir */
  isaret: boolean
  /** Bu bakterinin DNA'sındaki direnç geni görünür */
  genGoster: (b: Bakteri) => boolean
  secili?: string | null
  virus?: number
  etiket: string
  className?: string
}) {
  const saat = useRef(0)
  return (
    <CizimTuvali
      oynuyor={oynuyor}
      surum={surum}
      etiket={etiket}
      className={className}
      ciz={(c, w, h, px, dt) => {
        const k = w / 100
        alan.boy = h / k
        hazirla(alan, dt === 0, dt)
        if (dt) alan.ilerle(dt)
        saat.current += dt
        const z = c.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, w * 0.62)
        z.addColorStop(0, '#f1f4ee')
        z.addColorStop(1, '#cfd8d2')
        c.fillStyle = z
        c.fillRect(0, 0, w, h)
        // Alanda yüzen küçük tanecikler
        const r = rastgele(3)
        c.fillStyle = 'rgba(71,85,105,.13)'
        for (let i = 0; i < 40; i++) {
          c.beginPath()
          c.arc(((r() * w + saat.current * 2 * px) % w), r() * h, (0.2 + r() * 0.35) * k, 0, 7)
          c.fill()
        }
        const cizilen = (b: Bakteri) => {
          c.save()
          c.translate(b.x * k, b.y * k)
          c.rotate(b.aci)
          bakteriCiz(c, b, k, { isaret, gen: genGoster(b), aci: b.aci, secili: !!secili && b.ad === secili })
          c.restore()
        }
        for (const b of alan.l) if (b.olum !== undefined) cizilen(b)
        for (const b of alan.l) if (b.olum === undefined) cizilen(b)
        const v = rastgele(11)
        for (let i = 0; i < virus; i++) {
          const [x, y, f] = [v(), v(), v() * 6.28]
          c.save()
          c.translate((4 + x * 92 + Math.sin(saat.current * 0.5 + f) * 1.4) * k, (4 + y * (alan.boy - 8) + Math.cos(saat.current * 0.4 + f * 2) * 1.4) * k)
          virusCiz(c, k, f + saat.current * 0.15)
          c.restore()
        }
        // Ölçek çizgisi: bakterinin boyu 2 µm
        c.fillStyle = 'rgba(255,255,255,.82)'
        c.fillRect(w - (BOY + 5) * k, h - 7.6 * k, (BOY + 5) * k, 7.6 * k)
        c.strokeStyle = c.fillStyle = '#0f172a'
        c.lineWidth = 0.5 * k
        c.beginPath()
        c.moveTo(w - (BOY + 2.5) * k, h - 1.9 * k)
        c.lineTo(w - 2.5 * k, h - 1.9 * k)
        c.stroke()
        c.font = `700 ${3.4 * k}px ${YAZI}`
        c.textAlign = 'center'
        c.textBaseline = 'alphabetic'
        c.fillText('2 µm', w - (BOY / 2 + 2.5) * k, h - 3.1 * k)
      }}
    />
  )
}
/** Açıklama satırındaki küçük bakteri */
export const BakteriSimgesi = ({ direncli }: { direncli: boolean }) => (
  <CizimTuvali oynuyor={false} surum="" etiket="" className="h-6 w-12 shrink-0" ciz={(c, w, h) => {
    c.translate(w / 2, h / 2)
    bakteriCiz(c, { direncli, faz: 0 }, w / 18, { isaret: true, aci: 0 })
  }} />
)
