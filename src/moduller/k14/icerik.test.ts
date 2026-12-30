import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { ekle, olculduMu, type K14Veri } from './veri'

const { belge, tablo } = senaryo('k14')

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
  it('görevler, notlar, kartlar, uyarılar ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.ON_BILGI, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.GUVENLIK, ...I.OZET, ...I.MATEMATIK, ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`))
    l.push(...Object.values(I.NOT), `"${I.TANIM.metin}"`, ...I.TANIM.ek.map((x) => `"${x}"`), I.AYIR.metin)
    for (const b of [I.TANIM.yanlis, I.AYIR.yanlis1, I.AYIR.yanlis2]) l.push(`${b.baslik} ${b.metin}`)
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.GUVENLIK.length, I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([4, 5, 4, 4])
  })
  it('çözünme denklemleri ve sınıflandırma tablosu', () => {
    expect(tablo('| Madde | Denklem').map((r) => r[1])).toEqual(Object.values(I.DENKLEM).map(([a, b]) => `${a} → ${b}`))
    expect(tablo('| Çözelti (100 g suda)')).toEqual(I.AYIR.cozeltiler.map((c) => [c.ad, c.doygunluk, c.elektrolit]))
  })
  it('"denge" sözü ekranda geçmez (senaryo, bölüm 13)', () => {
    expect(JSON.stringify(I).toLocaleLowerCase('tr')).not.toMatch(/\bdenge/)
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const v: K14Veri = {
    g1: ['kno3', 'nacl', 'seker'], ilet: ['kno3', 'nacl', 'seker'], tanim: true,
    g2: ['kno3/40', 'kno3/60', 'nacl/40', 'nacl/60', 'seryum/20', 'seryum/40', 'seryum/60'],
    g3: [60, 40, 20], g4: ['soguk', 'kristal', 'tepe', 'son'], ayir1: true, ayir2: true,
    g5: ['20/1', '20/2', '20/4', '5/4', '40/4'], kati: true, kapak: true,
  }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { g1: ['kno3', 'nacl'] }], ['g1', { ilet: ['kno3', 'seker'] }], ['g1', { tanim: false }], ['g2', { g2: v.g2!.slice(1) }], ['g2', { g2: v.g2!.filter((x) => x !== 'seryum/20') }],
    ['g3', { g3: [60, 20] }], ['g4', { g4: ['soguk'] }], ['g4', { ayir2: false }], ['g5', { g5: v.g5!.slice(0, 4) }], ['g5', { kati: false }], ['g5', { kapak: false }],
  ] as [string, K14Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const y = ekle({}, 'g3', 40)
    expect(ekle(y, 'g3', 40)).toBe(y)
  })
})
