import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { YENI_OKLAR, ekle, olculduMu, type B17Veri } from './veri'

const { belge, tablo } = senaryo('b17')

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
  it('görevler, notlar, kartlar, sağlık uyarısı ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.ON_BILGI, I.SAGLIK, I.OKSIJEN_TANIM, I.KAPAK_KARTI, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.OZET, ...I.MATEMATIK, ...Object.values(I.NOT), ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`))
    l.push(I.MODEL.metin, `"${I.MODEL.cumle}"`, ...I.MODEL.ek.map((x) => `"${x}"`))
    for (const b of [I.KAPAK_KAPANDI, I.YANLIS_SIRA, I.MODEL.yanlis]) l.push(`${b.baslik} ${b.metin}`)
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length, I.DURAKLAR.length]).toEqual([5, 4, 4, 10])
  })
  it('on durak', () => expect(tablo('| Sıra | Durak')).toEqual(I.DURAKLAR.map((d, i) => [String(i + 1), d.ad, d.sonra, d.dolasim])))
  it('programın kapsam dışı bıraktığı konular ve "kirli kan" dili ekranda geçmez', () => {
    const { SORU, ...oteki } = I
    void SORU
    expect(JSON.stringify(oteki).toLocaleLowerCase('tr')).not.toMatch(/hemoglobin|pıhtı|kirli kan|temiz kan/)
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const v: B17Veri = {
    model: [0, 1, 2, 3, 4, 5, 6, 7, 8], izlendi: 10, sira: true, kapak: true, g2: ['aort', 'kol', 'ana-toplar', 'akciger-atar', 'akciger-toplar'],
    g3: [0, 1, 2, 3, 4], duvar: [0, 2], g4: [0, 1, 2], saat: [4, 12, 24], g5: ['dinlenme', 'hafif', 'agir'], tutuldu: true, oklar: [...YENI_OKLAR], cumle: true,
  }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { model: undefined }], ['g1', { izlendi: 9 }], ['g1', { sira: false }], ['g1', { kapak: false }], ['g2', { g2: v.g2!.slice(1) }], ['g3', { g3: [0, 1, 2, 3] }], ['g3', { duvar: [0] }], ['g3', { duvar: [2, 4] }],
    ['g4', { g4: [0, 2] }], ['g4', { saat: [4, 12] }], ['g5', { g5: ['dinlenme', 'agir'] }], ['g5', { tutuldu: false }], ['g5', { oklar: YENI_OKLAR.slice(1) }], ['g5', { cumle: false }],
  ] as [string, B17Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const y = ekle({}, 'g3', 2)
    expect(ekle(y, 'g3', 2)).toBe(y)
  })
})
