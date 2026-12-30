/** K23'ün hesapları. Sabitlerin kaynağı: docs/senaryolar/k23.md, bölüm 9 */
export type Metal = 'zn' | 'fe' | 'cu' | 'ag'
export interface MetalBilgi {
  ad: string
  simge: string
  iyon: string
  /** Bir atomun verdiği elektron */
  n: 1 | 2
  /** Standart indirgenme potansiyeli (V, 25 °C) */
  e0: number
  cozelti: string
}
export const METAL: Record<Metal, MetalBilgi> = {
  zn: { ad: 'Çinko', simge: 'Zn', iyon: 'Zn²⁺', n: 2, e0: -0.76, cozelti: 'ZnSO₄' },
  fe: { ad: 'Demir', simge: 'Fe', iyon: 'Fe²⁺', n: 2, e0: -0.44, cozelti: 'FeSO₄' },
  cu: { ad: 'Bakır', simge: 'Cu', iyon: 'Cu²⁺', n: 2, e0: 0.34, cozelti: 'CuSO₄' },
  ag: { ad: 'Gümüş', simge: 'Ag', iyon: 'Ag⁺', n: 1, e0: 0.8, cozelti: 'AgNO₃' },
}
export const METALLER: readonly Metal[] = ['zn', 'fe', 'cu', 'ag']
export const yuvarla = (x: number, basamak: number) => {
  const k = 10 ** basamak
  return Math.round((x + Math.sign(x) * 1e-9) * k) / k
}

/** İkisinden standart indirgenme potansiyeli küçük olan anottur */
export const anot = (a: Metal, b: Metal) => (METAL[a].e0 <= METAL[b].e0 ? a : b)
export const katot = (a: Metal, b: Metal) => (anot(a, b) === a ? b : a)
/** E° = E°(katot) − E°(anot) */
export const standartGerilim = (a: Metal, b: Metal) => METAL[katot(a, b)].e0 - METAL[anot(a, b)].e0

/** 2,303 × R × T ÷ F (V, 25 °C) */
export const NERNST = 0.0592
/** Zn/Cu pilinin gerilimi; derişimler mol/L */
export const znCuGerilimi = (zn: number, cu: number) => standartGerilim('zn', 'cu') - (NERNST / 2) * Math.log10(zn / cu)

export const FARADAY = 96485
export const DIRENC = 100
export const IC_DIRENC = 120
/** Direnç bağlıyken akım (A); pil bitene kadar sabit kabul edilir */
export const AKIM = standartGerilim('zn', 'cu') / (DIRENC + IC_DIRENC)
/** Yarı hücrelerdeki çözelti (L) ve başlangıç derişimi (mol/L) */
export const HACIM = 0.1
export const DERISIM = 1
export const MOL = { zn: 65.38, cu: 63.55 }
/** Cu²⁺ tükenene kadar geçen süre (saat) */
export const OMUR = (HACIM * DERISIM * 2 * FARADAY) / AKIM / 3600

/** Pil dirence bağlı olarak s saat çalıştıktan sonra */
export function pilDurumu(s: number) {
  const mol = Math.min((AKIM * s * 3600) / FARADAY / 2, HACIM * DERISIM)
  const zn = DERISIM + mol / HACIM
  const cu = Math.max(0, DERISIM - mol / HACIM)
  // Son iyonlar da tükenirken gerilim hızla sıfıra iner
  const son = Math.min(1, cu / 0.004)
  return { zn, cu, znAzalan: mol * MOL.zn, cuArtan: mol * MOL.cu, gerilim: cu > 0 ? znCuGerilimi(zn, cu) * son : 0 }
}
/** Tabloda okunan süreler (saat): pilin ömrünün yarısı, onda dokuzu ve tamamı; ekranda tam saate yuvarlanır */
export const DURAKLAR = [0, 536, 965, 1072] as const
export const DURAK_SAAT = [0, 0.5, 0.9, 1].map((x) => x * OMUR)

/** Metal, öteki metalin iyonuna elektron verir mi? (Görev 1) */
export const tepkimeOlur = (metal: Metal, iyon: Metal) => METAL[metal].e0 < METAL[iyon].e0
const kat = (n: number) => (n > 1 ? String(n) : '')
/** Zn(k) + Cu²⁺(suda) → Zn²⁺(suda) + Cu(k) */
export function toplamTepkime(a: Metal, k: Metal) {
  const [x, y] = [METAL[a], METAL[k]]
  // Anot metallerinin hepsi iki elektron verir; gümüş iyonu bir elektron alır
  const q = kat(x.n / y.n)
  return `${x.simge}(k) + ${q}${y.iyon}(suda) → ${x.iyon}(suda) + ${q}${y.simge}(k)`
}
export const anotTepkimesi = (m: Metal) => `${METAL[m].simge}(k) → ${METAL[m].iyon}(suda) + ${kat(METAL[m].n)}e⁻`
export const katotTepkimesi = (m: Metal) => `${METAL[m].iyon}(suda) + ${kat(METAL[m].n)}e⁻ → ${METAL[m].simge}(k)`
