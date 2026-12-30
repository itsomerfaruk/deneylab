import { lazy, useMemo, useRef } from 'react'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge } from '@/bilesenler/sahne'
import { BakteriAlani, ornek } from './bakteriler'
import { oranYaz, sayi } from './bicim'
import { BAKTERILER, DIRENCLI_BAKTERI, DIRENCLI_KOLONI, oran, say } from './fizik'
import { useLab } from './lab'
import { BakteriSimgesi, MikroskopTuvali } from './MikroskopTuvali'
import { KoloniHaritasi, Sema, kapAdi, tarif } from './Sema'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const TUVAL = 'block h-56 w-full lg:h-80'

/** Görev 1: işaretli beş bakteri ve çevresindekiler */
function BesBakteri() {
  const { b, v } = useLab()
  const alan = useMemo(() => new BakteriAlani(12), [])
  const durum = useRef('')
  const okundu = b.verildi ? !!v.sonra : !!v.once?.includes(DIRENCLI_BAKTERI)
  return (
    <MikroskopTuvali
      alan={alan}
      oynuyor={b.oynuyor || b.mesgul}
      surum={`${b.verildi}/${b.mesgul}/${b.secili}/${v.once?.length}/${v.sonra}`}
      isaret={false}
      secili={b.secili}
      genGoster={(x) => x.direncli && okundu}
      etiket={`Mikroskop alanı. ${b.verildi ? 'Yalnızca C bakterisi ve yavruları kaldı.' : 'A, B, C, D ve E harfleriyle işaretli beş bakteri ve işaretsiz bakteriler; hepsi aynı boyda.'}`}
      className={TUVAL}
      hazirla={(a, hemen) => {
        const im = b.verildi ? 'sonra' : 'once'
        if (durum.current !== im) {
          if (!b.verildi || !a.l.length) a.kur(9, 0, [...BAKTERILER], DIRENCLI_BAKTERI)
          durum.current = im
        }
        if (!b.verildi) return
        // Önce duyarlılar tek tek ölür, sonra C bölünür
        const p = hemen ? 1 : b.etki / 4
        const kalan = Math.max(0, Math.round(13 * (1 - p / 0.55)))
        a.esitle(kalan, p >= 0.85 ? 4 : p >= 0.6 ? 2 : 1, hemen)
      }}
    />
  )
}
/** Görev 3-5: seçilen kaptan örnek alan */
function Ornek({ a, virus }: { a: boolean; virus?: boolean }) {
  const { b } = useLab()
  const alan = useMemo(() => new BakteriAlani(5), [])
  const durum = useRef({ im: '', nesil: -1 })
  const [ilk, l] = [b.gorev === 'g4', a ? b.a : b.y]
  const t = say(l)
  const hepsi = t.duyarli === 0
  const [u, d] = ornek(t.duyarli, t.direncli, a && b.antibiyotik && !ilk ? b.nesil : 0)
  return (
    <MikroskopTuvali
      alan={alan}
      oynuyor={b.oynuyor || b.mesgul}
      surum={`${b.gorev}/${a}/${b.antibiyotik}/${b.nesil}/${b.asama}`}
      isaret
      genGoster={(x) => x.direncli}
      virus={virus ? Math.max(1, Math.round((b.virus * 30) / 1000)) : 0}
      etiket={`${b.gorev === 'g5' ? `${sayi(b.gun, b.gun % 1 ? 1 : 0)}. gün` : `${b.nesil}. nesil`}, ${a && b.antibiyotik ? 'antibiyotikli' : 'antibiyotiksiz'} ${virus ? 'model' : 'kap'}: ${sayi(t.toplam)} bakteri, yüzde ${oranYaz(oran(l)).slice(1)} dirençli.${virus ? ` Virüs: ${sayi(b.virus)} birim.` : ''}`}
      className={TUVAL}
      hazirla={(x, hemen) => {
        const s = durum.current
        const im = `${b.gorev}/${a}/${b.antibiyotik}/${b.asama}`
        if (s.im !== im || b.nesil < s.nesil) {
          x.kur(u, d)
          Object.assign(s, { im, nesil: b.nesil })
          return
        }
        if (s.nesil !== b.nesil) {
          // Kap dolu ve sayı değişmiyorsa bölünen kadarı kaybolur
          if (!hemen && !hepsi && x.say(true) === d && x.say(false) === u) x.devir(3)
          s.nesil = b.nesil
        }
        x.esitle(u, d, hemen)
      }}
    />
  )
}
const Aciklama = ({ virus }: { virus?: boolean }) => (
  <>
    <ul className="flex flex-wrap gap-x-4 gap-y-1 font-semibold">
      <li className="flex items-center gap-1.5"><BakteriSimgesi direncli={false} /> duyarlı</li>
      <li className="flex items-center gap-1.5"><BakteriSimgesi direncli /> dirençli (D ve halka)</li>
    </ul>
    <p className="mt-1">Görüntü, kaptaki küçük bir alandır; sayılar için göstergelere bak.</p>
    {virus && <p className="mt-1">Virüsler gerçekte bakterilerden çok daha küçüktür; burada büyütülerek çizildi.</p>}
  </>
)

export function LabSahne() {
  const t = useLab()
  const { b, aktif, v, yap } = t
  const g5 = aktif === 'g5'
  const g2 = aktif === 'g2'
  const bak = aktif === 'g4' || b.bakilanA
  const kap = say(bak ? b.a : b.y)
  const Kaplar = () => (
    <div className="flex gap-1.5 px-3 pt-2" role="group" aria-label={g5 ? 'Bakılan model' : 'Bakılan kap'}>
      {[true, false].map((x) => (
        <button key={String(x)} type="button" aria-pressed={b.bakilanA === x} onClick={() => yap((y) => (y.bakilanA = x))} className="min-h-10 grow cursor-pointer rounded-lg border border-input bg-white px-2 text-sm font-semibold hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white">
          {x ? (b.antibiyotik ? 'Antibiyotikli' : g5 ? 'Birinci model' : 'Birinci kap') : 'Antibiyotiksiz'}
        </button>
      ))}
    </div>
  )
  return (
    <KimyaSahnesi
      t={t}
      yatay={!g2}
      Sahne3B={Sahne3B}
      Sema={Sema}
      ortaAd={g2 ? 'Yakından' : 'Mikroskopta'}
      modelUyarisi
      etiket="Laboratuvar masası."
      tarif={tarif(b)}
      gostergeler={
        aktif === 'g1' ? (
          <>
            <Gosterge ad="Ortam">{b.verildi ? 'antibiyotikli' : 'antibiyotiksiz'}</Gosterge>
            <Gosterge ad="Bakteri">{b.secili ?? '-'}</Gosterge>
            <Gosterge ad="Direnç geni">{b.secili ? (b.secili === DIRENCLI_BAKTERI ? 'var' : 'yok') : '-'}</Gosterge>
            <Gosterge ad="Boyu">{b.secili ? '2 µm' : '-'}</Gosterge>
          </>
        ) : g2 ? (
          <>
            <Gosterge ad="Yapılan kopya">{b.kopya}</Gosterge>
            <Gosterge ad="Bakılan kap">{kapAdi(b.kap)}</Gosterge>
            <Gosterge ad="Direnç geni">{b.kap === 0 && b.koloni ? `${b.koloni}: ${DIRENCLI_KOLONI.includes(b.koloni) ? 'var' : 'yok'}` : '-'}</Gosterge>
          </>
        ) : (
          <>
            {g5 ? <Gosterge ad="Gün">{Math.floor(b.gun + 1e-9)}</Gosterge> : <Gosterge ad="Nesil">{b.nesil}</Gosterge>}
            <Gosterge ad="Toplam">{sayi(kap.toplam)}</Gosterge>
            <Gosterge ad="Duyarlı">{sayi(kap.duyarli)}</Gosterge>
            <Gosterge ad="Dirençli">{sayi(kap.direncli)}</Gosterge>
            <Gosterge ad="Dirençli oranı">{oranYaz(oran(bak ? b.a : b.y))}</Gosterge>
            {g5 && <Gosterge ad="Virüs">{sayi(b.virus)} birim</Gosterge>}
          </>
        )
      }
      tanecik={
        aktif === 'g1' ? <BesBakteri key="g1" />
          : g2 ? <KoloniHaritasi b={b} kap={b.kap} okunan={v.koloni ?? []} sec={(n) => yap((x) => (x.koloni = n))} className="mx-auto w-full max-w-96 p-2" />
            : (
              <div className="min-w-0">
                {aktif !== 'g4' && <Kaplar />}
                <div className={aktif !== 'g4' ? 'mt-2' : undefined}><Ornek key={`${aktif}/${bak}`} a={bak} virus={g5} /></div>
              </div>
            )
      }
      tanecikAlti={
        aktif === 'g1' ? <p>{b.verildi ? '' : 'Bir harf seç; seçtiğin bakterinin DNA\'sı göstergede okunur.'}{(b.verildi ? v.sonra : v.once?.includes(DIRENCLI_BAKTERI)) ? ' DNA üzerindeki turuncu parça direnç genidir.' : ''}</p>
          : g2 ? <p>{b.kap ? 'Numaralar, ana kaptaki yerlerdir. Yalnızca büyüyen koloniler daire olarak görünür.' : v.kopya ? 'Bir koloniye bas: geni göstergede okunur.' : 'Ana kapta antibiyotik yok.'}</p>
            : <Aciklama virus={g5} />
      }
    />
  )
}
