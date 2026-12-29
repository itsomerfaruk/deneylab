import { useEffect, useState } from 'react'
import { Breadcrumb } from '@/bilesenler/ui/breadcrumb'
import { useBaslik } from '@/kutuphane/baslik'
import { moduller } from '@/moduller'
import { SimulasyonSablonu } from '@/sablon/SimulasyonSablonu'
import type { Modul } from '@/sablon/tipler'

/** Proje ekibi ve öğretmen için: yayımlanmamış F5 baştan sona denenir. Menülerden bağlantı verilmez. */
export function F5Onizleme() {
  useBaslik('F5 önizlemesi', '"Yüzer mi, Batar mı?" simülasyonunun yayın öncesi denemesi.', true)
  const [m, setM] = useState<Modul | null>(null)
  useEffect(() => {
    void moduller.F5().then(setM)
  }, [])
  return (
    <>
      <div className="koyu-zemin bg-gece text-white">
        <div className="kap pt-4 pb-6">
          <Breadcrumb ogeler={[{ ad: 'Ana sayfa', yol: '/' }, { ad: 'F5 önizlemesi' }]} />
          <h1 tabIndex={-1} className="mt-4 text-3xl sm:text-4xl">Yüzer mi, Batar mı?</h1>
          <p className="mt-2 max-w-2xl text-lg">Yayın öncesi deneme. Fizik öğretmeninin bilimsel kontrolü bekleniyor.</p>
        </div>
      </div>
      <div className="kap py-8 sm:py-10">{m ? <SimulasyonSablonu modul={m} /> : <p className="min-h-96 text-xl">Simülasyon yükleniyor…</p>}</div>
    </>
  )
}
