import { Route, Routes } from 'react-router'
import { AltBilgi } from './bilesenler/AltBilgi'
import { UstMenu } from './bilesenler/UstMenu'
import { GecisYonetimi } from './kutuphane/GecisYonetimi'
import { Bulunamadi } from './sayfalar/Bulunamadi'
import { F16Deneme } from './sayfalar/F16Deneme'
import { Karsilama } from './sayfalar/Karsilama'
import { SablonOnizleme } from './sayfalar/SablonOnizleme'
import { SimulasyonListesi } from './sayfalar/SimulasyonListesi'
import { SimulasyonSayfasi } from './sayfalar/SimulasyonSayfasi'
import { SinifSayfasi } from './sayfalar/SinifSayfasi'

export function Uygulama() {
  return (
    <>
      <a
        href="#icerik"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('icerik')?.focus()
        }}
        className="sr-only z-50 rounded-lg bg-primary px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        İçeriğe geç
      </a>
      <GecisYonetimi />
      <UstMenu />
      <main id="icerik" tabIndex={-1} className="min-h-[70vh]">
        <Routes>
          <Route path="/" element={<Karsilama />} />
          <Route path="/sinif/:sinif" element={<SinifSayfasi />} />
          <Route path="/sinif/:sinif/:ders" element={<SimulasyonListesi />} />
          <Route path="/sinif/:sinif/:ders/:id" element={<SimulasyonSayfasi />} />
          <Route path="/sablon" element={<SablonOnizleme />} />
          {/* Geçici: F16 görünüm onayı */}
          <Route path="/f16/deneme" element={<F16Deneme />} />
          <Route path="*" element={<Bulunamadi />} />
        </Routes>
      </main>
      <AltBilgi />
    </>
  )
}
