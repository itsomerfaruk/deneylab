import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { akimYaz, ev, gerilimYaz, sayi, volt } from './bicim'
import { BASLA } from './baslangic'
import {
  C, E_YUK, GIZLI, H, ISIKLAR, ISIK_SIRASI, METALLER, PARLAKLIKLAR,
  akim, durdurma, durdurmaDenetle, frekans, gerilimSinirla, kinetik, yuvarla, type IsikId, type MetalId,
} from './fizik'

const senaryo = readFileSync('docs/senaryolar/f35.md', 'utf8')
/** Senaryodaki bir tablonun satırları, başlık satırıyla bulunur; hücreler dosyada yazdığı gibidir */
function tablo(baslik: string, bolum = '') {
  const s = senaryo.slice(bolum ? senaryo.indexOf(bolum) : 0).split('\n')
  const i = s.findIndex((x) => x.startsWith(baslik))
  if (i < 0) throw new Error(`Tablo bulunamadı: ${baslik}`)
  const son = s.findIndex((x, k) => k > i && !x.startsWith('|'))
  return s.slice(i + 2, son).map((x) => x.replaceAll('**', '').split('|').slice(1, -1).map((h) => h.trim()))
}
const I = (i: IsikId) => ISIKLAR[i]

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/f35.md, bölüm 6)', () => {
  it('Işıklar', () =>
    expect(tablo('| Renk | Dalga boyu')).toEqual(ISIK_SIRASI.map((i) => [I(i).ad, `${I(i).nm} nm`, sayi(frekans(I(i).enerji), 2), ev(I(i).enerji)])))

  it('Görevlerin başlangıç durumu', () => {
    const satir = tablo('| Görev | Metal | Işık | Gerilim')
    const EK: Record<string, string> = { g2: '; akım 10 nA', g3: '; mor için 0,90 V tabloda hazır', g4: '; sezyumun doğrusu grafikte hazır' }
    expect(satir).toEqual(
      Object.entries(BASLA).map(([g, d], k) => [
        String(k + 1),
        d.gizli ? 'Gizli metal' : METALLER[d.metal].ad,
        `${I(d.isik).ad}, parlaklık ${d.parlaklik}, ${d.acik ? 'açık' : 'kapalı'}`,
        gerilimYaz(d.gerilim) + (EK[g] ?? ''),
      ]),
    )
    expect(akimYaz(akim(BASLA.g2.metal, BASLA.g2.isik, BASLA.g2.parlaklik, BASLA.g2.gerilim))).toBe('10 nA')
    expect(volt(durdurma('sezyum', 'mor')!)).toBe('0,90 V')
  })

  it('Görev 1', () => {
    const satir = (ad: string, i: IsikId) => [ad, ...PARLAKLIKLAR.map((p) => akimYaz(akim('sezyum', i, p, 0)))]
    expect(tablo('| Işık (sezyum) | Parlaklık 1')).toEqual([
      satir('Kırmızı, 2,00 eV', 'kirmizi'),
      satir('Kırmızı, 1 saat bekletme', 'kirmizi'),
      satir('Mavi-yeşil, 2,50 eV', 'mavi-yesil'),
      satir('Mor, 3,00 eV', 'mor'),
    ])
  })

  it('Görev 2', () =>
    expect(tablo('| Gerilim (sezyum, mor)')).toEqual([
      ...[6, 3, 0, -0.3, -0.6, -0.9].map((v) => [gerilimYaz(v), ...PARLAKLIKLAR.map((p) => akimYaz(akim('sezyum', 'mor', p, v)))]),
      ['Durdurma gerilimi', ...PARLAKLIKLAR.map(() => volt(durdurma('sezyum', 'mor')!))],
    ]))

  it('Görev 3', () =>
    expect(tablo('| Işık (sezyum) | Foton enerjisi')).toEqual(
      ISIK_SIRASI.slice(1).map((i) => {
        const k = kinetik('sezyum', i)!
        return [I(i).ad + (i === 'mor' ? " (Görev 2'den)" : ''), ev(I(i).enerji), volt(durdurma('sezyum', i)!), ev(k), ev(I(i).enerji - k)]
      }),
    ))

  it('Görev 4', () =>
    expect(tablo('| Metal | Kırmızı 2,00 eV')).toEqual(
      (['sezyum', 'kalsiyum', 'magnezyum'] as MetalId[]).map((m) => [
        METALLER[m].ad,
        ...ISIK_SIRASI.map((i) => (durdurma(m, i) === null ? 'Akım yok' : volt(durdurma(m, i)!))),
        ev(METALLER[m].esik),
        `${sayi(frekans(METALLER[m].esik), 2)} × 10¹⁴ Hz`,
      ]),
    ))

  it('Görev 5', () => {
    const k = kinetik(GIZLI, 'morotesi1')!
    expect(tablo('| Ölçüm | Değer |')).toEqual([
      ['Foton enerjisi (Morötesi 1)', ev(4)],
      ['Durdurma gerilimi', volt(k)],
      ['Maksimum kinetik enerji', ev(k)],
      ['Eşik enerjisi', ev(4 - k)],
    ])
    expect(volt(durdurma(GIZLI, 'morotesi2')!)).toBe('2,70 V')
    // Doğru orantı kuran öğrencinin bulduğu yanlış değer
    expect(volt((k * 5) / 4)).toBe('2,13 V')
    const liste = Object.values(METALLER).map((m) => `${m.ad.toLocaleLowerCase('tr')} ${ev(m.esik)}`).join(' · ')
    expect(senaryo).toContain(liste)
  })

  it('Eşik enerjileri kaynak tablosuyla aynıdır (bölüm 9)', () => {
    const [, deger] = tablo('| Ad | Değer veya bağıntı').find(([ad]) => ad === 'Eşik enerjileri')!
    expect(deger).toBe(`${Object.values(METALLER).map((m, i) => `${i ? m.ad.toLocaleLowerCase('tr') : m.ad} ${sayi(m.esik, Number.isInteger(yuvarla(m.esik * 10, 1)) ? 1 : 2)}`).join(' · ')} eV`)
  })
})

describe('yuvarlatılmış değerler tam sabitlerle uyuşur', () => {
  it.each(ISIK_SIRASI)('%s: dalga boyundan bulunan enerji ve frekans', (i) => {
    const { nm, enerji } = I(i)
    expect(Math.abs((H * C * 1e9) / nm - enerji)).toBeLessThan(0.005)
    expect(1240 / nm).toBeCloseTo(enerji, 2)
    expect(Math.abs(C / (nm * 1e-9) / 1e14 - frekans(enerji))).toBeLessThan(0.01)
  })
  it('matematiksel modeldeki örnekler', () => {
    expect(sayi(H * C * 1e9, 1)).toBe('1239,8')
    expect(sayi(frekans(METALLER.sezyum.esik), 1)).toBe('5,1')
    expect(sayi(0.9 * E_YUK * 1e19, 2)).toBe('1,44')
  })
})

describe('davranış', () => {
  const metaller = Object.keys(METALLER) as MetalId[]
  it('eşiğin altındaki ışık hiçbir parlaklıkta ve gerilimde akım vermez', () => {
    for (const m of metaller) for (const p of PARLAKLIKLAR) for (const v of [-3, 0, 6]) expect(akim(m, 'kirmizi', p, v)).toBe(0)
  })
  it('akım parlaklıkla orantılı artar, durdurma gerilimi değişmez', () => {
    for (const m of metaller)
      for (const i of ISIK_SIRASI) {
        const v0 = durdurma(m, i)
        if (v0 === null) continue
        expect(akim(m, i, 4, 0)).toBe(4 * akim(m, i, 1, 0))
        for (const p of PARLAKLIKLAR) {
          expect(akim(m, i, p, -v0)).toBe(0)
          expect(akim(m, i, p, gerilimSinirla(-v0 + 0.01))).toBeGreaterThan(0)
        }
      }
  })
  it('üç metalin doğrularının eğimi aynıdır (Planck sabiti)', () => {
    for (const m of ['sezyum', 'kalsiyum', 'magnezyum'] as MetalId[]) {
      const egim = (kinetik(m, 'morotesi2')! - kinetik(m, 'morotesi1')!) / ((frekans(5) - frekans(4)) * 1e14)
      expect(egim / H).toBeCloseTo(1, 6)
    }
  })
  it('durdurma gerilimi yalnızca akımın sıfıra düştüğü ilk değerde kaydedilir', () => {
    expect([-0.89, -0.9, -0.91, 0].map((v) => durdurmaDenetle('sezyum', 'mor', v))).toEqual(['akim-var', 'tamam', 'fazla', 'akim-var'])
    expect(durdurmaDenetle('sezyum', 'kirmizi', 0)).toBe('cikmiyor')
  })
  it('gerilim 0,01 V adımlara oturur ve sınırı aşmaz', () => {
    expect([-9, 9, 0.1 + 0.2, -0.004].map(gerilimSinirla)).toEqual([-3, 6, 0.3, 0])
    expect(Object.is(gerilimSinirla(-0.001), 0)).toBe(true)
  })
})
