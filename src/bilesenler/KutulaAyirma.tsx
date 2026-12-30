import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { cn } from '@/kutuphane/cn'
import type { Bildirim } from '@/sablon/tipler'
import { Uyari } from './deney'
import { Button } from './ui/button'

export interface AyrilacakKart {
  id: string
  ad: string
  /** Doğru kutunun adı */
  kutu: string
}
/** Kartları kutulara ayırma. Sürüklemek gerekmez: her kartın altında kutuların düğmeleri vardır; altta kutuların içi görünür. */
export function KutulaAyirma({ baslik, kartlar, kutular, yanlis, tamam, bitti, dugme = 'Ayırmayı denetle', geriDoner }: {
  baslik: string
  kartlar: AyrilacakKart[]
  kutular: string[]
  yanlis: Bildirim
  tamam: boolean
  bitti: () => void
  dugme?: string
  /** Yanlış kutuya konan kart kutudan çıkar */
  geriDoner?: boolean
}) {
  const [secim, setSecim] = useState<Record<string, string>>({})
  const [hatali, setHatali] = useState<string[]>([])
  const yer = (k: AyrilacakKart) => (tamam ? k.kutu : secim[k.id])
  return (
    <section className="mt-4" aria-label={baslik}>
      <p className="font-semibold">{baslik}</p>
      {!tamam && (
        <ul className="mt-2 space-y-2.5">
          {kartlar.map((k) => {
            const yanlisi = hatali.includes(k.id)
            return (
              <li key={k.id} className={cn('rounded-lg border-2 px-3 py-2.5', yanlisi ? 'border-amber-500 bg-amber-50' : 'border-slate-300')}>
                <p className="flex items-center gap-1.5 text-[0.95rem] font-semibold">
                  {yanlisi && <X className="size-4 shrink-0 text-amber-800" aria-label="yanlış kutu" />}
                  {k.ad}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label={k.ad}>
                  {kutular.map((x) => (
                    <button
                      key={x}
                      type="button"
                      aria-pressed={secim[k.id] === x}
                      onClick={() => {
                        setSecim((s) => ({ ...s, [k.id]: x }))
                        setHatali((h) => h.filter((y) => y !== k.id))
                      }}
                      className="min-h-11 cursor-pointer rounded-lg border border-input bg-white px-3 text-sm font-semibold hover:border-primary hover:bg-primary-soft aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
                    >
                      {x}
                    </button>
                  ))}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <ul className="mt-3 grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))]" aria-label="Kutular">
        {kutular.map((x) => (
          <li key={x} className={cn('rounded-lg border-2 border-dashed px-2.5 py-2 text-sm', tamam ? 'border-emerald-600 bg-emerald-50' : 'border-slate-400 bg-muted')}>
            <p className="flex items-center gap-1 font-semibold">{tamam && <Check className="size-4 text-emerald-800" aria-hidden />}{x}</p>
            {kartlar.filter((k) => yer(k) === x).map((k) => <p key={k.id} className="mt-1 rounded bg-white px-2 py-1">{k.ad}</p>)}
          </li>
        ))}
      </ul>
      {!tamam && (
        <Button
          className="mt-3"
          disabled={kartlar.some((k) => !secim[k.id])}
          onClick={() => {
            const h = kartlar.filter((k) => secim[k.id] !== k.kutu).map((k) => k.id)
            setHatali(h)
            if (geriDoner) setSecim((s) => Object.fromEntries(Object.entries(s).filter(([k]) => !h.includes(k))))
            if (!h.length) bitti()
          }}
        >
          {dugme}
        </Button>
      )}
      <div aria-live="polite">{hatali.length > 0 && <Uyari b={yanlis} />}</div>
    </section>
  )
}
