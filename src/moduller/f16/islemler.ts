import type { Bildirim, SahneProps } from '@/sablon/tipler'
import type { Nokta } from './benzetim'
import type { Buyukluk, IlceId } from './fizik'
import { ETIKET_UYARI } from './icerik'
import { useLab } from './lab'
import { okunanlar } from './baslangic'
import { ekle, type F16Veri } from './veri'

export type EtiketId = 'odak' | 'merkez'
export const DOGRU_YER: Record<EtiketId, Nokta> = { odak: 'odak', merkez: 'ust' }
/** Yanlış yere konan etikete özel karşılık; doğru yerdeyse null */
export function etiketUyarisi(e: EtiketId, n: Nokta | undefined): Bildirim | null {
  if (!n || n === DOGRU_YER[e]) return null
  if (e === 'odak') return ETIKET_UYARI.odakYuzeyde
  return n === 'odak' ? ETIKET_UYARI.merkezDerinde : ETIKET_UYARI.merkezFayda
}

/** Sahnede dokunmanın ve paneldeki düğmelerin ortak karşılığı */
export function useIslemler({ veriYaz }: Pick<SahneProps, 'veriYaz'>) {
  const { b, yap } = useLab()
  return {
    /** Seçili etiketi bu noktaya koyar; orada öteki etiket varsa o kalkar */
    etiketKoy(n: Nokta) {
      const e = b.seciliEtiket
      if (b.etiket[e] === DOGRU_YER[e]) return
      const oteki: EtiketId = e === 'odak' ? 'merkez' : 'odak'
      // Doğru yerdeki etiketin üstüne ötekisi konmaz; yalnızca karşılığı yazar
      const dolu = b.etiket[oteki] === n
      const yeni = { ...b.etiket, [e]: n, ...(dolu && n !== DOGRU_YER[oteki] && { [oteki]: undefined }) }
      yap((x) => {
        x.sonEtiket = { e, n }
        if (dolu && n === DOGRU_YER[oteki]) return
        x.etiket = yeni
        if (n === DOGRU_YER[e] && x.etiket[oteki] !== DOGRU_YER[oteki]) x.seciliEtiket = oteki
      })
      veriYaz((v) => ({ ...v, g4: b.etiket }))
    },
    ilceOku(i: IlceId) {
      yap((x) => {
        x.ilce = i
        if (!x.okunan.includes(i)) x.okunan = [...x.okunan, i]
      })
      veriYaz((v) => ekle(v as F16Veri, 'g5', `${i}/${b.buyukluk}`))
    },
    buyuklukSec(m: Buyukluk, v: F16Veri) {
      yap((x) => {
        x.buyukluk = m
        x.ilce = null
        x.okunan = okunanlar(v, m)
      })
    },
  }
}
