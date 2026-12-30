import { useState } from 'react'
import { cn } from '@/kutuphane/cn'
import type { Bildirim } from '@/sablon/tipler'
import { Uyari } from './deney'
import { Button } from './ui/button'

/** Boşluklu tanım cümlesi: {doğru söz} yazan yerleri öğrenci ortak listeden seçerek doldurur. */
export function TanimKarti({ baslik, metin, ekSecenekler, yanlis, tamam, bitti, kapali, dugme = 'Tanımı denetle' }: {
  baslik: string
  /** Doğru sözler süslü ayraç içindedir */
  metin: string
  /** Doğruların yanında listede duran yanlış sözler */
  ekSecenekler: string[]
  yanlis: Bildirim
  tamam: boolean
  bitti: () => void
  kapali?: boolean
  dugme?: string
}) {
  const parca = metin.split(/[{}]/)
  const dogru = parca.filter((_, i) => i % 2)
  const liste = [...new Set([...dogru, ...ekSecenekler])].sort((a, b) => a.localeCompare(b, 'tr'))
  const [secim, setSecim] = useState<string[]>(() => dogru.map(() => ''))
  const [hata, setHata] = useState(false)
  const deger = tamam ? dogru : secim
  return (
    <fieldset className={cn('mt-4 min-w-0 rounded-lg border-2 px-4 pt-1 pb-4', tamam ? 'border-emerald-600 bg-emerald-50' : 'border-primary/40')} disabled={kapali || tamam}>
      <legend className="px-1.5 font-semibold">{baslik}</legend>
      <p className="leading-[2.9rem]">
        {parca.map((x, i) =>
          i % 2 ? (
            tamam ? (
              <strong key={i} className="rounded bg-emerald-200/70 px-1.5 py-0.5">{x}</strong>
            ) : (
              <select
                key={i}
                aria-label={`${(i + 1) / 2}. boşluk`}
                value={deger[(i - 1) / 2]}
                onChange={(e) => {
                  setHata(false)
                  setSecim((l) => l.map((y, k) => (k === (i - 1) / 2 ? e.target.value : y)))
                }}
                className="mx-0.5 h-11 max-w-full rounded-lg border border-input bg-white px-2 font-semibold"
              >
                <option value="">Seç…</option>
                {liste.map((y) => <option key={y}>{y}</option>)}
              </select>
            )
          ) : (
            <span key={i}>{x}</span>
          ),
        )}
      </p>
      {!tamam && (
        <Button
          className="mt-2"
          disabled={kapali || secim.some((x) => !x)}
          onClick={() => {
            const iyi = secim.every((x, i) => x === dogru[i])
            setHata(!iyi)
            if (iyi) bitti()
          }}
        >
          {dugme}
        </Button>
      )}
      <div aria-live="polite">{hata && <Uyari b={yanlis} />}</div>
    </fieldset>
  )
}
