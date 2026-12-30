import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { ekle, olculduMu, type B26Veri } from './veri'

const { belge } = senaryo('b26')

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
  it('görevler, notlar, güvenlik ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.ON_BILGI, I.KAVRAM, I.EK_BILGI, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.GUVENLIK, ...I.OZET, ...I.MATEMATIK, ...Object.values(I.NOT), ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`))
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.GUVENLIK.length, I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([2, 5, 4, 4])
  })
  it('ilaç adı, miktar, tedavi süresi ve üretme yöntemi hiçbir yerde yazmaz', () => {
    const yol = 'src/moduller/b26/'
    const metin = readdirSync(yol).filter((x) => /\.(tsx?)$/.test(x) && !x.includes('.test.')).map((x) => readFileSync(yol + x, 'utf8')).join('\n').toLocaleLowerCase('tr')
    expect(metin).not.toMatch(/penisilin|ampisilin|amoksisilin|streptomisin|tetrasiklin|sisilin|mikrogram|µg|\d ?mg\b|doz|°c|37 derece|inkübat|kutuyu bitir|yarıda (kes|bırak)|koli\b|e\. coli|stafilokok/)
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const v: B26Veri = { once: ['A', 'B', 'C', 'D', 'E'], verildi: true, sonra: true, kopya: 3, yazilan: [1, 2, 3], koloni: [17, 42, 88], g3: [0, 2, 4, 6, 10, 17, 20], bekledi: true, yeniden: true, g5: [0, 2, 5, 8] }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { once: ['A', 'B', 'C'] }], ['g1', { verildi: false }], ['g1', { sonra: false }], ['g2', { yazilan: [1, 2] }], ['g2', { koloni: [17, 42, 5] }], ['g3', { g3: [0, 2, 4] }], ['g4', { bekledi: false }], ['g4', { yeniden: false }], ['g5', { g5: [0, 2, 5] }],
  ] as [string, B26Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const y = ekle({}, 'g3', 0, 2)
    expect(ekle(y, 'g3', 0, 2)).toBe(y)
  })
})
