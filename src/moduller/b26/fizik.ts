/** B26'nın bütün sayıları ve bağıntıları. Kaynaklar: docs/senaryolar/b26.md, bölüm 9. Arayüzden bağımsızdır. */

export interface Topluluk {
  duyarli: number
  direncli: number
}
export const SINIR = 1_000_000
export const BASLANGIC: Topluluk = { duyarli: SINIR - 10, direncli: 10 }
/** Bölünen duyarlıların %95'i ölür */
const OLEN = 0.95

/** Bir nesil: herkes bir kez bölünür; antibiyotikte duyarlıların çoğu ölür; kap dolunca fazlası kaybolur */
export function nesil(t: Topluluk, antibiyotik: boolean): Topluluk {
  let duyarli = t.duyarli * 2 * (antibiyotik ? 1 - OLEN : 1)
  if (duyarli < 0.5) duyarli = 0
  const direncli = t.direncli * 2
  const k = Math.min(1, SINIR / (duyarli + direncli))
  return { duyarli: duyarli * k, direncli: direncli * k }
}
/** 0. nesilden n. nesle kadar */
export function nesiller(n: number, antibiyotik: boolean, bas = BASLANGIC) {
  const l = [bas]
  for (let i = 0; i < n; i++) l.push(nesil(l[i], antibiyotik))
  return l
}
export const say = (t: Topluluk) => {
  const [duyarli, direncli] = [Math.round(t.duyarli), Math.round(t.direncli)]
  return { duyarli, direncli, toplam: duyarli + direncli }
}
export const oran = (t: Topluluk) => (100 * t.direncli) / (t.duyarli + t.direncli)
export const enDusuk = (l: Topluluk[]) => Math.min(...l.map((t) => say(t).toplam))

/** Görev 1: işaretli beş bakteri */
export const BAKTERILER = ['A', 'B', 'C', 'D', 'E'] as const
export const DIRENCLI_BAKTERI = 'C'
/** Görev 2: ana kaptaki koloniler ve antibiyotikle hiç karşılaşmadan dirençli olanları */
export const KOLONI = 100
export const DIRENCLI_KOLONI = [17, 42, 88]
export const KOPYA = 3
/** Görev 3: tabloya yazılan nesiller */
export const NESILLER = [0, 2, 4, 6, 10, 17, 20] as const
/** Görev 5: günler ve virüs sayısı (temsilî); iki modelde aynıdır. Bir gün iki nesildir. */
export const GUNLER = [0, 2, 5, 8] as const
export const VIRUS = [100, 1000, 100, 1] as const
export const GUNDE_NESIL = 2
/** Ara günlerdeki virüs sayısı; ölçülen günlerin arasında aynı oranla değişir */
export function virus(gun: number) {
  const i = Math.max(1, GUNLER.findIndex((g) => g >= gun))
  const p = (gun - GUNLER[i - 1]) / (GUNLER[i] - GUNLER[i - 1])
  return VIRUS[i - 1] * (VIRUS[i] / VIRUS[i - 1]) ** p
}
