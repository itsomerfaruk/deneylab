import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './stil.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { DenemeYonlendirici } from './kutuphane/DenemeYonlendirici'
import { Uygulama } from './Uygulama'

const kok = document.getElementById('kok')!
const uygulama = (
  <StrictMode>
    {import.meta.env.MODE === 'deneme' ? (
      <DenemeYonlendirici>
        <Uygulama />
      </DenemeYonlendirici>
    ) : (
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Uygulama />
      </BrowserRouter>
    )}
  </StrictMode>
)

// Yayın sürümünde sayfalar önceden HTML olarak yazılır (araclar/onyaz.mjs)
if (kok.firstElementChild) hydrateRoot(kok, uygulama)
else createRoot(kok).render(uygulama)
