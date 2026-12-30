import { molekul, tanecikCiz, type TanecikKutusu, type TurCizimi } from '@/kutuphane/tanecik'
import type { Benzetim } from './benzetim'
import { volt, mA } from './bicim'
import { METAL, tepkimeOlur, type Metal } from './fizik'

export type IyonId = Metal | 'so4' | 'no3' | 'k'
type TurId = IyonId | `${Metal}0` | 'seker'
const ATOM_R = 3.2
/** İyonların ve atomların üstünde simgesi yazar */
export const TURLER: Record<TurId, TurCizimi> = {
  zn: { r: 3.2, renk: '#a9c1d9', simge: 'Zn²⁺' },
  fe: { r: 3.2, renk: '#a5dcae', simge: 'Fe²⁺' },
  cu: { r: 3.2, renk: '#7db2ff', simge: 'Cu²⁺' },
  ag: { r: 3.2, renk: '#e7e9ee', simge: 'Ag⁺' },
  so4: { r: 3.7, renk: '#ffe18a', simge: 'SO₄²⁻' },
  no3: { r: 3.4, renk: '#ffbd97', simge: 'NO₃⁻' },
  k: { r: 3.1, renk: '#cbbcff', simge: 'K⁺' },
  zn0: { r: ATOM_R, renk: '#8c99a8', simge: 'Zn', yazi: '#ffffff' },
  fe0: { r: ATOM_R, renk: '#5d646d', simge: 'Fe', yazi: '#ffffff' },
  cu0: { r: ATOM_R, renk: '#b85c2b', simge: 'Cu', yazi: '#ffffff' },
  ag0: { r: ATOM_R, renk: '#c4cad1', simge: 'Ag' },
  seker: { r: 3.1, renk: '#4b5563', ciz: molekul([[-0.62, -0.2, 0.36, '#4b5563'], [-0.42, 0.4, 0.34, '#e5484d'], [-0.05, -0.02, 0.38, '#e5484d'], [0.4, -0.42, 0.36, '#4b5563'], [0.62, 0.22, 0.36, '#4b5563'], [0.12, 0.55, 0.3, '#f8fafc'], [-0.8, 0.22, 0.24, '#f8fafc'], [0.86, -0.2, 0.26, '#e5484d']]) },
}
export const anyon = (m: Metal): 'so4' | 'no3' => (m === 'ag' ? 'no3' : 'so4')

interface Hal {
  im: string
  olay: number
}
type Kutu = TanecikKutusu & { k23?: Hal }

// --- Görev 1: levhanın yüzeyi ---
const G1 = { yuzey: 17, ara: 6.5, olay: 3 }
/** Bir olayda bir atom ayrılır; gümüş iyonu bir elektron aldığı için iki tane birikir */
const g1Olay = (b: Benzetim) => (tepkimeOlur(b.denemeBilgi.levha, b.denemeBilgi.iyon) ? Math.floor((b.ilerleme[b.deneme] ?? 0) * G1.olay + 1e-6) : 0)
export const levhaVar = (b: Benzetim) => (b.dalma[b.deneme] ?? 0) >= 1

function g1Esitle(k: Kutu, b: Benzetim, hemen: boolean, dt: number) {
  const { levha, iyon } = b.denemeBilgi
  const [olay, var_] = [g1Olay(b), levhaVar(b)]
  const im = `${b.deneme}/${var_}/${Math.round(k.boy)}`
  const q = METAL[levha].n / METAL[iyon].n
  const satir = Math.floor((k.boy - 3) / G1.ara)
  const Y = (i: number) => (k.boy - (satir - 1) * G1.ara) / 2 + i * G1.ara
  k.sinir = (t) => {
    const r = k.turler[t.tur].r + 0.4
    const sol = var_ ? G1.yuzey + ATOM_R * 2 + 1 : 0
    if (t.x < sol + r) (t.x = sol + r), (t.vx = Math.abs(t.vx))
    if (t.x > k.en - r) (t.x = k.en - r), (t.vx = -Math.abs(t.vx))
    if (t.y < r) (t.y = r), (t.vy = Math.abs(t.vy))
    if (t.y > k.boy - r) (t.y = k.boy - r), (t.vy = -Math.abs(t.vy))
  }
  if (k.k23?.im !== im) {
    k.k23 = { im, olay: 0 }
    k.l = []
    if (var_) for (let i = 0; i < satir; i++) for (const x of [G1.yuzey - G1.ara, G1.yuzey]) Object.assign(k.ekle(`${levha}0`, x, Y(i)), { sabit: true, sira: i, yuzey: x === G1.yuzey })
    const n = 4 * (iyon === 'ag' ? 1.5 : 1)
    for (let i = 0; i < n; i++) k.ekle(iyon, 34 + k.r() * 60)
    for (let i = 0; i < n; i++) k.ekle(anyon(iyon), 34 + k.r() * 60)
    k.dagit(90)
  }
  const h = k.k23!
  while (h.olay < olay) {
    const sira = Math.min(satir - 1, 1 + h.olay * 3)
    h.olay++
    // Atom elektronlarını bırakır, iyon olup çözeltiye geçer
    const atom = k.l.find((t) => t.yuzey && t.sira === sira)
    if (atom) Object.assign(atom, { tur: levha, sabit: false, yuzey: false, x: G1.yuzey + ATOM_R * 2 + 5, vx: 26, vy: (k.r() - 0.5) * 16 })
    // Yakındaki iyonlar elektronları alıp levhanın yüzeyinde atoma dönüşür
    for (let i = 0; i < q; i++) {
      const y = Y(sira) + (q > 1 ? (i ? 3.4 : -3.4) : 0)
      const t = k.l.filter((x) => x.tur === iyon && !x.gider).sort((a, c) => a.x + Math.abs(a.y - y) - c.x - Math.abs(c.y - y))[0]
      if (t) Object.assign(t, { sabit: true, gider: true, gx: G1.yuzey + (q > 1 ? 3 : 0), gy: y, ax: G1.yuzey, ay: Y(sira) })
    }
  }
  for (const t of k.l) {
    if (!t.gider) continue
    const [dx, dy] = [(t.gx as number) - t.x, (t.gy as number) - t.y]
    const d = Math.hypot(dx, dy)
    const adim = hemen ? 1e3 : 30 * dt
    if (d <= adim) Object.assign(t, { x: t.gx, y: t.gy, gider: false, tur: `${iyon}0` })
    else (t.x += (dx / d) * adim), (t.y += (dy / d) * adim)
  }
}

// --- Pil: iki kap, tel ve köprü ---
/** Çizimin ölçüleri (birim): kutunun eni 100, boyu 60 */
export const P = { tel: 5.5, ust: 25, levha: [3, 12] as const, kap: [2, 44] as const, levhaUst: 13, alt: 58.5, kol: 39, kopruUst: 17, kopruAlt: 40, boru: 9.4 }
const ayna = (x: number, sag: boolean) => (sag ? 100 - x : x)

/** Bir yarı hücrede çizilen iyonlar; bütün yükler birbirini götürür */
export function iyonlar(b: Benzetim, yan: 'sol' | 'sag'): Partial<Record<IyonId, number>> {
  const h = b[yan]
  if (!h.iyon) return {}
  const m = h.iyon
  const cift = 2 / METAL[m].n
  const A = anyon(m)
  const topla = (l: [IyonId, number][]) => l.reduce<Partial<Record<IyonId, number>>>((t, [a, n]) => (n > 0 ? { ...t, [a]: (t[a] ?? 0) + n } : t), {})
  const say = (metal: number, an: number, k: number, no3: number) => topla([[m, metal * cift], [A, an * (A === 'no3' ? 2 : 1)], ['k', k], ['no3', no3]])
  if (b.gorev === 'g5' && !b.derisim) {
    // 1 M için 2 iyon çizilir; son iyon, pil bitene kadar durur
    const cu = b.tukendi ? 0 : Math.max(1, Math.round(b.derisimler.cu * 2))
    return m === 'cu' ? say(cu, 2, (2 - cu) * 2, 0) : say(4 - cu, 2, 0, (2 - cu) * 2)
  }
  if (b.derisim) return b.derisimler[m as 'zn'] < 0.5 ? say(1, 1, 0, 0) : say(3, 3, 0, 0)
  const aktif = b.olay > 0 && b.anot !== null
  if (m === b.katot) return aktif ? say(2, 3, 2, 0) : say(3, 3, 0, 0)
  return aktif ? say(3, 2, 0, 2) : say(2, 2, 0, 0)
}

/** Tepkimenin levhada olduğu yükseklik; her olayda değişir */
const olayY = (n: number) => 33 + ((n * 7) % 21)

function pilEsitle(k: Kutu, b: Benzetim, hemen: boolean, dt: number) {
  const im = `${b.sol.iyon}/${b.sag.iyon}/${b.derisim}/${b.gorev}`
  k.sinir = (t) => {
    const sag = t.yan === 'sag'
    const r = k.turler[t.tur].r + 0.3
    let x = ayna(t.x, sag)
    const [x0, x1] = [P.levha[1] + r + 0.6, P.kap[1] - r]
    if (x < x0) (x = x0), (t.vx = Math.abs(t.vx) * (sag ? -1 : 1))
    if (x > x1) (x = x1), (t.vx = -Math.abs(t.vx) * (sag ? -1 : 1))
    if (t.y < P.ust + r) (t.y = P.ust + r), (t.vy = Math.abs(t.vy))
    if (t.y > P.alt - r) (t.y = P.alt - r), (t.vy = -Math.abs(t.vy))
    // Köprünün kolu iyonlara yer bırakmaz
    if (b.kopru !== 'yok' && !t.cikti) {
      const [yari, alt] = [P.boru / 2 + r, P.kopruAlt + r]
      if (t.y < alt && x > P.kol - yari) {
        if (alt - t.y < x - (P.kol - yari)) (t.y = alt), (t.vy = Math.abs(t.vy))
        else (x = P.kol - yari), (t.vx = -Math.abs(t.vx) * (sag ? -1 : 1))
      }
    }
    t.x = ayna(x, sag)
  }
  if (k.k23?.im !== im) {
    k.k23 = { im, olay: b.olay }
    k.l = []
  }
  const h = k.k23!
  const ilk = k.l.length === 0
  if (b.olay < h.olay) h.olay = b.olay
  const yeniOlay = !hemen && b.olay > h.olay && b.akiyor
  if (yeniOlay || b.olay > h.olay) {
    const y = olayY(h.olay)
    h.olay = b.olay
    if (yeniOlay) {
      const [a, c] = b.saga ? (['sol', 'sag'] as const) : (['sag', 'sol'] as const)
      // Anottan ayrılan iyon çözeltiye katılır, katoda varan iyon atom olur
      Object.assign(k.ekle(b.anot!, ayna(21, a === 'sag'), y), { yan: a, vx: a === 'sol' ? 12 : -12 })
      k.l = k.l.filter((t) => !t.gider)
      for (let i = 0; i < 2; i++) {
        const y2 = P.kopruAlt + 3
        Object.assign(k.ekle('no3', ayna(P.kol + (i ? 2 : -2), a === 'sag'), y2 + i * 2, 0.5), { yan: a, vy: 14 })
        Object.assign(k.ekle('k', ayna(P.kol + (i ? 2 : -2), c === 'sag'), y2 + i * 2, 0.5), { yan: c, vy: 14 })
      }
    }
  }
  // Çizilen iyon sayıları hesaptaki sayılara eşitlenir; fazlalığın en eskisi çıkar
  for (const yan of ['sol', 'sag'] as const) {
    const hedef = iyonlar(b, yan)
    for (const tur of ['zn', 'fe', 'cu', 'ag', 'so4', 'no3', 'k'] as const) {
      const l = k.l.filter((t) => t.yan === yan && t.tur === tur && !t.gider)
      const gidenler = k.l.filter((t) => t.yan === yan && t.tur === tur && t.gider).length
      const n = (hedef[tur] ?? 0) - gidenler
      for (const t of l.slice(0, Math.max(0, l.length - n))) k.sil(t)
      for (let i = l.length; i < n; i++) Object.assign(k.ekle(tur, ayna(17 + k.r() * 17, yan === 'sag'), P.ust + 5 + k.r() * 27, hemen || ilk ? 1 : 0), { yan })
    }
  }
  if (ilk) k.dagit(120)
  // Katoda yaklaşan iyon(lar)
  if (b.akiyor && !hemen && b.olayP > 0.25) {
    const c = b.saga ? 'sag' : 'sol'
    const q = 2 / METAL[b.katot!].n
    const y = olayY(b.olay)
    if (!k.l.some((t) => t.gider))
      k.l.filter((t) => t.yan === c && t.tur === b.katot).sort((u, v) => Math.abs(u.y - y) - Math.abs(v.y - y)).slice(0, q).forEach((t, i) => Object.assign(t, { gider: true, sabit: true, gy: y + (q > 1 ? (i ? 4 : -4) : 0) }))
    const kalan = Math.max(0.02, 1 - b.olayP)
    for (const t of k.l) {
      if (!t.gider) continue
      const f = Math.min(1, dt / kalan / 1.1)
      t.x += (ayna(P.levha[1] + 2.4, c === 'sag') - t.x) * f
      t.y += ((t.gy as number) - t.y) * f
    }
  }
}
export function esitle(kutu: TanecikKutusu, b: Benzetim, hemen: boolean, dt: number) {
  if (b.gorev === 'g1') g1Esitle(kutu, b, hemen, dt)
  else pilEsitle(kutu, b, hemen, dt)
}

// --- Çizim ---
type C = CanvasRenderingContext2D
const YAZI = 'Inter, Arial, sans-serif'
const COZ: Record<Metal, string> = { zn: '#e6eef5', fe: '#dcefdc', cu: '#bcd8fb', ag: '#eceff3' }
const yazi = (c: C, s: string, x: number, y: number, px: number, renk = '#0f172a', yer: CanvasTextAlign = 'center') => {
  c.font = `700 ${px}px ${YAZI}`
  c.textAlign = yer
  c.textBaseline = 'middle'
  c.fillStyle = renk
  c.fillText(s, x, y)
}
const elektron = (c: C, x: number, y: number, r: number) => {
  c.fillStyle = '#0f172a'
  c.beginPath()
  c.arc(x, y, r, 0, 7)
  c.fill()
  yazi(c, 'e⁻', x, y + r * 0.06, r * 1.25, '#ffe14d')
}
const ok = (c: C, x: number, y: number, yon: number, boy: number, renk: string, dik = false) => {
  c.save()
  c.translate(x, y)
  if (dik) c.rotate(Math.PI / 2)
  c.scale(yon, 1)
  c.fillStyle = renk
  c.beginPath()
  c.moveTo(boy, 0)
  c.lineTo(boy * 0.35, boy * 0.42)
  c.lineTo(boy * 0.35, boy * 0.15)
  c.lineTo(-boy, boy * 0.15)
  c.lineTo(-boy, -boy * 0.15)
  c.lineTo(boy * 0.35, -boy * 0.15)
  c.lineTo(boy * 0.35, -boy * 0.42)
  c.fill()
  c.restore()
}
/** Köprünün orta çizgisi: 0 sol uç, 1 sağ uç */
function kopruYolu(s: number, kay: number): [number, number] {
  const R = 6
  const kol = P.kopruAlt - P.kopruUst - R
  const ust = 100 - 2 * P.kol - 2 * R
  const yay = (Math.PI / 2) * R
  let u = Math.max(0, Math.min(1, s)) * (2 * kol + 2 * yay + ust)
  const [x0, x1, y0] = [P.kol, 100 - P.kol, P.kopruUst]
  if (u < kol) return [x0 + kay, P.kopruAlt - u]
  u -= kol
  if (u < yay) {
    const a = u / R
    return [x0 + R - (R - kay) * Math.cos(a), y0 + R - (R - kay) * Math.sin(a)]
  }
  u -= yay
  if (u < ust) return [x0 + R + u, y0 + kay]
  u -= ust
  if (u < yay) {
    const a = u / R
    return [x1 - R + (R - kay) * Math.sin(a), y0 + R - (R - kay) * Math.cos(a)]
  }
  return [x1 - kay, y0 + R + (u - yay)]
}
const telYolu = (s: number): [number, number] => {
  const x0 = (P.levha[0] + P.levha[1]) / 2
  const [dik, yatay] = [P.levhaUst - P.tel + 6, 100 - 2 * x0]
  const u = s * (2 * dik + yatay)
  if (u < dik) return [x0, P.levhaUst + 6 - u]
  if (u < dik + yatay) return [x0 + u - dik, P.tel]
  return [100 - x0, P.tel + u - dik - yatay]
}

export function pilZemini(c: C, b: Benzetim, px: number, w: number, h: number, goster: boolean) {
  c.fillStyle = '#f7f9fc'
  c.fillRect(0, 0, w, h)
  for (const yan of ['sol', 'sag'] as const) {
    const sag = yan === 'sag'
    const X = (x: number) => ayna(x, sag) * px
    const kutu = (x0: number, x1: number, y0: number, y1: number) => [Math.min(X(x0), X(x1)), y0 * px, (x1 - x0) * px, (y1 - y0) * px] as const
    const { metal, iyon } = b[yan]
    if (iyon) {
      c.fillStyle = COZ[iyon]
      if (iyon === 'cu') c.globalAlpha = b.gorev === 'g5' ? 0.12 + 0.88 * Math.min(1, b.derisimler.cu) : 1
      c.fillRect(...kutu(P.kap[0], P.kap[1], P.ust, P.alt))
      c.globalAlpha = 1
    }
    c.strokeStyle = '#64748b'
    c.lineWidth = px * 0.7
    c.beginPath()
    c.moveTo(X(P.kap[0]), (P.ust - 5) * px)
    c.lineTo(X(P.kap[0]), P.alt * px)
    c.lineTo(X(P.kap[1]), P.alt * px)
    c.lineTo(X(P.kap[1]), (P.ust - 5) * px)
    c.stroke()
    if (!metal) continue
    const t = TURLER[`${metal}0`]
    c.fillStyle = t.renk
    c.globalAlpha = 0.35
    c.fillRect(...kutu(P.levha[0], P.levha[1], P.levhaUst, P.alt - 2))
    c.globalAlpha = 1
    for (let y = P.levhaUst + 11; y < P.alt - 3.5; y += 6) tanecikCiz(c, t, `${metal}0`, X((P.levha[0] + P.levha[1]) / 2), y * px, px * 0.98, 0)
  }
  // Tel
  if (b.tel && b.sol.metal && b.sag.metal) {
    c.strokeStyle = '#475569'
    c.lineWidth = px * 4.2
    c.lineJoin = 'round'
    c.beginPath()
    for (let i = 0; i <= 60; i++) {
      const [x, y] = telYolu(i / 60)
      if (y > P.levhaUst && i) continue
      if (i) c.lineTo(x * px, y * px)
      else c.moveTo(x * px, Math.min(y, P.levhaUst) * px)
    }
    c.lineTo(ayna((P.levha[0] + P.levha[1]) / 2, true) * px, P.levhaUst * px)
    c.stroke()
    c.strokeStyle = '#e2e8f0'
    c.lineWidth = px * 3.2
    c.stroke()
  }
  // Köprü
  const kopru = b.kalkan ?? b.kopru
  if (kopru !== 'yok') {
    c.save()
    c.translate(0, -(1 - b.kopruY) * 26 * px)
    c.globalAlpha = 0.25 + 0.75 * b.kopruY
    c.lineCap = 'butt'
    for (const [renk, en] of [['#64748b', P.boru], [kopru === 'kno3' ? '#eef3ff' : '#f6efe4', P.boru - 1.3]] as const) {
      c.strokeStyle = renk
      c.lineWidth = en * px
      c.beginPath()
      for (let i = 0; i <= 50; i++) {
        const [x, y] = kopruYolu(i / 50, 0)
        if (i) c.lineTo(x * px, y * px)
        else c.moveTo(x * px, y * px)
      }
      c.stroke()
    }
    const s = b.olay + b.olayP
    if (kopru === 'seker') for (let i = 0; i < 9; i++) {
      const [x, y] = kopruYolu((i + 0.5) / 9, (i % 2 ? 1.6 : -1.6) + Math.sin(b.zaman * 1.3 + i) * 0.4)
      tanecikCiz(c, { ...TURLER.seker, r: 1 }, 'kopru-seker', x * px, y * px, px * 2.4, i * 1.7 + b.zaman * 0.6)
    }
    else {
      // Bir olayda 2 K⁺ katodun, 2 NO₃⁻ anodun kabına geçer
      const N = 6
      for (const [tur, yon, kay] of [['k', b.saga ? 1 : -1, -2.15], ['no3', b.saga ? -1 : 1, 2.15]] as const)
        for (let i = 0; i < N; i++) {
          const u = (((i + 0.5 + yon * s * 2) / N) % 1 + 1) % 1
          const [x, y] = kopruYolu(u, kay)
          tanecikCiz(c, { ...TURLER[tur], r: 1 }, `kopru-${tur}`, x * px, y * px, px * 2.05, 0)
        }
    }
    // Pamuk tıkaçlar
    c.fillStyle = '#fff'
    c.strokeStyle = '#94a3b8'
    c.lineWidth = px * 0.4
    for (const x of [P.kol, 100 - P.kol]) {
      c.beginPath()
      c.ellipse(x * px, P.kopruAlt * px, 3.9 * px, 1.3 * px, 0, 0, 7)
      c.fill()
      c.stroke()
    }
    c.restore()
  }
  if (goster && b.akiyor) {
    // Köprüden çıkan iyonların yönü: K⁺ katodun, NO₃⁻ anodun kabına
    ok(c, ayna(P.kol + 0.2, b.saga) * px, 45.5 * px, 1, px * 2.8, '#6d28d9', true)
    ok(c, ayna(P.kol + 0.2, !b.saga) * px, 45.5 * px, 1, px * 2.8, '#c2410c', true)
  }
}
export function pilOnu(c: C, b: Benzetim, px: number, w: number, goster: boolean) {
  const devre = b.tel && b.sol.metal && b.sag.metal
  if (devre) {
    // Elektronlar yalnızca telde ve levhalarda ilerler; bir olayda telden 2 elektron geçer
    const N = 13
    const s = b.olay + b.olayP
    const yon = goster && b.anot ? (b.saga ? 1 : -1) : 0
    for (let i = 0; i < N; i++) {
      const u = (((i + 0.5 + yon * s * 2) / N) % 1 + 1) % 1
      const [x, y] = telYolu(u)
      elektron(c, x * px, y * px, px * 1.75)
    }
    // Ölçü aleti
    const [bw, bh] = [25, 8.6]
    c.fillStyle = '#1e293b'
    c.beginPath()
    c.roundRect(w / 2 - (bw / 2) * px, (P.tel - bh / 2) * px, bw * px, bh * px, px * 1.6)
    c.fill()
    yazi(c, b.alet === 'volt' ? volt(b.voltmetre) : mA(b.miliamper), w / 2, (P.tel + 0.2) * px, px * 5, '#7dfcb0')
    if (yon && b.akiyor) for (const x of [24, 76]) ok(c, x * px, (P.tel + 5.4) * px, yon, px * 4, '#0f172a')
  }
  if (goster && b.akiyor) {
    // Anottan ayrılan atom
    const p = b.olayP
    const sag = !b.saga
    const yy = olayY(b.olay)
    const x = P.levha[1] - 1 + 11 * Math.min(1, p * 1.05)
    if (p > 0.06) {
      const iyon = p > 0.35
      tanecikCiz(c, TURLER[(iyon ? b.anot! : `${b.anot!}0`) as Metal], iyon ? b.anot! : `${b.anot!}0`, ayna(x, sag) * px, yy * px, px, 0)
      if (iyon && p < 0.95) for (let i = 0; i < METAL[b.anot!].n; i++) elektron(c, ayna(P.levha[1] - 1.5 - (p - 0.35) * 5, sag) * px, (yy - 2 + i * 4) * px, px * 1.75)
    }
  }
}
/** Görev 1'de iyona geçen elektronlar */
export function g1Onu(c: C, b: Benzetim, k: TanecikKutusu, px: number) {
  const n = METAL[b.denemeBilgi.iyon].n
  for (const t of k.l) {
    if (!t.gider) continue
    const d = Math.hypot((t.gx as number) - t.x, (t.gy as number) - t.y)
    if (d > 14) continue
    const f = 1 - d / 14
    const [ax, ay] = [t.ax as number, t.ay as number]
    for (let i = 0; i < n; i++) elektron(c, (ax + (t.x - ax) * f) * px, (ay + (t.y - ay) * f + (n > 1 ? (i ? 2 : -2) : 0)) * px, px * 1.6)
  }
}
/** Çözeltide çizilen iyon türleri (açıklama satırı için) */
export function gorunenler(b: Benzetim): IyonId[] {
  if (b.gorev === 'g1') {
    const { levha, iyon } = b.denemeBilgi
    return [iyon, ...(g1Olay(b) ? [levha] : []), anyon(iyon)]
  }
  const s = new Set<IyonId>()
  for (const y of ['sol', 'sag'] as const) for (const t of Object.keys(iyonlar(b, y)) as IyonId[]) s.add(t)
  if ((b.kalkan ?? b.kopru) === 'kno3') s.add('k').add('no3')
  return (['zn', 'fe', 'cu', 'ag', 'so4', 'k', 'no3'] as const).filter((t) => s.has(t))
}
