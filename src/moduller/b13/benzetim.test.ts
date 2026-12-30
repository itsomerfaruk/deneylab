import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { Benzetim, PARCA } from './benzetim'
import { EKSEN, ILK_ACI, NOKTA, kasEgrisi, type BasId } from './egri'
import { AKTIN, MIYOZIN, boyDegisimi } from './fizik'
import { BIRIM, SarkomerCizimi, tarif } from './Sema'

const kur = (g: string) => {
  const b = new Benzetim()
  b.hazirla(g)
  return b
}
const bekle = (b: Benzetim, sn: number) => { for (let t = 0; t < sn; t += 0.04) b.ilerle(0.04) }

describe('kol', () => {
  it('Görev 1: pazı büker, üç başlı açar, ikisi birden kolu oynatmaz', () => {
    const b = kur('g1')
    b.sinyalVer('pazi', true)
    bekle(b, 4)
    expect(b.aci).toBe(130)
    b.sinyalVer('uc', true)
    bekle(b, 3)
    expect([b.aci, b.ikisiBirden]).toEqual([130, true])
    b.sinyalVer('pazi', false)
    bekle(b, 5)
    expect(b.aci).toBe(0)
    b.sinyalVer('uc', false)
    bekle(b, 2)
    // Gevşeyen kas kolu oynatmaz
    expect([b.aci, b.mesgul]).toEqual([0, false])
    b.getir(60)
    b.atla()
    expect(b.aci).toBe(60)
  })
  it('Görev 2: gevşek kasla önkol 90°de kalır', () => {
    const b = kur('g2')
    bekle(b, 3)
    expect(b.aci).toBe(90)
    for (const [i, son] of [[0, 120], [1, 90], [2, 0]]) {
      b.dene(i)
      b.atla()
      expect([i, b.aci]).toEqual([i, son])
    }
    b.dene(1)
    b.atla()
    b.it()
    b.atla()
    expect([b.aci, b.ceken('pazi'), b.itildi]).toEqual([78, false, true])
  })
  it('Görev 3: yalnızca bütün parçalar açıkken düzgün bükülür', () => {
    const b = kur('g3')
    for (const p of Object.values(PARCA)) {
      b.parcaKapat(p)
      b.parcaDene()
      b.atla()
      expect([p, b.aci]).toEqual([p, p === PARCA.yok ? 110 : 45])
      expect(b.ceken('pazi')).toBe(p !== PARCA.sinyal)
    }
  })
  it('Görev 4: yük sabitken kol durur, indirilirken kas çeker', () => {
    const b = kur('g4')
    b.yukKoy(4)
    bekle(b, 2)
    expect([b.aci, Math.round(b.kuvvet!)]).toEqual([90, 344])
    b.indir()
    bekle(b, 1)
    expect([b.ceken('pazi'), b.kuvvet]).toEqual([true, null])
    b.atla()
    expect([b.aci, b.yuk]).toEqual([45, 2])
  })
  it('ekran okuyucu metni', () => expect(tarif(kur('g2'))).toBe('Dirsek 90 derece, pazı kası kasılı, üç başlı kol kası gevşek.'))
})

describe('kasların biçimi', () => {
  const l = Object.keys(EKSEN) as BasId[]
  it('modelin alındığı duruşta değişmez', () => {
    for (const k of l) {
      const e = kasEgrisi(k, ILK_ACI)
      for (let i = 0; i < NOKTA; i++) expect(Math.hypot(...e.yer[i].map((x, j) => x - EKSEN[k].eksen[i][j])), `${k} ${i}`).toBeLessThan(0.9)
    }
  })
  it('bükülünce pazı kısalıp kalınlaşır, üç başlı uzar; görüntü boy ölçere yakındır', () => {
    for (const k of l) {
      const [a, b] = [kasEgrisi(k, 30), kasEgrisi(k, 120)]
      const pazi = k.startsWith('pazi')
      expect(Math.sign(b.boy - a.boy), k).toBe(pazi ? -1 : 1)
      if (pazi) {
        expect(Math.max(...b.kalin)).toBeGreaterThan(1.2)
        expect(Math.abs(b.boy - a.boy - boyDegisimi('pazi', 120))).toBeLessThan(0.7)
      }
    }
  })
  it('hiçbir noktada kırılma ve sonsuz sayı yoktur', () => {
    for (const k of l) for (let a = 0; a <= 130; a += 5) for (const o of [{}, { kasili: 1 }, { gevsek: 1 }, { kopuk: 1 }]) {
      const e = kasEgrisi(k, a, o)
      expect([...e.yer.flat(), ...e.donus, ...e.kalin].every(Number.isFinite)).toBe(true)
      for (let i = 1; i < NOKTA; i++) expect(Math.hypot(...e.yer[i].map((x, j) => x - e.yer[i - 1][j])), `${k} ${a} ${i}`).toBeLessThan(3.6)
    }
  })
})

describe('sarkomer', () => {
  it('sarkomer kısalırken aktin ve miyozinin çizilen boyu piksel piksel aynı kalır', () => {
    const boylar = [3.4, 3.2, 3, 2.8, 2.6].map((boy) => {
      const h = renderToStaticMarkup(createElement(SarkomerCizimi, { boy }))
      return (['aktin', 'miyozin'] as const).map((t) => [...h.matchAll(new RegExp(`data-iplik="${t}" x1="([\\d.]+)" x2="([\\d.]+)"`, 'g'))].map((m) => Math.abs(+m[2] - +m[1]).toFixed(3)))
    })
    for (const [a, m] of boylar) {
      expect([a.length, m.length]).toEqual([8, 3])
      expect(new Set(a)).toEqual(new Set([(AKTIN * BIRIM).toFixed(3)]))
      expect(new Set(m)).toEqual(new Set([(MIYOZIN * BIRIM).toFixed(3)]))
    }
  })
  it('durum seçilince yavaşça kayar', () => {
    const b = kur('g5')
    b.duzeyAc(4)
    b.durumSec(2)
    bekle(b, 0.5)
    expect(b.boy).toBeGreaterThan(2.6)
    expect(b.boy).toBeLessThan(3.4)
    b.atla()
    expect([b.boy, b.yakin]).toEqual([2.6, 1])
  })
})
