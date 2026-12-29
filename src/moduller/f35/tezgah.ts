import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { Ayar } from './baslangic'
import { Benzetim } from './benzetim'

export interface Tezgah {
  b: Benzetim
  uyandir: RefObject<() => void>
  /** 3B çizim yoksa hareketi tezgâh kendisi ilerletir */
  cizimYok: RefObject<boolean>
  /** Değiştir ve sahneyi uyandır */
  yap: (is: (b: Benzetim) => void) => void
}

/** Düzeneğin canlı hâli: sahne, kumandalar ve göstergeler aynı nesneyi kullanır */
export function useTezgah(ilk: Ayar): Tezgah {
  const [b] = useState(() => {
    const y = new Benzetim()
    y.hazirla(ilk)
    return y
  })
  const [, ciz] = useState(0)
  const uyandir = useRef(() => {})
  const cizimYok = useRef(false)
  const yap = useCallback((is: (b: Benzetim) => void) => {
    is(b)
    ciz((n) => n + 1)
    uyandir.current()
  }, [b])
  // Az hareket isteyen öğrencide tanecikler durağan başlar
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) yap((x) => x.oynat(false))
  }, [yap])
  // Göstergeler yalnızca tüp değişirken veya beklerken kendiliğinden değişir
  useEffect(() => {
    let eski = false
    const t = setInterval(() => {
      if (cizimYok.current && b.hareketli) b.ilerle(0.1)
      const h = b.gecis < 1 || b.bekleme !== null
      if (h || eski) ciz((n) => n + 1)
      eski = h
    }, 100)
    return () => clearInterval(t)
  }, [b])
  return { b, uyandir, cizimYok, yap }
}
