import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { geyikYaz, kJ, sayi, yaklasik, yuzde } from './bicim'
import { BASAMAKLAR, BASLANGIC, G1_YILLAR, G3_YILLAR, G4_SAYILAR, birikim, deneme, enerji, yillar } from './fizik'
import { ILISKILER, KAYITLAR, MATEMATIK, ZINCIR } from './icerik'
import { EN_YUKSEK } from './paneller'
import { DENEMELER, HESAPLAR, OKLAR5 } from './veri'

const { tablo } = senaryo('b8')

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/b8.md, bölüm 6)', () => {
  it('Görev 1', () => {
    const l = yillar(10, 'az')
    expect(tablo('| Yıl | Bitki miktarı')).toEqual(G1_YILLAR.map((y) => [String(y), yuzde(l[y].b), geyikYaz(l[y].g), sayi(l[y].w)]))
  })
  it('Görev 2', () => expect(tablo('| Canlılar | Ne oluyor')).toEqual(ILISKILER.map((x) => [x.canlilar, x.olay, x.bir, x.iki, x.ad])))
  it('Görev 3', () => {
    const [k, s] = [yillar(40, 'olagan'), yillar(40, 'olagan', { ...BASLANGIC, w: 0 })]
    expect(EN_YUKSEK).toBe(11)
    expect(tablo('| Yıl | Kurtlu orman')).toEqual(G3_YILLAR.map((y) => [String(y), geyikYaz(k[y].g), yuzde(k[y].b), `${geyikYaz(s[y].g)}${y === EN_YUKSEK ? ' (en yüksek)' : ''}`, yuzde(s[y].b)]))
  })
  it('Görev 4', () => expect(tablo('| Yağış | Başlangıçtaki')).toEqual(DENEMELER.map(([g, y]) => {
    const d = deneme(g, y)
    return [y === 'az' ? "Olağanın %60'ı" : 'Olağan', String(g), geyikYaz(d.enCok), yaklasik(d.son)]
  })))
  it('Görev 5', () => {
    expect(tablo('| Canlı | Kayıtta')).toEqual(KAYITLAR.map((k) => [k.canli, k.besin, k.bicim]))
    expect(tablo('| Basamak | %5')).toEqual(BASAMAKLAR.map((ad, i) => [ad, ...[5, 10, 20].map((o) => kJ(enerji(i, o)))]))
    expect(tablo('| Basamak | Enerji (%10')).toEqual(['Bitki', 'Kızılgeyik', 'Kurt'].map((ad, i) => [ad, kJ(enerji(i, 10)), `${birikim(i)} birim`]))
  })
})

describe('davranış', () => {
  it('kurtlu orman dengededir', () => {
    for (const o of yillar(100, 'olagan')) expect([o.b, o.g, o.w].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([70, 1000, 20])
  })
  it('az yağışta önce bitki, sonra geyik, sonra kurt azalır', () => {
    const l = yillar(10, 'az')
    const dusus = (k: 'b' | 'g' | 'w', pay: number) => l.findIndex((o) => o[k] < BASLANGIC[k] * (1 - pay))
    expect(dusus('b', 0.1)).toBeLessThan(dusus('g', 0.1))
    expect(dusus('g', 0.1)).toBeLessThan(dusus('w', 0.1))
  })
  it('taşıma kapasitesi başlangıca bağlı değildir, ortama bağlıdır', () => {
    const [bol, az] = (['olagan', 'az'] as const).map((y) => new Set(G4_SAYILAR.map((g) => yaklasik(deneme(g, y).son))))
    expect([[...bol], [...az]]).toEqual([['Yaklaşık 2300'], ['Yaklaşık 1700']])
  })
  it('hesap sırası önce %10 ile başlar', () => expect(HESAPLAR.map((h) => [h.id, h.deger])).toEqual([['10/1', 1000], ['10/2', 100], ['5/1', 500], ['5/2', 25], ['20/1', 2000], ['20/2', 400]]))
  it('besin ağı kayıtlarla uyuşur', () => {
    const BESIN: Record<string, RegExp> = { tavsan: /tavşan/i, geyik: /kızılgeyik/i, domuz: /yaban domuzu/i, bitki: /ot|palamut|meyve/i }
    const SIRA = ['bitki', 'tavsan', 'geyik', 'domuz', 'tilki', 'kurt', 'mantar']
    for (const [a, b] of OKLAR5) expect(KAYITLAR[SIRA.indexOf(b)].besin, `${a}>${b}`).toMatch(BESIN[a])
    for (const a of ['tavsan', 'geyik', 'domuz']) for (const b of ['tavsan', 'geyik', 'domuz', 'tilki', 'kurt']) if (!OKLAR5.some((o) => o[0] === a && o[1] === b)) expect(KAYITLAR[SIRA.indexOf(b)].besin).not.toMatch(BESIN[a])
  })
  it('metindeki hızlar: başta yılda yaklaşık %20, zincirde beş halka', () => {
    expect(MATEMATIK[2]).toContain('%20')
    expect(0.005 * BASLANGIC.b - 0.15).toBeCloseTo(0.2)
    expect(ZINCIR).toHaveLength(5)
  })
})
