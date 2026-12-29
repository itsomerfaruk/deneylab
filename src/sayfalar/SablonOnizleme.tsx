import { Breadcrumb } from '@/bilesenler/ui/breadcrumb'
import { useBaslik } from '@/kutuphane/baslik'
import { SimulasyonSablonu } from '@/sablon/SimulasyonSablonu'
import { ornekModul } from '@/sablon/ornekModul'

/** Proje ekibi için: şablon, örnek metinlerle baştan sona denenir. Menülerden bağlantı verilmez. */
export function SablonOnizleme() {
  useBaslik('Simülasyon şablonu', 'Beş adımlı ortak simülasyon sayfasının örnek metinlerle önizlemesi.', true)
  return (
    <>
      <div className="koyu-zemin bg-gece text-white">
        <div className="kap pt-4 pb-8">
          <Breadcrumb ogeler={[{ ad: 'Ana sayfa', yol: '/' }, { ad: 'Şablon önizlemesi' }]} />
          <h1 tabIndex={-1} className="mt-5 text-4xl">
            Beş adımlı simülasyon şablonu
          </h1>
          <p className="mt-3 max-w-2xl text-lg">
            Bütün simülasyonlar bu sayfayı kullanacak. Buradaki metinler örnektir; gerçek bir ders içeriği değildir.
          </p>
        </div>
      </div>
      <div className="kap py-10">
        <SimulasyonSablonu modul={ornekModul} />
      </div>
    </>
  )
}
