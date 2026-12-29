import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Bildirim, Soru } from '@/sablon/tipler'
import { BASLA, baslangic } from './baslangic'
import { Benzetim } from './benzetim'
import { MODELLER, genlik } from './fizik'
import * as I from './icerik'
import { etiketUyarisi } from './islemler'
import { G3_FREKANS, ONERI_DOGRU, ekle, olculduMu, type F16Veri } from './veri'

const duz = (s: string) => s.replaceAll('**', '').replace(/\s+/g, ' ')
const belge = duz(readFileSync('docs/senaryolar/f16.md', 'utf8'))

describe('ekran metinleri öğretmenin onayladığı senaryoyla aynıdır', () => {
  const sorular: Soru[] = [I.SORU, ...I.TAHMINLER, ...I.AKTARMALAR, ...Object.values(I.GOREVLER).map((g) => g.soru)]
  it.each(sorular.map((s) => [s.id, s] as const))('soru: %s', (_, s) => {
    expect(belge).toContain(duz(s.metin))
    expect(s.secenekler.filter((x) => x.dogru)).toHaveLength(1)
    for (const x of s.secenekler) {
      const { baslik, metin } = x.geriBildirim as Bildirim
      const satir = [x.metin, x.karsilik && `${x.karsilik.baslik} ${x.karsilik.metin}`, `${baslik} ${metin}`].filter(Boolean).join(' | ')
      expect(belge, x.id).toContain(`| \`${x.id}\`${x.dogru ? ' ✓' : ''} | ${duz(satir)} |`)
    }
  })
  it('senaryodaki bütün seçenekler ekrandadır', () => {
    expect(belge.match(/\| `[a-z-]+`( ✓)? \|/g)).toHaveLength(sorular.flatMap((s) => s.secenekler).length)
  })
  it('görevler, kartlar, uyarılar, notlar ve açıklama', () => {
    const cift = (x: Bildirim) => `${x.baslik} ${x.metin}`
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.UYARI, I.ON_BILGI, `Beş adımı da tamamladın. ${I.KAPANIS}`, I.TABLO_ALTI, ...I.OZET, ...I.ZINCIR.map((z) => `| ${z.neden} | ${z.sonuc} |`))
    l.push(`${I.GERCEK_NOT.baslik} (ekran metni): ${I.GERCEK_NOT.metin}`, ...Object.values(I.NOT).map((x) => `"${x}"`))
    l.push(...Object.values(I.ETIKET).map((x) => `| ${x.baslik} | ${x.metin} |`), ...Object.values(I.ETIKET_UYARI).map((x) => `"${cift(x)}"`))
    l.push(...Object.entries(I.SIDDET_KARTI).map(([s, x]) => `| ${s} | ${x} |`))
    const { model, izolatorlu, sonumleyicili, azaltti, yaramadi } = I.ONERI
    l.push(`"${model}: {${izolatorlu} / ${sonumleyicili}}. ${azaltti}: {…} Hz. ${yaramadi}: {…} Hz."`)
    l.push(cift(I.oneriUyari(1, 2)).replace('1,0 mm', '{…} mm').replace('2,0 mm', '{…} mm'))
    for (const m of l) expect(belge).toContain(duz(m))
    expect([I.ZINCIR.length, I.OZET.length, Object.keys(I.SIDDET_KARTI).length]).toEqual([5, 4, 5])
  })
  it('yanlış yere konan etiketin karşılığı', () => {
    const e = [['odak', 'ust'], ['odak', 'fay-cikisi'], ['merkez', 'odak'], ['merkez', 'fay-cikisi'], ['odak', 'odak'], ['merkez', 'ust']] as const
    expect(e.map(([a, n]) => etiketUyarisi(a, n)?.baslik ?? null)).toEqual(['Deprem yerin içinde başlar.', 'Deprem yerin içinde başlar.', 'Merkez üssü yeryüzündedir.', 'Yakın, ama değil.', null, null])
  })
})

describe('görevler', () => {
  const g5 = ['akcaduz', 'pinarli', 'taskoy', 'uzunova'].flatMap((i) => [`${i}/6`, `${i}/5`])
  const tam: F16Veri = {
    sayilan: ['yuksek', 'orta', 'alcak'],
    g2: [2, 4, 6, 3],
    g3: ['izolatorlu/4', 'izolatorlu/1', 'sonumleyicili/4', 'sonumleyicili/1'],
    oneri: 'izolatorlu',
    g4: { odak: 'odak', merkez: 'ust' },
    g5,
  }
  const hepsi = ['g1', 'g2', 'g3', 'g4', 'g5']
  it('ölçümler tamamlanınca biter', () => {
    for (const g of hepsi) expect(olculduMu(g, tam), g).toBe(true)
    for (const g of hepsi) expect(olculduMu(g, {}), g).toBe(false)
  })
  it.each([
    ['g1', { sayilan: ['yuksek', 'orta'] }], ['g2', { g2: [2, 4, 6] }], ['g2', { g2: [1, 2, 3, 4, 5] }],
    ['g3', { oneri: undefined }], ['g3', { g3: tam.g3!.slice(0, 3) }],
    ['g4', { g4: { odak: 'odak' } }], ['g4', { g4: { odak: 'odak', merkez: 'fay-cikisi' } }], ['g5', { g5: g5.slice(1) }],
  ] as [string, F16Veri][])('%s eksik kalınca bitmez: %o', (g, eksik) => expect(olculduMu(g, { ...tam, ...eksik })).toBe(false))
  it('öneri kartının beklenen yanıtı ölçümden çıkar', () => {
    for (const m of ['izolatorlu', 'sonumleyicili'] as const) {
      const azalma = (f: number) => genlik(MODELLER.orta, f) - genlik(MODELLER[m], f)
      expect(Math.max(...G3_FREKANS.map(azalma))).toBe(azalma(ONERI_DOGRU.azaltti))
      expect(azalma(ONERI_DOGRU.yaramadi)).toBeLessThan(0.01)
    }
  })
  it('başlangıç durumları senaryodaki gibidir; görev yeniden açılınca etiketler ve okunan şiddetler geri gelir', () => {
    expect([BASLA.g1.modeller!.length, BASLA.g2.frekans, BASLA.g3.modeller, BASLA.g3.frekans, BASLA.g5.buyukluk]).toEqual([3, 1, ['orta'], 4, 6])
    for (const g of hepsi) {
      const b = new Benzetim()
      b.hazirla(baslangic(g, {}))
      expect([b.acik, b.hareketli, b.okunan.length, b.etiket]).toEqual([false, false, 0, {}])
    }
    expect(baslangic('g4', tam)).toMatchObject({ etiket: tam.g4, seciliEtiket: 'merkez' })
    expect(baslangic('g5', { g5: ['akcaduz/6', 'pinarli/5'] }).okunan).toEqual(['akcaduz'])
  })
  it('aynı ölçüm ikinci kez yazılmaz', () => {
    const v = ekle({}, 'g2', 4)
    expect(ekle(v, 'g2', 4)).toBe(v)
  })
})
