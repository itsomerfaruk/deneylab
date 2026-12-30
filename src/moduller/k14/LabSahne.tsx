import { lazy, useMemo } from 'react'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge } from '@/bilesenler/sahne'
import { TanecikSimgesi, TanecikTuvali } from '@/bilesenler/TanecikTuvali'
import { cn } from '@/kutuphane/cn'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { MADDE } from './baslangic'
import type { Benzetim } from './benzetim'
import { derece, gram, sayi } from './bicim'
import { DENKLEM, NOT } from './icerik'
import { useLab } from './lab'
import { Sema, tarif } from './Sema'
import { BIRIM, CO2_BIRIM, TURLER, birimler, esitle, gazYuzeyi, gazlar } from './tanecikler'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const AD: Record<string, string> = { k: 'K⁺', no3: 'NO₃⁻', na: 'Na⁺', cl: 'Cl⁻', ce: 'Ce³⁺', so4: 'SO₄²⁻', ac: 'CH₃COO⁻', seker: 'şeker molekülü', co2: 'CO₂ molekülü' }

/** Kapta o anda olan: denklemin yönü ve oku buradan çıkar */
export function denklemYaz(b: Benzetim) {
  const [sol, sag] = DENKLEM[b.sisede ? 'co2' : b.madde]
  return b.olay === 'kristal' ? `${sag} → ${sol}` : `${sol} ${b.olay === 'doymus' ? '⇌' : '→'} ${sag}`
}
const OLAY = {
  cozunuyor: 'Katı çözünüyor.',
  kristal: 'Kristal oluşuyor.',
  doymus: 'Çözelti doymuş; dipteki katının miktarı değişmiyor.',
  yok: `${NOT.katiYok}.`,
} as const
const GAZ_OLAY = { cozunuyor: 'Gaz çözünüyor.', kristal: 'Gaz sudan çıkıyor.', doymus: 'Çözünmüş gazın miktarı değişmiyor.', yok: '' } as const

export function LabSahne() {
  const t = useLab()
  const { b, aktif, ciftOk } = t
  const kutu = useMemo(() => new TanecikKutusu(TURLER, 31), [])
  const parca = b.sisede ? (['co2'] as const) : [...new Set(BIRIM[b.madde].parca)]
  const u = birimler(b)
  const g = gazlar(b)
  const surum = b.sisede ? `${g.suda}/${g.ustte}/${b.acik}` : `${b.madde}/${b.toplam}/${u.kati}/${b.suzuldu}`
  return (
    <KimyaSahnesi
      t={t}
      Sahne3B={Sahne3B}
      Sema={Sema}
      etiket="Laboratuvar masası."
      tarif={tarif(b)}
      gostergeler={
        b.sisede ? (
          <>
            <Gosterge ad="Sıcaklık">{derece(b.suSicakligi)}</Gosterge>
            <Gosterge ad="CO₂ basıncı">{b.acik ? 'kapak açık' : `${b.atm} atm`}</Gosterge>
            <Gosterge ad="Çözünen CO₂">{sayi(b.gaz, 2)} g</Gosterge>
          </>
        ) : (
          <>
            <Gosterge ad="Sıcaklık">{derece(b.sicaklik, aktif === 'g4' ? 1 : 0)}</Gosterge>
            {aktif !== 'g1' && <Gosterge ad="Çözünmüş">{gram(b.derisim)}</Gosterge>}
            {aktif !== 'g4' && <Gosterge ad="Dipte kalan">{aktif === 'g1' ? (b.suzuldu ? gram(b.kati) : b.toplam ? 'tartılmadı' : '0,0 g') : gram(b.kati)}</Gosterge>}
            {aktif === 'g4' && <Gosterge ad="Çözelti">{b.olay === 'kristal' ? 'kristalleşiyor' : b.doygunluk.toLocaleLowerCase('tr')}</Gosterge>}
          </>
        )
      }
      tanecik={
        <TanecikTuvali
          kutu={kutu}
          esitle={(k, hemen, dt) => esitle(k, b, hemen, dt)}
          oynuyor={b.oynuyor}
          surum={surum}
          etiket={b.sisede ? `CO₂ moleküllerinin modeli: suda ${g.suda}, suyun üstünde ${g.ustte} molekül çizildi.` : `${MADDE[b.madde].kisa} taneciklerinin modeli: çözeltide ${u.cozunmus} birim, dipteki katıda ${u.kati} birim.`}
          className="h-52 w-full lg:h-auto lg:min-h-48 lg:grow lg:basis-0"
          zemin={(c, w, h, px) => {
            const ys = b.sisede ? gazYuzeyi(kutu) * px : 0
            c.fillStyle = '#f7f9fc'
            c.fillRect(0, 0, w, ys)
            const d = c.createLinearGradient(0, ys, 0, h)
            d.addColorStop(0, '#e2f1f9')
            d.addColorStop(1, '#bcdcec')
            c.fillStyle = d
            c.fillRect(0, ys, w, h - ys)
            if (!ys) return
            c.strokeStyle = '#3d86a8'
            c.lineWidth = Math.max(1.5, px * 0.45)
            c.beginPath()
            c.moveTo(0, ys)
            c.lineTo(w, ys)
            c.stroke()
          }}
        />
      }
      tanecikAlti={
        <>
          <ul className="flex flex-wrap gap-x-3.5 gap-y-1 font-semibold">
            {parca.map((p) => <li key={p} className="flex items-center gap-1.5"><TanecikSimgesi tur={TURLER[p]} ad={p} boy={25} /> {AD[p]}</li>)}
          </ul>
          <p className="mt-1 text-slate-700">{b.sisede ? `Bir molekül, 100 g sudaki ${sayi(CO2_BIRIM, 2)} g CO₂'nin yerine geçer.` : 'Su molekülleri çizilmedi.'}</p>
          {aktif === 'g3' && b.sicaklik === 20 && b.olay === 'doymus' && <p className="mt-1.5 rounded-lg bg-primary-soft px-3 py-2 text-blue-950">{NOT.iyonDegisimi}</p>}
        </>
      }
      denklem={
        <>
          <p className={cn('font-display text-lg leading-snug font-semibold transition-opacity', b.olay === 'yok' && 'text-slate-500')}>{denklemYaz(b)}</p>
          <p className="mt-1.5 text-sm" aria-live="polite">{(b.sisede ? GAZ_OLAY : OLAY)[b.olay]}</p>
          {ciftOk && <p className="mt-2 rounded-lg bg-primary-soft px-3 py-2 text-sm text-blue-950">{NOT.ciftOk}</p>}
        </>
      }
    />
  )
}
