import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { ILISKI_KARESI, KAYIT_KARESI } from './kareler'
import { ikili } from './iliski'
import { DENEMELER, HESAPLAR, OKLAR1, OKLAR5, denemeAdi, ekle, olculduMu, type B8Veri } from './veri'

const { belge } = senaryo('b8')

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
  it('görevler, kartlar ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.ON_BILGI, I.UYARI, I.KAPASITE, I.YUZDE_KARTI, I.BIRIKIM_KARTI.replace(/\.$/, ':'), `${I.YANLIS_ISARET.baslik} ${I.YANLIS_ISARET.metin}`, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.OZET, ...I.MATEMATIK, ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`))
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([5, 4, 4])
  })
  it('program sınırı: süksesyon ve biyokütle piramidi ekranda geçmez', () => {
    expect(JSON.stringify(I).toLocaleLowerCase('tr')).not.toMatch(/süksesyon|biyokütle|hayatta kalma eğri/)
  })
  it('her ilişkinin ve kaydın bir görüntüsü vardır', () => {
    expect([ILISKI_KARESI.length, KAYIT_KARESI.length]).toEqual([I.ILISKILER.length, I.KAYITLAR.length])
    expect(I.ILISKILER.map((_, i) => ikili(i))).toEqual([['Kurt', 'Kızılgeyik'], ['Birinci erkek', 'İkinci erkek'], ['Kızılgeyik', 'Tavşan'], ['Alakarga', 'Meşe'], ['Karayosunu', 'Meşe'], ['Kene', 'Kızılgeyik']])
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const alti = [0, 1, 2, 3, 4, 5]
  const v: B8Veri = {
    ayir: true, ok: OKLAR1, g1: [0, 1, 3, 5, 10], isaret: alti, ad: alti, g3: [0, 5, 11, 20, 30, 40], g4: DENEMELER.map(([g, y]) => denemeAdi(g, y)),
    kayit: [...alti, 6], ag: OKLAR5, piramit: HESAPLAR.map((h) => h.id), kart: ['yuzde', 'birikim'],
  }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { ayir: false }], ['g1', { ok: OKLAR1.slice(1) }], ['g1', { g1: [0, 1, 3, 5] }], ['g2', { isaret: [0] }], ['g2', { ad: [0, 1] }], ['g3', { g3: [0, 5, 11, 20, 30] }], ['g4', { g4: v.g4!.slice(1) }],
    ['g5', { kayit: alti }], ['g5', { ag: OKLAR5.slice(1) }], ['g5', { piramit: ['10/1', '10/2'] }], ['g5', { kart: ['yuzde'] }],
  ] as [string, B8Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const y = ekle({}, 'g3', 0, 5)
    expect(ekle(y, 'g3', 0, 5)).toBe(y)
    expect(ekle(y, 'g3', 5, 11).g3).toEqual([0, 5, 11])
  })
})
