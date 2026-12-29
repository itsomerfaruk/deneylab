import { useId, useState, type FormEvent } from 'react'
import { Button } from '@/bilesenler/ui/button'
import { sayiOku } from '@/kutuphane/sayiOku'

/** Öğrencinin hesapladığı değeri yazdığı ortak kutu. Virgül de nokta da kabul edilir. */
export function SayiKutusu({ ad, birim, denetle, degisti }: {
  ad: string
  birim: string
  /** Geçerli bir sayı yazılıp düğmeye veya Enter'a basılınca */
  denetle: (x: number) => void
  /** Yazı değişince: eski geri bildirim kaldırılır */
  degisti?: () => void
}) {
  const id = useId()
  const [yazi, setYazi] = useState('')
  const [hata, setHata] = useState(false)
  const gonder = (e: FormEvent) => {
    e.preventDefault()
    const x = sayiOku(yazi, birim)
    setHata(x === null)
    if (x !== null) denetle(x)
  }
  return (
    <form onSubmit={gonder} noValidate className="mt-4">
      <label htmlFor={id} className="font-semibold">{ad}</label>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={yazi}
          aria-invalid={hata}
          aria-describedby={hata ? `${id}-hata` : undefined}
          onChange={(e) => {
            setYazi(e.target.value)
            setHata(false)
            degisti?.()
          }}
          className="h-11 w-28 rounded-lg border border-input bg-white px-3 text-lg font-semibold tabular-nums aria-invalid:border-amber-600"
        />
        <span className="font-semibold">{birim}</span>
        <Button type="submit" disabled={!yazi.trim()}>Denetle</Button>
      </div>
      <p id={`${id}-hata`} role="alert" className="mt-1.5 text-sm text-amber-900">{hata && 'Yalnızca sayı yaz. Örnek: 1,5'}</p>
    </form>
  )
}
