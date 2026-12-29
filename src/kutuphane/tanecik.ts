import { rastgele } from './rastgele'

/** Kimya simülasyonlarının ortak tanecik modeli. Uzunluklar kutunun enine göredir: en 100 birim. */
export interface TurCizimi {
  /** Yarıçap (birim) */
  r: number
  renk: string
  /** Üstünde yazan simge: tanecik yalnızca renkle ayrılmaz */
  simge?: string
  yazi?: string
  /** Küre yerine kendi çizimi olan tür (molekül) */
  ciz?: (c: CanvasRenderingContext2D, r: number) => void
}
export interface Tanecik {
  no: number
  tur: string
  x: number
  y: number
  vx: number
  vy: number
  aci: number
  /** 0-1: belirme */
  boy: number
  /** Buluşup başka bir türe dönüşecek eşi */
  es?: Tanecik
  /** Hızın kendi katı (sıvıda yavaş, gazda hızlı) */
  hizK?: number
  /** Yeri başkası belirliyorsa (kristal, levha) serbest gezmez */
  sabit?: boolean
  [k: string]: unknown
}

export class TanecikKutusu {
  l: Tanecik[] = []
  en = 100
  boy = 80
  /** Hızın katı; sıcaklıkla büyür */
  hiz = 1
  private no = 0
  r: () => number
  constructor(public turler: Record<string, TurCizimi>, tohum = 7) {
    this.r = rastgele(tohum)
  }
  ekle(tur: string, x = this.r() * this.en, y = this.r() * this.boy, boy = 1): Tanecik {
    const a = this.r() * Math.PI * 2
    const t: Tanecik = { no: this.no++, tur, x, y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, aci: this.r() * 6.28, boy }
    this.l.push(t)
    return t
  }
  sil(t: Tanecik) {
    this.l = this.l.filter((x) => x !== t)
  }
  say(tur: string) {
    return this.l.reduce((n, t) => n + +(t.tur === tur), 0)
  }
  /** Üst üste binmeden yerleştirir; durağan görüntüde de okunur */
  dagit(adim = 60) {
    for (let i = 0; i < adim; i++) this.it(1)
  }
  private it(guc: number) {
    const { l, turler } = this
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        const [a, b] = [l[i], l[j]]
        if (a.es === b || (a.sabit && b.sabit)) continue
        const dx = b.x - a.x
        const dy = b.y - a.y
        const m = turler[a.tur].r + turler[b.tur].r + 0.6
        const d2 = dx * dx + dy * dy
        if (d2 >= m * m) continue
        const d = Math.sqrt(d2) || 0.01
        const k = ((m - d) / d) * 0.5 * guc
        const [pa, pb] = [a.sabit ? 0 : b.sabit ? 2 : 1, b.sabit ? 0 : a.sabit ? 2 : 1]
        a.x -= dx * k * pa
        a.y -= dy * k * pa
        b.x += dx * k * pb
        b.y += dy * k * pb
      }
    for (const t of l) if (!t.sabit) this.sinirla(t)
  }
  /** Verilirse taneciği kendi bölgesinde tutar (sıvı, gaz, kabarcık); verilmezse sınır kutunun kenarıdır */
  sinir: ((t: Tanecik) => void) | null = null
  private sinirla(t: Tanecik) {
    if (this.sinir) return this.sinir(t)
    const r = this.turler[t.tur].r + 0.5
    if (t.x < r) (t.x = r), (t.vx = Math.abs(t.vx))
    if (t.x > this.en - r) (t.x = this.en - r), (t.vx = -Math.abs(t.vx))
    if (t.y < r) (t.y = r), (t.vy = Math.abs(t.vy))
    if (t.y > this.boy - r) (t.y = this.boy - r), (t.vy = -Math.abs(t.vy))
  }
  /** Buluşan iki tanecik: birincisi yeni türe dönüşür, ikincisi yok olur */
  bulusunca: (a: Tanecik, b: Tanecik) => void = () => {}
  ilerle(dt: number) {
    for (const t of this.l) {
      t.boy = Math.min(1, t.boy + dt * 3)
      if (t.sabit) continue
      if (t.es) {
        const dx = t.es.x - t.x
        const dy = t.es.y - t.y
        const d = Math.hypot(dx, dy) || 1
        const v = Math.min(75 * dt, d / 2)
        t.x += (dx / d) * v
        t.y += (dy / d) * v
        continue
      }
      // Suyun çarpmalarıyla yönü sürekli değişen gezinti
      const k = 46 * Math.sqrt(dt)
      t.vx = (t.vx + (this.r() - 0.5) * k) * (1 - 0.9 * dt)
      t.vy = (t.vy + (this.r() - 0.5) * k) * (1 - 0.9 * dt)
      const hiz = this.hiz * (t.hizK ?? 1)
      t.x += t.vx * dt * hiz
      t.y += t.vy * dt * hiz
      t.aci += (t.vx * dt) / 14
    }
    this.it(0.35)
    this.bulustur()
  }
  bulustur(hemen = false) {
    for (const t of [...this.l]) {
      const e = t.es
      if (!e || !this.l.includes(t) || !this.l.includes(e)) continue
      if (hemen || Math.hypot(e.x - t.x, e.y - t.y) < 2.5) {
        t.es = e.es = undefined
        this.bulusunca(t, e)
      }
    }
  }
}

const onbellek = new Map<string, HTMLCanvasElement>()
/** Işıklı küre ve üstünde simgesi */
function kure(c: CanvasRenderingContext2D, r: number, t: TurCizimi) {
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.22, t.renk)
  g.addColorStop(1, t.renk)
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, r, 0, 7)
  c.fill()
  c.lineWidth = Math.max(1, r * 0.09)
  c.strokeStyle = 'rgba(8,15,35,.75)'
  c.stroke()
  if (!t.simge) return
  c.fillStyle = t.yazi ?? '#0b1220'
  let p = r * 1.25
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  do c.font = `800 ${(p -= 0.5)}px "Inter Variable", Inter, Arial, sans-serif`
  while (c.measureText(t.simge).width > r * 1.72)
  c.fillText(t.simge, 0, p * 0.06)
}
/** Türün çizimi bir kez hazırlanır, sonra damga gibi basılır */
export function tanecikCiz(c: CanvasRenderingContext2D, t: TurCizimi, ad: string, x: number, y: number, px: number, aci = 0) {
  const R = Math.max(2, Math.round(t.r * px * 2) / 2)
  const im = `${ad}/${t.renk}/${R}`
  let d = onbellek.get(im)
  if (!d) {
    d = document.createElement('canvas')
    const k = Math.ceil(R * 2.9)
    d.width = d.height = k
    const e = d.getContext('2d')!
    e.translate(k / 2, k / 2)
    if (t.ciz) t.ciz(e, R)
    else kure(e, R, t)
    onbellek.set(im, d)
  }
  c.save()
  c.translate(x, y)
  if (t.ciz && aci) c.rotate(aci)
  c.drawImage(d, -d.width / 2, -d.height / 2)
  c.restore()
}

/** Atomları üst üste binen küreler olarak çizen molekül: [x, y, r, renk, simge?] yarıçapa göre */
export const molekul = (atomlar: [number, number, number, string, string?, string?][]) => (c: CanvasRenderingContext2D, r: number) => {
  for (const [x, y, k, renk, simge, yazi] of atomlar) {
    c.save()
    c.translate(x * r, y * r)
    kure(c, k * r, { r: 1, renk, simge, yazi })
    c.restore()
  }
}
const [OKSIJEN, HIDROJEN] = ['#e5484d', '#f8fafc']
/** Havanın temsilcisi: iki atomlu azot molekülü */
export const HAVA: TurCizimi = { r: 3.6, renk: '#a9b4c4', ciz: molekul([[-0.42, 0, 0.62, '#a9b4c4', 'N'], [0.42, 0, 0.62, '#a9b4c4', 'N']]) }
/** Etanol: iki karbon, bir oksijen */
export const ETANOL: TurCizimi = {
  r: 4.9,
  renk: '#3f4754',
  ciz: molekul([[-0.86, 0.36, 0.24, '#f8fafc'], [-0.72, -0.42, 0.24, '#f8fafc'], [-0.12, -0.6, 0.24, '#f8fafc'], [0.92, 0.3, 0.26, '#f8fafc', 'H'], [-0.5, 0, 0.44, '#4b5563', 'C', '#fff'], [0.06, -0.1, 0.44, '#4b5563', 'C', '#fff'], [0.58, 0.12, 0.44, '#e5484d', 'O', '#fff']]),
}
/** Su: iki O–H bağı arasında 104,5° */
export const SU: TurCizimi = {
  r: 4.3,
  renk: OKSIJEN,
  ciz: molekul([[-0.66, 0.42, 0.44, HIDROJEN, 'H'], [0.66, 0.42, 0.44, HIDROJEN, 'H'], [0, -0.12, 0.66, OKSIJEN, 'O', '#ffffff']]),
}
