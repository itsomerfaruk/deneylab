import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { degisimYaz, gram, molarAdi, sayi, sekerliAdi, tuzluAdi, yuzde } from './bicim'
import { GECIS, MADDE_SIRA, PATATES, SAYIM_DAKIKALARI, SEKERLI, TANECIK, TUZLU, YOLLAR, alyuvarHacmi, alyuvarPatlar, degisim, enerjiIster, gecen, sayim, sifirAraligi, soganHacmi, suGecisi } from './fizik'
import { MADDELER_TABLO, MATEMATIK } from './icerik'
import { alyuvarSatiri, soganSatiri } from './paneller'

const { tablo } = senaryo('b4')

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/b4.md, bölüm 6)', () => {
  it('Görev 1', () => expect(tablo('| Süre | Solda')).toEqual(SAYIM_DAKIKALARI.map((d) => {
    const s = sayim(d)
    return [`${d}. dakika`, ...[s.sol, s.sag, s.saga, s.sola].map(String), s.net ? `${s.net} sağa` : '0']
  })))
  it('Görev 2', () => {
    expect(tablo('| Madde | Büyüklük')).toEqual(MADDELER_TABLO.map((m) => [m.ad, m.buyukluk, m.yon, m.protein, m.enerji, m.yol]))
    // Tablo ile benzetim aynı şeyi söyler
    MADDELER_TABLO.forEach((m, i) => {
      const id = MADDE_SIRA[i]
      expect([m.ad, m.yol]).toEqual([m.ad, GECIS[id].yol])
      expect(m.enerji === 'Durur', m.ad).toBe(enerjiIster(id))
      expect(gecen(id, 60, false), m.ad).toEqual(m.enerji === 'Durur' ? [0, 0] : gecen(id, 60, true))
    })
    expect(new Set(MADDE_SIRA.map((m) => GECIS[m].yol)).size).toBe(YOLLAR.length)
  })
  it('Görev 3', () => expect(tablo('| Çözelti | Dışarıdaki tuz')).toEqual(TUZLU.map((t) => [tuzluAdi(t), ...alyuvarSatiri(t)])))
  it('Görev 4', () => expect(tablo('| Çözelti | Dışarıdaki çözünmüş')).toEqual(SEKERLI.map((t) => [sekerliAdi(t), ...soganSatiri(t)])))
  it('Görev 5', () => expect(tablo('| Sorbitol')).toEqual(PATATES.map(([m, a, b], i) => [`${molarAdi(m)}${i ? '' : ' (saf su)'}`, gram(a), gram(b), degisimYaz(degisim(a, b))])))
})

describe('davranış', () => {
  it('tanecik sayısı korunur; dengede iki yön eşittir ama sıfır değildir', () => {
    for (let d = 0; d <= 30; d++) expect(sayim(d).sol + sayim(d).sag).toBe(TANECIK)
    expect(sayim(20)).toMatchObject({ saga: 80, sola: 80, net: 0 })
  })
  it('su, çözünmüş maddenin çok olduğu yana net geçer', () => {
    const yon = (h: number) => { const [i, d] = suGecisi(h); return Math.sign(i - d) }
    expect([1.8, 0.9, 0.6].map((t) => yon(alyuvarHacmi(t)))).toEqual([-1, 0, 1])
    expect([0.6, 0.3, 0].map((t) => yon(Math.round(soganHacmi(t))))).toEqual([-1, 0, 1])
    expect([alyuvarPatlar(0), alyuvarPatlar(0.6)]).toEqual([true, false])
  })
  it('duvar basıncı kaynaktaki aralıktadır (0,3-1 MPa)', () => {
    const p = 10 * (soganHacmi(0) / 100 - 1)
    expect(p).toBeGreaterThan(0.3)
    expect(p).toBeLessThan(1)
  })
  it('patateste işaret 0,4 ile 0,5 M arasında değişir', () => expect(sifirAraligi()).toEqual([0.4, 0.5]))
  it('matematiksel modeldeki örnekler', () => {
    expect(MATEMATIK[0]).toContain(`480 ÷ 4 = ${sayim(1).saga}`)
    expect(MATEMATIK[2]).toContain(sayi(degisim(12, 11.6), 1))
    expect(`%${MATEMATIK[3].match(/= (\d+)$/)![1]}`).toBe(yuzde(alyuvarHacmi(1.8)))
  })
})
