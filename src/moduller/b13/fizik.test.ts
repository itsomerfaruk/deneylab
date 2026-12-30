import { describe, expect, it } from 'vitest'
import { senaryo } from '@/kutuphane/senaryo'
import { cm, sayi, um } from './bicim'
import { AKTIN, DOGRU_MODEL, DURUMLAR, MIYOZIN, OLCUM_ACILARI, SARKOMER_SAYISI, TOPLAM_KISALMA, UZUNLUKLAR, boyDegisimi, paziKuvveti, sarkomer } from './fizik'
import { AKTARMALAR, DUZEYLER, MASA, MATEMATIK, NOT, PARCALAR, SINYALLER } from './icerik'
import { G4_SATIRLAR, olcuSatiri } from './paneller'

const { tablo } = senaryo('b13')

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/b13.md, bölüm 6)', () => {
  it('Görev 1', () => {
    expect(tablo('| Sinyal alan')).toEqual(SINYALLER.map((s) => [s.kas, s.hareket, s.kisalan, s.uzayan]))
    expect(tablo('| Dirseğin bükülmesi')).toEqual(OLCUM_ACILARI.map((a) => [`${a}°${a === 30 ? ' (başlangıç)' : ''}`, cm(boyDegisimi('pazi', a)), cm(boyDegisimi('uc', a))]))
  })
  it('Görev 2', () => expect(tablo('| Pazı kası | Üç başlı')).toEqual(MASA.map((m) => [m.pazi, m.uc, m.onkol, m.kuvvet])))
  it('Görev 3', () => expect(tablo('| Kapatılan parça')).toEqual(PARCALAR.map((p) => [p.parca, p.pazi, p.onkol, p.kopus])))
  it('Görev 4', () => expect(tablo('| Durum | Dirsek')).toEqual(G4_SATIRLAR))
  it('Görev 5', () => {
    expect(tablo('| Düzey |')).toEqual(DUZEYLER.map((d) => [d.ad, d.boyut]))
    expect(tablo('| Uzunluk (µm)')).toEqual(UZUNLUKLAR.map((u) => [u.ad, ...olcuSatiri(u.id)]))
  })
})

describe('davranış', () => {
  it('sarkomer kısalınca yalnızca I ve H bantları daralır; ikisi de aynı kadar', () => {
    const [a, b] = [sarkomer(3.4), sarkomer(2.6)]
    expect([b.miyozin - a.miyozin, b.aktin - a.aktin]).toEqual([0, 0])
    expect(a.i - b.i).toBeCloseTo(0.8)
    expect(a.h - b.h).toBeCloseTo(0.8)
    expect(b.ust - a.ust).toBeCloseTo(0.4)
    expect(DOGRU_MODEL).toEqual({ miyozin: a.miyozin !== b.miyozin, aktin: a.aktin !== b.aktin, i: a.i > b.i, h: a.h > b.h })
    expect(Math.min(...DURUMLAR.map((d) => sarkomer(d.boy).h))).toBeGreaterThan(0)
  })
  it('kaslar ters yönde değişir; kuvvet yükle artar', () => {
    for (const x of [45, 60, 90, 120]) expect(Math.sign(boyDegisimi('pazi', x))).toBe(-Math.sign(boyDegisimi('uc', x)))
    expect(paziKuvveti(2)).toBeGreaterThan(10 * 2 * 9)
  })
  it('metindeki sayılar', () => {
    expect(NOT.toplam).toContain(`${sayi(SARKOMER_SAYISI)} sarkomer`)
    expect(NOT.toplam).toContain(`${sayi(TOPLAM_KISALMA, 1)} cm`)
    const s = sarkomer(3.4)
    expect(MATEMATIK[0]).toContain(`3,40 − ${um(MIYOZIN)} = ${um(s.i)}`)
    expect(MATEMATIK[1]).toContain(`2 × ${um(AKTIN)} = ${um(s.h)}`)
    expect(MATEMATIK[2]).toContain(`= ${um(s.ust)}`)
    // Aktarma 2: A bandı 1,60; I bandı 1,60 ve 1,20
    const g = AKTARMALAR[1].secenekler.find((x) => x.dogru)!.geriBildirim as { metin: string }
    expect(g.metin).toContain(`${um(1.6 + MIYOZIN)} µm'den ${um(1.2 + MIYOZIN)} µm'ye`)
  })
})
