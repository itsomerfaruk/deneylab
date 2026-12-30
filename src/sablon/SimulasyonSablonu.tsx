import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleCheck, Info, Lock, MessageCircle, RotateCcw, ShieldAlert, TriangleAlert } from 'lucide-react'
import { ADIMLAR } from '@/bilesenler/adimlar'
import { Kalin } from '@/bilesenler/deney'
import { Button } from '@/bilesenler/ui/button'
import { RadioCard, RadioGroup } from '@/bilesenler/ui/radio-group'
import { cn } from '@/kutuphane/cn'
import { BOS, acikMi, bittiMi, gorevBittiMi, oku, secilen, yaz, type Ilerleme } from './ilerleme'
import type { Bildirim, Gorev, Modul, SahneProps, Secenek, Soru, Veri } from './tipler'

const EKSIK = [
  'Devam etmek için bir yanıt seç.',
  'Devam etmek için bütün tahminlerini seç.',
  'Devam etmek için bütün görevleri tamamla.',
]

function Secenekler({
  etiket,
  secenekler,
  deger,
  sec,
  kilitli,
  altinda,
  dar,
}: {
  etiket: string
  secenekler: Secenek[]
  deger: string | null | undefined
  sec: (id: string) => void
  kilitli?: boolean
  /** Seçilen yanıtın hemen altında çıkan bildirim */
  altinda?: ReactNode
  dar?: boolean
}) {
  return (
    <RadioGroup aria-label={etiket.replaceAll('**', '')} value={deger ?? ''} onValueChange={sec} disabled={kilitli} className={cn(dar ? 'mt-3 gap-2' : 'mt-6 max-w-2xl')}>
      {secenekler.map((s) => (
        <div key={s.id}>
          <RadioCard value={s.id} className={cn('w-full', dar && 'min-h-12 gap-3 px-3.5 py-2.5 text-base')}>
            {s.metin}
          </RadioCard>
          <div aria-live="polite">{s.id === deger && altinda}</div>
        </div>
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

/** Üç tür bildirim: simge, başlık ve renk birlikte değişir; anlam yalnızca renge bırakılmaz. */
const TUR = {
  dogru: { Simge: CircleCheck, kutu: 'border-emerald-600 bg-emerald-50 text-emerald-950', ust: 'Doğru' },
  yanlis: { Simge: TriangleAlert, kutu: 'border-amber-500 bg-amber-50 text-amber-950', ust: 'Henüz değil, yeniden dene' },
  bilgi: { Simge: MessageCircle, kutu: 'border-blue-400 bg-blue-50 text-blue-950', ust: '' },
} as const

function BildirimKutusu({ b, tur, ust }: { b: Bildirim; tur: keyof typeof TUR; ust?: string }) {
  const t = TUR[tur]
  const kutu = useRef<HTMLDivElement>(null)
  // Bildirim ekranın dışında kaldıysa görünür hâle gelir
  useEffect(() => {
    if (document.activeElement?.getAttribute('role') === 'radio') kutu.current?.scrollIntoView({ block: 'nearest' })
  }, [b.metin])
  const baslik = ust ?? t.ust
  return (
    <div ref={kutu} className={cn('mt-2 flex scroll-my-6 gap-3 rounded-lg border-2 px-4 py-3', t.kutu)}>
      <t.Simge className="mt-0.5 size-6 shrink-0" aria-hidden />
      <div>
        {baslik && <p className="text-sm font-semibold">{baslik}</p>}
        <p className="font-display text-lg font-semibold">{b.baslik}</p>
        <p className="mt-1"><Kalin>{b.metin}</Kalin></p>
      </div>
    </div>
  )
}

const geriBildirim = (s: Secenek | undefined, veri: Veri) =>
  typeof s?.geriBildirim === 'function' ? s.geriBildirim(veri) : s?.geriBildirim

/** Yanıtı hemen denetlenen soru: görev sonu ve aktarma */
function DenetlenenSoru({ soru, deger, sec, veri, dar }: { soru: Soru; deger: string | undefined; sec: (id: string) => void; veri: Veri; dar?: boolean }) {
  const s = secilen(soru, deger)
  const b = geriBildirim(s, veri)
  return (
    <Secenekler
      etiket={soru.metin}
      secenekler={soru.secenekler}
      deger={deger}
      sec={sec}
      kilitli={!!s?.dogru}
      dar={dar}
      altinda={b && <BildirimKutusu b={b} tur={s!.dogru ? 'dogru' : 'yanlis'} />}
    />
  )
}

function GorevKarti({ g, no, d, acik, simdi, ac, degistir, son, ileri, ozellik }: {
  g: Gorev
  no: number
  d: Ilerleme
  acik: boolean
  simdi: boolean
  ac: () => void
  degistir: (f: (e: Ilerleme) => Ilerleme) => void
  son: boolean
  ileri: () => void
  ozellik: SahneProps
}) {
  const tamam = gorevBittiMi(g, d)
  const olculdu = d.olcumler.includes(g.id)
  const secim = d.secimler[g.id]
  const sec = (id: string) => degistir((e) => ({ ...e, secimler: { ...e.secimler, [g.id]: id } }))
  const isaret = (
    <span
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-full border-2 font-semibold',
        tamam ? 'border-emerald-700 bg-emerald-700 text-white' : simdi ? 'border-primary bg-primary text-white' : 'border-input text-slate-600',
      )}
    >
      {tamam ? <Check className="size-5" aria-hidden /> : no}
    </span>
  )
  const ad = g.baslik ?? `${no}. görev`
  if (!simdi)
    return (
      <li>
        <button type="button" disabled={!acik} onClick={ac} className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-1 py-2 text-left font-semibold hover:bg-muted disabled:cursor-not-allowed disabled:text-slate-600 disabled:hover:bg-transparent">
          {isaret}
          <span className="grow">
            {g.baslik ?? g.metin}
            {tamam && <span className="sr-only"> (tamamlandı)</span>}
          </span>
          {!acik && <Lock className="size-4 shrink-0" aria-label="Önceki görev bitince açılır" />}
        </button>
      </li>
    )
  const hipotez = g.soru && g.hipotez && !olculdu
  return (
    <li className="py-4" aria-current="step">
      <h4 className="flex items-center gap-3 text-xl">
        {isaret}
        {ad}
      </h4>
      <p className="mt-3"><Kalin>{g.metin}</Kalin></p>
      {g.ipucu && !tamam && (
        <details className="mt-1">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary">İpucu göster</summary>
          <p className="text-slate-700"><Kalin>{g.ipucu}</Kalin></p>
        </details>
      )}
      {hipotez && g.hipotezMetni && <p className="mt-3 text-lg font-semibold">{g.hipotezMetni}</p>}
      {hipotez && (
        <Secenekler
          dar
          etiket={g.hipotezMetni ?? g.soru!.metin}
          secenekler={g.soru!.secenekler}
          deger={secim}
          sec={sec}
          altinda={<BildirimKutusu b={{ baslik: 'Hipotezin kaydedildi', metin: 'Şimdi ölç. Verin hipotezini destekleyecek mi?' }} tur="bilgi" />}
        />
      )}
      {g.Panel && <g.Panel {...ozellik} />}
      {g.soru && olculdu && (
        <div className="mt-5 border-t pt-4">
          <p className="text-lg font-semibold">{g.soru.metin}</p>
          <DenetlenenSoru dar soru={g.soru} deger={secim} sec={sec} veri={d.veri} />
        </div>
      )}
      {tamam && !son && (
        <Button className="mt-4" onClick={ileri}>
          Sonraki görev <ArrowRight aria-hidden />
        </Button>
      )}
      {tamam && son && (
        <p className="mt-4 flex items-center gap-2 font-semibold text-emerald-800">
          <CircleCheck className="size-5" aria-hidden /> Görevlerin bitti. Şimdi nedenine bakalım.
        </p>
      )}
    </li>
  )
}

/** Sahne, görev okunurken de ekranda kalır; telefonda kenardan kenara */
export const EKRANDA_KALAN = 'z-10 max-lg:-mx-4 max-lg:bg-white max-lg:pb-2 sm:max-lg:-mx-8 [@media(min-height:600px)]:sticky [@media(min-height:600px)]:top-18 lg:[@media(min-height:600px)]:top-22'

const Bos = ({ children }: { children?: ReactNode }) => <>{children}</>

function DeneyAdimi({ m, d, setD, serbest }: { m: Modul; d: Ilerleme; setD: (f: (e: Ilerleme) => Ilerleme) => void; serbest: boolean }) {
  const { Sahne, Saglayici = Bos, gorevler } = m.deney
  const liste = useRef<HTMLOListElement>(null)
  const gorevTamamla = useCallback((id: string) => setD((e) => (e.olcumler.includes(id) ? e : { ...e, olcumler: [...e.olcumler, id] })), [setD])
  const veriYaz = useCallback((f: (v: Veri) => Veri) => setD((e) => {
    const veri = f(e.veri)
    return veri === e.veri ? e : { ...e, veri }
  }), [setD])
  const tamamlananlar = useMemo(() => gorevler.filter((g) => gorevBittiMi(g, d)).map((g) => g.id), [gorevler, d])
  const ozellik: SahneProps = { aktif: gorevler[d.gorev].id, gorevTamamla, tamamlananlar, tahminler: d.tahminler, secimler: d.secimler, veri: d.veri, veriYaz }
  const panelli = gorevler.some((g) => g.Panel)
  const gec = (i: number) => {
    setD((e) => ({ ...e, gorev: i }))
    requestAnimationFrame(() => liste.current?.querySelector('[aria-current=step]')?.scrollIntoView({ block: 'nearest' }))
  }
  return (
    <Saglayici {...ozellik}>
      <div className={cn('mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:gap-8', panelli ? 'lg:grid-cols-[minmax(0,1.5fr)_minmax(22rem,1fr)]' : 'lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]')}>
        {/* Sahne, görev okunurken de ekranda kalır */}
        <div className={cn(m.deney.ucGorunum ? 'max-lg:contents lg:[@media(min-height:600px)]:sticky lg:[@media(min-height:600px)]:top-22' : panelli && EKRANDA_KALAN)}>
          <Sahne {...ozellik} />
          {m.modelUyarisi && <p className="mt-3 text-slate-700">Bu bir modeldir; renkler ve boyutlar temsilîdir.</p>}
          {m.uyari && <p className="mt-2 text-sm text-slate-700 max-lg:px-4 sm:max-lg:px-8 lg:mt-3 lg:text-base">{m.uyari}</p>}
          {m.modelKaynagi && (
            <p className="mt-2 text-sm text-slate-700 max-lg:px-4 sm:max-lg:px-8">
              {m.modelKaynagi.metin} <a href={m.modelKaynagi.adres} className="font-semibold text-primary underline underline-offset-2" target="_blank" rel="noreferrer">Kaynak</a>
            </p>
          )}
        </div>
        <div>
          <h3 className="text-xl">Görevler</h3>
          <p className="mt-1 text-slate-700" aria-live="polite">
            {tamamlananlar.length} / {gorevler.length} tamamlandı
          </p>
          <ol ref={liste} className="mt-3 divide-y border-y">
            {gorevler.map((g, i) => (
              <GorevKarti
                key={g.id}
                g={g}
                no={i + 1}
                d={d}
                simdi={i === d.gorev}
                acik={serbest || gorevler.slice(0, i).every((x) => gorevBittiMi(x, d))}
                ac={() => gec(i)}
                degistir={setD}
                son={i === gorevler.length - 1}
                ileri={() => gec(i + 1)}
                ozellik={ozellik}
              />
            ))}
          </ol>
        </div>
      </div>
    </Saglayici>
  )
}

/** Öğrencinin yanıtı ve ona özel geri bildirim (4. adım) */
function Karsilastirma({ ad, soru, deger, veri }: { ad: string; soru: Soru; deger: string | null | undefined; veri: Veri }) {
  const s = secilen(soru, deger)
  const b = geriBildirim(s, veri)
  if (!s || !b) return null
  return (
    <section className="border-t pt-5 first:border-t-0 first:pt-0">
      <h3 className="text-xl">{ad}</h3>
      <p className="mt-1.5 text-lg">“{s.metin}”</p>
      <BildirimSabit b={b} tur={s.dogru ? 'dogru' : 'bilgi'} />
    </section>
  )
}

/** Sayfa açılırken kaydırma yapmayan bildirim */
function BildirimSabit({ b, tur }: { b: Bildirim; tur: 'dogru' | 'bilgi' }) {
  const t = TUR[tur]
  return (
    <div className={cn('mt-3 flex gap-3 rounded-lg border-2 px-4 py-3', t.kutu)}>
      <t.Simge className="mt-0.5 size-6 shrink-0" aria-hidden />
      <div>
        <p className="font-display text-lg font-semibold">{b.baslik}</p>
        <p className="mt-1"><Kalin>{b.metin}</Kalin></p>
      </div>
    </div>
  )
}

/**
 * Bütün simülasyonların ortak sayfası: soru, tahmin, deney, neden, aktarma.
 * gorev verilirse (öğretmen görünümü) o görev doğrudan açılır; kilit yoktur, öğrencinin kayıtlı ilerlemesine dokunulmaz.
 */
export function SimulasyonSablonu({ modul: m, gorev }: { modul: Modul; gorev?: number }) {
  const serbest = gorev !== undefined
  const bas = useMemo<Ilerleme>(() => (gorev === undefined ? BOS : { ...BOS, adim: 2, deneyBasladi: true, gorev: Math.min(gorev, m.deney.gorevler.length) - 1 }), [m, gorev])
  const [d, setD] = useState<Ilerleme>(bas)
  const [okundu, setOkundu] = useState(false)
  const baslik = useRef<HTMLHeadingElement>(null)
  const kutu = useRef<HTMLElement>(null)

  useEffect(() => {
    setD(serbest ? bas : oku(m))
    setOkundu(true)
  }, [m, serbest, bas])
  useEffect(() => {
    if (okundu && !serbest) yaz(m, d)
  }, [m, d, okundu, serbest])

  const degistir = (yeni: Partial<Ilerleme>) => setD((e) => ({ ...e, ...yeni }))
  const git = (adim: number) => {
    setD((e) => ({ ...e, adim, deneyBasladi: e.deneyBasladi || adim >= 2 }))
    requestAnimationFrame(() => {
      // Deneyde sahnenin tamamı ekrana sığsın diye başlıktan başlanır
      ;(adim === 2 ? baslik : kutu).current?.scrollIntoView({ block: 'start' })
      baslik.current?.focus({ preventScroll: true })
    })
  }
  const bitti = bittiMi(m, d, d.adim)
  const gecebilir = bitti || (serbest && d.adim < 4)
  const Adim = ADIMLAR[d.adim]
  return (
    <section ref={kutu} aria-label="Simülasyon" className="scroll-mt-22">
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3" aria-label="Öğrenme adımları">
        {ADIMLAR.map((a, i) => {
          const simdi = i === d.adim
          const acik = serbest || acikMi(m, d, i)
          const tamam = !serbest && acik && bittiMi(m, d, i) && (i !== 3 || d.adim > 3 || Object.keys(d.aktarmalar).length > 0)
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
        <h2 ref={baslik} tabIndex={-1} className="scroll-mt-22 flex items-center gap-3 text-2xl sm:text-3xl">
          <Adim.Simge className="size-8 shrink-0 text-accent" aria-hidden />
          {Adim.ad}
        </h2>

        {d.adim === 0 && (
          <>
            {m.onBilgi && (
              <div className="mt-6 max-w-2xl">
                <Not><Kalin>{m.onBilgi}</Kalin></Not>
              </div>
            )}
            <p className="mt-6 max-w-2xl text-xl">{m.soru.metin}</p>
            <Secenekler
              etiket={m.soru.metin}
              secenekler={m.soru.secenekler}
              deger={d.soru}
              sec={(soru) => degistir({ soru })}
              kilitli={d.deneyBasladi}
              altinda={(() => {
                const k = secilen(m.soru, d.soru)?.karsilik
                return k && <BildirimKutusu b={k} tur="bilgi" />
              })()}
            />
          </>
        )}

        {d.adim === 1 && (
          <>
            {m.tahminler.map((t) => (
              <section key={t.id} className="mt-6 border-t pt-6 first-of-type:border-t-0 first-of-type:pt-0">
                <p className="max-w-2xl text-xl"><Kalin>{t.metin}</Kalin></p>
                <Secenekler
                  etiket={t.metin}
                  secenekler={t.secenekler}
                  deger={d.tahminler[t.id]}
                  sec={(x) => degistir({ tahminler: { ...d.tahminler, [t.id]: x } })}
                  kilitli={d.deneyBasladi}
                  altinda={!d.deneyBasladi && <p className="mt-2 flex items-center gap-2 px-1 text-blue-950"><Check className="size-5 text-primary" aria-hidden /> Tahminin kaydedildi. Deneyde sınayacaksın.</p>}
                />
              </section>
            ))}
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
            <DeneyAdimi m={m} d={d} setD={setD} serbest={serbest} />
          </>
        )}

        {d.adim === 3 && (
          <div className="mt-6 grid gap-10 lg:grid-cols-2">
            <div className="space-y-6">
              <Karsilastirma ad="Baştaki düşüncen" soru={m.soru} deger={d.soru} veri={d.veri} />
              {m.tahminler.map((t, i) => (
                <Karsilastirma key={t.id} ad={m.tahminler.length > 1 ? `${i + 1}. tahminin` : 'Tahminin'} soru={t} deger={d.tahminler[t.id]} veri={d.veri} />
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
              <h3 className="mt-8 text-xl">Kısaca</h3>
              <ul className="mt-3 space-y-3">
                {m.aciklama.ozet.map((p) => (
                  <li key={p} className="flex gap-3 text-lg">
                    <Check className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
                    <span><Kalin>{p}</Kalin></span>
                  </li>
                ))}
              </ul>
              {m.aciklama.not && (
                <section className="mt-6 flex gap-3 rounded-lg border-2 border-slate-400 bg-muted px-4 py-3">
                  <Info className="mt-1 size-5 shrink-0 text-slate-700" aria-hidden />
                  <div>
                    <h3 className="text-lg">{m.aciklama.not.baslik}</h3>
                    <p className="mt-1"><Kalin>{m.aciklama.not.metin}</Kalin></p>
                  </div>
                </section>
              )}
              {m.aciklama.ek && (
                <details className="mt-6 rounded-lg border px-4 py-1">
                  <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-primary">{m.aciklama.ek.baslik}</summary>
                  <p className="mb-3"><Kalin>{m.aciklama.ek.metin}</Kalin></p>
                </details>
              )}
              {m.aciklama.matematik && (
                <details className="mt-6 rounded-lg border px-4 py-1">
                  <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-primary">Matematiksel modeli göster</summary>
                  <ul className="mb-3 space-y-2">
                    {m.aciklama.matematik.map((p) => (
                      <li key={p}><Kalin>{p}</Kalin></li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        )}

        {d.adim === 4 && (
          <>
            {m.aktarmaIstegeBagli && <p className="mt-4 max-w-2xl text-slate-700">Bu adımdaki sorular isteğe bağlıdır; yanıtlamadan da bitirebilirsin.</p>}
            {m.aktarmalar.map((a, i) => {
              const acik = serbest || m.aktarmaIstegeBagli || m.aktarmalar.slice(0, i).every((x) => secilen(x, d.aktarmalar[x.id])?.dogru)
              return acik && (
                <section key={a.id} className="mt-6 max-w-2xl border-t pt-6 first-of-type:border-t-0 first-of-type:pt-0">
                  <p className="text-xl">{a.metin}</p>
                  <DenetlenenSoru soru={a} deger={d.aktarmalar[a.id]} sec={(x) => degistir({ aktarmalar: { ...d.aktarmalar, [a.id]: x } })} veri={d.veri} />
                </section>
              )
            })}
            {bitti && <p className="mt-6 max-w-2xl font-display text-2xl font-semibold">Beş adımı da tamamladın.{m.kapanis && ` ${m.kapanis}`}</p>}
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
          <Button disabled={!gecebilir} onClick={() => git(d.adim + 1)} aria-describedby="eksik">
            Devam: {ADIMLAR[d.adim + 1].kisa} <ArrowRight aria-hidden />
          </Button>
        )}
        <p id="eksik" className="text-slate-700">
          {!gecebilir && EKSIK[d.adim]}
        </p>
        {(serbest || d.soru !== null) && (
          <Button
            variant="ghost"
            className="ml-auto"
            onClick={() => {
              setD(bas)
              git(bas.adim)
            }}
          >
            <RotateCcw aria-hidden /> Baştan başla
          </Button>
        )}
      </div>
    </section>
  )
}
