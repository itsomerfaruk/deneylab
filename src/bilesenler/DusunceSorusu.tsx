import { useState } from 'react'
import { Button } from './ui/button'
import { cn } from '@/kutuphane/cn'
import type { Simulasyon } from '@/veri/simulasyonlar'

const YANITLAR = ['Doğru', 'Yanlış', 'Emin değilim']

/**
 * Hazır olmayan simülasyonun yanılgısını soru olarak sorar. Deneyin sonucunu söylemez:
 * öğrencinin tahminini alır, sınamadan güvenmemesini hatırlatır. Yanıt hiçbir yere kaydedilmez.
 */
export function DusunceSorusu({ s, className, buyuk }: { s: Simulasyon; className?: string; buyuk?: boolean }) {
  const [yanit, setYanit] = useState<string | null>(null)
  const kimlik = `dusunce-${s.id}`
  return (
    <div className={className}>
      <p id={kimlik} className={cn('font-display font-semibold tracking-tight', buyuk ? 'text-2xl sm:text-3xl' : 'text-2xl')}>
        “{s.yanilgilar[0]}” <span className="font-medium text-muted-foreground">Sence bu doğru mu?</span>
      </p>
      <div role="group" aria-labelledby={kimlik} className="yalniz-js mt-4 flex flex-wrap gap-2.5">
        {YANITLAR.map((y) => (
          <Button
            key={y}
            variant={yanit === y ? 'default' : 'outline'}
            aria-pressed={yanit === y}
            onClick={() => setYanit(y)}
          >
            {y}
          </Button>
        ))}
      </div>
      <p aria-live="polite" className={cn('text-base text-slate-700', yanit && 'mt-4')}>
        {yanit &&
          (yanit === 'Emin değilim'
            ? 'Güzel, emin olmamak iyi bir başlangıç. Simülasyon açılınca deneyip kendin karar vereceksin.'
            : 'Tahminini aklında tut. Bu düşünce çok yaygın ama sınamadan güvenme; simülasyon açılınca kendin deneyeceksin.')}
      </p>
    </div>
  )
}
