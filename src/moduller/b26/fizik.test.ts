import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { sayi } from './bicim'
import { BAKTERILER, BASLANGIC, GUNLER, NESILLER, SINIR, VIRUS, enDusuk, nesiller, say, virus } from './fizik'
import { MATEMATIK } from './icerik'
import { G4_SATIRLAR, besSatiri, gunSatiri, kapSatiri, nesilSatiri } from './paneller'
import { kapAdi } from './Sema'

const { tablo, ham } = senaryo('b26')
const [VAR, YOK] = [nesiller(20, true), nesiller(20, false)]

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/b26.md, bölüm 6)', () => {
  it('Görev 1', () => expect(tablo('| Bakteri | Antibiyotikten önce')).toEqual(BAKTERILER.map((b) => [b, ...besSatiri(b)])))
  it('Görev 2', () => expect(tablo('| Kap | Antibiyotik')).toEqual([0, 1, 2, 3].map((k) => [kapAdi(k), ...kapSatiri(k)])))
  it('Görev 3', () => {
    expect(tablo('| Nesil | Toplam', '**Antibiyotikli kap')).toEqual(NESILLER.map((n) => [String(n), ...nesilSatiri(VAR[n])]))
    expect(tablo('| Nesil | Toplam', '**Antibiyotiksiz kap')).toEqual([0, 20].map((n) => [String(n), ...nesilSatiri(YOK[n])]))
  })
  it('Görev 4', () => expect(tablo('| Deneme |')).toEqual(G4_SATIRLAR))
  it('Görev 5', () => expect(tablo('| Gün | Virüs')).toEqual(GUNLER.map((g, i) => [String(g), ...gunSatiri(i)])))
})

describe('davranış', () => {
  it('duyarlı bakteri dirençliye dönüşmez: dirençliler yalnızca ikiye katlanır', () => {
    for (let n = 1; n <= 20; n++) expect(VAR[n].direncli).toBeLessThanOrEqual(VAR[n - 1].direncli * 2)
    expect(nesiller(20, true, { duyarli: SINIR, direncli: 0 }).at(-1)).toEqual({ duyarli: 0, direncli: 0 })
  })
  it('kap taşmaz; 17. nesilde dolar; en düşük sayı 4. nesildedir', () => {
    expect(Math.max(...VAR.map((t) => say(t).toplam))).toBe(SINIR)
    expect(VAR.findIndex((t, i) => i > 0 && say(t).toplam === SINIR)).toBe(17)
    expect(VAR.findIndex((t) => say(t).toplam === enDusuk(VAR))).toBe(4)
  })
  it('antibiyotiksiz kapta oran değişmez', () => expect(YOK.every((t) => say(t).direncli === 10)).toBe(true))
  it('virüs eğrisi ölçülen günlerden geçer', () => expect(GUNLER.map((g) => Math.round(virus(g)))).toEqual([...VIRUS]))
  it('matematiksel modeldeki örnekler', () => {
    expect(MATEMATIK[0]).toContain(`${sayi(BASLANGIC.duyarli)} → ${sayi(VAR[1].duyarli)} → ${sayi(VAR[2].duyarli)}`)
    expect(MATEMATIK[1]).toContain(`10 × 16 = ${say(VAR[4]).direncli}`)
    expect(MATEMATIK[2]).toContain(sayi(10 * 2 ** 17))
    expect(MATEMATIK[3]).toContain(`160 ÷ ${say(VAR[4]).toplam}`)
  })
  it('tablolar senaryoda birer kez vardır', () => expect(ham.match(/\| Nesil \| Toplam/g)).toHaveLength(2))
})
