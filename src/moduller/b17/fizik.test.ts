import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { alanYaz, atimYaz, birikmeYaz, hizYaz, litre, mL, mmHg, sayi } from './bicim'
import { ANLAR, DAMARLAR, DURUMLAR, DURUM_SIRA, GUNLUK, NOKTALAR, OLCULER, ORGANLAR, OZMOTIK, SAATLER, TUTULAN_HIZ, acikMi, agirEgzersiz, birikme, dakikada, durakZengin, kanHizi, net, organToplami, renkAdi, yon } from './fizik'
import { MATEMATIK } from './icerik'

const { tablo } = senaryo('b17')

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/b17.md, bölüm 6)', () => {
  it('Görev 2', () => expect(tablo('| Damar | Kan nereden')).toEqual(OLCULER.map((o) => [o.ad, o.yol, o.uzaklasir ? 'Evet' : 'Hayır', `%${o.doygunluk}`, renkAdi(o.doygunluk)])))
  it('Görev 3', () => expect(tablo('| Damar türü')).toEqual(DAMARLAR.map((d) => [d.ad, d.basinc, alanYaz(d.alan), hizYaz(kanHizi(d.alan), d.basamak), d.duvar])))
  it('Görev 4', () => {
    expect(tablo('| Kılcal damarın yeri')).toEqual(NOKTALAR.map((n) => [n.ad, mmHg(n.kan), mmHg(OZMOTIK), mmHg(net(n.kan), true), yon(net(n.kan))]))
    expect(tablo('| Süre | Lenf')).toEqual(SAATLER.map((s) => [`${s} saat`, birikmeYaz(birikme(s, false)), birikmeYaz(birikme(s, true))]))
  })
  it('Görev 5', () => {
    expect(tablo('| Durum | Kalp atış')).toEqual(DURUM_SIRA.map((d) => [DURUMLAR[d].ad, `Dakikada ${DURUMLAR[d].hiz}`, atimYaz(DURUMLAR[d].atim), litre(dakikada(DURUMLAR[d].hiz, DURUMLAR[d].atim))]))
    expect(tablo('| Organ |')).toEqual([...ORGANLAR.map((o) => [o.ad, ...o.kan.map(mL)]), ['Toplam', ...DURUM_SIRA.map((d) => mL(organToplami(d)))]])
    expect(tablo('| Kalp atış hızı | Bir dakikada')).toEqual([175, TUTULAN_HIZ].map((h, i) => {
      const x = agirEgzersiz(h)
      return [`Dakikada ${h}${i ? ' (tutulmuş)' : ''}`, litre(x.kan), litre(x.oteki), litre(x.kalan), `%${sayi(x.yuzde)}`]
    }))
  })
  it('kapakçık kartı: basınç farkı kapakçığın hâlini belirler', () =>
    expect(tablo('| An | Sol kulakçık')).toEqual(ANLAR.map((a) => [a.ad, mmHg(a.kulakcik), mmHg(a.karincik), mmHg(a.aort), acikMi(a.kulakcik, a.karincik) ? 'Açık' : 'Kapalı', acikMi(a.karincik, a.aort) ? 'Açık' : 'Kapalı'])))
})

describe('sayılar birbirini tutar', () => {
  it('organlara giden kanın toplamı kalbin pompaladığına eşittir', () => {
    for (const d of DURUM_SIRA) expect(organToplami(d)).toBe(dakikada(DURUMLAR[d].hiz, DURUMLAR[d].atim))
  })
  it('her damar türünden aynı miktarda kan geçer; kılcalda hız aorttakinin binde biridir', () => {
    for (const d of DAMARLAR) expect((kanHizi(d.alan) / 10) * d.alan * 60).toBeCloseTo(5800, 6)
    expect(kanHizi(2.5) / kanHizi(2500)).toBeCloseTo(1000, 9)
  })
  it('biriken sıvı, çıkanla dönenin farkıdır', () => expect(birikme(24, true)).toBeCloseTo(GUNLUK.cikan - GUNLUK.donen, 9))
  it('matematiksel modeldeki örnekler', () => {
    expect(MATEMATIK[0]).toContain(`80 × 72,5 mL = ${sayi(dakikada(80, 72.5))} mL`)
    expect(MATEMATIK[2]).toContain(`= ${hizYaz(kanHizi(2.5), 0)}`)
    expect(MATEMATIK[2]).toContain(hizYaz(kanHizi(2500), 2))
    expect(MATEMATIK[3]).toContain(`18 − 25 = ${mmHg(net(18))}`)
  })
  it('yoldaki kan, ölçülen damarlarla aynı oksijeni taşır', () => {
    // Duraklar: 2 akciğer atardamarı, 4 akciğer toplardamarı, 7 aort, 9 ana toplardamarlar
    for (const [durak, id] of [[2, 'akciger-atar'], [4, 'akciger-toplar'], [7, 'aort'], [9, 'ana-toplar']] as const) expect(durakZengin(durak)).toBe(OLCULER.find((o) => o.id === id)!.doygunluk > 90)
  })
})
