import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { sayfaBilgisi } from './kutuphane/baslik'
import { Uygulama } from './Uygulama'
import { DERSLER, SINIFLAR, listele, yol } from './veri/simulasyonlar'

/** Önceden HTML olarak yazılacak bütün sayfalar; simülasyon sayfaları veri dosyasından gelir. */
export const yollar = [
  '/',
  '/sablon',
  '/f5-onizleme',
  ...SINIFLAR.flatMap((s) => [
    `/sinif/${s}`,
    ...DERSLER.flatMap((d) => [`/sinif/${s}/${d}`, ...listele(s, d).map((x) => yol(x, s))]),
  ]),
]

export function ciz(adres: string) {
  const kok = import.meta.env.BASE_URL
  const html = renderToString(
    <StrictMode>
      <StaticRouter basename={kok} location={kok.replace(/\/$/, '') + adres}>
        <Uygulama />
      </StaticRouter>
    </StrictMode>,
  )
  return { html, ...sayfaBilgisi }
}
