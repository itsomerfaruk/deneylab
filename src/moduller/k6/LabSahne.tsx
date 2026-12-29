import { lazy, useMemo } from 'react'
import { Kalin } from '@/bilesenler/deney'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge } from '@/bilesenler/sahne'
import { TanecikSimgesi, TanecikTuvali } from '@/bilesenler/TanecikTuvali'
import { cn } from '@/kutuphane/cn'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { SIVI_ADI } from './baslangic'
import type { Benzetim } from './benzetim'
import { derece, kpa } from './bicim'
import { DENKLEM, NOT } from './icerik'
import { useLab } from './lab'
import { Sema, tarif } from './Sema'
import { TURLER, esitle, yuzey } from './tanecikler'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))

/** Buhar basıncı ile dış basıncı aynı ölçekte gösteren iki çubuk */
function BasincCubuklari({ b }: { b: Benzetim }) {
  const ust = b.duzen === 'duduklu' ? 'Tencerenin içindeki basınç' : b.duzen === 'vakum' ? 'Suyun üstündeki basınç' : 'Dış basınç'
  const l: [string, number, string][] = [['Suyun buhar basıncı', Math.min(b.buhar, b.disBasinc), 'bg-sky-600'], [ust, b.disBasinc, 'bg-slate-700']]
  return (
    <ul className="mt-2.5 space-y-1.5">
      {l.map(([ad, p, renk]) => (
        <li key={ad}>
          <div className="flex justify-between gap-2 text-sm">
            <span>{ad}</span>
            <span className="font-semibold tabular-nums">{kpa(p)}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded bg-slate-200" aria-hidden>
            <div className={cn('h-full rounded', renk)} style={{ width: `${Math.min(100, p / 2)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Kap, tanecikler ve denklem: üçü de aynı benzetimden beslenir */
export function LabSahne() {
  const t = useLab()
  const { b, aktif, tamamlananlar } = t
  const kutu = useMemo(() => new TanecikKutusu(TURLER, 23), [])
  const sise = b.duzen === 'sise'
  const etanol = sise && b.sise.sivi === 'etanol'
  const h = `${b.duzen}/${b.sise.sivi}/${Math.round(b.buhar * 2)}/${Math.round(b.disBasinc / 2)}/${b.kayniyor}`
  const bagli = aktif === 'g5'
  return (
    <KimyaSahnesi
      t={t}
      Sahne3B={Sahne3B}
      Sema={Sema}
      etiket="Deney masası."
      tarif={tarif(b)}
      gostergeler={
        sise ? (
          <>
            <Gosterge ad="Sıcaklık">{derece(b.siseSicaklik, 0)}</Gosterge>
            <Gosterge ad="Buhar basıncı">{kpa(b.siseBasinc)}</Gosterge>
          </>
        ) : (
          <>
            <Gosterge ad="Su sıcaklığı">{derece(b.suSicakligi)}</Gosterge>
            <Gosterge ad={b.duzen === 'caydanlik' ? 'Dış basınç' : 'İçerideki basınç'}>{kpa(b.disBasinc)}</Gosterge>
            <Gosterge ad="Kaynama">{b.kayniyor ? 'var' : 'yok'}</Gosterge>
          </>
        )
      }
      tanecik={
        <TanecikTuvali
          kutu={kutu}
          esitle={(k, hemen, dt) => esitle(k, b, hemen, dt)}
          oynuyor={b.oynuyor}
          surum={h}
          etiket={`${sise ? SIVI_ADI[b.sise.sivi] : 'Su'} moleküllerinin modeli. Altta sıvı, üstte ${sise ? 'yalnızca buhar' : b.duzen === 'duduklu' && b.sicaklik >= 100 ? 'su buharı' : 'hava tanecikleri ve su buharı'}. ${b.kayniyor ? 'Sıvının içindeki kabarcıkta su molekülleri var.' : ''}`}
          className="h-52 w-full lg:h-auto lg:min-h-44 lg:grow lg:basis-0"
          zemin={(c, w, hh, px) => {
            const ys = yuzey(kutu) * px
            c.fillStyle = '#f4f8fb'
            c.fillRect(0, 0, w, ys)
            const g = c.createLinearGradient(0, ys, 0, hh)
            g.addColorStop(0, etanol ? '#e6eef0' : '#cfe8f3')
            g.addColorStop(1, etanol ? '#cbdadd' : '#a5d2e6')
            c.fillStyle = g
            c.fillRect(0, ys, w, hh - ys)
            c.strokeStyle = '#3d86a8'
            c.lineWidth = Math.max(1.5, px * 0.45)
            c.beginPath()
            for (let x = 0; x <= w; x += 4) c.lineTo(x, ys + Math.sin(x / (px * 5) + b.zaman * 2) * px * (b.kayniyor ? 0.9 : 0.3))
            c.stroke()
            const k = (kutu as { k6?: { k: { x: number; y: number; r: number } | null } }).k6?.k
            if (k) {
              c.beginPath()
              c.arc(k.x * px, k.y * px, k.r * px, 0, 7)
              c.fillStyle = '#f8fcff'
              c.fill()
              c.stroke()
            }
            if (!bagli) return
            // Görev 5: sıvıdaki yakın H₂O molekülleri arasındaki hidrojen bağları
            c.setLineDash([px * 0.9, px * 0.7])
            c.strokeStyle = '#1d4ed8'
            c.beginPath()
            const l = kutu.l.filter((x) => x.bolge === 'sivi')
            for (let i = 0; i < l.length; i++)
              for (let j = i + 1; j < l.length; j++) {
                if (Math.hypot(l[i].x - l[j].x, l[i].y - l[j].y) > 8.6) continue
                c.moveTo(l[i].x * px, l[i].y * px)
                c.lineTo(l[j].x * px, l[j].y * px)
              }
            c.stroke()
            c.setLineDash([])
          }}
        />
      }
      tanecikAlti={
        <ul className="flex flex-wrap gap-x-4 gap-y-1 font-semibold">
          <li className="flex items-center gap-1.5"><TanecikSimgesi tur={etanol ? TURLER.etanol : TURLER.su} ad={etanol ? 'etanol' : 'su6'} boy={26} /> {etanol ? 'C₂H₅OH' : 'H₂O'}</li>
          {!sise && !(b.duzen === 'duduklu' && b.sicaklik >= 100) && <li className="flex items-center gap-1.5"><TanecikSimgesi tur={TURLER.hava} ad="hava" boy={26} /> hava taneciği</li>}
          {bagli && <li className="flex items-center gap-1.5"><svg viewBox="0 0 26 10" className="h-2.5 w-6.5" aria-hidden><path d="M0 5h26" stroke="#1d4ed8" strokeWidth="2.5" strokeDasharray="5 3.5" /></svg> hidrojen bağı</li>}
        </ul>
      }
      denklem={
        <>
          <p className="font-display text-xl font-semibold">{etanol ? DENKLEM.etanol : DENKLEM.su}</p>
          {(tamamlananlar.includes('g2') || aktif === 'g5') && !sise && <p className="mt-1.5 text-sm">{NOT.hal}</p>}
          {!sise && <BasincCubuklari b={b} />}
          {!sise && <p className="mt-2 text-sm text-slate-700">{NOT.birim}</p>}
          {b.kayniyor && aktif === 'g2' && <p className="mt-2 rounded-lg bg-primary-soft px-3 py-2 text-sm text-blue-950"><Kalin>{NOT.kaynama}</Kalin></p>}
        </>
      }
    />
  )
}
