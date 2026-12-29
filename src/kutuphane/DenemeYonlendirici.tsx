import { useEffect, useState, type ReactNode } from 'react'
import { NavigationType, Router, parsePath, type To } from 'react-router'

/**
 * Yalnızca "deneme" sürümünde kullanılır. Deneme bağlantısı tek sayfadan açıldığı için
 * /sinif/9/fizik adresi #sinif-9-fizik, /sinif/9/fizik/f5?gorev=2 adresi #sinif-9-fizik-f5-gorev2 olarak yazılır.
 */
const hashten = (h: string) => {
  const [, ad, gorev] = h.match(/^#?(.*?)(?:-gorev(\d))?$/)!
  return /^sinif-|^sablon$|^f16-deneme$/.test(ad)
    ? { pathname: '/' + ad.replaceAll('-', '/'), hash: '', search: gorev ? `?gorev=${gorev}` : '' }
    : { pathname: '/', hash: ad ? '#' + ad : '', search: '' }
}

const hashe = (to: To) => {
  const { pathname = '/', hash = '', search = '' } = typeof to === 'string' ? parsePath(to) : to
  const gorev = search.match(/gorev=(\d)/)?.[1]
  return pathname === '/' ? hash || '#' : '#' + pathname.slice(1).replaceAll('/', '-') + (gorev ? `-gorev${gorev}` : '')
}

const konum = () => ({
  ...hashten(location.hash),
  state: null,
  key: (history.state as { k?: string } | null)?.k ?? 'ilk',
  unstable_mask: undefined,
})

export function DenemeYonlendirici({ children }: { children: ReactNode }) {
  const [durum, setDurum] = useState({ konum: konum(), tur: NavigationType.Pop })
  useEffect(() => {
    const geri = () => setDurum({ konum: konum(), tur: NavigationType.Pop })
    window.addEventListener('popstate', geri)
    return () => window.removeEventListener('popstate', geri)
  }, [])
  const git = (to: To, yontem: 'pushState' | 'replaceState', tur: NavigationType) => {
    history[yontem]({ k: Math.random().toString(36).slice(2) }, '', hashe(to))
    setDurum({ konum: konum(), tur })
  }
  return (
    <Router
      location={durum.konum}
      navigationType={durum.tur}
      navigator={{
        createHref: hashe,
        go: (n) => history.go(n),
        push: (to) => git(to, 'pushState', NavigationType.Push),
        replace: (to) => git(to, 'replaceState', NavigationType.Replace),
      }}
    >
      {children}
    </Router>
  )
}
