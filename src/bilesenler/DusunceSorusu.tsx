import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CircleCheck, CircleHelp, TriangleAlert } from 'lucide-react'
import { Button } from './ui/button'
import { cn } from '@/kutuphane/cn'
import { karsilik, type Yanit } from '@/veri/dusunceler'
import type { Simulasyon } from '@/veri/simulasyonlar'

/** Üç yanıt üç ayrı görünüm: simge ve başlık da değişir, anlam yalnızca renge bırakılmaz. */
const YANITLAR: { id: Yanit; ad: string; Simge: typeof CircleCheck; kutu: string; secili: string }[] = [
  {
    id: 'dogru',
    ad: 'Doğru',
    Simge: TriangleAlert,
    kutu: 'border-amber-500 bg-amber-50 text-amber-950',
    secili: 'border-amber-600 bg-amber-100 text-amber-950 hover:border-amber-600 hover:bg-amber-100',
  },
  {
    id: 'yanlis',
    ad: 'Yanlış',
    Simge: CircleCheck,
    kutu: 'border-emerald-600 bg-emerald-50 text-emerald-950',
    secili: 'border-emerald-700 bg-emerald-100 text-emerald-950 hover:border-emerald-700 hover:bg-emerald-100',
  },
  {
    id: 'emin-degil',
    ad: 'Emin değilim',
    Simge: CircleHelp,
    kutu: 'border-blue-500 bg-blue-50 text-blue-950',
    secili: 'border-blue-600 bg-blue-100 text-blue-950 hover:border-blue-600 hover:bg-blue-100',
  },
]

/**
 * Hazır olmayan simülasyonun yanılgısını soru olarak sorar ve her yanıta ayrı karşılık verir.
 * Nedenini söylemez. Yanıt hiçbir yere kaydedilmez.
 * `yan`: geniş ekranda sorunun sağında duran içerik; yanıt verilince yerini karşılık alır.
 * `ek`: karşılığın altındaki bağlantı.
 */
export function DusunceSorusu({ s, className, yan, ek }: { s: Simulasyon; className?: string; yan?: ReactNode; ek?: ReactNode }) {
  const [yanit, setYanit] = useState<Yanit | null>(null)
  const kutu = useRef<HTMLDivElement>(null)
  const secilen = YANITLAR.find((y) => y.id === yanit)
  const metin = yanit && karsilik(s, yanit)
  const kimlik = `dusunce-${s.id}`

  // Karşılık ekranın dışında kaldıysa görünür hale getir
  useEffect(() => {
    if (yanit) kutu.current?.scrollIntoView({ block: 'nearest' })
  }, [yanit])

  return (
    <div className={cn('grid gap-x-12 gap-y-6', yan && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center', className)}>
      <div>
        <p id={kimlik} className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          “{s.yanilgilar[0]}” <span className="inline-block font-medium text-muted-foreground">Sence bu doğru mu?</span>
        </p>
        <div role="group" aria-labelledby={kimlik} className="yalniz-js mt-5 flex flex-wrap gap-2.5">
          {YANITLAR.map((y) => (
            <Button
              key={y.id}
              variant="outline"
              aria-pressed={yanit === y.id}
              onClick={() => setYanit(y.id)}
              className={cn('max-sm:px-4', yanit === y.id && y.secili)}
            >
              {y.ad}
            </Button>
          ))}
        </div>
      </div>
      <div ref={kutu} className="scroll-my-6 empty:hidden" aria-live="polite">
        {secilen && metin ? (
          <div className={cn('flex gap-3.5 rounded-xl border-2 p-5', secilen.kutu)}>
            <secilen.Simge className="mt-0.5 size-7 shrink-0" aria-hidden />
            <div>
              <p className="font-display text-xl font-semibold">{metin.baslik}</p>
              <p className="mt-1.5">{metin.metin}</p>
              {ek}
            </div>
          </div>
        ) : (
          yan
        )}
      </div>
    </div>
  )
}
