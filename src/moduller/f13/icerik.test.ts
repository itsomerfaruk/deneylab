import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Benzetim } from './benzetim'
import { hesapla } from './devre'
import type { DirencId } from './fizik'
import * as I from './icerik'
import { BASLA, DEVRELER, PIL_ADI, baglanti, devreAnahtari, ekle, esdeger, olc, olculduMu, type F13Veri } from './veri'

const duz = (s: string) => s.replaceAll('**', '').replace(/\s+/g, ' ')
const belge = duz(readFileSync('docs/senaryolar/f13.md', 'utf8'))

describe('ekran metinleri öğretmene giden senaryoyla aynıdır', () => {
  const sorular = [I.SORU, ...I.TAHMINLER, ...I.AKTARMALAR, ...Object.values(I.GOREVLER).map((g) => g.soru)]
  it.each(sorular.map((s) => [s.id, s] as const))('soru: %s', (_, s) => {
    expect(belge).toContain(duz(s.metin))
    expect(s.secenekler.filter((x) => x.dogru)).toHaveLength(1)
    for (const x of s.secenekler) {
      const { baslik, metin } = x.geriBildirim as { baslik: string; metin: string }
      const satir = [x.metin, x.karsilik && `${x.karsilik.baslik} ${x.karsilik.metin}`, `${baslik} ${metin}`].filter(Boolean).join(' | ')
      expect(belge, x.id).toContain(`| \`${x.id}\`${x.dogru ? ' ✓' : ''} | ${duz(satir)} |`)
    }
  })
  it('görevler, notlar, uyarılar ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : '', 'hipotezMetni' in g ? g.hipotezMetni : ''])
    l.push(I.ON_BILGI, I.KAPANIS, ...I.GUVENLIK, ...I.OZET, ...I.MATEMATIK, ...I.ZINCIR.flatMap((z) => [z.neden, z.sonuc]), ...Object.values(I.NOT))
    l.push(...[...Object.values(I.BAGLANTI), I.PARALEL_TERS, I.hedefDisi('{akim}')].map((b) => `${b.baslik} ${b.metin}`).map((x) => x.replace('{akim}', '{akım}')))
    l.push(...Object.values(DEVRELER).map((d) => (d.hedef ? `${d.ad} (hedef)` : d.ad)), ...Object.values(PIL_ADI))
    for (const m of l) expect(belge).toContain(duz(m))
  })
})

describe('görevlerin kuralları', () => {
  it('Görev 1: her bağlantının uyarısı devrenin davranışıyla uyuşur', () => {
    for (const amper of ['yok', 'ana', 'uc'] as const)
      for (const volt of ['yok', 'yol', 0] as const) {
        const d = hesapla({ ...BASLA.g1.k, uretec: { tur: 'guc', volt: 6, acik: true }, amper, volt })
        const b = baglanti({ amper, volt })
        expect(d.asiriAkim, b).toBe(b === 'kisaDevre')
        expect(d.ampermetre === 0.6 && d.voltmetre === 6, b).toBe(b === 'dogru')
      }
    expect(baglanti({ amper: 'ote', volt: 0 })).toBe('dogru')
  })
  it('Görev 3 ve 4 tablosundaki eşdeğer dirençler', () => {
    expect((['tek', 'seri', 'paralel'] as const).map((d) => I.om(esdeger(olc.iki(d).ampermetre)))).toEqual(['10', '30', '6,7'])
    expect(Object.keys(DEVRELER).map((d) => I.om(esdeger(olc.uc(d).ampermetre)))).toEqual(['40', '4', '25', '16,7', '10', '7,5'])
  })
  it('Görev 4: yuvaların sırası değişince devre aynıysa tabloda yeni satır açılmaz', () => {
    const sira: DirencId[][] = [['r10a', 'r10b', 'r20'], ['r10b', 'r10a', 'r20'], ['r20', 'r10a', 'r10b'], ['r20', 'r10b', 'r10a'], ['r10a', 'r20', 'r10b'], ['r10b', 'r20', 'r10a']]
    for (const duzen of ['seri3', 'paralel3', 'onceTek', 'yolIki'] as const)
      for (const yuvalar of sira) {
        const a = devreAnahtari({ duzen, yuvalar })!
        expect(hesapla({ ...BASLA.g4.k, duzen, yuvalar }).ampermetre).toBe(olc.uc(a).ampermetre)
      }
    expect(devreAnahtari({ duzen: 'seri3', yuvalar: ['r10a', null, 'r20'] })).toBeNull()
    const v = ekle({}, 'g4', 'seri')
    expect(ekle(v, 'g4', 'seri')).toBe(v)
  })
  it('tamamlanma koşulları', () => {
    const v: F13Veri = { g1: ['r10a', 'r20'], g2: ['r10a-2', 'r10a-4', 'r20-2', 'r20-4'], bol: ['r10a'], g3: ['seri', 'paralel', 'seri-r10a', 'seri-r20', 'paralel-r20'], g4: ['seri', 'paralel', 'once-10'], g5: ['tek', 'seri', 'seri-ters', 'paralel'], bitenler: ['tek', 'seri'] }
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect(olculduMu(g, v), g).toBe(false)
    const son: F13Veri = { g1: [...v.g1!, 'r30'], g2: v.g2, bol: ['r10a', 'r20'], g3: [...v.g3!, 'paralel-r10a'], g4: [...v.g4!, 'once-20'], g5: v.g5, bitenler: ['tek', 'seri', 'paralel'] }
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect(olculduMu(g, son), g).toBe(true)
  })
})

describe('zaman içindeki hareket', () => {
  const say = (b: Benzetim) => {
    let n = 0
    for (; b.hareketli && n < 6000; n++) b.ilerle(1 / 60)
    return n / 60
  }
  it('devre değişirken çıkış kapanır, bağlantı bitince açılır', () => {
    const b = new Benzetim(BASLA.g3.k, BASLA.g3.takim)
    expect([b.gucAcik, b.masada]).toEqual([true, ['r20']])
    b.kur({ ...b.kurulum, duzen: 'paralel2', yuvalar: ['r10a', 'r20'] })
    expect([b.gucAcik, b.ampermetre, b.masada]).toEqual([false, 0, []])
    say(b)
    expect([b.gucAcik, b.ampermetre]).toEqual([true, 0.9])
  })
  it.each([['tek', 10], ['seri', 5], ['paralel', 20]] as const)('pil bitene kadar çalışır: %s', (bag, saat) => {
    const b = new Benzetim({ ...BASLA.g5.k, uretec: { tur: 'pil', bag } })
    b.calistir()
    expect(b.voltmetre).toBe(bag === 'seri' ? 3 : 1.5)
    expect(say(b)).toBeCloseTo(saat / 4, 1)
    expect([b.saat, b.bitti, b.ampermetre, b.voltmetre]).toEqual([saat, true, 0, 0])
    b.calistir() // yeni piller
    expect([b.saat, b.bitti, b.ampermetre > 0]).toEqual([0, false, true])
  })
  it('akım yokken pil bitmez', () => {
    const b = new Benzetim({ ...BASLA.g5.k, uretec: { tur: 'pil', bag: 'seri-ters' } })
    b.calistir()
    expect([b.calisiyor, b.bitti]).toEqual([false, false])
  })
})
