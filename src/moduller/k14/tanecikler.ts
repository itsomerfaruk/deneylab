import { molekul, type Tanecik, type TanecikKutusu, type TurCizimi } from '@/kutuphane/tanecik'
import type { Benzetim } from './benzetim'
import type { MaddeId } from './fizik'

const [O, H, C] = ['#e5484d', '#f8fafc', '#4b5563']
export type TurId = 'k' | 'no3' | 'na' | 'cl' | 'ce' | 'so4' | 'ac' | 'seker' | 'co2'
/** İyonların üstünde simgesi ve yükü yazar; moleküller atomlarıyla çizilir */
export const TURLER: Record<TurId, TurCizimi> = {
  k: { r: 3.5, renk: '#c3b2ff', simge: 'K⁺' },
  no3: { r: 3.9, renk: '#8fc7ff', simge: 'NO₃⁻' },
  na: { r: 3.2, renk: '#c3b2ff', simge: 'Na⁺' },
  cl: { r: 4, renk: '#93e3a0', simge: 'Cl⁻' },
  ce: { r: 3.6, renk: '#ffcf6b', simge: 'Ce³⁺' },
  so4: { r: 4.3, renk: '#8fc7ff', simge: 'SO₄²⁻' },
  ac: { r: 5.2, renk: '#ffb59a', simge: 'CH₃COO⁻' },
  seker: { r: 4.4, renk: C, ciz: molekul([[-0.62, -0.2, 0.36, C], [-0.42, 0.4, 0.34, O], [-0.05, -0.02, 0.38, O], [0.4, -0.42, 0.36, C], [0.62, 0.22, 0.36, C], [0.12, 0.55, 0.3, H], [-0.8, 0.22, 0.24, H], [0.86, -0.2, 0.26, O], [0, -0.62, 0.24, H]]) },
  co2: { r: 3.3, renk: C, ciz: molekul([[-0.68, 0, 0.42, O, 'O', '#fff'], [0.68, 0, 0.42, O, 'O', '#fff'], [0, 0, 0.46, C, 'C', '#fff']]) },
}
/** Bir birim (KNO₃, NaCl…) kaç gramın yerine geçer ve hangi taneciklerden oluşur? */
export const BIRIM: Record<MaddeId, { gram: number; parca: TurId[] }> = {
  kno3: { gram: 6, parca: ['k', 'no3'] },
  nacl: { gram: 4, parca: ['na', 'cl'] },
  seryum: { gram: 2, parca: ['ce', 'so4', 'so4', 'ce', 'so4'] },
  asetat: { gram: 6, parca: ['na', 'ac'] },
  seker: { gram: 14, parca: ['seker'] },
}
export const CO2_BIRIM = 0.04
export const GAZ_ATM = 6
/** Ekrandaki birim sayıları; dipteki ve çözünmüş birimlerin toplamı hiç değişmez */
export function birimler(b: Benzetim) {
  const { gram } = BIRIM[b.madde]
  const toplam = b.dokme !== null || b.toplam === 0 ? 0 : Math.round(b.toplam / gram)
  const cozunmus = Math.min(toplam, Math.round(b.cozunmus / gram))
  return { cozunmus, kati: b.suzuldu ? 0 : toplam - cozunmus }
}
export const gazlar = (b: Benzetim) => ({ suda: Math.round(b.gaz / CO2_BIRIM), ustte: b.acik ? 2 : b.atm * GAZ_ATM })

interface Hal {
  im: string
  /** Kristaldeki yerler, dipten yukarı */
  yer: { x: number; y: number }[]
  saat: number
}
type Kutu = TanecikKutusu & { k14?: Hal }
export const gazYuzeyi = (k: TanecikKutusu) => k.boy * 0.36

/** Dipte ortalanmış, sıra sıra dizilen örgü */
function orgu(k: TanecikKutusu, m: MaddeId, adet: number) {
  const p = BIRIM[m].parca
  const ara = Math.max(...p.map((t) => TURLER[t].r)) * 1.86
  const enCok = Math.floor((k.en - 6) / ara)
  const satir = Math.max(6, Math.min(enCok, Math.ceil(Math.sqrt(adet * 3.4) / 2) * 2))
  return Array.from({ length: adet }, (_, i) => {
    const s = Math.floor(i / satir)
    const n = i % satir
    // Tek sıralar bir yer kayar; artı iyonun üstüne eksi iyon gelir
    const kol = s % 2 ? (n + 1) % satir : n
    return { x: k.en / 2 + (kol - (satir - 1) / 2) * ara, y: k.boy - ara / 2 - s * ara * 0.98 }
  })
}
const uzak = (a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2

export function esitle(kutu: TanecikKutusu, b: Benzetim, hemen: boolean, dt: number) {
  const k = kutu as Kutu
  if (b.sisede) return gazEsitle(k, b, hemen, dt)
  const h = birimler(b)
  const p = BIRIM[b.madde].parca
  const toplam = (h.cozunmus + h.kati) * p.length
  const im = `${b.madde}/${toplam}/${Math.round(k.boy)}/${b.suzuldu}`
  k.sinir = null
  if (k.k14?.im !== im) {
    const once = k.k14
    const eskisi = once && once.im.split('/')[0] === b.madde && b.suzuldu
    k.k14 = { im, yer: orgu(k, b.madde, Math.max(toplam, 1)), saat: 0 }
    if (eskisi) k.l = k.l.filter((t) => t.sira === undefined)
    else {
      // Döküldüğünde bütün madde kristaldir; hazır çözeltide çözünmüş bölüm dağılmıştır
      k.l = []
      const katiN = h.kati * p.length
      for (let i = 0; i < toplam; i++) {
        const yer = k.k14.yer[i]
        const t = i < katiN ? k.ekle(p[i % p.length], yer.x, yer.y) : k.ekle(p[i % p.length], k.r() * k.en, k.r() * k.boy * 0.7)
        if (i < katiN) Object.assign(t, { sira: i, sabit: true })
      }
      k.dagit(80)
    }
  }
  const d = k.k14!
  if (b.suzuldu) return
  const hedef = h.kati * p.length
  const katilar = () => k.l.filter((t) => t.sira !== undefined).sort((x, y) => (x.sira as number) - (y.sira as number))
  const ayir = (t: Tanecik) => {
    t.sira = undefined
    t.sabit = false
    t.gider = undefined
    t.vy = -16
    t.vx = (k.r() - 0.5) * 18
  }
  const kat = (sira: number) => {
    const tur = p[sira % p.length]
    const yer = d.yer[sira]
    const t = k.l.filter((x) => x.tur === tur && x.sira === undefined).sort((x, y) => uzak(x, yer) - uzak(y, yer))[0]
    if (!t) return
    t.sira = sira
    t.sabit = true
    if (hemen) Object.assign(t, yer)
    else t.gider = true
  }
  const l = katilar()
  for (const t of l.slice(hedef)) ayir(t)
  const dolu = new Set(l.slice(0, hedef).map((t) => t.sira))
  for (let i = 0; i < hedef; i++) if (!dolu.has(i)) kat(i)
  if (hemen) return
  // Kristale katılan tanecik yerine süzülür
  for (const t of k.l) {
    if (!t.gider) continue
    const yer = d.yer[t.sira as number]
    const u = Math.sqrt(uzak(t, yer))
    const adim = 52 * dt
    if (u <= adim) Object.assign(t, yer, { gider: undefined })
    else {
      t.x += ((yer.x - t.x) / u) * adim
      t.y += ((yer.y - t.y) / u) * adim
    }
  }
  // Doymuş çözelti: biri ayrılırken aynı türden biri katılır; kristalin büyüklüğü değişmez
  d.saat += dt
  if (b.olay === 'doymus' && d.saat > 1.1 && hedef) {
    d.saat = 0
    const ust = katilar().filter((t) => !t.gider).slice(-Math.min(8, hedef))
    const t = ust[Math.floor(k.r() * ust.length)]
    if (!t) return
    const sira = t.sira as number
    ayir(t)
    const yer = d.yer[sira]
    const aday = k.l.filter((x) => x !== t && x.tur === t.tur && x.sira === undefined).sort((x, y) => uzak(x, yer) - uzak(y, yer))[0]
    if (aday) Object.assign(aday, { sira, sabit: true, gider: true })
    else Object.assign(t, { sira, sabit: true, gider: true })
  }
}

/** Şişe: altta suda çözünmüş, üstte gaz hâlinde CO₂ molekülleri */
function gazEsitle(k: Kutu, b: Benzetim, hemen: boolean, dt: number) {
  const im = `gaz/${Math.round(k.boy)}`
  const ys = gazYuzeyi(k)
  const h = gazlar(b)
  const say = (bolge: string) => k.l.filter((t) => t.bolge === bolge)
  const ekle = (bolge: 'su' | 'gaz', y: number) => Object.assign(k.ekle('co2', k.r() * k.en, y, hemen ? 1 : 0), { bolge, hizK: bolge === 'su' ? 0.9 : 2.4 })
  k.sinir = (t) => {
    const r = k.turler[t.tur].r + 0.3
    const [ust, alt] = t.bolge === 'su' ? [ys + r, k.boy - r] : [t.kacar ? -20 : r, ys - r]
    if (t.x < r) (t.x = r), (t.vx = Math.abs(t.vx))
    if (t.x > k.en - r) (t.x = k.en - r), (t.vx = -Math.abs(t.vx))
    if (t.y < ust) (t.y = ust), (t.vy = Math.abs(t.vy))
    if (t.y > alt && !t.cikar) (t.y = alt), (t.vy = -Math.abs(t.vy))
  }
  if (k.k14?.im !== im) {
    k.k14 = { im, yer: [], saat: 0 }
    k.l = []
    for (let i = 0; i < h.suda; i++) Object.assign(ekle('su', ys + k.r() * (k.boy - ys)), { boy: 1 })
    for (let i = 0; i < h.ustte; i++) Object.assign(ekle('gaz', k.r() * ys), { boy: 1 })
    k.dagit(80)
  }
  const d = k.k14!
  // Yüzeyden giren ve çıkan moleküller
  const gec = (t: Tanecik, bolge: 'su' | 'gaz') => Object.assign(t, { bolge, hizK: bolge === 'su' ? 0.9 : 2.4, y: bolge === 'su' ? ys + 4 : ys - 4, vy: bolge === 'su' ? 14 : -18 })
  let su = say('su').sort((x, y) => x.y - y.y)
  while (su.length > h.suda) gec(su.shift()!, 'gaz')
  const gaz = say('gaz').sort((x, y) => y.y - x.y)
  while (su.length < h.suda) {
    const t = gaz.shift()
    su = [...su, t ? gec(t, 'su') : ekle('su', ys + 4)] as Tanecik[]
  }
  let ustte = say('gaz').filter((t) => !t.kacar)
  if (hemen) k.l = k.l.filter((t) => t.bolge === 'su' || ustte.includes(t))
  for (let i = ustte.length; i < h.ustte; i++) ekle('gaz', b.acik ? ys - 5 : 4)
  ustte = say('gaz').filter((t) => !t.kacar)
  for (const t of ustte.sort((x, y) => x.y - y.y).slice(0, Math.max(0, ustte.length - h.ustte))) {
    if (hemen) k.sil(t)
    else Object.assign(t, { kacar: true, vy: -40 })
  }
  for (const t of say('gaz')) {
    if (!t.kacar) continue
    t.y -= 26 * dt
    if (t.y < -4) k.sil(t)
  }
  if (hemen) return
  d.saat += dt
  if (b.olay === 'doymus' && d.saat > 1) {
    d.saat = 0
    const [a, c] = [say('su').sort((x, y) => x.y - y.y)[Math.floor(k.r() * 3)], say('gaz').filter((t) => !t.kacar).sort((x, y) => y.y - x.y)[0]]
    if (a && c) {
      gec(a, 'gaz')
      gec(c, 'su')
    }
  }
}
