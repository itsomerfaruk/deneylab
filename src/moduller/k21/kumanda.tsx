import { Droplet, Droplets, FlaskConical, Waves } from 'lucide-react'
import { Kalin, Uyari } from '@/bilesenler/deney'
import { Button } from '@/bilesenler/ui/button'
import { ml, sayi } from './bicim'
import type { Musluk } from './fizik'
import { useLab } from './lab'

const KONUM: { id: Musluk; ad: string; alt: string; Simge: typeof Droplet }[] = [
  { id: 'damla', ad: 'Damla', alt: '0,05 mL', Simge: Droplet },
  { id: 'yavas', ad: 'Yavaş', alt: '0,5 mL', Simge: Droplets },
  { id: 'hizli', ad: 'Hızlı', alt: '5 mL', Simge: Waves },
]
/** Büretin musluğu. son: renk döndükten sonra eklemek anlamsızdır, musluk kapalı kalır */
export function MuslukKumandasi({ son }: { son?: boolean }) {
  const { b, yap } = useLab()
  const kapali = b.bosaldi || (son && !!b.donum)
  return (
    <fieldset className="mt-4">
      <legend className="font-semibold">Büretin musluğu</legend>
      <div className="mt-1.5 grid grid-cols-3 gap-2">
        {KONUM.map(({ id, ad, alt, Simge }) => (
          <button
            key={id}
            type="button"
            aria-disabled={kapali}
            onClick={() => !kapali && yap((x) => x.ac(id))}
            className="flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-input bg-white px-1 py-1.5 font-semibold hover:border-primary hover:bg-primary-soft active:bg-blue-200 aria-disabled:cursor-not-allowed aria-disabled:border-border aria-disabled:bg-muted aria-disabled:text-slate-600"
          >
            <span className="flex items-center gap-1.5"><Simge className="size-5 text-primary" aria-hidden />{ad}</span>
            <span className="text-sm font-normal">{alt}</span>
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-sm text-slate-700">"Yavaş" ve "Hızlı", bir sonraki 0,5 veya 5 mL çizgisinde durur. Eklenen damla geri alınamaz.</p>
      {b.bosaldi && <p className="mt-1 font-semibold">Büret 50,00 mL'de bitti.</p>}
    </fieldset>
  )
}

export function YeniOrnek({ one }: { one?: boolean }) {
  const { b, yap } = useLab()
  return (
    <Button className="mt-3" variant={one ? 'default' : 'outline'} disabled={b.mesgul || b.eklenen === 0} onClick={() => yap((x) => x.hazirla(x.ornekId))}>
      <FlaskConical aria-hidden /> Yeni örnek al
    </Button>
  )
}

/** Rengin kalıcı döndüğü bildirim; nokta kaçtıysa yeniden başlatır. kabaOlur: ilk denemede 0,5 mL'lik adım yeter */
export function DonumBildirimi({ kabaOlur, not }: { kabaOlur?: boolean; not?: string }) {
  const { b } = useLab()
  const d = b.donum
  if (!d) return <div aria-live="polite" />
  const asitli = b.ornek.kapta === 'asit'
  const oldu = d.tur === 'tam' || (kabaOlur && d.tur === 'kaba')
  return (
    <div aria-live="polite">
      {oldu ? (
        <>
          <Uyari iyi b={{ baslik: asitli ? 'Kalıcı pembe.' : 'Pembe kayboldu.', metin: `Renk ${ml(d.v)}'de değişti ve öyle kaldı.` }} />
          {not && <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{not}</Kalin></p>}
        </>
      ) : (
        <Uyari b={{ baslik: 'Nokta kaçtı.', metin: `Renk son ${sayi(d.tur === 'kaba' ? 0.5 : 5, d.tur === 'kaba' ? 1 : 0)} mL'nin içinde bir yerde değişti; hangi damlada olduğunu bilemezsin. Yeni örnek al, sona doğru damla damla ekle.` }} />
      )}
    </div>
  )
}
