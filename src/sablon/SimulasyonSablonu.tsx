import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleCheck, Info, RotateCcw, ShieldAlert } from 'lucide-react'
import { ADIMLAR } from '@/bilesenler/adimlar'
import { Button } from '@/bilesenler/ui/button'
import { RadioCard, RadioGroup } from '@/bilesenler/ui/radio-group'
import { cn } from '@/kutuphane/cn'
import { BOS, acikMi, bittiMi, oku, yaz, type Ilerleme } from './ilerleme'
import type { Modul, Secenek } from './tipler'

const EKSIK = [
  'Devam etmek için bir yanıt seç.',
  'Devam etmek için tahminini seç.',
  'Devam etmek için bütün görevleri tamamla.',
]

function Secenekler({
  etiket,
  secenekler,
  deger,
  sec,
  kilitli,
}: {
  etiket: string
  secenekler: Secenek[]
  deger: string | null
  sec: (id: string) => void
  kilitli?: boolean
}) {
  return (
    <RadioGroup aria-label={etiket} value={deger ?? ''} onValueChange={sec} disabled={kilitli} className="mt-6 max-w-2xl">
      {secenekler.map((s) => (
        <RadioCard key={s.id} value={s.id}>
          {s.metin}
        </RadioCard>
      ))}
    </RadioGroup>
  )
}

function Not({ children, Simge = Info, uyari }: { children: ReactNode; Simge?: typeof Info; uyari?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg px-4 py-3',
        uyari ? 'bg-amber-100 text-amber-950' : 'bg-primary-soft text-blue-950',
      )}
    >
      <Simge className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

/** Bütün simülasyonların ortak sayfası: soru, tahmin, deney, neden, aktarma. */
export function SimulasyonSablonu({ modul: m }: { modul: Modul }) {
  const [d, setD] = useState<Ilerleme>(BOS)
  const [okundu, setOkundu] = useState(false)
  const baslik = useRef<HTMLHeadingElement>(null)
  const kutu = useRef<HTMLElement>(null)

  useEffect(() => {
    setD(oku(m))
    setOkundu(true)
  }, [m])
  useEffect(() => {
    if (okundu) yaz(m, d)
  }, [m, d, okundu])

  const degistir = (yeni: Partial<Ilerleme>) => setD((e) => ({ ...e, ...yeni }))
  const git = (adim: number) => {
    setD((e) => ({ ...e, adim, deneyBasladi: e.deneyBasladi || adim >= 2 }))
    requestAnimationFrame(() => {
      kutu.current?.scrollIntoView({ block: 'start' })
      baslik.current?.focus({ preventScroll: true })
    })
  }
  const bitti = bittiMi(m, d, d.adim)
  const Adim = ADIMLAR[d.adim]
  const { Sahne } = m.deney
  const tahminMetni = m.tahmin.secenekler.find((s) => s.id === d.tahmin)?.metin
  const aktarma = m.aktarma.secenekler.find((s) => s.id === d.aktarma)

  return (
    <section ref={kutu} aria-label="Simülasyon" className="scroll-mt-22">
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3" aria-label="Öğrenme adımları">
        {ADIMLAR.map((a, i) => {
          const simdi = i === d.adim
          const acik = acikMi(m, d, i)
          const tamam = acik && bittiMi(m, d, i) && (i !== 3 || d.adim > 3 || d.aktarma !== null)
          return (
            <li key={a.kisa}>
              <button
                type="button"
                disabled={!acik}
                aria-current={simdi ? 'step' : undefined}
                onClick={() => git(i)}
                className={cn(
                  'flex min-h-16 w-full cursor-pointer flex-col items-start justify-center gap-0.5 border-t-4 pt-2 text-left font-semibold transition-colors disabled:cursor-not-allowed',
                  simdi ? 'border-primary text-primary' : tamam ? 'border-emerald-600 text-emerald-800 hover:bg-muted' : 'border-slate-300 text-slate-600',
                  acik && !simdi && 'hover:bg-muted',
                )}
              >
                <span className="flex items-center gap-1 text-sm">
                  {i + 1}
                  {tamam && <Check className="size-4" aria-hidden />}
                </span>
                <span className="text-xs sm:text-base">
                  {a.kisa}
                  {tamam && <span className="sr-only"> (tamamlandı)</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="py-8 sm:py-10">
        <h2 ref={baslik} tabIndex={-1} className="flex items-center gap-3 text-2xl sm:text-3xl">
          <Adim.Simge className="size-8 shrink-0 text-accent" aria-hidden />
          {Adim.ad}
        </h2>

        {d.adim === 0 && (
          <>
            {m.onBilgi && (
              <div className="mt-6 max-w-2xl">
                <Not>{m.onBilgi}</Not>
              </div>
            )}
            <p className="mt-6 max-w-2xl text-xl">{m.soru.metin}</p>
            <Secenekler
              etiket={m.soru.metin}
              secenekler={m.soru.secenekler}
              deger={d.soru}
              sec={(soru) => degistir({ soru })}
              kilitli={d.deneyBasladi}
            />
          </>
        )}

        {d.adim === 1 && (
          <>
            <p className="mt-6 max-w-2xl text-xl">{m.tahmin.metin}</p>
            <Secenekler
              etiket={m.tahmin.metin}
              secenekler={m.tahmin.secenekler}
              deger={d.tahmin}
              sec={(tahmin) => degistir({ tahmin })}
              kilitli={d.deneyBasladi}
            />
            <p className="mt-5 max-w-2xl text-slate-700">
              {d.deneyBasladi
                ? 'Deney başladığı için tahminin artık değişmez.'
                : 'Deneye geçince tahminin değişmez. Yanılman sorun değil; en çok o zaman öğrenirsin.'}
            </p>
          </>
        )}

        {d.adim === 2 && (
          <>
            {m.guvenlik && (
              <div className="mt-6">
                <Not Simge={ShieldAlert} uyari>
                  <p className="font-semibold">Güvenlik</p>
                  <p>{m.guvenlik.join('. ')}.</p>
                </Not>
              </div>
            )}
            <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
              <div>
                <Sahne
                  gorevTamamla={(id) =>
                    setD((e) => (e.gorevler.includes(id) ? e : { ...e, gorevler: [...e.gorevler, id] }))
                  }
                  tamamlananlar={d.gorevler}
                  tahmin={d.tahmin ?? ''}
                />
                {m.modelUyarisi && <p className="mt-3 text-slate-700">Bu bir modeldir; renkler ve boyutlar temsilîdir.</p>}
              </div>
              <div>
                <h3 className="text-xl">Görevler</h3>
                <p className="mt-1 text-slate-700" aria-live="polite">
                  {d.gorevler.length} / {m.deney.gorevler.length} tamamlandı
                </p>
                <ol className="mt-4 divide-y border-y">
                  {m.deney.gorevler.map((g, i) => {
                    const tamam = d.gorevler.includes(g.id)
                    return (
                      <li key={g.id} className="flex gap-3 py-4">
                        <span
                          className={cn(
                            'grid size-8 shrink-0 place-items-center rounded-full border-2 font-semibold',
                            tamam ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-input',
                          )}
                        >
                          {tamam ? <Check className="size-5" aria-hidden /> : i + 1}
                        </span>
                        <div className="pt-0.5">
                          <p>
                            {g.metin}
                            {tamam && <span className="sr-only"> (tamamlandı)</span>}
                          </p>
                          {g.ipucu && !tamam && (
                            <details className="mt-1">
                              <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary">
                                İpucu göster
                              </summary>
                              <p className="text-slate-700">{g.ipucu}</p>
                            </details>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </div>
            </div>
          </>
        )}

        {d.adim === 3 && (
          <div className="mt-6 grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="text-xl">Tahminin</h3>
              <p className="mt-2 text-xl">“{tahminMetni}”</p>
              <div className="mt-4">
                <Not>{d.tahmin && m.aciklama.geriBildirim[d.tahmin]}</Not>
              </div>
              {m.aciklama.ozet.map((p) => (
                <p key={p} className="mt-5 text-lg">
                  {p}
                </p>
              ))}
            </div>
            <div>
              <h3 className="text-xl">Neden böyle oldu?</h3>
              <ol className="mt-4 space-y-4">
                {m.aciklama.zincir.map((z) => (
                  <li key={z.neden + z.sonuc} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
                    <p className="rounded-lg border px-4 py-3">
                      <span className="block text-sm text-muted-foreground">Neden</span>
                      {z.neden}
                    </p>
                    <ArrowRight className="mx-auto size-6 rotate-90 text-accent sm:rotate-0" aria-hidden />
                    <p className="rounded-lg border border-primary px-4 py-3">
                      <span className="block text-sm text-muted-foreground">Sonuç</span>
                      {z.sonuc}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {d.adim === 4 && (
          <>
            <p className="mt-6 max-w-2xl text-xl">{m.aktarma.metin}</p>
            <Secenekler
              etiket={m.aktarma.metin}
              secenekler={m.aktarma.secenekler}
              deger={d.aktarma}
              sec={(a) => degistir({ aktarma: a })}
            />
            <div aria-live="polite" className="mt-5 max-w-2xl">
              {aktarma && (
                <Not Simge={aktarma.dogru ? CircleCheck : Info} uyari={!aktarma.dogru}>
                  <p className="font-semibold">{aktarma.dogru ? 'Doğru' : 'Henüz değil, yeniden dene'}</p>
                  <p>{aktarma.geriBildirim}</p>
                </Not>
              )}
            </div>
            {bitti && <p className="mt-6 max-w-2xl font-display text-2xl font-semibold">Beş adımı da tamamladın.</p>}
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t pt-6">
        {d.adim > 0 && (
          <Button variant="outline" onClick={() => git(d.adim - 1)}>
            <ArrowLeft aria-hidden /> Geri
          </Button>
        )}
        {d.adim < 4 && (
          <Button disabled={!bitti} onClick={() => git(d.adim + 1)} aria-describedby="eksik">
            Devam: {ADIMLAR[d.adim + 1].kisa} <ArrowRight aria-hidden />
          </Button>
        )}
        <p id="eksik" className="text-slate-700">
          {!bitti && EKSIK[d.adim]}
        </p>
        {d.soru !== null && (
          <Button
            variant="ghost"
            className="ml-auto"
            onClick={() => {
              setD(BOS)
              git(0)
            }}
          >
            <RotateCcw aria-hidden /> Baştan başla
          </Button>
        )}
      </div>
    </section>
  )
}
