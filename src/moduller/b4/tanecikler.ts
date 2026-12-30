import type { ZarTuru } from '@/bilesenler/ZarTuvali'
import type { ZarKutusu } from '@/kutuphane/zarKutusu'
import type { Benzetim } from './benzetim'
import { TANECIK } from './fizik'

export const BOYA: ZarTuru = { renk: '#c2185b', bicim: 'daire', r: 1.05 }
export const TURLER: Record<string, ZarTuru> = {
  boya: BOYA,
  su: { renk: '#2f8fd8', bicim: 'su', r: 2.1 },
  tuz: { renk: '#16a34a', bicim: 'kare', r: 2 },
  seker: { renk: '#d97706', bicim: 'altigen', r: 2.6 },
  ic: { renk: '#7c3aed', bicim: 'altigen', r: 2.4 },
}

/** Görev 1: iki yandaki tanecikler benzetimin sayılarına eşitlenir. Dengede de her yöne geçiş sürer. */
export function boyaEsitle(k: ZarKutusu, b: Benzetim, durum: { saga: number; sola: number; dk: number; t: number }, hemen: boolean, dt = 0) {
  if (!k.l.length) k.ekle('boya', 0, TANECIK)
  const s = b.sayilar
  if (b.pay !== null && !hemen) {
    // Dakika sürerken: şimdiye kadar geçmesi gerekenler kadar tanecik yola çıkar
    if (durum.dk !== b.dk) Object.assign(durum, { dk: b.dk, saga: 0, sola: 0 })
    k.gecir('boya', 1, s.saga - durum.saga)
    k.gecir('boya', 0, s.sola - durum.sola)
    Object.assign(durum, { saga: s.saga, sola: s.sola })
  } else {
    durum.dk = -1
    const fark = s.sag - k.say('boya', 1)
    k.gecir('boya', fark > 0 ? 1 : 0, Math.abs(fark), hemen)
    // Süre durdurulmuşken de hareket ve iki yöne geçiş bitmez
    durum.t += dt
    if (b.dk > 0 && durum.t > 0.12) {
      durum.t = 0
      if (k.say('boya', 0) && k.say('boya', 1)) {
        k.gecir('boya', 1, 1)
        k.gecir('boya', 0, 1)
      }
    }
  }
  if (hemen) k.bitir()
}

/** Zarın iki yanındaki çözünmüş madde sayısı: konsantrasyonla orantılı */
export function cozunen(b: Benzetim): { tur: string; dis: number } {
  if (b.gorev === 'g3') return { tur: 'tuz', dis: Math.round((b.tuzlu / 0.9) * 10) }
  return { tur: 'seker', dis: Math.round(b.gorev === 'g4' ? (b.sekerli / 0.3) * 10 : (b.beher / 4.5) * 10) }
}
/** Görev 3-5: su iki yöne geçer, çözünmüş madde geçmez. Sol yan hücrenin dışı, sağ yan içidir. */
export function suEsitle(k: ZarKutusu, b: Benzetim, durum: { ic: number; dis: number; im: string; t: number }, [ic, dis]: [number, number], hemen: boolean, dt = 0) {
  const c = cozunen(b)
  const im = `${b.gorev}/${c.tur}/${c.dis}`
  if (durum.im !== im) {
    k.l = []
    k.ekle('su', 0, 62)
    k.ekle('su', 1, 52)
    k.ekle('ic', 1, 10)
    k.ekle(c.tur, 0, c.dis)
    Object.assign(durum, { im, ic: 0, dis: 0 })
  }
  k.gecir('su', 1, ic - durum.ic, hemen)
  k.gecir('su', 0, dis - durum.dis, hemen)
  Object.assign(durum, { ic, dis })
  if (hemen) return k.bitir()
  // Denge: eşit sayıda su iki yöne geçmeyi sürdürür
  durum.t += dt
  if (durum.t > 0.35) {
    durum.t = 0
    k.gecir('su', 1, 1)
    k.gecir('su', 0, 1)
  }
}
