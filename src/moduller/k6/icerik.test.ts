import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { ekle, olculduMu, type K6Veri } from './veri'

const { belge, tablo } = senaryo('k6')

describe('ekran metinleri öğretmenin onayladığı senaryoyla aynıdır', () => {
  const sorular: Soru[] = [I.SORU, ...I.TAHMINLER, ...I.AKTARMALAR, ...Object.values(I.GOREVLER).map((g) => g.soru)]
  it.each(sorular.map((s) => [s.id, s] as const))('soru: %s', (_, s) => {
    expect(belge).toContain(duz(s.metin))
    expect(s.secenekler.filter((x) => x.dogru)).toHaveLength(1)
    for (const x of s.secenekler) expect(belge, x.id).toContain(secenekSatiri(x))
  })
  it('senaryodaki bütün seçenekler ekrandadır', () => {
    expect(belge.match(/\| `[a-z-]+`( ✓)? \|/g)).toHaveLength(sorular.flatMap((s) => s.secenekler).length)
  })
  it('görevler, notlar, uyarılar ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.ON_BILGI, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.GUVENLIK, ...I.OZET, ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`))
    l.push(...Object.values(I.NOT), ...Object.values(I.DENKLEM), `${I.ADIL_DEGIL.baslik} ${I.ADIL_DEGIL.metin}`)
    l.push(`"${I.DEGISKEN.bas} {…}. ${I.DEGISKEN.olctugum} {${I.DEGISKEN.olcum}}. ${I.DEGISKEN.kontrol} {…}."`)
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.GUVENLIK.length, I.ZINCIR.length, I.OZET.length]).toEqual([4, 5, 4])
  })
  it('kanıt kartları', () => {
    I.KARTLAR.forEach((k, i) => {
      expect(belge).toContain(`${i + 1}. kart`)
      expect(belge).toContain(k.baslik)
      expect(tablo('| Madde | Mol kütlesi', `**${i + 1}. kart`)).toEqual(k.satirlar)
    })
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const v: K6Veri = { g1: ['baslangic', 'miktar', 'sicaklik', 'cins'], kart: ['miktar', 'sicaklik', 'cins'], g2g: [1000, 2000], g3: [2000, 4000], g4: ['v60', 'v20', 'duduklu'], acik: [1, 2], sira: true }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { g1: ['miktar', 'sicaklik', 'cins'] }], ['g1', { kart: ['miktar', 'cins'] }], ['g2', { g2g: [1000] }], ['g3', { g3: [4000] }],
    ['g4', { g4: ['v60', 'duduklu'] }], ['g5', { acik: [1] }], ['g5', { sira: false }],
  ] as [string, K6Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const y = ekle({}, 'g3', 2000)
    expect(ekle(y, 'g3', 2000)).toBe(y)
  })
})
