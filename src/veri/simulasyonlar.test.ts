import { describe, expect, it } from 'vitest'
import ham from '../../veri/simulasyonlar.json'
import { moduller } from '@/moduller'
import { karsilik } from './dusunceler'
import { DERSLER, SINIFLAR, bul, haftalar, ilkSurum, kazanimlar, listele, simulasyonlar, yayinda } from './simulasyonlar'

describe('veri/simulasyonlar.json', () => {
  it('89 simülasyon içerir ve numaralar benzersizdir', () => {
    expect(simulasyonlar).toHaveLength(89)
    expect(new Set(simulasyonlar.map((s) => s.id)).size).toBe(89)
  })

  it('her kayıt geçerli ders, sınıf, durum, kazanım ve yanılgı taşır', () => {
    for (const s of simulasyonlar) {
      expect(DERSLER, s.id).toContain(s.ders)
      expect(ham.durumlar, s.id).toContain(s.durum)
      expect(s.siniflar.length, s.id).toBeGreaterThan(0)
      expect(s.yanilgilar.length, s.id).toBeGreaterThan(0)
      for (const sinif of s.siniflar) {
        expect(SINIFLAR, s.id).toContain(sinif)
        expect(kazanimlar(s, sinif).length, `${s.id} ${sinif}`).toBeGreaterThan(0)
        expect(haftalar(s, sinif), s.id).not.toContain('sınıf')
      }
      const toplam = s.siniflar.reduce((t, x) => t + kazanimlar(s, x).length, 0)
      expect(toplam, `${s.id}: sınıfla eşleşmeyen kazanım var`).toBe(s.kazanimlar.length)
    }
  })

  it('her sınıf ve derste en az bir simülasyon listelenir', () => {
    for (const s of SINIFLAR) for (const d of DERSLER) expect(listele(s, d).length).toBeGreaterThan(0)
  })

  it('ilk sürümde her dersten beş simülasyon sırayla gelir', () => {
    for (const d of DERSLER) expect(ilkSurum(d).map((s) => s.ilkSurumSirasi)).toEqual([1, 2, 3, 4, 5])
  })

  it('iki sınıfta işlenen simülasyon iki listede de bulunur', () => {
    expect(bul(9, 'kimya', 'k4')?.id).toBe('K4')
    expect(bul(12, 'kimya', 'k4')?.id).toBe('K4')
    expect(bul(10, 'kimya', 'k4')).toBeUndefined()
  })

  it('tanıtım sorusunun üç yanıtı her simülasyonda farklı karşılık verir', () => {
    for (const s of simulasyonlar) {
      const k = (['dogru', 'yanlis', 'emin-degil'] as const).map((y) => karsilik(s, y))
      expect(new Set(k.map((x) => x.baslik)).size, s.id).toBe(3)
    }
  })

  it('"yayinda" yazan her simülasyonun gerçekten bir modülü vardır', () => {
    for (const s of simulasyonlar.filter(yayinda)) expect(moduller, s.id).toHaveProperty(s.id)
  })
})
