import { useState } from 'react'
import { ArrowDown, ArrowUp, Check, TriangleAlert } from 'lucide-react'
import { cn } from '@/kutuphane/cn'
import type { Bildirim } from '@/sablon/tipler'
import { Uyari } from './deney'
import { Button } from './ui/button'

/** Karışık gelen kartları sıraya koyma. Sürüklemek gerekmez; her kart düğmeyle yukarı veya aşağı alınır. */
export function KartSiralama({ baslik, kartlar, ilk, yanlis, tamam, bitti, dugme = 'Sırayı denetle', sabit, oneri, isaretle }: {
  baslik: string
  /** Doğru sırada */
  kartlar: string[]
  /** Kartların ekrana ilk geliş sırası (doğru sıradaki yerleri) */
  ilk: number[]
  yanlis: Bildirim
  tamam: boolean
  /** Son sıra ile çağrılır */
  bitti: (sira: number[]) => void
  dugme?: string
  /** İlk sırada duran, yeri değişmeyen kart */
  sabit?: string
  /** Denetlenmez: öğrenci kendi modelini önerir (B17) */
  oneri?: boolean
  /** Yanlış sırada, yolun koptuğu ilk kart işaretlenir */
  isaretle?: boolean
}) {
  const [sira, setSira] = useState(ilk)
  const [hata, setHata] = useState(false)
  const l = tamam ? kartlar.map((_, i) => i) : sira
  const kopuk = hata && isaretle ? sira.findIndex((k, i) => k !== i) : -1
  const tasi = (i: number, y: number) => {
    setHata(false)
    setSira((s) => {
      const k = [...s]
      ;[k[i], k[i + y]] = [k[i + y], k[i]]
      return k
    })
  }
  return (
    <div className="mt-4">
      <p className="font-semibold" id="kart-sirasi">{baslik}</p>
      <ol className="mt-2 space-y-2" aria-labelledby="kart-sirasi">
        {sabit && (
          <li className="flex items-center gap-2.5 rounded-lg border-2 border-slate-300 bg-muted py-1.5 pr-1.5 pl-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-700 text-sm font-semibold text-white">1</span>
            <span className="grow py-1 text-[0.95rem] font-semibold">{sabit}</span>
          </li>
        )}
        {l.map((k, i) => (
          <li key={k} data-kart={k} className={cn('flex items-center gap-2.5 rounded-lg border-2 bg-white py-1.5 pr-1.5 pl-3', tamam ? 'border-emerald-600 bg-emerald-50' : i === kopuk ? 'border-amber-500 bg-amber-50' : 'border-slate-300')}>
            <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold', tamam ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-900')}>
              {tamam ? <Check className="size-4" aria-hidden /> : i + (sabit ? 2 : 1)}
            </span>
            <span className="grow py-1 text-[0.95rem]">{i === kopuk && <TriangleAlert className="mr-1.5 inline size-4 text-amber-800" aria-label="yol burada kopuyor" />}{kartlar[k]}</span>
            {!tamam && (
              <span className="flex shrink-0 gap-1">
                {([[-1, ArrowUp, 'yukarı'], [1, ArrowDown, 'aşağı']] as const).map(([y, Simge, ad]) => (
                  <button
                    key={ad}
                    type="button"
                    aria-label={`"${kartlar[k]}" kartını ${ad} al`}
                    disabled={i + y < 0 || i + y >= l.length}
                    onClick={() => tasi(i, y)}
                    className="grid size-11 cursor-pointer place-items-center rounded-lg border border-input bg-white hover:border-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:border-border disabled:text-slate-400"
                  >
                    <Simge className="size-5" aria-hidden />
                  </button>
                ))}
              </span>
            )}
          </li>
        ))}
      </ol>
      {!tamam && (
        <Button
          className="mt-3"
          onClick={() => {
            const iyi = oneri || sira.every((k, i) => k === i)
            setHata(!iyi)
            if (iyi) bitti(sira)
          }}
        >
          {dugme}
        </Button>
      )}
      <div aria-live="polite">{hata && <Uyari b={yanlis} />}</div>
    </div>
  )
}
