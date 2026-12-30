import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { DENEMELER, DERISIMLER, PILLER } from './baslangic'
import { gram, mA, molar, volt } from './bicim'
import { AKIM, DURAKLAR, DURAK_SAAT, METAL, METALLER, OMUR, anot, anotTepkimesi, katot, katotTepkimesi, pilDurumu, standartGerilim, tepkimeOlur, toplamTepkime, yuvarla, znCuGerilimi, type Metal } from './fizik'

const { tablo, belge } = senaryo('k23')
const duz = (s: string) => s.replaceAll('\u00A0', ' ')
const bul = (ad: string) => METALLER.find((m) => METAL[m].ad.toLocaleLowerCase('tr') === ad.trim().toLocaleLowerCase('tr'))!

describe('senaryodaki tablolar hesaptan çıkar', () => {
  it('Görev 1: hangi levha tepkimeye girer?', () => {
    const l = tablo('| Levha ve çözelti')
    expect(l).toHaveLength(4)
    l.forEach(([ad, gorunen, tepkime, veren], i) => {
      const d = DENEMELER[i]
      const olur = tepkimeOlur(d.levha, d.iyon)
      expect([`${METAL[d.levha].ad}, ${METAL[d.iyon].cozelti}`, d.gorunen, olur ? toplamTepkime(d.levha, d.iyon) : 'Yok', olur ? METAL[d.levha].simge : 'Yok']).toEqual([ad, gorunen, tepkime, veren])
    })
  })
  it('Görev 4: altı pilin anodu, katodu ve gerilimi', () => {
    const l = tablo('| Pil | Anot')
    expect(l).toHaveLength(PILLER.length)
    for (const [ad, a, k, v] of l) {
      const [x, y] = ad.replace(/\(.*\)/, '').split(' - ').map(bul)
      expect([METAL[anot(x, y)].simge, METAL[katot(x, y)].simge, duz(volt(standartGerilim(x, y)))]).toEqual([a, k, v])
      expect(PILLER).toContain(`${anot(x, y)}-${katot(x, y)}`)
    }
  })
  it('Görev 5: derişim, kütle ve gerilim', () => {
    const l = tablo('| Süre (5,0 mA)')
    l.forEach(([sure, zn, cu, z, c, v], i) => {
      expect(sure.startsWith(`${DURAKLAR[i]} saat`)).toBe(true)
      expect(Math.round(DURAK_SAAT[i])).toBe(DURAKLAR[i])
      const p = pilDurumu(DURAK_SAAT[i])
      expect([duz(molar(p.zn)), duz(molar(p.cu))]).toEqual([zn, cu])
      if (i) expect([`${duz(gram(p.znAzalan))} azaldı`, `${duz(gram(p.cuArtan))} arttı`]).toEqual([z, c])
      if (i < 3) expect(duz(volt(p.gerilim))).toBe(v)
      else expect(p.gerilim).toBe(0)
    })
  })
  it('derişim karşılaştırması (Nernst)', () => {
    expect(DERISIMLER.map((d) => [molar(d.zn), molar(d.cu), volt(znCuGerilimi(d.zn, d.cu))].map(duz))).toEqual(tablo('| Zn²⁺ | Cu²⁺ | Gerilim |'))
  })
  it('potansiyeller, akım ve ömür', () => {
    for (const m of METALLER) expect(belge).toContain(`${METAL[m].iyon}/${METAL[m].simge} ${METAL[m].e0 > 0 ? '+' : '−'}${Math.abs(METAL[m].e0).toFixed(2).replace('.', ',')} V`)
    expect(duz(mA(AKIM * 1000))).toBe('5,0 mA')
    expect(Math.round(OMUR)).toBe(1072)
  })
  it('denklemler', () => {
    for (const x of [anotTepkimesi('zn'), katotTepkimesi('cu'), toplamTepkime('zn', 'cu')]) expect(belge).toContain(x)
    expect(katotTepkimesi('ag')).toBe('Ag⁺(suda) + e⁻ → Ag(k)')
    expect(toplamTepkime('fe', 'ag')).toBe('Fe(k) + 2Ag⁺(suda) → Fe²⁺(suda) + 2Ag(k)')
  })
})

describe('pilin ömrü', () => {
  it('çözünen çinko ile biriken bakırın mol sayısı eşittir; toplam iyon derişimi değişmez', () => {
    for (let s = 0; s <= OMUR; s += 40) {
      const p = pilDurumu(s)
      expect(p.znAzalan / 65.38).toBeCloseTo(p.cuArtan / 63.55, 9)
      expect(p.zn + p.cu).toBeCloseTo(2, 9)
    }
  })
  it('gerilim hep düşer, Cu²⁺ bitince sıfırdır ve sonra değişmez', () => {
    let once = 9
    for (let s = 0; s <= OMUR + 50; s += 5) {
      const g = pilDurumu(s).gerilim
      expect(g).toBeLessThanOrEqual(once)
      once = g
    }
    expect(pilDurumu(OMUR + 50)).toEqual(pilDurumu(OMUR + 10))
  })
  it('gerilim, elektrotların yazılış sırasına bağlı değildir', () => {
    for (const a of METALLER) for (const b of METALLER) if (a !== b) expect([anot(a, b), standartGerilim(a, b)]).toEqual([anot(b, a), standartGerilim(b, a)])
  })
  it('Aktarma 2: demir - nikel', () => expect(yuvarla(-0.26 - METAL.fe.e0, 2)).toBe(0.18))
  it('metaller elektron verme eğilimine göre sıralıdır', () => expect([...METALLER].sort((a, b) => METAL[a as Metal].e0 - METAL[b as Metal].e0)).toEqual(METALLER))
})
