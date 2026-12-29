import { useEffect, useState, type ReactNode } from 'react'
import { NavigationType, Router, type To } from 'react-router'

/**
 * Yalnızca "deneme" sürümünde kullanılır. Deneme bağlantısı tek sayfadan açıldığı için
 * /sinif/9/fizik adresi #sinif-9-fizik olarak yazılır.
 */
const hashten = (h: string) => {
  const ad = h.replace(/^#/, '')
  if (ad === 'f5-onizleme') return { pathname: '/f5-onizleme', hash: '' }
  return /^sinif-|^sablon$/.test(ad)
    ? { pathname: '/' + ad.replaceAll('-', '/'), hash: '' }
    : { pathname: '/', hash: ad ? '#' + ad : '' }
}

const hashe = (to: To) => {
  const { pathname = '/', hash = '' } =
    typeof to === 'string' ? { pathname: to.split('#')[0] || '/', hash: to.includes('#') ? '#' + to.split('#')[1] : '' } : to
  if (pathname === '/f5-onizleme') return '#f5-onizleme'
  return pathname === '/' ? hash || '#' : '#' + pathname.slice(1).replaceAll('/', '-')
}

const konum = () => ({
  ...hashten(location.hash),
  search: '',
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
