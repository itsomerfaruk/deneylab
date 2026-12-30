import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Bildirim, Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { ekle, olculduMu, pilId, type K23Veri } from './veri'

const { belge } = senaryo('k23')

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
    l.push(I.ON_BILGI, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.GUVENLIK, ...I.OZET, ...I.MATEMATIK, ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`), ...Object.values(I.NOT))
    for (const b of [I.ETIKET_YANLIS, I.SIRALA_YANLIS] as Bildirim[]) l.push(`${b.baslik} ${b.metin}`)
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.GUVENLIK.length, I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([5, 5, 4, 5])
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const v: K23Veri = {
    g1: ['zn-cu', 'cu-zn', 'cu-ag', 'ag-cu'], okundu: true, etiket: true, g3: ['kno3', 'yok', 'seker'],
    g4: ['zn-fe', 'zn-ag', 'fe-cu', 'fe-ag', 'cu-ag'], sira: true, g5: [0, 536, 965, 1072],
  }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { g1: ['zn-cu', 'cu-ag'] }], ['g2', { okundu: false }], ['g2', { etiket: false }], ['g3', { g3: ['kno3', 'yok'] }],
    ['g4', { g4: v.g4!.slice(1) }], ['g4', { sira: false }], ['g5', { g5: [0, 536, 965] }],
  ] as [string, K23Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('pilin satırı, metallerin sırasına bağlı değildir; aynı ölçüm ikinci kez yazılmaz', () => {
    expect([pilId('ag', 'cu'), pilId('cu', 'ag')]).toEqual(['cu-ag', 'cu-ag'])
    const y = ekle({}, 'g3', 'yok')
    expect(ekle(y, 'g3', 'yok')).toBe(y)
  })
})
