import { lazy } from 'react'
import { Heart, PersonStanding, ZoomIn } from 'lucide-react'
import { DondurKatmani } from '@/bilesenler/DondurKatmani'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge } from '@/bilesenler/sahne'
import { cn } from '@/kutuphane/cn'
import type { Benzetim, Gorunum } from './benzetim'
import { alanYaz, atimYaz, hizYaz, litre, sayi } from './bicim'
import { DAMARLAR, DURUMLAR, DURUM_SIRA, ORGANLAR, agirEgzersiz, dakikada, kanHizi, renkAdi } from './fizik'
import { DURAKLAR, OKSIJEN_TANIM } from './icerik'
import { useLab } from './lab'
import { Sema, tarif } from './Sema'
import { Yakindan } from './Yakindan'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const hazirla = () => import('./sahne/modeller').then((m) => m.yukle())

const GORUNUM: { id: Gorunum; ad: string; Simge: typeof Heart }[] = [
  { id: 'govde', ad: 'Gövde', Simge: PersonStanding }, { id: 'kalp', ad: 'Kalbe gir', Simge: Heart }, { id: 'kilcal', ad: 'Kılcala in', Simge: ZoomIn },
]
/** Yakınlaşma düğmeleri: gövde, kalbin kesiti, kılcal damar */
function Yakinlasma() {
  const { b, yap } = useLab()
  return (
    <div className="absolute top-1.5 left-1.5 flex gap-1" role="group" aria-label="Yakınlaşma">
      {GORUNUM.map(({ id, ad, Simge }) => (
        <button
          key={id}
          type="button"
          aria-pressed={b.gorunum === id}
          onClick={() => yap((x) => x.bak(id))}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg bg-slate-950/75 px-2 text-xs font-semibold text-white hover:bg-slate-800 focus-visible:outline-amber-400 aria-pressed:bg-white aria-pressed:text-slate-950 sm:px-2.5 sm:text-sm"
        >
          <Simge className="size-4" aria-hidden /> {ad}
        </button>
      ))}
    </div>
  )
}

/** Görev 5: bir dakikada organlara giden kan */
function OrganPaylari({ b }: { b: Benzetim }) {
  const i = DURUM_SIRA.indexOf(b.durum)
  const tut = b.tutuldu ? agirEgzersiz(80) : null
  return (
    <ul className="grow space-y-1.5 bg-[#f8fafc] px-3 py-3 text-sm" aria-label="Organlara bir dakikada giden kan">
      {ORGANLAR.map((o) => {
        const gereken = o.kan[i]
        const kan = !b.secildi ? 0 : o.id === 'kas' && tut ? tut.kalan : gereken
        const oran = (x: number) => `${(x / 12500) * 100}%`
        return (
          <li key={o.id}>
            <span className="flex justify-between gap-2"><span className="font-semibold">{o.ad}</span> <span className="tabular-nums">{b.secildi ? `${sayi(kan)} mL` : '?'}</span></span>
            <span className="relative mt-0.5 block h-3 overflow-hidden rounded-full bg-slate-200">
              {tut && o.id === 'kas' && <span className="absolute inset-y-0 left-0 rounded-full border-2 border-dashed border-amber-700" style={{ width: oran(gereken) }} />}
              <span className="absolute inset-y-0 left-0 rounded-full bg-[#c81e1e] transition-[width] duration-700" style={{ width: oran(kan) }} />
            </span>
          </li>
        )
      })}
      {tut && <li className="font-semibold text-amber-900">Kesikli çizgi: kasların ihtiyacı</li>}
    </ul>
  )
}

export function LabSahne() {
  const t = useLab()
  const { b, aktif, v, yap } = t
  const o = b.olcum
  const d = DAMARLAR[b.damar]
  const okundu = b.secildi && b.oturdu
  return (
    <KimyaSahnesi
      t={t}
      Sahne3B={Sahne3B}
      Sema={Sema}
      hazirla={hazirla}
      zemin="bg-[#16233f]"
      buyukAd="Vücutta"
      ortaAd="Yakından"
      modelUyarisi
      etiket="Yarı saydam insan gövdesi."
      tarif={tarif(b)}
      ustunde={
        <>
          {b.gorunum !== 'kilcal' && <DondurKatmani ad="Gövde modeli" cevir={(x) => yap((n) => n.cevir(x))} />}
          <Yakinlasma />
        </>
      }
      gostergeler={
        aktif === 'g1' ? (
          <>
            <Gosterge ad="Alyuvarın yeri">{DURAKLAR[Math.round(b.yer) % 10].ad}</Gosterge>
            <Gosterge ad="Kalp atış hızı">dakikada {sayi(b.atisHizi)}</Gosterge>
          </>
        ) : aktif === 'g2' ? (
          <>
            <Gosterge ad="Oksijen doygunluğu">{o ? `%${o.doygunluk}` : b.olcu ? 'ölçülüyor' : '-'}</Gosterge>
            <Gosterge ad="Kanın rengi">{o ? renkAdi(o.doygunluk) : '-'}</Gosterge>
          </>
        ) : aktif === 'g3' ? (
          <>
            <Gosterge ad="Toplam kesit alanı">{okundu ? alanYaz(d.alan) : '-'}</Gosterge>
            <Gosterge ad="Kanın hızı">{okundu ? hizYaz(kanHizi(d.alan), d.basamak) : '-'}</Gosterge>
          </>
        ) : aktif === 'g4' ? (
          <>
            <Gosterge ad="Lenf damarı">{b.lenfKapali ? 'kapalı' : 'açık'}</Gosterge>
            <Gosterge ad="Geçen süre">{sayi(b.saat)} saat</Gosterge>
            <Gosterge ad="Dokuda biriken">{sayi(b.birikenSivi, 1)} L</Gosterge>
          </>
        ) : (
          <>
            <Gosterge ad="Kalp atış hızı">dakikada {sayi(b.atisHizi)}</Gosterge>
            <Gosterge ad="Bir atışta">{atimYaz(DURUMLAR[b.durum].atim)}</Gosterge>
            <Gosterge ad="Bir dakikada">{b.yerlesti ? litre(dakikada(b.hedefHiz, DURUMLAR[b.durum].atim)) : '…'}</Gosterge>
          </>
        )
      }
      tanecik={aktif === 'g5' ? <OrganPaylari b={b} /> : <Yakindan b={b} v={v} className="h-52 w-full lg:h-auto lg:min-h-56 lg:grow lg:basis-0" />}
      tanecikAlti={
        <>
          {aktif === 'g2' && <p>{OKSIJEN_TANIM}</p>}
          {aktif === 'g3' && okundu && <ToplamAlan />}
          {aktif === 'g4' && <p className="flex flex-wrap gap-x-4 gap-y-1 font-semibold"><Isaret renk="#7c3aed">protein</Isaret><Isaret renk="#2f8fd8">sıvı</Isaret></p>}
        </>
      }
    />
  )
}
const Isaret = ({ renk, children }: { renk: string; children: string }) => <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-full" style={{ background: renk }} />{children}</span>

/** O türden bütün damarların toplam kesit alanı: kenarları gerçek oranda kareler */
function ToplamAlan() {
  const { b, v } = useLab()
  return (
    <div>
      <p className="font-semibold">Toplam kesit alanı (karelerin oranı gerçektir)</p>
      <div className="mt-1.5 flex items-end gap-2 overflow-hidden">
        {DAMARLAR.map((d, i) => v.g3?.includes(i) && (
          <span key={d.ad} className="flex flex-col items-center gap-0.5 text-[0.6875rem] leading-tight">
            <span aria-hidden className={cn('block', i === b.damar ? 'bg-[#b91c1c]' : 'bg-slate-400')} style={{ width: `${Math.max(2, Math.sqrt(d.alan) * 1.7)}px`, height: `${Math.max(2, Math.sqrt(d.alan) * 1.7)}px` }} />
            {alanYaz(d.alan)}
          </span>
        ))}
      </div>
    </div>
  )
}
