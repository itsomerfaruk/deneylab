import { lazy, useMemo } from 'react'
import { ZoomIn } from 'lucide-react'
import { Kalin } from '@/bilesenler/deney'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge, SahneDugmesi } from '@/bilesenler/sahne'
import { TanecikSimgesi, TanecikTuvali } from '@/bilesenler/TanecikTuvali'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { iletkenlikYaz, ml, mmol, sayi } from './bicim'
import { DENKLEM, NOT } from './icerik'
import { useLab } from './lab'
import { BuretBuyuteci, Sema, tarif } from './Sema'
import { TURLER, esitle } from './tanecikler'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const SAYAC = [['h', 'H⁺'], ['oh', 'OH⁻'], ['na', 'Na⁺'], ['cl', 'Cl⁻'], ['su', 'oluşan H₂O']] as const

/** Net denklemdeki bir madde ve o andaki miktarı */
const Terim = ({ ad, hal, alt, deger }: { ad: string; hal: string; alt: string; deger: string }) => (
  <span className="flex flex-col items-center rounded-lg bg-muted px-1 py-1 text-center">
    <span className="font-display text-lg font-semibold whitespace-nowrap">{ad}<span className="text-sm">{hal}</span></span>
    <span className="text-xs text-slate-700">{alt}</span>
    <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{deger}</span>
  </span>
)

/** Büret ve erlenmayer, iyonlar ve denklem: üçü de aynı hesaptan beslenir */
export function LabSahne() {
  const t = useLab()
  const { b, yap, aktif, v, tamamlananlar } = t
  const d = b.durum
  const o = b.ornek
  const kutu = useMemo(() => new TanecikKutusu(TURLER, 11), [])
  // Derişimi bilinmeyen örnekte sayaç yanıtı ele vermez; derişim bulununca açılır
  const gizli = !!o.gizli && !(b.ornekId === 'g4' ? v.derisim4 : v.derisim5)
  const yaz = (x: number) => (gizli ? '?' : mmol(x))
  return (
    <KimyaSahnesi
      t={t}
      Sahne3B={Sahne3B}
      Sema={Sema}
      etiket="Laboratuvar masasında büret, erlenmayer ve manyetik karıştırıcı."
      tarif={tarif(b)}
      ustunde={<BuretBuyuteci b={b} className="absolute top-2 right-2 max-lg:w-20" />}
      gostergeler={
        <>
          <Gosterge ad="Eklenen">{ml(b.akan)}</Gosterge>
          {o.alet === 'ph' && <Gosterge ad="pH">{sayi(d.ph, 2)}</Gosterge>}
          {o.alet === 'iletkenlik' && <Gosterge ad="İletkenlik">{iletkenlikYaz(d.iletkenlik)}</Gosterge>}
          <Gosterge ad="Renk">{d.renk}</Gosterge>
        </>
      }
      dugmeler={
        <SahneDugmesi className="min-h-8! px-2! py-0! text-sm! text-slate-900 max-lg:min-h-9! [&_svg]:size-4" ad={<span>Bütün<span className="max-sm:hidden"> düzenek</span></span>} basili={b.uzak} tikla={() => yap((x) => (x.uzak = !x.uzak))}>
          <ZoomIn aria-hidden />
        </SahneDugmesi>
      }
      tanecik={
        <TanecikTuvali
          kutu={kutu}
          esitle={(k, hemen) => esitle(k, b, hemen)}
          oynuyor={b.oynuyor}
          surum={`${b.sayac}/${b.akan}`}
          etiket={gizli ? 'Kaptaki iyonların modeli. Derişim bulununca sayılar açılır.' : `Kaptaki iyonların modeli: ${SAYAC.map(([k, ad]) => `${ad} ${mmol(d[k])}`).join(', ')}.`}
          className="h-52 w-full lg:h-auto lg:min-h-40 lg:grow lg:basis-0"
          zemin={(c, w, h) => {
            const g = c.createLinearGradient(0, 0, 0, h)
            g.addColorStop(0, '#eaf5fb')
            g.addColorStop(1, '#cfe6f2')
            c.fillStyle = g
            c.fillRect(0, 0, w, h)
            if (d.pembe > 0) {
              c.fillStyle = `rgba(240,55,155,${(0.05 + 0.2 * d.pembe).toFixed(3)})`
              c.fillRect(0, 0, w, h)
            }
          }}
        />
      }
      tanecikAlti={
        <>
          <dl className="grid grid-cols-[repeat(auto-fit,minmax(6.6rem,1fr))] gap-x-3 gap-y-1">
            {SAYAC.map(([k, ad]) => (
              <div key={k} className="flex items-center gap-1.5">
                <TanecikSimgesi tur={TURLER[k]} ad={k} />
                <dt className={k === 'su' ? '' : 'sr-only'}>{k === 'su' ? 'oluşan' : ad}</dt>
                <dd className="font-semibold whitespace-nowrap tabular-nums">{yaz(d[k])}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-1.5 text-slate-700">Bir tanecik yaklaşık 0,25 mmol yerine geçer. Çözeltideki öteki su molekülleri çizilmedi.</p>
        </>
      }
      denklem={
        <>
          <p className="font-semibold">{DENKLEM.molekul}</p>
          <p className="mt-2 text-sm text-slate-700">Net iyon denklemi:</p>
          <p className="sr-only">{DENKLEM.net}</p>
          <div className="mt-1 flex items-center gap-0.5" aria-hidden>
            <Terim ad="H⁺" hal="(suda)" alt="kapta" deger={yaz(d.h)} />+
            <Terim ad="OH⁻" hal="(suda)" alt="kapta" deger={yaz(d.oh)} />→
            <Terim ad="H₂O" hal="(s)" alt="oluşan" deger={yaz(d.su)} />
          </div>
          {(tamamlananlar.includes('g2') || aktif === 'g5') && <p className="mt-2 text-sm"><Kalin>{NOT.seyirci}</Kalin></p>}
        </>
      }
    />
  )
}
