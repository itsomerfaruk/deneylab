import { lazy } from 'react'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge } from '@/bilesenler/sahne'
import { geyikYaz, kJ, sayi, yuzde } from './bicim'
import { ORANLAR, URETICI, enerji } from './fizik'
import { Grafikte } from './Grafikte'
import { ILISKILER, KAYITLAR } from './icerik'
import { ILISKI_KARESI, KAYIT_KARESI } from './kareler'
import { useLab } from './lab'
import { Sema, TEMSIL_METNI, tarif } from './Sema'
import { ikili } from './iliski'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const hazirla = () => import('./sahne/modeller').then((m) => m.yukle())

/** Bilgisayarda çizilmiş durağan görüntü; yazılar görüntünün altındadır */
function Kare({ kaynak, tarif, baslik, metin }: { kaynak: string; tarif: string; baslik: string; metin: string }) {
  return (
    <figure>
      <img src={kaynak} alt={tarif} width={720} height={450} className="aspect-[16/10] w-full bg-slate-200 object-cover max-lg:max-h-[34svh] max-lg:object-[50%_60%]" />
      <figcaption className="px-3 py-2">
        <strong className="block">{baslik}</strong>
        {metin}
        <span className="mt-0.5 block text-sm text-slate-700">Bu görüntü bilgisayarda çizildi; fotoğraf değildir.</span>
      </figcaption>
    </figure>
  )
}
function Isaretler() {
  const { b, v } = useLab()
  const [bir, iki] = ikili(b.iliski)
  const x = ILISKILER[b.iliski]
  const bitti = v.isaret?.includes(b.iliski)
  const Kutu = ({ ad, im }: { ad: string; im: string }) => (
    <div className="flex min-w-0 grow basis-0 flex-col items-center rounded-lg border-2 border-slate-300 px-2 py-2 text-center font-semibold">
      <span className="text-3xl leading-none tabular-nums" aria-label={bitti ? undefined : 'henüz karar verilmedi'}>{bitti ? im : '?'}</span>
      {ad}
    </div>
  )
  return (
    <div className="px-3 pt-3">
      <div className="flex items-stretch gap-2"><Kutu ad={bir} im={x.bir} /><span className="self-center text-2xl" aria-hidden>⇄</span><Kutu ad={iki} im={x.iki} /></div>
      <p className="mt-2 min-h-7 text-center font-semibold" aria-live="polite">{v.ad?.includes(b.iliski) ? x.ad : ''}</p>
    </div>
  )
}
/** Basamakların eni enerjiyle doğru orantılıdır */
function Piramit() {
  const { v } = useLab()
  const AD = ['Bitki', 'Kızılgeyik', 'Kurt']
  return (
    <div className="space-y-3 px-3 pt-3">
      {ORANLAR.filter((o) => o === 10 || v.piramit?.some((x) => x.startsWith(`${o}/`))).map((o) => (
        <div key={o} role="img" aria-label={`%${o} aktarımla enerji piramidi. ${AD.map((a, i) => `${a}: ${!i || v.piramit?.includes(`${o}/${i}`) ? kJ(enerji(i, o)) : 'henüz hesaplanmadı'}`).join('; ')}`}>
          <p className="text-sm font-semibold">%{o} aktarım</p>
          {[2, 1, 0].map((i) => {
            const var_ = !i || v.piramit?.includes(`${o}/${i}`)
            return (
              <div key={i} className="mt-1 grid grid-cols-[minmax(0,1fr)_9.2rem] items-center gap-2 text-sm">
                <div className="flex h-6 justify-center rounded border border-dashed border-slate-300">
                  {var_ && <div className="h-full min-w-px rounded-sm" style={{ width: `${(100 * enerji(i, o)) / URETICI}%`, background: ['#15803d', '#9a3412', '#334155'][i] }} />}
                </div>
                <span className="font-semibold tabular-nums">{AD[i]}: {var_ ? kJ(enerji(i, o)) : '?'}</span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export function LabSahne() {
  const t = useLab()
  const { b, aktif } = t
  const kare = aktif === 'g2' ? ILISKI_KARESI[b.iliski] : aktif === 'g5' && b.kayit !== null ? KAYIT_KARESI[b.kayit] : null
  return (
    <KimyaSahnesi
      t={t}
      yatay={aktif !== 'g2' && aktif !== 'g5'}
      Sahne3B={Sahne3B}
      Sema={Sema}
      hazirla={hazirla}
      zemin="bg-[#a9c4dd]"
      buyukAd={aktif === 'g5' ? 'Fotokapanda' : 'Ormanda'}
      ortaAd={aktif === 'g2' ? 'İlişkide' : aktif === 'g5' ? 'Piramitte' : 'Grafikte'}
      etiket="Meşe ve çamlardan oluşan karma bir ormanın kenarı."
      tarif={tarif(b)}
      kaptaYerine={
        aktif === 'g2' ? <Kare kaynak={kare![0]} tarif={kare![1]} baslik={ILISKILER[b.iliski].canlilar} metin={ILISKILER[b.iliski].olay} />
          : aktif === 'g5' ? (kare ? <Kare kaynak={kare[0]} tarif={kare[1]} baslik={KAYITLAR[b.kayit!].canli} metin={KAYITLAR[b.kayit!].besin} /> : <p className="grid aspect-[16/10] place-items-center bg-slate-900 px-6 text-center text-lg text-white max-lg:max-h-[34svh] max-lg:w-full">Kayıtlar kapalı. Listeden bir kayıt aç.</p>)
            : undefined
      }
      gostergeler={
        <>
          <Gosterge ad="Yıl">{Math.floor(b.yil + 1e-9)}</Gosterge>
          <Gosterge ad="Bitki">{yuzde(b.o.b)}</Gosterge>
          <Gosterge ad="Kızılgeyik">{geyikYaz(b.o.g)}</Gosterge>
          <Gosterge ad="Kurt">{sayi(b.o.w)}</Gosterge>
          <Gosterge ad="Yağış">{b.yagis === 'az' ? "olağanın %60'ı" : 'olağan'}</Gosterge>
        </>
      }
      tanecik={aktif === 'g2' ? <Isaretler /> : aktif === 'g5' ? <Piramit /> : <div className="p-2"><Grafikte /></div>}
      tanecikAlti={aktif === 'g5' ? <p>Basamakların eni, enerjiyle doğru orantılıdır.</p> : aktif === 'g2' ? <p>+ yarar, − zarar, 0 etkilenmiyor</p> : <p>{TEMSIL_METNI}</p>}
    />
  )
}
