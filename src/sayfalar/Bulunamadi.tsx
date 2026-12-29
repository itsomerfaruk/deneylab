import { Link } from 'react-router'
import { Button } from '@/bilesenler/ui/button'
import { useBaslik } from '@/kutuphane/baslik'
import { SINIFLAR } from '@/veri/simulasyonlar'

export function Bulunamadi() {
  useBaslik('Sayfa bulunamadı', 'Bu adreste bir sayfa yok.', true)
  return (
    <div className="kap py-20">
      <h1 tabIndex={-1} className="text-4xl">
        Bu adreste bir sayfa yok
      </h1>
      <p className="mt-4 max-w-xl text-lg text-slate-700">Adres yanlış yazılmış olabilir. Sınıfını seçerek devam et.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {SINIFLAR.map((s) => (
          <Button key={s} asChild variant="outline">
            <Link to={`/sinif/${s}`}>{s}. sınıf</Link>
          </Button>
        ))}
        <Button asChild>
          <Link to="/">Ana sayfaya dön</Link>
        </Button>
      </div>
    </div>
  )
}
