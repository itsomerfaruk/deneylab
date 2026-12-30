import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { TUM_OLCULER, ekle, modelDogru, olculduMu, type B13Veri } from './veri'

const { belge } = senaryo('b13')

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
    l.push(I.ON_BILGI, `${I.MODEL_YANLIS.baslik} ${I.MODEL_YANLIS.metin}`, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.GUVENLIK, ...I.OZET, ...I.MATEMATIK, ...Object.values(I.NOT), ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`))
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.GUVENLIK.length, I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([2, 5, 4, 5])
    expect(I.ON_BILGI).toMatch(/pazı kası \(biseps\).*üç başlı kol kası \(triseps\)/)
  })
  it('program sınırı: kalsiyum, ATP ve çapraz köprü ekranda geçmez', () => {
    const yol = 'src/moduller/b13/'
    const m = readdirSync(yol).filter((x) => /\.tsx?$/.test(x) && !x.includes('.test.')).map((x) => readFileSync(yol + x, 'utf8')).join('\n')
    expect(m).not.toMatch(/kalsiyum|\bATP\b|çapraz köprü|troponin|asetilkolin/i)
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const v: B13Veri = {
    sinyal: ['pazi', 'uc'], aci: [30, 60, 90, 120], g2: [0, 1, 2], itme: true, parca: [0, 1, 2, 3, 4], kopus: [0, 1, 2, 3, 4], yuk: [0, 1, 2, 4], indi: true,
    duzey: [0, 1, 2, 3, 4], oneri: { miyozin: true, aktin: true, i: true, h: true }, olcu: TUM_OLCULER, model: true,
  }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { sinyal: ['pazi'] }], ['g1', { aci: [30, 60, 90] }], ['g2', { g2: [0, 1] }], ['g2', { itme: false }], ['g3', { parca: [0, 1] }], ['g3', { kopus: [0, 1, 2, 3] }],
    ['g4', { yuk: [0, 1, 2] }], ['g4', { indi: false }], ['g5', { duzey: [0, 1] }], ['g5', { oneri: undefined }], ['g5', { olcu: TUM_OLCULER.slice(1) }], ['g5', { model: false }],
  ] as [string, B13Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('model kartı ve kayıt', () => {
    expect([modelDogru(v.oneri), modelDogru({ miyozin: false, aktin: false, i: true, h: true }), modelDogru(undefined)]).toEqual([false, true, false])
    const y = ekle({}, 'aci', 30)
    expect(ekle(y, 'aci', 30)).toBe(y)
  })
})
