import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { MADDE_SIRA } from './fizik'
import { ekle, olculduMu, type B4Veri } from './veri'

const { belge } = senaryo('b4')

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
  it('görevler, notlar, kartlar, güvenlik ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.ON_BILGI, I.ADLAR, I.GRUPLAR.metin, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.GUVENLIK, ...I.OZET, ...I.MATEMATIK, ...Object.values(I.NOT), ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`))
    l.push(`"${I.PLAN.cumle}"`, ...I.PLAN.ek.map((x) => `"${x}"`))
    for (const b of [I.PLAN.yanlis, I.GRUPLAR.yanlis]) l.push(`${b.baslik} ${b.metin}`)
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.GUVENLIK.length, I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([3, 5, 4, 4])
  })
  it('ortam adları yalnızca isteğe bağlı karttadır; kapsam dışı terimler geçmez', () => {
    const { ADLAR, ...oteki } = I
    expect(ADLAR).toContain('izotonik')
    expect(JSON.stringify(oteki).toLocaleLowerCase('tr')).not.toMatch(/izotonik|hipertonik|hipotonik|plazmoliz|turgor|simport|antiport/)
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const v: B4Veri = {
    g1: [0, 1, 2, 3, 4, 20], izlendi: true, acik: [...MADDE_SIRA], kesik: [...MADDE_SIRA], grup: true, ad: true, g3: [0.9, 1.8, 0.6, 0], tuz: true,
    g4: [0.3, 0.6, 0], duvar: [0.3, 0.6, 0], kiyas: true, plan: true, tarti: 2, hesap: [0, 5], hepsi: true, grafik: true,
  }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect([g, olculduMu(g, v), olculduMu(g, {})]).toEqual([g, true, false])
  })
  it.each([
    ['g1', { g1: [0, 1, 2, 3, 4] }], ['g1', { izlendi: false }], ['g2', { kesik: MADDE_SIRA.slice(1) }], ['g2', { grup: false }], ['g2', { ad: false }], ['g3', { g3: [0.9, 1.8, 0] }], ['g3', { tuz: false }],
    ['g4', { duvar: [0.3] }], ['g4', { kiyas: false }], ['g5', { plan: false }], ['g5', { tarti: 1 }], ['g5', { hepsi: false }], ['g5', { grafik: false }],
  ] as [string, B4Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...v, ...eksik })).toBe(false))
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const y = ekle({}, 'g3', 0.6)
    expect(ekle(y, 'g3', 0.6)).toBe(y)
  })
})
