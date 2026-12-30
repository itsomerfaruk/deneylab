import { describe, expect, it } from 'vitest'
import { duz, secenekSatiri, senaryo } from '@/kutuphane/senaryo'
import type { Bildirim, Soru } from '@/sablon/tipler'
import * as I from './icerik'
import { modul } from './index'
import { MOLEKULLER, type MolekulId } from './molekuller'
import { ekle, olculduMu, type K4Veri } from './veri'

const { belge, tablo } = senaryo('k4')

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
    l.push(I.ON_BILGI, `Beş adımı da tamamladın. ${I.KAPANIS}`, ...I.GUVENLIK, ...I.OZET, I.OZET_9, I.OZET_12, ...I.MATEMATIK, ...[...I.ZINCIR, ...I.ZINCIR_12].map((z) => `| ${z.neden} | ${z.sonuc} |`))
    l.push(...Object.values(I.NOT), `"${I.OLCUT.metin}"`, ...I.OLCUT.ek.map((x) => `"${x}"`))
    const { esitsiz: _, ...denetim } = I.DENETIM
    for (const b of [...Object.values(denetim), I.KUTU_YANLIS, I.OLCUT.yanlis, I.GRUP_YANLIS, I.VSEPR_YANLIS] as Bildirim[]) l.push(`${b.baslik} ${b.metin}`)
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.GUVENLIK.length, I.ZINCIR.length, I.OZET.length, I.MATEMATIK.length]).toEqual([3, 4, 3, 4])
  })
  it('madde kartları', () => {
    const kart = (id: string) => I.MADDE_KARTI[id]
    for (const [ad, metin] of tablo('| Madde | Kart')) for (const f of ad.split(' ve ')) {
      const id = Object.keys(MOLEKULLER).find((k) => MOLEKULLER[k as MolekulId].formul === f)!
      expect([f, kart(id)]).toEqual([f, metin])
    }
  })
})

describe('sınıfa göre içerik', () => {
  const [d, o] = [modul(9), modul(12)]
  it('görevler, açıklama ve ilerleme kaydı ayrıdır; ilk üç görev ortaktır', () => {
    expect([d.id, o.id]).toEqual(['k4-9', 'k4-12'])
    expect([d.deney.gorevler.length, o.deney.gorevler.length]).toEqual([4, 5])
    for (let i = 0; i < 3; i++) expect(d.deney.gorevler[i]).toEqual(o.deney.gorevler[i])
    expect([d.deney.gorevler[3].baslik, o.deney.gorevler[3].baslik]).toEqual(['Ölçütünü kur', 'Tek, çift ve üçlü bağ'])
    expect([d.aciklama.zincir.length, o.aciklama.zincir.length, d.aciklama.ozet.length, o.aciklama.ozet.length]).toEqual([4, 6, 4, 4])
  })
  it('aktarma soruları yalnızca 12. sınıfta isteğe bağlıdır', () => expect([!!d.aktarmaIstegeBagli, !!o.aktarmaIstegeBagli]).toEqual([false, true]))
  it('9. sınıf ekranında hibritleşme sözü geçmez', () => {
    expect(JSON.stringify(d)).not.toMatch(/hibrit|orbital|VSEPR/i)
  })
})

describe('görevlerin tamamlanma koşulları', () => {
  const v: K4Veri = {
    lewis: ['h2o', 'co2', 'nh3', 'ch4', 'ch3cl', 'hcl'], aci: ['co2', 'h2o', 'nh3', 'ch4'], cift: ['h2o', 'nh3'],
    olcum: ['co2', 'ch4', 'nh3', 'h2o', 'ch3cl', 'hcl'], ok: ['co2', 'ch4', 'nh3', 'h2o', 'ch3cl', 'hcl'], kutu: true, olcut: true,
    orb: ['c2h6', 'c2h4', 'c2h2'], uc: ['c2h6', 'c2h4'], vsepr: ['beh2', 'bh3', 'ch4', 'nh3', 'h2o'], aci5: ['beh2', 'bh3', 'ch4', 'nh3', 'h2o'],
  }
  it('hepsi yapılınca biter, boş başlayan öğrencide hiçbiri bitmez', () => {
    for (const [s, l] of [[9, ['g1', 'g2', 'g3', 'g4']], [12, ['g1', 'g2', 'g3', 'g4', 'g5']]] as const) for (const g of l) expect([s, g, olculduMu(s, g, v), olculduMu(s, g, {})]).toEqual([s, g, true, false])
  })
  it.each([
    [9, 'g1', { lewis: ['h2o', 'co2', 'nh3'] }], [9, 'g2', { aci: ['co2', 'h2o'] }], [9, 'g2', { cift: ['h2o'] }], [9, 'g3', { olcum: ['co2', 'nh3', 'h2o'] }], [9, 'g3', { ok: ['co2'] }],
    [9, 'g4', { lewis: ['ch3cl'] }], [9, 'g4', { olcum: ['ch3cl'] }], [9, 'g4', { kutu: false }], [9, 'g4', { olcut: false }],
    [12, 'g4', { orb: ['c2h6', 'c2h4'] }], [12, 'g4', { uc: ['c2h6'] }], [12, 'g5', { vsepr: ['beh2'] }], [12, 'g5', { aci5: ['beh2'] }],
  ] as [number, string, K4Veri][])('%i. sınıf %s eksik kalınca bitmez: %o', (s, g, eksik) => expect(olculduMu(s, g, { ...v, ...eksik })).toBe(false))
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const y = ekle({}, 'aci', 'co2')
    expect(ekle(y, 'aci', 'co2')).toBe(y)
  })
})
