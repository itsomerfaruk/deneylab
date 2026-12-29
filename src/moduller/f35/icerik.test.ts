import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Bildirim, Soru } from '@/sablon/tipler'
import { GIZLI } from './fizik'
import * as I from './icerik'
import { ekle, olculduMu, olculdu, type F35Veri } from './veri'

const duz = (s: string) => s.replaceAll('**', '').replace(/\s+/g, ' ')
const belge = duz(readFileSync('docs/senaryolar/f35.md', 'utf8'))

describe('ekran metinleri öğretmenin onayladığı senaryoyla aynıdır', () => {
  const sorular: Soru[] = [I.SORU, ...I.TAHMINLER, ...I.AKTARMALAR, ...Object.values(I.GOREVLER).map((g) => g.soru)]
  it.each(sorular.map((s) => [s.id, s] as const))('soru: %s', (_, s) => {
    expect(belge).toContain(duz(s.metin))
    expect(s.secenekler.filter((x) => x.dogru)).toHaveLength(1)
    for (const x of s.secenekler) {
      const { baslik, metin } = x.geriBildirim as Bildirim
      const satir = [x.metin, x.karsilik && `${x.karsilik.baslik} ${x.karsilik.metin}`, `${baslik} ${metin}`].filter(Boolean).join(' | ')
      expect(belge, x.id).toContain(`| \`${x.id}\`${x.dogru ? ' ✓' : ''} | ${duz(satir)} |`)
    }
  })
  it('senaryodaki bütün seçenekler ekrandadır', () => {
    const adet = sorular.flatMap((s) => s.secenekler).length
    expect(belge.match(/\| `[a-z-]+`( ✓)? \|/g)).toHaveLength(adet)
  })
  it('görevler, notlar, uyarılar ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.ON_BILGI, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.GUVENLIK, ...I.OZET, ...I.MATEMATIK, ...I.ZINCIR.flatMap((z) => [`| ${z.neden} | ${z.sonuc} |`]), ...Object.values(I.NOT))
    l.push(`"${I.durdurmaNotu(0.9)}"`, `${I.YENIDEN_HESAPLA.baslik} ${I.YENIDEN_HESAPLA.metin}`)
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([4, 4, 5])
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const tam: F35Veri = {
    g1: ['kirmizi/1', 'kirmizi/4', 'mavi-yesil/1', 'mor/2'],
    bekle: [4],
    g2: ['0/1', '6/2'],
    d2: [1, 2, 4],
    d: ['sezyum/mavi-yesil', 'sezyum/morotesi1', 'sezyum/morotesi2', 'kalsiyum/mor', 'kalsiyum/morotesi1', 'kalsiyum/morotesi2', 'magnezyum/morotesi1', 'magnezyum/morotesi2', `${GIZLI}/morotesi1`],
    yok: ['kalsiyum/kirmizi', 'kalsiyum/mavi-yesil', 'magnezyum/kirmizi', 'magnezyum/mavi-yesil', 'magnezyum/mor'],
    cikar: true,
    esik5: true,
    metal5: true,
  }
  it('hepsi yapılınca biter', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect(olculduMu(g, tam), g).toBe(true)
  })
  it.each([
    ['g1', { g1: ['kirmizi/1', 'mavi-yesil/1', 'mor/2'] }], ['g1', { bekle: [] }], ['g1', { g1: ['kirmizi/1', 'kirmizi/4', 'mavi-yesil/2', 'mor/2'] }],
    ['g2', { g2: ['0/1', '3/1'] }], ['g2', { d2: [1, 4] }],
    ['g3', { cikar: false }], ['g3', { d: ['sezyum/mavi-yesil', 'sezyum/morotesi1'] }],
    ['g4', { yok: tam.yok!.slice(1) }], ['g4', { d: tam.d!.slice(0, 7) }],
    ['g5', { metal5: false }], ['g5', { d: tam.d!.slice(0, 8) }],
  ] as [string, F35Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...tam, ...eksik })).toBe(false))
  it('boş başlayan öğrencide hiçbir görev bitmiş sayılmaz; mor ışığın sezyum değeri hazırdır', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect(olculduMu(g, {}), g).toBe(false)
    expect([olculdu({}, 'sezyum', 'mor'), olculdu({}, 'kalsiyum', 'mor')]).toEqual([true, false])
  })
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const v = ekle({}, 'd', 'kalsiyum/mor')
    expect(ekle(v, 'd', 'kalsiyum/mor')).toBe(v)
  })
})
