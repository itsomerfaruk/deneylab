import { describe, expect, it } from 'vitest'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { ORNEKLER } from './baslangic'
import { Benzetim, type Adim } from './benzetim'
import { tanecikSayisi, type Musluk } from './fizik'
import { kapHacmi } from '@/kutuphane/kapHacmi'
import { TURLER, esitle } from './tanecikler'
import { BURET_OLCU, ERLEN_DIS, ERLEN_IC } from './sahne/yerlesim'

const bitir = (b: Benzetim) => {
  for (let i = 0; i < 4000 && b.mesgul; i++) b.ilerle(0.02)
}
function kur(id: Parameters<Benzetim['hazirla']>[0] = 'g1') {
  const b = new Benzetim()
  b.hazirla(id)
  const l: Adim[] = []
  b.bildir = (a) => l.push(a)
  const ekle = (...m: Musluk[]) => m.forEach((x) => {
    b.ac(x)
    bitir(b)
  })
  return { b, l, ekle }
}

describe('titrasyon düzeneği', () => {
  it('damla, yüzeye varınca katılır; gösterge akış sürerken hesaplanan hacmi izler', () => {
    const { b } = kur()
    b.ac('damla')
    b.ilerle(0.2)
    expect([b.akan, b.damla! > 0]).toEqual([0, true])
    bitir(b)
    expect([b.akan, b.eklenen, b.damla]).toEqual([0.05, 0.05, null])
    b.ac('hizli')
    b.ilerle(0.5)
    expect(b.akan).toBeGreaterThan(0.05)
    expect(b.akan).toBeLessThan(5)
  })
  it('damla damla bulunan nokta tamdır; geçen damla sırası silinir', () => {
    const { b, l, ekle } = kur()
    ekle(...Array<Musluk>(4).fill('hizli'), ...Array<Musluk>(9).fill('yavas'))
    expect(b.eklenen).toBe(24.5)
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 5; k++) b.ac('damla')
      bitir(b)
    }
    expect(b.eklenen).toBe(25.05)
    expect(b.donum).toEqual({ v: 25.05, tur: 'tam' })
    expect(l.filter((a) => a.donum)).toHaveLength(1)
  })
  it('yavaş akışta kaba bulunur, hızlı akışta nokta kaçar', () => {
    const y = kur('g4')
    y.ekle(...Array<Musluk>(4).fill('hizli'), 'yavas')
    expect(y.b.donum).toBeNull()
    y.ekle('yavas')
    expect(y.b.donum).toEqual({ v: 21, tur: 'kaba' })
    const h = kur('g5')
    h.ekle(...Array<Musluk>(6).fill('hizli'))
    expect(h.b.donum).toEqual({ v: 30, tur: 'kacti' })
    h.b.hazirla('g5')
    expect([h.b.eklenen, h.b.donum]).toEqual([0, null])
  })
  it('büret 50 mL\'de kapanır', () => {
    const { b, ekle } = kur()
    ekle(...Array<Musluk>(12).fill('hizli'))
    expect([b.eklenen, b.bosaldi]).toEqual([50, true])
  })
})

describe('tanecik görünümü', () => {
  const say = (k: TanecikKutusu) => ({ na: k.say('na'), cl: k.say('cl'), h: k.say('h'), oh: k.say('oh'), su: k.say('su') })
  it.each(['g1', 'g5'] as const)('%s: her adımdan sonra sayılar hesapla aynıdır (hareketli ve durağan)', (id) => {
    for (const hemen of [true, false]) {
      const { b, ekle } = kur(id)
      const k = new TanecikKutusu(TURLER)
      esitle(k, b, hemen)
      for (let i = 0; i < 9; i++) {
        ekle('hizli')
        esitle(k, b, hemen)
        for (let j = 0; j < 400 && !hemen; j++) k.ilerle(0.03)
        esitle(k, b, hemen)
        expect(say(k)).toEqual(tanecikSayisi(b.durum))
      }
    }
  })
})

describe('kapların ölçüleri', () => {
  it('erlenmayer ve büret adlarındaki hacmi alır', () => {
    const e = kapHacmi(ERLEN_IC)
    expect(e.hacim(9.4)).toBeGreaterThan(200)
    expect(e.enCok).toBeGreaterThan(250)
    expect(e.hacim(e.yukseklik(75))).toBeCloseTo(75, 3)
    expect(Math.PI * BURET_OLCU.ic ** 2 * BURET_OLCU.bolmeli).toBeCloseTo(50, 6)
    const d = kapHacmi(ERLEN_DIS)
    for (const y of [1, 4, 8, 12]) expect(d.yaricap(y)).toBeGreaterThan(e.yaricap(y))
    expect(ORNEKLER.g1.hacim).toBe(25)
  })
})
