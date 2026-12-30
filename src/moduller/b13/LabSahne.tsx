import { lazy } from 'react'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge } from '@/bilesenler/sahne'
import { N, cm, sayi, um } from './bicim'
import { ACI, boyDegisimi, sarkomer, type KasId, type UzunlukId } from './fizik'
import { NOT } from './icerik'
import { useLab } from './lab'
import { DUZEY_ADI, SarkomerCizimi, Sema, tarif } from './Sema'
import { Kalin } from '@/bilesenler/deney'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const hazirla = () => import('./sahne/modeller').then((m) => m.yukle())
const AD: Record<KasId, string> = { pazi: 'Pazı kası', uc: 'Üç başlı kol kası' }

/** Boy ölçer: 30°'deki boya göre fark, sıfırın iki yanında çubukla */
function BoyOlcer() {
  const { b } = useLab()
  const olcer = b.aci >= ACI.olcum[0] && b.aci <= ACI.olcum[1]
  return (
    <div className="px-3 pt-3">
      <p className="text-sm font-semibold">Boy ölçer: dirsek 30° iken olduğundan farkı</p>
      {(['pazi', 'uc'] as const).map((k) => {
        const d = boyDegisimi(k, b.aci)
        return (
          <div key={k} className="mt-2" data-boy={k}>
            <p className="flex justify-between gap-2 text-sm"><span>{AD[k]}</span><strong className="tabular-nums">{olcer ? cm(d) : 'ölçüm aralığı 30°-120°'}</strong></p>
            <svg viewBox="0 0 200 16" className="mt-0.5 w-full" aria-hidden>
              <rect width="200" height="16" rx="3" fill="#f1f5f9" />
              {olcer && <rect x={Math.min(110, 110 + d * 15)} width={Math.abs(d * 15)} y="2" height="12" fill={k === 'pazi' ? '#9c2f26' : '#1d4ed8'} />}
              <path d="M110 0V16" stroke="#0f172a" strokeWidth="2" />
            </svg>
          </div>
        )
      })}
      <p className="mt-1 text-sm text-slate-700">Sola: kısaldı. Sağa: uzadı.</p>
    </div>
  )
}
/** Pazı kirişindeki kuvvet: çubuk yalnızca çekme yönünde uzayabilir */
function KuvvetGostergesi() {
  const { b, aktif } = useLab()
  const ceker = b.ceken('pazi')
  const f = b.kuvvet
  return (
    <div className="px-3 pt-3">
      <p className="flex justify-between gap-2 text-sm"><span className="font-semibold">Pazı kirişindeki kuvvet</span><strong className="tabular-nums">{f !== null ? `${N(f)}, çekme` : ceker ? 'çekme' : '0 N'}</strong></p>
      <svg viewBox="0 0 300 34" className="mt-1 w-full" aria-hidden>
        <rect x="150" width="150" height="16" rx="3" fill="#dcfce7" />
        <rect width="150" height="16" rx="3" fill="#f1f5f9" />
        <rect x="150" y="2" height="12" width={f !== null ? (150 * f) / 400 : ceker ? 60 : 0} fill="#15803d" />
        <path d="M150 0V18" stroke="#0f172a" strokeWidth="2.5" />
        <g fontSize="15" fontWeight="700" fill="#334155"><text x="75" y="31" textAnchor="middle">itme</text><text x="225" y="31" textAnchor="middle">çekme</text></g>
      </svg>
      <p className="mt-1 text-sm text-slate-700">{!ceker && aktif === 'g2' ? 'Kiriş gevşek; kemiği ne çekiyor ne itiyor.' : ''}</p>
    </div>
  )
}

export function LabSahne() {
  const t = useLab()
  const { b, aktif, v } = t
  const g5 = aktif === 'g5'
  const s = sarkomer(b.boy)
  const son = (v.olcu ?? []).at(-1)?.split('/')[1]
  return (
    <KimyaSahnesi
      t={t}
      yatay={aktif !== 'g3' && aktif !== 'g4'}
      Sahne3B={Sahne3B}
      Sema={Sema}
      hazirla={hazirla}
      zemin={aktif === 'g1' || aktif === 'g2' ? 'bg-[#c79a68]' : 'bg-[#1c2c50]'}
      buyukAd={g5 ? 'Kasın içinde' : 'Kolda'}
      ortaAd={g5 ? 'Cetvelde' : 'Göstergede'}
      modelUyarisi
      etiket={g5 ? '' : 'Yarı saydam deri altında kol kemikleri, pazı kası ve üç başlı kol kası.'}
      tarif={tarif(b)}
      gostergeler={
        g5 ? (
          <>
            <Gosterge ad="Düzey">{DUZEY_ADI[b.duzey]}</Gosterge>
            {b.duzey === 4 && <Gosterge ad="Sarkomer">{um(s.sarkomer)} µm</Gosterge>}
          </>
        ) : (
          <>
            <Gosterge ad="Dirsek">{sayi(b.aci)}°</Gosterge>
            <Gosterge ad="Pazı kası">{b.ceken('pazi') ? 'kasılı' : 'gevşek'}</Gosterge>
            <Gosterge ad="Üç başlı kol kası">{b.ceken('uc') ? 'kasılı' : 'gevşek'}</Gosterge>
            {aktif === 'g4' && <Gosterge ad="Yük">{b.yuk ? `${b.yuk} kg` : 'yok'}</Gosterge>}
          </>
        )
      }
      tanecik={
        g5 ? (b.duzey === 4 ? <SarkomerCizimi boy={b.boy} olculen={(b.olculen ?? son) as UzunlukId | undefined} className="mx-auto w-full max-w-xl p-2" /> : <p className="grid min-h-32 place-items-center px-4 text-center text-slate-700">Sarkomere inince cetvelli çizim burada açılır.</p>)
          : <div className={aktif === 'g2' ? 'grid gap-x-6 sm:grid-cols-2' : undefined}><BoyOlcer />{aktif !== 'g1' && <KuvvetGostergesi />}</div>
      }
      tanecikAlti={
        g5 ? (b.duzey === 4 ? <p><Kalin>{NOT.harita}</Kalin></p> : null) : <p className="min-h-6 font-semibold" aria-live="polite">{b.ikisiBirden ? 'İki kas birbirine karşı çekiyor.' : ''}</p>
      }
    />
  )
}
