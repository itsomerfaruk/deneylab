import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { aciYaz, artis, debye, pf, sayi } from './bicim'
import { GAZ, gecirgenlikFarki, polarMi, siga, yuvarla, type GazId } from './fizik'
import { bosYapi, bostaki, cevre, denetle, dogruYapi, kalan, KAGIT, toplamElektron, type LewisId } from './lewis'
import { HIBRIT, MOLEKULLER, aci, bagAcisi, bagDipolleri, bagYaz, baglayici, boyu, cikar, degerlikToplami, elektronGrubu, enYaz, merkezBaglari, merkezCifti, pi, sigma, toplamDipol, vsepr, type Molekul, type MolekulId } from './molekuller'

const { tablo } = senaryo('k4')
const bul = (formul: string) => Object.values(MOLEKULLER).find((m) => m.formul === formul.split(' ')[0])!
const kimlik = (formul: string) => Object.keys(MOLEKULLER).find((k) => MOLEKULLER[k as MolekulId].formul === formul.split(' ')[0]) as MolekulId
const duz = (s: string) => s.replaceAll('\u00A0', ' ')
const ilkSayi = (s: string) => Number(s.match(/^\d+/)![0])

describe('senaryodaki tablolar hesaptan çıkar', () => {
  it('Lewis tabloları: değerlik elektronları ve çiftler', () => {
    const l = [...tablo('| Molekül | Değerlik elektronlarının'), ...tablo('| Molekül | Değerlik elektronlarının', '### Görev 4 (9. sınıf)')]
    expect(l).toHaveLength(6)
    for (const [ad, deg, bag, tek, merkez] of l) {
      const m = bul(ad)
      expect([ad, degerlikToplami(m), baglayici(m), m.ciftler.length]).toEqual([ad, Number(deg), ilkSayi(bag), ilkSayi(tek)])
      if (m.merkez !== null) expect(merkezCifti(m)).toBe(Number(merkez))
      else expect(merkez).toBe('Merkez atom yok')
    }
  })
  it('Görev 2: şekil ve bağ açısı', () => {
    for (const [ad, bagli, cift, grup, a, sekil] of tablo('| Molekül | Merkez atoma bağlı atom')) {
      const m = bul(ad)
      expect([merkezBaglari(m).length, merkezCifti(m), elektronGrubu(m), aciYaz(bagAcisi(m)), m.sekil].map(String)).toEqual([bagli, cift, grup, a, sekil])
    }
  })
  it('Görev 3 ve 4: gösterge, artış, yönelme ve dipol momenti', () => {
    const l = [...tablo('| Gaz (120 °C, 1 atm)'), ...tablo('| Gaz (120 °C, 1 atm)', '### Görev 4 (9. sınıf)')].filter((r) => !r[0].startsWith('Boş'))
    expect(l).toHaveLength(7)
    for (const [ad, bag, fark, g, art, yon, dipol] of l) {
      const id = kimlik(ad) as GazId
      const m = MOLEKULLER[id]
      expect([bagYaz(m), enYaz(m).map((x) => sayi(x, 2)).join(' ve '), pf(siga(id)), artis(id), polarMi(id) ? 'Evet' : 'Hayır', debye(id)].map(duz)).toEqual([bag, fark, g, art, yon, dipol])
    }
    expect(siga(null)).toBe(100)
  })
  it('12. sınıf Görev 4: hibritleşme, σ ve π', () => {
    for (const [ad, bag, grup, hib, p, s, pp, a] of tablo('| Molekül | Karbonlar arasındaki bağ')) {
      const m = bul(ad)
      const n = elektronGrubu(m)
      expect([['', 'Tek', 'Çift', 'Üçlü'][m.baglar[0][2]], n, HIBRIT[n], 4 - n, sigma(m), pi(m), aciYaz(bagAcisi(m))].map(String)).toEqual([bag, grup, hib, p, s, pp, a])
    }
  })
  it('12. sınıf Görev 5: VSEPR', () => {
    for (const [ad, bagli, cift, grup, hib, v, sekil, a] of tablo('| Molekül | Bağlı atom')) {
      const m = bul(ad)
      expect([merkezBaglari(m).length, merkezCifti(m), elektronGrubu(m), HIBRIT[elektronGrubu(m)], vsepr(m), m.sekil, aciYaz(bagAcisi(m))].map(String)).toEqual([bagli, cift, grup, hib, v, sekil, a])
    }
  })
})

describe('molekül modelleri', () => {
  const merkezli = Object.entries(MOLEKULLER).filter(([k, m]) => m.merkez !== null && !['ch3cl', 'c2h6', 'c2h4', 'c2h2'].includes(k))
  it.each(merkezli)('%s: bağ uzunlukları eşit, açı bütün komşu bağlarda aynı', (k, m: Molekul) => {
    const l = merkezBaglari(m).map(([, b]) => cikar(m.atomlar[b].p, m.atomlar[m.merkez!].p))
    for (const v of l) expect(boyu(v)).toBeCloseTo(boyu(l[0]), 6)
    if (k !== 'ch4' && l.length === 3) for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) expect(aci(l[i], l[j])).toBeCloseTo(bagAcisi(m), 5)
    if (k === 'ch4') for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) expect(yuvarla(aci(l[i], l[j]), 1)).toBe(109.5)
  })
  it('bağ dipollerinin toplamı yalnızca apolar moleküllerde sıfırdır', () => {
    for (const g of Object.keys(GAZ) as GazId[]) expect([g, boyu(toplamDipol(MOLEKULLER[g])) > 1e-3]).toEqual([g, polarMi(g)])
  })
  it('bağ dipolü oku elektronları daha çok çeken atoma doğrudur', () => {
    for (const d of bagDipolleri(MOLEKULLER.co2)) expect(MOLEKULLER.co2.atomlar[d.eksi].e).toBe('O')
    for (const d of bagDipolleri(MOLEKULLER.ch3cl)) expect(MOLEKULLER.ch3cl.atomlar[d.eksi].e).not.toBe('H')
    expect(bagDipolleri(MOLEKULLER.n2)).toEqual([])
  })
  it('sığa artışı basınçla orantılıdır', () => expect(gecirgenlikFarki('h2o', 0.5) / gecirgenlikFarki('h2o')).toBeCloseTo(0.5, 2))
  it('açıklamadaki örnek: 2 × 1,52 × cos 52,25° ≈ 1,86', () => expect(yuvarla(2 * 1.52 * Math.cos((52.25 * Math.PI) / 180), 2)).toBe(1.86))
})

describe('Lewis yapısını kurma', () => {
  const hepsi = Object.keys(KAGIT) as LewisId[]
  it.each(hepsi)('%s: doğru yapı kabul edilir, boş ve eksik yapı edilmez', (id) => {
    const d = dogruYapi(id)
    expect(denetle(id, d).durum).toBe('dogru')
    expect(kalan(id, d)).toBe(0)
    expect(denetle(id, bosYapi(id)).durum).toBe('kaldi')
  })
  it('CO₂ tek bağla kurulunca karbon eksik kalır', () => {
    expect(denetle('co2', { bag: [1, 1], tek: [0, 3, 3] })).toEqual({ durum: 'eksik', atomlar: [0] })
  })
  it('bir atomda fazla elektron yakalanır; hidrojene ortaklanmamış çift konamaz', () => {
    expect(denetle('co2', { bag: [3, 2], tek: [0, 1, 2] }).durum).toBe('fazla')
    expect(denetle('hcl', { bag: [1], tek: [1, 2] }).durum).toBe('eksik')
  })
  it('üçlü ve tek bağlı CO₂ oktete uyar, ama iki bağı eşit değildir', () => {
    expect(denetle('co2', { bag: [3, 1], tek: [0, 1, 3] }).durum).toBe('esitsiz')
  })
  it('mavi noktaların toplamı hep kalan elektron sayısıdır', () => {
    for (const id of hepsi) for (const y of [bosYapi(id), dogruYapi(id), { ...bosYapi(id), bag: bosYapi(id).bag.map((_, i) => (i ? 0 : 3)) }]) {
      if (kalan(id, y) < 0) continue
      expect(bostaki(id, y).reduce((a, b) => a + b, 0)).toBe(kalan(id, y))
    }
    expect(bostaki('h2o', bosYapi('h2o'))).toEqual([6, 1, 1])
    expect(toplamElektron('co2')).toBe(16)
    expect(cevre('co2', dogruYapi('co2'), 0)).toBe(8)
  })
})
