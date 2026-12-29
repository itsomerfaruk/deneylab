import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { DENEMELER, SIVI_ADI, denemeBul, farkSayisi } from './baslangic'
import { derece, kpa, sayi, sure } from './bicim'
import { DENIZ, DUDUKLU_FARK, YUKSEKLIKLER, buharBasinci, buharlasma, cayRengi, demlenme, havaBasinci, isinmaSuresi, kaynamaSicakligi } from './fizik'

const { ham, tablo } = senaryo('k6')

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/k6.md, bölüm 6)', () => {
  it('Görev 1', () =>
    expect(tablo('| Deneme | Sıvı')).toEqual(DENEMELER.map((d) => [d.ad, SIVI_ADI[d.sivi], `${d.miktar} mL`, `${d.sicaklik} °C`, kpa(buharBasinci(d.sivi, d.sicaklik))])))
  it('Görev 2, ısınırken', () =>
    expect(tablo('| Su sıcaklığı | Suyun buhar')).toEqual([60, 80, 90, 100].map((t) => [
      `${t} °C`, kpa(Math.min(DENIZ, buharBasinci('su', t))), kpa(DENIZ), t < kaynamaSicakligi(DENIZ) ? 'Kaynama yok' : 'Sıvının her yerinde kabarcık: kaynıyor',
    ])))
  it('Görev 2, iki ocak gücü', () =>
    expect(tablo('| Suya geçen güç')).toEqual([1000, 2000].map((g) => [`${g} W`, sure(isinmaSuresi(g, 20)), derece(kaynamaSicakligi(DENIZ)), `${sayi(buharlasma(g), 0)} g`])))
  it('Görev 3', () =>
    expect(tablo('| Yükseklik | Dış basınç')).toEqual(YUKSEKLIKLER.map((h) => {
      const t = kaynamaSicakligi(havaBasinci(h))
      return [`${h} m`, kpa(havaBasinci(h)), derece(t), cayRengi(t)]
    })))
  it('Görev 4', () => {
    const satir = (kap: string, p: number, b = 1) => [kap, kpa(p, b), derece(kaynamaSicakligi(p), 0)]
    expect(tablo('| Kap | Suyun üstündeki')).toEqual([
      satir('Vakum kabı', buharBasinci('su', 20)),
      satir('Vakum kabı', buharBasinci('su', 60)),
      satir('Açık çaydanlık, deniz kıyısı', DENIZ),
      satir('Düdüklü tencere, deniz kıyısı', DENIZ + DUDUKLU_FARK, 0),
    ])
  })
  it('kaynak tablosundaki ara değerler (bölüm 9) ve metinlerdeki sayılar', () => {
    const oku = (s: string, sivi: 'su' | 'etanol') => {
      for (const [, t, p] of s.matchAll(/(\d+) °C (?:[^\d]*)?(\d+,\d+)|· (\d+) °C (\d+,\d+)/g)) if (t) expect(Math.abs(buharBasinci(sivi, +t) - +p.replace(',', '.')), `${sivi} ${t}`).toBeLessThan(0.051)
    }
    const t = Object.fromEntries(tablo('| Ad | Değer veya bağıntı').map(([a, b]) => [a, b]))
    oku(t['Suyun buhar basıncı'], 'su')
    expect(kpa(buharBasinci('etanol', 25))).toBe('7,9 kPa')
    expect(sayi(demlenme(kaynamaSicakligi(havaBasinci(4000))), 2)).toBe('0,61')
    // Aktarma 1: 4000 m'de düdüklü tencere
    expect(derece(kaynamaSicakligi(havaBasinci(4000) + DUDUKLU_FARK), 0)).toBe('110 °C')
    expect(sayi(kaynamaSicakligi(101.325), 2)).toBe('99,97')
    expect(ham).toContain('Tam hesap 101,325 kPa için 99,97 °C verir')
  })
})

describe('davranış', () => {
  it('dış basınç artınca kaynama sıcaklığı artar', () => {
    let eski = 0
    for (let p = 2; p < 200; p += 3) {
      const t = kaynamaSicakligi(p)
      expect(t).toBeGreaterThan(eski)
      expect(buharBasinci('su', t)).toBeCloseTo(p, 4)
      eski = t
    }
  })
  it('adil karşılaştırma: başlangıçtan yalnızca bir şey değişir', () => {
    expect(DENEMELER.map(farkSayisi)).toEqual([0, 1, 1, 1, 2])
    expect(denemeBul({ sivi: 'etanol', miktar: 100, sicaklik: 25 })).toBeUndefined()
  })
})
