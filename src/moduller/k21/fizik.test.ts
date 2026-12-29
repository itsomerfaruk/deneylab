import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { ORNEKLER } from './baslangic'
import { buyukHarfle, iletkenlikYaz, ml, mmol, mmolH, molar, sayi } from './bicim'
import { BURET, DAMLA, FENOLFTALEIN, ILETKENLIK, TANECIK_MMOL, donumHacmi, durum, esDegerlik, hacimeOturt, sonrakiHacim, tanecikSayisi } from './fizik'

const { ham, tablo } = senaryo('k21')
const oku = (s: string) => Number(s.replace(' mL', '').replace(',', '.'))
const mmol3 = (x: number) => `${sayi(x, 3)} mmol`

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/k21.md, bölüm 6)', () => {
  it('Görev 1', () => {
    const t = tablo('| Eklenen NaOH | Kaptaki H⁺')
    expect(t).toHaveLength(9)
    expect(t).toEqual(t.map(([v]) => {
      const d = durum(ORNEKLER.g1, oku(v))
      return [ml(oku(v)), mmolH(d.h), sayi(d.ph, 2), buyukHarfle(d.renk)]
    }))
  })
  it('Görev 2', () => {
    const t = tablo('| Eklenen NaOH | H⁺ | OH⁻')
    expect(t).toHaveLength(6)
    expect(t).toEqual(t.map(([v]) => {
      const d = durum(ORNEKLER.g2, oku(v))
      return [ml(oku(v)), mmol(d.h), mmol(d.oh), mmol(d.na), mmol(d.cl), iletkenlikYaz(d.iletkenlik)]
    }))
    expect(iletkenlikYaz(1e-7 * (ILETKENLIK.h + ILETKENLIK.oh))).toBe('0,0 mS/cm')
  })
  it('Görev 3', () =>
    expect(tablo('| HCl (25,00 mL)')).toEqual((['a060', 'g1', 'a140'] as const).map((o) => {
      const v = donumHacmi(ORNEKLER[o])!
      const m = ORNEKLER[o].derisim
      return [molar(m) + (o === 'g1' ? " (Görev 1'den)" : ''), mmol(m * 25), ml(v), mmol3(0.1 * v)]
    })))
  it('Görev 4 ve 5', () => {
    const v = donumHacmi(ORNEKLER.g4)!
    expect(tablo('| Deneme | Harcanan')).toEqual([['Kaba', '21,00 mL', 'Hayır; yalnızca yer gösterir'], ['1. dikkatli', ml(v), 'Evet'], ['2. dikkatli', ml(v), 'Evet']])
    expect(tablo('| Hesap | Değer')).toEqual([
      ['Eklenen OH⁻', `0,100 M × ${ml(v)} = ${mmol3(0.1 * v)}`],
      ['Asidin derişimi', `${mmol3(0.1 * v)} ÷ 25,00 mL = ${molar((0.1 * v) / 25, 4)}`],
    ])
    // Musluğu 1,00 mL geç kapatan öğrenci
    expect(molar((0.1 * (v + 1)) / 25, 4)).toBe('0,0862 M')
    const a = donumHacmi(ORNEKLER.g5)!
    expect(tablo('| Ölçüm | Değer')).toEqual([
      ['Harcanan 0,100 M HCl', ml(a)],
      ['Eklenen H⁺', mmol3(0.1 * a)],
      ['Bazın derişimi', `${mmol3(0.1 * a)} ÷ 20,00 mL = ${molar((0.1 * a) / 20)}`],
    ])
  })
  it('Görevlerin başlangıç göstergeleri', () => {
    const t = tablo('| Görev | Başlangıç')
    expect(t[0][1]).toContain(`pH metre açık (${sayi(durum(ORNEKLER.g1, 0).ph, 2)})`)
    expect(t[1][1]).toContain(`iletkenlik ölçer (${iletkenlikYaz(durum(ORNEKLER.g2, 0).iletkenlik)})`)
    expect(durum(ORNEKLER.g5, 0).renk).not.toBe('renksiz')
    expect([ORNEKLER.g4.alet, ORNEKLER.g5.alet]).toEqual(['yok', 'yok'])
  })
  it('sabitler kaynak tablosuyla aynıdır (bölüm 9)', () => {
    const t = Object.fromEntries(tablo('| Ad | Değer veya bağıntı').map(([a, b]) => [a, b]))
    expect(t['İyonların molar iletkenliği (S·cm²/mol)']).toContain(`H⁺ ${sayi(ILETKENLIK.h, 1)} · OH⁻ ${sayi(ILETKENLIK.oh, 1)} · Na⁺ ${sayi(ILETKENLIK.na, 2)} · Cl⁻ ${sayi(ILETKENLIK.cl, 2)}`)
    expect(t['Fenolftalein']).toContain(`${sayi(FENOLFTALEIN.alt, 1)}-${sayi(FENOLFTALEIN.ust, 1)}`)
    expect(ham).toContain(`pH ${sayi(FENOLFTALEIN.alt, 1)}'nin altında renksiz`)
  })
})

describe('davranış', () => {
  it('göstergeler, sayaçlar, renk ve tanecikler aynı hesaptan çıkar; yük her zaman denktir', () => {
    for (const o of Object.values(ORNEKLER))
      for (let v = 0; v <= BURET; v += 0.55) {
        const d = durum(o, v)
        expect(d.h + d.na).toBeCloseTo(d.oh + d.cl, 9)
        expect(d.renk === 'renksiz').toBe(d.pembe === 0)
        const t = tanecikSayisi(d)
        expect(t.h + t.na).toBe(t.oh + t.cl)
        expect(Math.abs(t.na * TANECIK_MMOL - d.na)).toBeLessThanOrEqual(TANECIK_MMOL / 2 + 1e-9)
        expect(Math.abs(t.su * TANECIK_MMOL - d.su)).toBeLessThanOrEqual(TANECIK_MMOL / 2 + 1e-9)
        if (d.h > d.oh) expect(t.oh).toBe(0)
        else if (d.oh > d.h) expect(t.h).toBe(0)
      }
  })
  it('eş değerlik noktası ile rengin döndüğü an arasında, asit titrasyonunda bir damla vardır', () => {
    for (const o of ['g1', 'a060', 'a140', 'g4'] as const) {
      const v = donumHacmi(ORNEKLER[o])!
      expect(v - esDegerlik(ORNEKLER[o])).toBeCloseTo(DAMLA, 6)
      expect(durum(ORNEKLER[o], v - DAMLA).renk).toBe('renksiz')
      expect(sayi(durum(ORNEKLER[o], v - DAMLA).ph, 2)).toBe('7,00')
    }
  })
  it('iletkenlik eş değerlik noktasında en küçüktür ama sıfır değildir', () => {
    const l = Array.from({ length: 101 }, (_, i) => [i / 2, durum(ORNEKLER.g2, i / 2).iletkenlik] as const)
    const [v, k] = l.reduce((a, b) => (b[1] < a[1] ? b : a))
    expect([v, sayi(k, 1)]).toEqual([25, '6,3'])
  })
  it('musluk konumları çizgide durur, büret 50 mL\'de biter', () => {
    expect([sonrakiHacim(20, 'hizli'), sonrakiHacim(25.05, 'hizli'), sonrakiHacim(25.05, 'yavas'), sonrakiHacim(24.95, 'damla'), sonrakiHacim(50, 'hizli'), sonrakiHacim(24.5, 'yavas')]).toEqual([25, 30, 25.5, 25, 50, 25])
    let v = 0
    for (let i = 0; i < 1000; i++) v = sonrakiHacim(v, 'damla')
    expect(v).toBe(50)
    expect(hacimeOturt(24.949999)).toBe(24.95)
  })
})
