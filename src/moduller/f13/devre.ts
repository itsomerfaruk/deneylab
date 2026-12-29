/**
 * Masadaki düzenek: hangi direnç hangi yuvada, aletler nerede, hangi uç hangi uca kabloyla bağlı.
 * Sahnedeki kablolar ile hesaptaki devre aynı listeden çıkar; ekranda görünen neyse hesaplanan odur.
 */
import { DIRENCLER, IDEAL, KORUMA_A, PIL, coz, tukenme, yuvarla, type Cozum, type DirencId, type Oge } from './fizik'

/**
 * Dirençlerin dizilişi; akım 0 numaralı yuvadan girer.
 * onceTek: 0, paralel (1 ve 2) ile seri. yolIki: seri (0 ve 1), 2 ile paralel.
 */
export type Duzen = 'tek' | 'seri2' | 'paralel2' | 'seri3' | 'paralel3' | 'onceTek' | 'yolIki'
export const YUVA_SAYISI: Record<Duzen, number> = { tek: 1, seri2: 2, paralel2: 2, seri3: 3, paralel3: 3, onceTek: 3, yolIki: 3 }
export type PilBag = 'tek' | 'seri' | 'seri-ters' | 'paralel' | 'paralel-ters'
export type Uretec = { tur: 'guc'; volt: number; acik: boolean } | { tur: 'pil'; bag: PilBag; bitti?: boolean }

export interface Kurulum {
  uretec: Uretec
  duzen: Duzen
  /** Yuvalardaki dirençler; boş yuva null */
  yuvalar: (DirencId | null)[]
  /** ana: ana kolda, dirence girmeden · ote: ana kolda, dirençten sonra · uc: direncin iki ucunda · sayı: o yuvanın kolunda */
  amper: 'yok' | 'ana' | 'ote' | 'uc' | number
  /** yol: akımın yolunun üstünde · uretec: üretecin uçlarında · sayı: o yuvadaki direncin iki ucunda */
  volt: 'yok' | 'yol' | 'uretec' | number
}

/** Uçlar: guc+ guc- · A+ A- · V+ V- · s0g s0c (yuvanın akım giren ve çıkan ucu) · p0s p0g (pil yuvasının sol ve sağ ucu) */
export type Uc = string
export interface Kablo {
  ad: string
  a: Uc
  b: Uc
  renk: 'kirmizi' | 'siyah'
  /** Komşu iki parçayı birleştiren kısa kablo */
  kisa?: boolean
}

export const doluMu = (k: Kurulum) => Array.from({ length: YUVA_SAYISI[k.duzen] }, (_, i) => k.yuvalar[i]).every(Boolean)
const pilSayisi = (b: PilBag) => (b === 'tek' ? 1 : 2)

/** Üretecin artı ve eksi ucu */
export function uretecUclari(u: Uretec): [Uc, Uc] {
  if (u.tur === 'guc') return ['guc+', 'guc-']
  return ['p0s', u.bag === 'seri' || u.bag === 'seri-ters' ? 'p1g' : 'p0g']
}

/** Dirençleri birbirine bağlayan kısa kablolar ile ana kolun girdiği ve çıktığı uçlar */
function dizilis(d: Duzen): { giris: Uc; cikis: Uc; baglar: [Uc, Uc, Kablo['renk']][] } {
  switch (d) {
    case 'tek':
      return { giris: 's0g', cikis: 's0c', baglar: [] }
    case 'seri2':
      return { giris: 's0g', cikis: 's1c', baglar: [['s0c', 's1g', 'kirmizi']] }
    case 'paralel2':
      return { giris: 's0g', cikis: 's0c', baglar: [['s0g', 's1g', 'kirmizi'], ['s0c', 's1c', 'siyah']] }
    case 'seri3':
      return { giris: 's0g', cikis: 's2c', baglar: [['s0c', 's1g', 'kirmizi'], ['s1c', 's2g', 'kirmizi']] }
    case 'paralel3':
      return { giris: 's0g', cikis: 's0c', baglar: [['s0g', 's1g', 'kirmizi'], ['s1g', 's2g', 'kirmizi'], ['s0c', 's1c', 'siyah'], ['s1c', 's2c', 'siyah']] }
    case 'onceTek':
      return { giris: 's0g', cikis: 's1c', baglar: [['s0c', 's1g', 'kirmizi'], ['s1g', 's2g', 'kirmizi'], ['s1c', 's2c', 'siyah']] }
    case 'yolIki':
      return { giris: 's0g', cikis: 's1c', baglar: [['s0c', 's1g', 'kirmizi'], ['s0g', 's2g', 'kirmizi'], ['s1c', 's2c', 'siyah']] }
  }
}

/** Düzeneğin bütün kabloları. Yuvalardan biri boşsa devre kurulmamıştır, kablo yoktur. */
export function kablolar(k: Kurulum): Kablo[] {
  if (!doluMu(k)) return []
  const [arti, eksi] = uretecUclari(k.uretec)
  const { giris, cikis, baglar } = dizilis(k.duzen)
  const l: Kablo[] = baglar.map(([a, b, renk], i) => ({ ad: `bag${i}`, a, b, renk, kisa: true }))
  if (k.uretec.tur === 'pil') {
    const b = k.uretec.bag
    if (b === 'seri' || b === 'seri-ters') l.push({ ad: 'pil0', a: 'p1s', b: 'p0g', renk: 'siyah', kisa: true })
    if (b === 'paralel' || b === 'paralel-ters')
      l.push({ ad: 'pil0', a: 'p0s', b: 'p1s', renk: 'kirmizi', kisa: true }, { ad: 'pil1', a: 'p0g', b: 'p1g', renk: 'siyah', kisa: true })
  }
  // Ana kol: üretecin artı ucu → (yoldaki aletler) → dirençler → üretecin eksi ucu
  const yol: Uc[] = [arti]
  if (k.amper === 'ana') yol.push('A+', 'A-')
  if (k.volt === 'yol') yol.push('V+', 'V-')
  yol.push(giris)
  for (let i = 0; i < yol.length; i += 2) l.push({ ad: `gidis${i / 2}`, a: yol[i], b: yol[i + 1], renk: 'kirmizi' })
  if (k.amper === 'ote') l.push({ ad: 'donus0', a: cikis, b: 'A+', renk: 'siyah' }, { ad: 'donus1', a: 'A-', b: eksi, renk: 'siyah' })
  else l.push({ ad: 'donus0', a: cikis, b: eksi, renk: 'siyah' })
  // Bir direncin kolunu ölçmek için o dirence gelen kablolar ampermetreye alınır, çıkışı dirence verilir
  if (typeof k.amper === 'number') {
    const uc = `s${k.amper}g`
    for (const x of l) {
      if (x.a === uc) x.a = 'A+'
      if (x.b === uc) x.b = 'A+'
      if (x.a === 'A+' || x.b === 'A+') x.kisa = false
    }
    l.push({ ad: 'ampkol', a: 'A-', b: uc, renk: 'kirmizi' })
  }
  if (k.amper === 'uc') l.push({ ad: 'ampa', a: 'A+', b: 's0g', renk: 'kirmizi' }, { ad: 'ampb', a: 'A-', b: 's0c', renk: 'siyah' })
  if (k.volt === 'uretec') l.push({ ad: 'volta', a: 'V+', b: arti, renk: 'kirmizi' }, { ad: 'voltb', a: 'V-', b: eksi, renk: 'siyah' })
  if (typeof k.volt === 'number') l.push({ ad: 'volta', a: 'V+', b: `s${k.volt}g`, renk: 'kirmizi' }, { ad: 'voltb', a: 'V-', b: `s${k.volt}c`, renk: 'siyah' })
  return l
}

function ogeler(k: Kurulum, kablo: Kablo[]): Oge[] {
  const l: Oge[] = kablo.map((x) => ({ ad: `kablo:${x.ad}`, a: x.a, b: x.b, ohm: IDEAL.kablo }))
  l.push({ ad: 'A', a: 'A+', b: 'A-', ohm: IDEAL.ampermetre }, { ad: 'V', a: 'V+', b: 'V-', ohm: IDEAL.voltmetre })
  for (let i = 0; i < YUVA_SAYISI[k.duzen]; i++) {
    const r = k.yuvalar[i]
    if (r) l.push({ ad: `s${i}`, a: `s${i}g`, b: `s${i}c`, ohm: DIRENCLER[r].ohm })
  }
  const u = k.uretec
  if (u.tur === 'guc') {
    if (u.acik) l.push({ ad: 'guc', a: 'guc+', b: 'guc-', ohm: IDEAL.guc, volt: u.volt })
  } else if (!u.bitti)
    for (let i = 0; i < pilSayisi(u.bag); i++) {
      const ters = i === 1 && u.bag.endsWith('ters')
      l.push({ ad: `p${i}`, a: `p${i}s`, b: `p${i}g`, ohm: IDEAL.pil, volt: ters ? -PIL.volt : PIL.volt })
    }
  return l
}

export interface Durum {
  /** Güç kaynağı aşırı akımda çıkışı kesti */
  asiriAkim: boolean
  /** Paralel pillerin biri ters: piller birbirinin üzerinden çok büyük akım geçirir. Sahnede kurulmaz, yalnızca uyarılır. */
  pilKisaDevre: boolean
  /** Ölçü aletlerinin gösterdiği (yuvarlanmış) değerler */
  ampermetre: number
  voltmetre: number
  anaKol: number
  /** Dirençlerin tam değerleri, yuva sırasıyla */
  direncler: { akim: number; volt: number }[]
  /** Bir pilden geçen akım ve pilin dayanacağı süre (saat) */
  pilAkimi: number
  sure: number | null
  /** Kablolardan geçen akım, a ucundan b ucuna; okları çizmek için */
  kablo: Record<string, number>
}

export function hesapla(k: Kurulum): Durum {
  const l = kablolar(k)
  let c: Cozum = coz(ogeler(k, l))
  const guc = k.uretec.tur === 'guc'
  const kaynak = () => Math.abs((guc ? c.guc : c.p0)?.akim ?? 0)
  const buyuk = kaynak() > KORUMA_A
  if (guc && buyuk) c = coz(ogeler({ ...k, uretec: { ...k.uretec, acik: false } as Uretec }, l))
  const pilAkimi = guc ? 0 : yuvarla(kaynak(), 6)
  const ana = Object.entries(c).find(([ad]) => ad === 'kablo:donus0')?.[1].akim ?? 0
  return {
    asiriAkim: guc && buyuk,
    pilKisaDevre: !guc && buyuk,
    ampermetre: yuvarla(c.A.akim, 3),
    voltmetre: yuvarla(c.V.volt, 2),
    anaKol: yuvarla(ana, 6),
    direncler: Array.from({ length: YUVA_SAYISI[k.duzen] }, (_, i) => c[`s${i}`] ?? { akim: 0, volt: 0 }),
    pilAkimi,
    sure: tukenme(pilAkimi),
    kablo: Object.fromEntries(l.map((x) => [x.ad, c[`kablo:${x.ad}`].akim])),
  }
}
