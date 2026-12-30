import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { BASINCLAR, G1_DOKULEN, G3_KNO3, GAZ_SICAKLIK, MADDE, SICAKLIKLAR } from './baslangic'
import { ASETAT_TEPE } from './benzetim'
import { cozYaz, derece, gram, kutleYaz, sayi } from './bicim'
import { ASETAT, CO2, COZUNURLUK, ILETIR, asetatKristali, asetatOrani, co2, cozunurluk, dagilim, doygunluk } from './fizik'

const { tablo } = senaryo('k14')

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/k14.md, bölüm 6)', () => {
  it('Görev 1', () =>
    expect(tablo('| Madde (20 °C, 100 g su)')).toEqual((['kno3', 'nacl', 'seker'] as const).map((m) => {
      const d = dagilim(m, G1_DOKULEN[m], 20)
      return [MADDE[m].kisa, gram(G1_DOKULEN[m]), gram(d.kati), gram(d.cozunen), ILETIR[m] ? 'Evet' : 'Hayır']
    })))
  it('Görev 2', () =>
    expect(tablo('| Madde | 20 °C | 40 °C')).toEqual((['kno3', 'nacl', 'seryum'] as const).map((m) => [MADDE[m].kisa, ...SICAKLIKLAR.map((t) => cozYaz(cozunurluk(m, t)))])))
  it('Görev 3', () =>
    expect(tablo('| Sıcaklık | Suyun çözebileceği')).toEqual([60, 40, 20].map((t) => {
      const d = dagilim('kno3', G3_KNO3, t)
      return [`${t} °C`, kutleYaz(cozunurluk('kno3', t)), kutleYaz(d.cozunen), kutleYaz(d.kati), doygunluk('kno3', d.cozunen, t)]
    })))
  it('Görev 4', () => {
    const t = tablo('| Durum | Çözünürlük')
    expect(t[0]).toEqual(["60 °C'ta", cozYaz(cozunurluk('asetat', 60)), gram(ASETAT.susuz), derece(60), doygunluk('asetat', 80, 60)])
    expect(t[1]).toEqual(["20 °C'a sarsmadan soğutulunca", cozYaz(cozunurluk('asetat', 20)), gram(ASETAT.susuz), derece(20), doygunluk('asetat', 80, 20)])
    expect(t[2][3]).toBe(`20 °C'tan yaklaşık ${derece(ASETAT_TEPE)}'a`)
    const n = asetatKristali(20)
    expect(t[3].slice(1, 4)).toEqual([cozYaz(cozunurluk('asetat', 20)), gram(asetatOrani(n)), derece(20)])
    expect(sayi(n * ASETAT.molSulu, 0)).toBe('80')
    expect([sayi((ASETAT.susuz / ASETAT.molSusuz) * ASETAT.molSulu, 1)]).toEqual(['132,7'])
  })
  it('Görev 5 ve bölüm 9', () => {
    expect(tablo('| Sıcaklık | 1 atm')).toEqual(GAZ_SICAKLIK.map((t) => [`${t} °C`, ...BASINCLAR.map((p) => sayi(co2(t, p), 2))]))
    const k = Object.fromEntries(tablo('| Ad | Değer veya bağıntı').map(([a, b]) => [a, b]))
    expect(k["CO₂'nin çözünürlüğü, 1 atm"]).toBe(`${CO2.map(([t, x]) => `${t} °C ${sayi(x, 4)}`).join(' · ')} g / 100 g su`)
    expect(k['Çözünürlükler, 20 / 40 / 60 °C (g / 100 g su)']).toContain(`seryum(III) sülfat ${COZUNURLUK.seryum.map(([, x]) => sayi(x, 2)).join(' / ')}`)
    expect(k['Kristalleşmede ulaşılan sıcaklık']).toContain(`Yaklaşık ${derece(ASETAT_TEPE)}`)
  })
  it('sınıflandırma tablosu çözünürlükle uyuşur', () => {
    expect([doygunluk('kno3', 61.3, 60), doygunluk('kno3', 31.6, 20), doygunluk('asetat', 80, 20), doygunluk('seker', 50, 20), doygunluk('seker', 201.9, 20)]).toEqual(tablo('| Çözelti (100 g suda)').map((r) => r[1]))
  })
  it('matematiksel modeldeki örnekler', () => {
    expect(sayi(31.6 * 2.5, 1)).toBe('79,0')
    expect(sayi(co2(20, 4), 2)).toBe('0,68')
  })
})

describe('davranış', () => {
  it('dökülen kütle hep korunur; çözünen çözünürlüğü aşmaz', () => {
    for (const m of ['kno3', 'nacl', 'seryum'] as const) for (const t of SICAKLIKLAR) for (const g of [2, 30, 130]) {
      const d = dagilim(m, g, t)
      expect(d.cozunen + d.kati).toBeCloseTo(g, 9)
      expect(d.cozunen).toBeLessThanOrEqual(cozunurluk(m, t))
    }
  })
  it('asetatta her sıcaklıkta kalan çözelti doymuştur', () => {
    for (const t of [20, 25, 30, 34, 40]) expect(asetatOrani(asetatKristali(t))).toBeCloseTo(cozunurluk('asetat', t), 9)
    expect(asetatKristali(60)).toBe(0)
  })
})
