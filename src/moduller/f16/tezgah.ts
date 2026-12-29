import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { Benzetim } from './benzetim'

export interface Tezgah {
  b: Benzetim
  uyandir: RefObject<() => void>
  /** 3B çizim yoksa hareketi tezgâh kendisi ilerletir */
  cizimYok: RefObject<boolean>
  /** Değiştir ve sahneyi uyandır */
  yap: (is: (b: Benzetim) => void) => void
}

/** Düzeneğin canlı hâli: sahne, kumandalar ve grafikler aynı nesneyi kullanır */
export function useTezgah(ilk: (b: Benzetim) => void): Tezgah {
  const [b] = useState(() => {
    const y = new Benzetim()
    ilk(y)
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
  // Az hareket isteyen öğrenci, hareket yerine tepenin gidip geldiği aralığı görür
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) yap((x) => (x.oynuyor = false))
  }, [yap])
  // Göstergeler yalnızca hareket yerleşirken, sayarken veya kaydederken kendiliğinden değişir
  useEffect(() => {
    let eski = false
    const t = setInterval(() => {
      if (cizimYok.current && b.hareketli) b.ilerle(0.1)
      const h = b.kosuyor
      if (h || eski) ciz((n) => n + 1)
      eski = h
    }, 100)
    return () => clearInterval(t)
  }, [b])
  return { b, uyandir, cizimYok, yap }
}
