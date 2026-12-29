import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { denemeEkle, g4Ciftleri, okumaEkle, olculduMu, type Deneme, type K21Veri } from './veri'

const { belge } = senaryo('k21')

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
    l.push(...Object.values(I.NOT), ...Object.values(I.DENKLEM), I.TANIM.metin, ...I.TANIM.ek.map((x) => `"${x}"`), I.PLAN.metin, ...I.PLAN.kartlar.map((k, i) => `${i + 1}. ${k}`))
    for (const b of [I.TANIM.yanlis, I.PLAN.yanlis, I.YENIDEN_HESAPLA]) l.push(`${b.baslik} ${b.metin}`)
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.GUVENLIK.length, I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([4, 5, 4, 5])
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const tam = (v: number): Deneme => ({ v, tur: 'tam' })
  const v: K21Veri = {
    okuma: { g1: [0, 10, 20, 24.95, 25, 25.05], g2: [0, 5, 10, 20, 25, 30, 40] },
    denemeler: { g1: [tam(25.05)], a060: [tam(15.05)], a140: [tam(35.05)], g4: [{ v: 21, tur: 'kaba' }, tam(20.55), tam(20.55)], g5: [tam(30)] },
    hesap: true, tanim: true, plan: true, derisim4: true, derisim5: true,
  }
  const gorevler = ['g1', 'g2', 'g3', 'g4', 'g5']
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of gorevler) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { okuma: { g1: [0, 10, 24.95, 25, 25.05] } }], ['g1', { okuma: { g1: [0, 10, 20, 25, 25.05] } }], ['g1', { denemeler: { g1: [{ v: 25.5, tur: 'kaba' }] } }],
    ['g2', { okuma: { g2: [0, 10, 20, 30, 40] } }],
    ['g3', { hesap: false }], ['g3', { tanim: false }], ['g3', { denemeler: { a060: [tam(15.05)] } }], ['g3', { denemeler: { a060: [tam(15.05)], a140: [{ v: 35.5, tur: 'kaba' }] } }],
    ['g4', { plan: false }], ['g4', { derisim4: false }], ['g4', { denemeler: { g4: [tam(20.55), tam(20.55)] } }],
    ['g5', { derisim5: false }], ['g5', { denemeler: { g5: [{ v: 30, tur: 'kacti' }] } }],
  ] as [string, K21Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('kaçan deneme kaba veya dikkatli sayılmaz; yalnızca son iki uyumlu deneme kullanılır', () => {
    let y: K21Veri = {}
    for (const d of [{ v: 25, tur: 'kacti' }, { v: 21, tur: 'kaba' }, { v: 21, tur: 'kaba' }, tam(20.55)] as Deneme[]) y = denemeEkle(y, 'g4', d)
    expect(g4Ciftleri(y)).toMatchObject({ kaba: { v: 21 }, dikkatli: [tam(20.55)], uyumlu: false })
    expect(g4Ciftleri(denemeEkle(y, 'g4', tam(20.55))).uyumlu).toBe(true)
  })
  it('aynı okuma ikinci kez yazılmaz, okumalar sırayla durur', () => {
    const y = okumaEkle(okumaEkle({}, 'g1', 20), 'g1', 10)
    expect(y.okuma!.g1).toEqual([10, 20])
    expect(okumaEkle(y, 'g1', 20)).toBe(y)
  })
})
