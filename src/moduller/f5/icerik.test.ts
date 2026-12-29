import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as I from './icerik'
import { ILK_OLCUM, denemeEkle, farklar, hesapla, olculduMu, olcumEkle, type F5Veri } from './veri'

const duz = (s: string) => s.replaceAll('**', '').replace(/\s+/g, ' ')
const belge = duz(readFileSync('docs/senaryolar/f5.md', 'utf8'))

describe('ekran metinleri öğretmene giden senaryoyla aynıdır', () => {
  const sorular = [I.SORU, ...I.TAHMINLER, ...I.AKTARMALAR, ...Object.values(I.GOREVLER).flatMap((g) => ('soru' in g ? [g.soru] : []))]
  it.each(sorular.map((s) => [s.id, s] as const))('soru: %s', (_, s) => {
    expect(belge).toContain(duz(s.metin))
    expect(s.secenekler.filter((x) => x.dogru)).toHaveLength(1)
    for (const x of s.secenekler) {
      expect(belge).toContain(`\`${x.id}\``)
      expect(belge).toContain(duz(x.metin))
      const g = typeof x.geriBildirim === 'function' ? x.geriBildirim({}) : x.geriBildirim
      for (const b of [g, x.karsilik]) if (b) expect(belge, x.id).toContain(duz(`${b.baslik} ${b.metin}`))
      expect(g, x.id).toBeTruthy()
    }
  })
  it('görevler, ön bilgi ve açıklama', () => {
    for (const g of Object.values(I.GOREVLER)) for (const m of [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : '']) expect(belge).toContain(duz(m))
    for (const m of [I.ON_BILGI, I.KAPANIS, ...I.OZET, ...I.MATEMATIK, ...I.ZINCIR.flatMap((z) => [z.neden, z.sonuc])]) expect(belge).toContain(duz(m))
  })
})

describe('görevlerin kuralları', () => {
  it('tek değişkenli karşılaştırmayı tanır', () => {
    expect(farklar(ILK_OLCUM, { cisim: 'aluminyum-50', sivi: 'su' })).toEqual(['hacim'])
    expect(farklar(ILK_OLCUM, { cisim: 'demir-100', sivi: 'su' })).toEqual(['madde'])
    expect(farklar(ILK_OLCUM, { cisim: 'demir-50', sivi: 'zeytinyagi' })).toEqual(['hacim', 'madde', 'sivi'])
  })
  it('geri bildirim öğrencinin kendi ölçümlerini yazar', () => {
    const v: F5Veri = { kars: { madde: [{ cisim: 'aluminyum-100', sivi: 'tuzlu-su' }, { cisim: 'demir-100', sivi: 'tuzlu-su' }] } }
    const g = I.GOREVLER.g4.soru.secenekler[0].geriBildirim
    expect(typeof g === 'function' && g(v).metin).toContain('ikisinde de 1,20 N')
    expect(I.n2(hesapla(v.kars!.madde![1]).sivida)).toBe('6,67')
  })
  it('aynı ölçüm tabloya iki kez yazılmaz', () => {
    const o = { cisim: 'demir-50', sivi: 'tuzlu-su' } as const
    const bir = olcumEkle({}, o)
    expect(bir.g4).toEqual([ILK_OLCUM, o])
    expect(olcumEkle(bir, o)).toBe(bir)
    const d = denemeEkle({}, { kutle: 100, sonuc: 'askida', yer: 3.3 })
    expect(denemeEkle(d, { kutle: 100, sonuc: 'askida', yer: 3.6 })).toBe(d)
    expect(denemeEkle(d, { kutle: 100, sonuc: 'askida', yer: 5.9 }).g2).toHaveLength(2)
  })
  it('askıda kalma iki ayrı derinlikte denenmeden Görev 2 bitmez', () => {
    const g2: F5Veri['g2'] = [{ kutle: 60, sonuc: 'yuzer' }, { kutle: 140, sonuc: 'batar' }, { kutle: 100, sonuc: 'askida', yer: 3.3 }]
    expect(olculduMu('g2', { g2 })).toBe(false)
    expect(olculduMu('g2', { g2: [...g2, { kutle: 100, sonuc: 'askida', yer: 5.9 }] })).toBe(true)
  })
})
