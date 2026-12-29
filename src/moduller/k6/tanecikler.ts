import { ETANOL, HAVA, SU, type Tanecik, type TanecikKutusu, type TurCizimi } from '@/kutuphane/tanecik'
import type { Benzetim } from './benzetim'

export const TURLER: Record<'su' | 'etanol' | 'hava', TurCizimi> = {
  su: { ...SU, r: 3.4 },
  etanol: { ...ETANOL, r: 4 },
  hava: { ...HAVA, r: 2.9 },
}
/** Ekrandaki tanecik sayıları: gazlarda sayı basınçla orantılıdır */
export const SISE_KPA = 0.8
export const HAVA_KPA = 5
export function hedefler(b: Benzetim) {
  const p = b.disBasinc
  if (b.duzen === 'sise') return { buhar: Math.round(b.buhar / SISE_KPA), hava: 0, kabarcik: 0 }
  const adet = Math.round(p / HAVA_KPA)
  // Düdüklüde hava, buharla birlikte valften çıkmıştır; basıncı buhar yapar
  return b.duzen === 'duduklu' && b.sicaklik >= 100 ? { buhar: adet, hava: 0, kabarcik: b.kayniyor ? 9 : 0 } : { buhar: 2, hava: adet, kabarcik: b.kayniyor ? Math.max(3, Math.round(p / 14)) : 0 }
}

interface Durum {
  im: string
  /** Kabarcığın merkezi ve yarıçapı */
  k: { x: number; y: number; r: number; t: number } | null
  saat: number
}
type Kutu = TanecikKutusu & { k6?: Durum }
export const yuzey = (k: TanecikKutusu) => k.boy * 0.47

function sinirKur(k: Kutu, d: Durum) {
  k.sinir = (t: Tanecik) => {
    const r = k.turler[t.tur].r + 0.3
    const ys = yuzey(k)
    if (t.bolge === 'kabarcik' && d.k) {
      const dx = t.x - d.k.x
      const dy = t.y - d.k.y
      const u = Math.hypot(dx, dy) || 0.01
      const en = Math.max(0.5, d.k.r - r)
      if (u > en) {
        t.x = d.k.x + (dx / u) * en
        t.y = d.k.y + (dy / u) * en
        t.vx -= (dx / u) * 6
        t.vy -= (dy / u) * 6
      }
      return
    }
    const [ust, alt] = t.bolge === 'sivi' ? [ys + r * 0.8, k.boy - r] : [r, ys - r]
    if (t.bolge === 'sivi' && d.k) {
      const dx = t.x - d.k.x
      const dy = t.y - d.k.y
      const u = Math.hypot(dx, dy) || 0.01
      const en = d.k.r + r * 0.9
      if (u < en) {
        t.x = d.k.x + (dx / u) * en
        t.y = d.k.y + (dy / u) * en
      }
    }
    if (t.x < r) (t.x = r), (t.vx = Math.abs(t.vx))
    if (t.x > k.en - r) (t.x = k.en - r), (t.vx = -Math.abs(t.vx))
    if (t.y < ust) (t.y = ust), (t.vy = Math.abs(t.vy))
    if (t.y > alt) (t.y = alt), (t.vy = -Math.abs(t.vy))
  }
}
const HIZ = { sivi: 0.75, gaz: 2.6, kabarcik: 2 } as const

/** Sıvı, üstündeki gaz ve kabarcık: sayılar benzetimdeki basınçları izler. */
export function esitle(kutu: TanecikKutusu, b: Benzetim, hemen: boolean, dt: number) {
  const k = kutu as Kutu
  const tur = b.duzen === 'sise' ? b.sise.sivi : 'su'
  const im = `${b.duzen}/${tur}/${Math.round(k.boy)}`
  const h = hedefler(b)
  const ekle = (t: string, bolge: keyof typeof HIZ, x: number, y: number, boy = 1) => {
    const p = k.ekle(t, x, y, boy)
    p.bolge = bolge
    p.hizK = HIZ[bolge]
    return p
  }
  const ys = yuzey(k)
  if (k.k6?.im !== im) {
    k.k6 = { im, k: null, saat: 0 }
    sinirKur(k, k.k6)
    k.l = []
    const r = TURLER[tur].r
    const alan = k.en * (k.boy - ys)
    const n = Math.min(60, Math.round((alan / (Math.PI * r * r)) * (tur === 'su' ? 0.56 : 0.58)))
    for (let i = 0; i < n; i++) ekle(tur, 'sivi', k.r() * k.en, ys + k.r() * (k.boy - ys))
    k.dagit(120)
  }
  const d = k.k6!
  k.hiz = 0.75 + b.suSicakligi / 160
  const l = (bolge: string, t?: string) => k.l.filter((x) => x.bolge === bolge && (!t || x.tur === t))

  // Kabarcık: dipte küçük doğar, yükselirken büyür, yüzeyde açılır
  if (h.kabarcik && !d.k) {
    d.k = { x: k.en * (0.3 + 0.4 * k.r()), y: k.boy - 5, r: 4, t: 0 }
    if (hemen) Object.assign(d.k, { x: k.en / 2, y: (ys + k.boy) / 2 + 1 })
    for (let i = 0; i < h.kabarcik; i++) ekle(tur, 'kabarcik', d.k.x + (k.r() - 0.5) * 6, d.k.y + (k.r() - 0.5) * 6, hemen ? 1 : 0.2)
  }
  if (d.k) {
    const c = d.k
    const enBuyuk = Math.min((k.boy - ys) * 0.42, 12.5)
    if (hemen) c.r = enBuyuk
    else {
      c.t += dt
      c.r = Math.min(enBuyuk, 4 + c.t * 5)
      c.y -= dt * (3 + c.t * 4.5)
      c.x += Math.sin(c.t * 3) * dt * 4
    }
    if (!h.kabarcik || c.y - c.r * 0.7 < ys) {
      for (const t of l('kabarcik')) {
        t.bolge = 'gaz'
        t.hizK = HIZ.gaz
        t.vy = -Math.abs(t.vy) - 8
      }
      d.k = null
    }
  }
  // Üstteki gaz: eksikse girer, fazlaysa yukarıdan çıkar
  const denkle = (t: string, hedef: number) => {
    const var_ = l('gaz', t)
    for (let i = var_.length; i < hedef; i++) ekle(t, 'gaz', k.r() * k.en, t === 'hava' ? k.r() * ys * 0.8 : ys - 5, hemen ? 1 : 0)
    if (var_.length > hedef) {
      const cik = var_.sort((a, c) => a.y - c.y)
      const n = hemen || t === 'hava' || b.duzen === 'sise' ? var_.length - hedef : Math.max(0, var_.length - hedef - h.kabarcik)
      for (const x of cik.slice(0, n)) k.sil(x)
    }
  }
  denkle('hava', h.hava)
  denkle(tur, h.buhar)
  if (hemen) {
    // Durağan görüntüde gaz tanecikleri üst bölüme eşit dağılır
    const g = l('gaz')
    const sutun = Math.max(1, Math.ceil(Math.sqrt((g.length * k.en) / Math.max(1, ys))))
    const satir = Math.max(1, Math.ceil(g.length / sutun))
    g.forEach((t, i) => {
      t.x = ((i % sutun) + 0.5 + 0.22 * Math.sin(t.no * 7)) * (k.en / sutun)
      t.y = (Math.floor(i / sutun) + 0.5 + 0.2 * Math.cos(t.no * 5)) * (ys / satir)
    })
    return
  }
  // Yüzeyden ayrılan ve yüzeye dönen: dengede ikisi eşittir
  d.saat += dt
  if (d.saat > 0.7 && !h.kabarcik) {
    d.saat = 0
    const gaz = l('gaz', tur).sort((a, c) => c.y - a.y)[0]
    const siv = l('sivi', tur).sort((a, c) => a.y - c.y)[Math.floor(k.r() * 4)]
    if (gaz && siv && gaz.y > ys * 0.55) {
      gaz.bolge = 'sivi'
      gaz.hizK = HIZ.sivi
      siv.bolge = 'gaz'
      siv.hizK = HIZ.gaz
      siv.y = ys - 5
      siv.vy = -14
    }
  }
}
