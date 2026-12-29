import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'

const konumlar = new Map<string, number>()
const useYerlesim = import.meta.env.SSR ? useEffect : useLayoutEffect

/**
 * Sayfa geçişleri: yeni sayfa baştan açılır ve odak başlığa gider (klavye ve ekran okuyucu için),
 * bölüm bağlantısı bölüme kayar, "geri" düğmesi kalınan yere döner.
 */
export function GecisYonetimi() {
  const { key, pathname, hash } = useLocation()
  const tur = useNavigationType()
  const onceki = useRef<string | null>(null)

  const simdiki = useRef(key)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const kaydet = () => konumlar.set(simdiki.current, window.scrollY)
    window.addEventListener('scroll', kaydet, { passive: true })
    return () => window.removeEventListener('scroll', kaydet)
  }, [])

  useYerlesim(() => {
    // Kaydırma olayı gecikmeli gelir; anahtar önce değişmezse eski sayfanın yeri bozulur
    simdiki.current = key
    const ilk = onceki.current === null
    const ayniSayfa = onceki.current === pathname
    onceki.current = pathname
    if (tur === 'POP' && !ilk) {
      window.scrollTo({ top: konumlar.get(key) ?? 0, behavior: 'instant' })
      return
    }
    const hedef = hash ? document.getElementById(hash.slice(1)) : null
    if (hedef) {
      hedef.scrollIntoView({ behavior: ayniSayfa ? 'auto' : 'instant' })
      hedef.focus({ preventScroll: true })
      return
    }
    if (ilk) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [key, pathname, hash, tur])

  return null
}
