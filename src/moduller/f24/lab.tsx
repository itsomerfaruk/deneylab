import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren, type RefObject } from 'react'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim, type Duzenek } from './benzetim'
import { ekle, hizYaz, olculduMu, yaz3, KONUMLAR, type F24Veri } from './veri'

/** Görevlerin başlangıç durumu (senaryodaki tablo) */
export const BASLA: Record<string, { duzenek: Duzenek; d: Partial<Benzetim> }> = {
  g1: { duzenek: 'alan', d: { alan: 0.05, yuzey: 50, durus: 0 } },
  g2: { duzenek: 'bobin', d: { sarim: 600, miknatis: 'guclu', sure: 0.1 } },
  g3: { duzenek: 'bobin', d: { sarim: 300, miknatis: 'guclu', sure: 0.2, ikiMiknatis: true } },
  g4: { duzenek: 'uretec', d: { cerceveSarim: 200, hiz: 1 } },
  g5: { duzenek: 'trafo', d: { sarim2: 300, kaynak: 'ac', acik: false } },
}

export interface Lab {
  b: Benzetim
  aktif: string
  uyandir: RefObject<() => void>
  /** 3B çizim yoksa hareketi laboratuvar kendisi ilerletir; tablolar yine çalışır */
  cizimYok: RefObject<boolean>
  /** Değiştir ve sahneyi uyandır */
  yap: (is: (b: Benzetim) => void) => void
}
const Baglam = createContext<Lab | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, secimler, children }: PropsWithChildren<SahneProps>) {
  const v = veri as F24Veri
  const [b] = useState(() => {
    const y = new Benzetim(BASLA[aktif].duzenek)
    y.hazirla(BASLA[aktif].duzenek, BASLA[aktif].d)
    return y
  })
  const [, ciz] = useState(0)
  const uyandir = useRef(() => {})
  const cizimYok = useRef(false)
  const son = useRef({ aktif, hipotez: false })
  son.current = { aktif, hipotez: !!secimler.g4 }

  const yap = useCallback((is: (b: Benzetim) => void) => {
    is(b)
    ciz((n) => n + 1)
    uyandir.current()
  }, [b])

  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(BASLA[aktif].duzenek, BASLA[aktif].d)), [aktif, yap])

  // Ölçüm kaydı: hareket bitince veya değer yerine oturunca tabloya geçer
  const kaydet = useCallback(() => {
    const { aktif: g, hipotez } = son.current
    const yaz = (f: (e: F24Veri) => F24Veri) => veriYaz((e) => f(e as F24Veri))
    if (b.sonuc && g === 'g2') yaz((e) => ekle(e, 'g2', b.sonuc!.olay))
    if (b.sonuc?.olay === 'gir' && g === 'g3') yaz((e) => ekle(e, 'g3', yaz3(b.sonuc!)))
    if (g === 'g4' && hipotez) {
      // İlk tur 200 sarımla ve saniyede 1 turla okunur; sonraki turlar tabloyu değiştirmez
      if (b.gecilen.length && b.cerceveSarim === 200 && b.hiz === 1)
        yaz((e) => {
          const y = b.gecilen.reduce((t, k) => ekle(t, 'g4', k), e)
          return KONUMLAR.every((k) => y.g4?.includes(k)) ? ekle(y, 'hizlar', hizYaz(200, 1)) : y
        })
      if (b.donus === 'gercek' && b.gercekSure >= 1) yaz((e) => ekle(e, 'hizlar', hizYaz(b.cerceveSarim, b.hiz)))
    }
    if (g === 'g5' && b.trafo && !b.hareketli) yaz((e) => ekle(e, 'g5', `${b.kaynak}/${b.sarim2}`))
  }, [b, veriYaz])

  useEffect(() => {
    let eski = false
    const t = setInterval(() => {
      if (cizimYok.current && b.hareketli) for (let i = 0; i < 6; i++) b.ilerle(1 / 60)
      const h = b.hareketli
      if (h || eski) ciz((n) => n + 1)
      eski = h
      kaydet()
    }, 100)
    return () => clearInterval(t)
  }, [b, kaydet])

  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])

  // Değerler her çizimde değişir; bağlam da birlikte yenilenir
  return <Baglam.Provider value={{ b, aktif, uyandir, cizimYok, yap }}>{children}</Baglam.Provider>
}
