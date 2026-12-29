import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ALANLAR, DURUSLAR, LED, SARIMLAR2, SURELER, YUZEYLER, donen, ledDurumu, tepe } from './fizik'
import * as I from './icerik'
import { KONUMLAR, TAHMIN_CIFTI, aki1, ekle, g5Oku, gerilim3, hizDurumu, karar1, karar3, olculduMu, olcumler3, yaz1, yaz3, type F24Veri } from './veri'
import type { Bildirim, Soru } from '@/sablon/tipler'

const duz = (s: string) => s.replaceAll('**', '').replace(/\s+/g, ' ')
const belge = duz(readFileSync('docs/senaryolar/f24.md', 'utf8'))

describe('ekran metinleri öğretmene giden senaryoyla aynıdır', () => {
  const sorular: Soru[] = [I.SORU, ...I.TAHMINLER, ...I.AKTARMALAR, ...Object.values(I.GOREVLER).map((g) => g.soru)]
  it.each(sorular.map((s) => [s.id, s] as const))('soru: %s', (_, s) => {
    expect(belge).toContain(duz(s.metin))
    expect(s.secenekler.filter((x) => x.dogru)).toHaveLength(1)
    for (const x of s.secenekler) {
      const { baslik, metin } = (typeof x.geriBildirim === 'function' ? x.geriBildirim({}) : x.geriBildirim) as Bildirim
      const satir = [x.metin, x.karsilik && `${x.karsilik.baslik} ${x.karsilik.metin}`, `${baslik} ${metin}`].filter(Boolean).join(' | ')
      expect(belge, x.id).toContain(`| \`${x.id}\`${x.dogru ? ' ✓' : ''} | ${duz(satir)} |`)
    }
  })
  it('görevler, notlar, uyarılar ve açıklama', () => {
    const l = Object.values(I.GOREVLER).flatMap((g) => [g.baslik, g.metin, g.ipucu, 'metin2' in g ? g.metin2 : ''])
    l.push(I.ON_BILGI, I.KAPANIS, ...I.GUVENLIK, ...I.OZET, ...I.MATEMATIK, ...I.ZINCIR.flatMap((z) => [z.neden, z.sonuc]), ...Object.values(I.NOT))
    l.push(...Object.values(I.OLAY), ...Object.values(I.LED_ADI), ...Object.values(I.KONUM).flatMap((k) => [k.ad, k.cerceve, k.aki]))
    l.push(...[I.FARK_YOK, I.ledYanmadi('{…}')].map((b) => `${b.baslik} ${b.metin}`), I.hangisi(['{birinci}', '{ikinci}']).metin)
    for (const m of l) expect(belge).toContain(duz(m))
  })
})

describe('tablolar ekranda senaryodaki gibi yazılır', () => {
  it('Görev 1', () => {
    for (const alan of ALANLAR)
      for (const yuzey of YUZEYLER)
        expect(belge).toContain(`| ${I.sayi(alan, 2)} T | ${yuzey} cm² | ${DURUSLAR.map((durus) => { const a = I.akiYaz(aki1(yaz1({ alan, yuzey, durus }))); return a === '0' ? a : `${a} mWb` }).join(' | ')} |`)
  })
  it('Görev 3', () => {
    for (const sarim of [300, 600] as const)
      for (const miknatis of ['zayif', 'guclu'] as const)
        expect(belge).toContain(`mWb) | ${SURELER.map((sure) => `${I.sayi(gerilim3(yaz3({ sarim, miknatis, sure })), 2)} V`).join(' | ')} |`)
  })
  it('Görev 4', () => {
    for (const k of KONUMLAR) {
      const [x, o] = [donen(k, 200, 1), I.KONUM[k]]
      const a = Math.abs(x.aki) < 1e-9 ? '0' : `${I.sayi(x.aki, 2)} mWb`
      expect(belge).toContain(`| ${o.ad} | ${o.cerceve} | ${[a, o.aki].filter(Boolean).join(' ')} | ${I.yonlu(x.gerilim)} V |`)
    }
    for (const n of [100, 200])
      expect(belge).toContain(`| ${n} | ${[1, 2, 3].map((h) => `${I.sayi(tepe(n, h), 2)} V · ${I.LED_ADI[ledDurumu(tepe(n, h))]}`).join(' | ')} |`)
    expect(LED.esik).toBe(2)
  })
  it('Görev 5', () => {
    for (const n of SARIMLAR2) {
      const d = g5Oku(`ac/${n}`)
      expect(belge).toContain(`| ${n} sarım | ${I.voltYaz(d.volt1)} | ${I.voltYaz(d.volt2)} | ${I.amperYaz(d.amper2)} | ${I.amperYaz(d.amper1)} | ${I.gucYaz(d.guc1)} | ${I.gucYaz(d.guc2)} |`)
    }
    const d = g5Oku('dc/600')
    expect(belge).toContain(`| ${I.voltYaz(d.volt1)} | ${I.voltYaz(d.volt2)} | ${I.amperYaz(d.amper2)} | ${I.amperYaz(d.amper1)} | ${I.gucYaz(d.guc1)} | ${I.gucYaz(d.guc2)} |`)
  })
})

describe('görevlerin kuralları', () => {
  it('Görev 1: iki şey değişirse veya akı hep sıfırsa karşılaştırma sayılmaz', () => {
    expect(karar1('0.05/50/0', '0.1/50/0')).toEqual({ tur: 'gecerli', d: 'alan' })
    expect(karar1('0.05/50/60', '0.05/100/60')).toEqual({ tur: 'gecerli', d: 'yuzey' })
    expect(karar1('0.05/50/0', '0.05/50/90')).toEqual({ tur: 'gecerli', d: 'durus' })
    expect(karar1('0.05/50/0', '0.1/100/0')).toEqual({ tur: 'cok', d: ['alan', 'yuzey'] })
    expect(karar1('0.05/50/90', '0.1/50/90')).toEqual({ tur: 'sifir' })
    expect(karar1('0.05/50/90', '0.05/100/90')).toEqual({ tur: 'sifir' })
  })
  it('Görev 3: uyarı 1. tahmindeki çiftte çıkmaz', () => {
    const [a, b] = TAHMIN_CIFTI
    expect([karar3(a, b).tur, karar3(b, a).tur]).toEqual(['tahmin', 'tahmin'])
    expect(karar3('300/guclu/0.2', '300/zayif/0.1')).toEqual({ tur: 'cok', d: ['miknatis', 'sure'] })
    expect(karar3('300/guclu/0.2', '600/guclu/0.2')).toEqual({ tur: 'gecerli', d: 'sarim' })
  })
  it("Görev 3: geri bildirimde öğrencinin kendi ölçümleri yazar", () => {
    const g = (id: string, v: F24Veri) => (I.GOREVLER.g3.soru.secenekler.find((x) => x.id === id)!.geriBildirim as (v: unknown) => Bildirim)(v).metin
    expect(g('aki-kendisi', { k3: { sure: ['600/zayif/0.5', '600/zayif/0.2'] } })).toBe("600 sarımda aynı zayıf mıknatıs 0,2 s'de 0,30 V, 0,5 s'de 0,12 V verdi.")
    expect(g('sureyle-carpim', { k3: { sure: ['300/guclu/0.5', '300/guclu/0.1'] } })).toContain('beşte birine indi')
    expect(g('sureyle-carpim', { k3: { sure: ['300/guclu/0.2', '300/guclu/0.5'] } })).toContain('beşte ikisine indi')
    expect(g('sarimsiz', { k3: { sarim: ['600/zayif/0.1', '300/zayif/0.1'] } })).toContain('300 sarımda 0,30 V, 600 sarımda 0,60 V')
  })
  it('Görev 4: hız ve sarım karşılaştırmaları', () => {
    expect(hizDurumu({ hizlar: ['200/1', '100/2'] })).toEqual({ hiz: false, sarim: false, led: false })
    expect(hizDurumu({ hizlar: ['200/1', '200/2', '100/2'] })).toEqual({ hiz: true, sarim: true, led: true })
  })
  it('aynı ölçüm ikinci kez yazılmaz; Görev 3 hazır ölçümle başlar', () => {
    const v = ekle({}, 'g3', '300/guclu/0.1')
    expect(olcumler3(v)).toEqual(['300/guclu/0.2', '300/guclu/0.1'])
    expect(ekle(v, 'g3', '300/guclu/0.1')).toBe(v)
  })
  it('tamamlanma koşulları', () => {
    const p = ['', ''] as [string, string]
    const eksik: F24Veri = { g1: ['0.05/50/0', '0.05/50/60'], k1: { alan: p, yuzey: p, durus: p }, g2: ['gir', 'dur', 'cik'], g3: ['300/guclu/0.2', '300/guclu/0.5'], k3: { miknatis: p, sure: p, sarim: p }, g4: [0, 90, 180], hizlar: ['200/1', '200/2', '100/2'], g5: ['ac/150', 'ac/600', 'dc/300'] }
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect(olculduMu(g, eksik), g).toBe(false)
    const tam: F24Veri = { ...eksik, g1: [...eksik.g1!, '0.05/50/90'], g2: ['gir', 'dur', 'cik', 'bobin'], g3: [...TAHMIN_CIFTI], g4: [0, 90, 180, 270], g5: ['ac/150', 'ac/600', 'ac/1200', 'dc/300'] }
    for (const g of ['g1', 'g2', 'g3', 'g4', 'g5']) expect(olculduMu(g, tam), g).toBe(true)
  })
})
