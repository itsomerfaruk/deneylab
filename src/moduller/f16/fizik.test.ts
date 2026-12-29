import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { sayi } from './bicim'
import { SAYMA } from './benzetim'
import {
  ALTLIK_PAYI, BUYUKLUKLER, FREKANSLAR, ILCELER, ILCE_SIRASI, MODELLER, ODAK_KM, SERIT, TABLA_GENLIK, TEPE_KUTLE, UC_MODEL,
  genlik, ivme, seritEgrisi, seritFrekansi, siddet, siddetDegeri, type ModelId, type Yapi,
} from './fizik'

const senaryo = readFileSync('docs/senaryolar/f16.md', 'utf8')
/** Senaryodaki bir tablonun satırları, başlık satırıyla bulunur; hücreler dosyada yazdığı gibidir */
function tablo(baslik: string) {
  const s = senaryo.split('\n')
  const i = s.findIndex((x) => x.startsWith(baslik))
  if (i < 0) throw new Error(`Tablo bulunamadı: ${baslik}`)
  const son = s.findIndex((x, k) => k > i && !x.startsWith('|'))
  return s.slice(i + 2, son).map((x) => x.replaceAll('**', '').split('|').slice(1, -1).map((h) => h.trim()))
}
const G = (m: ModelId, f: number) => sayi(genlik(MODELLER[m], f), 1)

/** Bağıntıdan bağımsız ikinci yol: hareket denklemi durgun hâlden başlayarak küçük adımlarla çözülür, son saniyenin en büyük değeri okunur */
function adimAdim(m: Yapi, f: number, sure = 30, h = 1 / 4000) {
  const w = 2 * Math.PI * f
  let [x, v, enCok] = [0, 0, 0]
  for (let i = 0; i < sure / h; i++) {
    const t = i * h
    v += ivme(m, x, v, TABLA_GENLIK * Math.sin(w * t), TABLA_GENLIK * w * Math.cos(w * t)) * h
    x += v * h
    if (t > sure - 1) enCok = Math.max(enCok, Math.abs(x))
  }
  return enCok
}

describe('senaryodaki tablolar hesaptan aynen çıkar (docs/senaryolar/f16.md, bölüm 6)', () => {
  it('Görev 1: boy, 2 saniyedeki titreşim, doğal frekans', () =>
    expect(tablo('| Model | Boy |')).toEqual(UC_MODEL.map((id) => {
      const m = MODELLER[id]
      return [m.ad, `${m.boy} cm`, String(m.dogal * SAYMA), `${m.dogal} Hz`]
    })))
  it('Görev 2: üç model, 1-7 Hz', () =>
    expect(tablo('| Model (doğal frekansı) | 1 Hz')).toEqual(UC_MODEL.map((m) => [`${MODELLER[m].ad} (${MODELLER[m].dogal} Hz)`, ...FREKANSLAR.map((f) => G(m, f))])))
  it('Görev 3: yalın, izolatörlü, sönümleyicili', () =>
    expect(tablo('| Model | Doğal frekansı |')).toEqual(
      ([['Yalın (orta model)', 'orta'], ['İzolatörlü', 'izolatorlu'], ['Sönümleyicili', 'sonumleyicili']] as const).map(([ad, m]) => [ad, `${MODELLER[m].dogal} Hz`, ...[1, 2, 4, 6].map((f) => G(m, f))]),
    ))
  it('Görev 5: dört ilçede şiddet', () =>
    expect(tablo('| İlçe (merkez üssüne uzaklığı)')).toEqual(ILCE_SIRASI.map((i) => [`${ILCELER[i].ad} (${ILCELER[i].km} km)`, ...BUYUKLUKLER.map((b) => siddet(i, b))])))
  it('bölüm 9: sönüm oranları ve modellerin boyu', () => {
    expect(senaryo).toContain(`Yalın model ${sayi(MODELLER.orta.sonum, 2)} · izolatörlü ${sayi(MODELLER.izolatorlu.sonum, 2)} · sönümleyicili ${sayi(MODELLER.sonumleyicili.sonum, 2)}`)
    expect([SERIT.E / 1e9, TEPE_KUTLE * 1000]).toEqual([200, 200])
    expect(senaryo).toContain(`${sayi(seritFrekansi(31), 2)}, ${sayi(seritFrekansi(21), 2)} ve ${sayi(seritFrekansi(16), 2)} Hz`)
    expect(sayi(seritFrekansi(33), 1)).toBe('1,8')
  })
})

describe('tepe genliği adım adım hareket hesabından da çıkar', () => {
  it.each(Object.keys(MODELLER) as ModelId[])('%s, 1-7 Hz', (id) => {
    for (const f of FREKANSLAR) {
      const a = adimAdim(MODELLER[id], f)
      expect(Math.abs(a - genlik(MODELLER[id], f))).toBeLessThan(0.004 * a + 0.002)
    }
  })
})

describe('şiddet', () => {
  const uzak = (km: number) => Math.hypot(km, ODAK_KM)
  it('bölüm 9: yuvarlanmadan önceki değerler', () => {
    // Senaryoda 5,0 büyüklüğü ve 0 km için 6,0 yazıyor; bağıntı 5,948 verir, yani 5,9. Derece değişmez (VI). Proje sahibine bildirildi.
    const yazan = { 6: [6.8, 6.0, 5.1, 4.3], 5: [6.0, 5.1, 4.2, 3.4] }
    expect(senaryo).toContain('6,0 için 6,8 · 6,0 · 5,1 · 4,3; 5,0 için 6,0 · 5,1 · 4,2 · 3,4')
    for (const b of BUYUKLUKLER) ILCE_SIRASI.forEach((i, k) => expect(Math.abs(siddetDegeri(b, uzak(ILCELER[i].km)) - yazan[b][k])).toBeLessThan(0.053))
  })
  it('aynı çalışmanın odak uzaklığı için verdiği katsayılar da sekiz dereceyi değiştirmez', () => {
    const odak = (b: number, r: number) => 2.085 + 1.428 * b - 1.402 * Math.log(Math.hypot(r, -0.209 + 2.042 * Math.exp(b - 5))) + (r > 50 ? 0.078 * Math.log(r / 50) : 0)
    for (const b of BUYUKLUKLER) for (const i of ILCE_SIRASI) expect(Math.round(odak(b, uzak(ILCELER[i].km)))).toBe(Math.round(siddetDegeri(b, uzak(ILCELER[i].km))))
  })
})

describe('şeridin biçimi', () => {
  it.each([[31, 2.01], [31, -10], [21, 10], [16, 10], [16, 0]])('%d cm, tepe %d cm yana', (boy, kayma) => {
    const e = seritEgrisi(boy, kayma)
    const n = e.x.length - 1
    let uz = 0
    for (let i = 1; i <= n; i++) uz += Math.hypot(e.x[i] - e.x[i - 1], e.y[i] - e.y[i - 1])
    expect(uz).toBeCloseTo(boy, 6)
    expect(e.x[n]).toBeCloseTo(kayma, 4)
    // Dipte dik durur, tepeye doğru eğilir
    expect(Math.abs(e.aci[1])).toBeLessThan(0.08)
    expect(Math.abs(e.aci[n])).toBeGreaterThanOrEqual(Math.abs(e.aci[1]))
  })
  it('izolatörde kaymanın çoğu altlıktadır', () => expect(ALTLIK_PAYI).toBe(0.9375))
})
