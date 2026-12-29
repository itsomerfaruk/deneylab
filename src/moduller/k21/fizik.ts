/** K21'in hesapları. Sabitlerin kaynağı: docs/senaryolar/k21.md, bölüm 9. Hacimler mL, miktarlar mmol, derişimler M. */
export const KW = 1e-14
/** Molar iletkenlik (S·cm²/mol) */
export const ILETKENLIK = { h: 349.8, oh: 198, na: 50.08, cl: 76.31 } as const
/** Bir damla (mL) */
export const DAMLA = 0.05
export const BURET = 50
/** Musluğun konumları: bir basışta eklenen hacim (mL) */
export const MUSLUK = { damla: DAMLA, yavas: 0.5, hizli: 5 } as const
export type Musluk = keyof typeof MUSLUK
/** Fenolftaleinin renk değiştirme aralığı (pH) */
export const FENOLFTALEIN = { alt: 8.2, ust: 10 } as const
/** Bu pH'ın üstünde renk "koyu pembe" yazılır */
const KOYU = 10.5

export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  return Math.round((x + Math.sign(x) * 1e-9) * k) / k
}
/** Büretten okunan hacim: 0,05 mL'nin katları, 0 ile 50 mL arası */
export const hacimeOturt = (x: number) => yuvarla(Math.min(BURET, Math.max(0, Math.round(x / DAMLA) * DAMLA)), 2)

/** Erlenmayerdeki çözelti ve büretteki çözelti; biri asit (HCl), öteki baz (NaOH) */
export interface Titrasyon {
  /** Erlenmayerde ne var? */
  kapta: 'asit' | 'baz'
  hacim: number
  derisim: number
  /** Büretteki çözeltinin derişimi */
  titrant: number
}

export interface Durum {
  /** Kaptaki iyonlar ve tepkimeyle oluşan su (mmol) */
  h: number
  oh: number
  na: number
  cl: number
  su: number
  hacim: number
  ph: number
  /** mS/cm */
  iletkenlik: number
  renk: Renk
  /** Fenolftaleinin pembe biçiminin payı, 0-1 */
  pembe: number
}
export type Renk = 'renksiz' | 'pembe' | 'koyu pembe'

/** eklenen: büretten akan hacim (mL). Bütün göstergeler, sayaçlar ve renk buradan çıkar. */
export function durum(t: Titrasyon, eklenen: number): Durum {
  const bas = t.derisim * t.hacim
  const gelen = t.titrant * eklenen
  const [asit, baz] = t.kapta === 'asit' ? [bas, gelen] : [gelen, bas]
  const hacim = t.hacim + eklenen
  // Yük dengesi: [H⁺] − [OH⁻] = fazla; suyun iyonlaşması da hesaba girer
  const fazla = (asit - baz) / hacim
  const kok = Math.sqrt((fazla * fazla) / 4 + KW)
  const h = fazla >= 0 ? fazla / 2 + kok : KW / (-fazla / 2 + kok)
  const oh = KW / h
  const ph = -Math.log10(h)
  const pembe = Math.min(1, Math.max(0, (ph - FENOLFTALEIN.alt) / (11.6 - FENOLFTALEIN.alt)))
  return {
    h: h * hacim,
    oh: oh * hacim,
    na: baz,
    cl: asit,
    su: Math.min(asit, baz),
    hacim,
    ph,
    iletkenlik: h * ILETKENLIK.h + oh * ILETKENLIK.oh + (baz / hacim) * ILETKENLIK.na + (asit / hacim) * ILETKENLIK.cl,
    renk: ph < FENOLFTALEIN.alt ? 'renksiz' : ph < KOYU ? 'pembe' : 'koyu pembe',
    pembe,
  }
}

/** Rengin kalıcı olarak değiştiği ilk damlaya kadar akan hacim (mL) */
export function donumHacmi(t: Titrasyon) {
  const ilk = durum(t, 0).renk === 'renksiz'
  for (let n = 1; n <= BURET / DAMLA; n++) {
    const v = hacimeOturt(n * DAMLA)
    if ((durum(t, v).renk === 'renksiz') !== ilk) return v
  }
  return null
}
/** H⁺ ile OH⁻'nin mol sayılarının eşitlendiği hacim (mL) */
export const esDegerlik = (t: Titrasyon) => (t.derisim * t.hacim) / t.titrant
/** Musluk açılınca büretin geleceği yer: 0,5 ve 5 mL'lik akış bir sonraki bölme çizgisinde kapatılır */
export function sonrakiHacim(v: number, m: Musluk) {
  const adim = MUSLUK[m]
  return hacimeOturt(m === 'damla' ? v + adim : (Math.floor(yuvarla(v / adim, 4)) + 1) * adim)
}

/** Tanecik görünümünde bir taneciğin karşılığı (mmol) */
export const TANECIK_MMOL = 0.25
/** Ekrandaki tanecik sayıları: yük her zaman denktir, oranlar hesaptakiyle aynıdır */
export function tanecikSayisi(d: Pick<Durum, 'na' | 'cl'>) {
  const na = Math.round(d.na / TANECIK_MMOL + 1e-9)
  const cl = Math.round(d.cl / TANECIK_MMOL + 1e-9)
  return { na, cl, h: Math.max(0, cl - na), oh: Math.max(0, na - cl), su: Math.min(na, cl) }
}
