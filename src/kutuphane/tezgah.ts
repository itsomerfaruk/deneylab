import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

/** Ders sahnelerinin ortak canlı düzeneği */
export interface CanliDuzenek {
  readonly hareketli: boolean
  /** Göstergeler şu anda kendiliğinden değişiyor mu? */
  readonly mesgul: boolean
  oynuyor: boolean
  ilerle: (dt: number) => void
  altBosluk: number
}
export interface Tezgah<B> {
  b: B
  uyandir: RefObject<() => void>
  /** 3B çizim yoksa hareketi tezgâh kendisi ilerletir */
  cizimYok: RefObject<boolean>
  /** Değiştir ve sahneyi uyandır */
  yap: (is: (b: B) => void) => void
}

/** Düzeneğin canlı hâli: sahne, tanecikler, düğmeler ve göstergeler aynı nesneyi kullanır */
export function useTezgah<B extends CanliDuzenek>(kur: () => B): Tezgah<B> {
  const [b] = useState(kur)
  const [, ciz] = useState(0)
  const uyandir = useRef(() => {})
  const cizimYok = useRef(true)
  const yap = useCallback((is: (b: B) => void) => {
    is(b)
    ciz((n) => n + 1)
    uyandir.current()
  }, [b])
  // Az hareket isteyen öğrencide görüntü durağan başlar
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) yap((x) => (x.oynuyor = false))
  }, [yap])
  useEffect(() => {
    let eski = false
    const t = setInterval(() => {
      if (cizimYok.current && b.hareketli) b.ilerle(0.1)
      const h = b.mesgul
      if (h || eski) ciz((n) => n + 1)
      eski = h
    }, 100)
    return () => clearInterval(t)
  }, [b])
  return { b, uyandir, cizimYok, yap }
}
