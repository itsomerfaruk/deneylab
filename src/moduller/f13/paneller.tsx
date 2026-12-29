import type { ReactNode } from 'react'
import { ArrowLeftRight, BatteryFull, CircleCheck, Divide, Power, TriangleAlert } from 'lucide-react'
import { Grafik } from '@/bilesenler/Grafik'
import { Button } from '@/bilesenler/ui/button'
import { cn } from '@/kutuphane/cn'
import type { SahneProps } from '@/sablon/tipler'
import type { Duzen, PilBag } from './devre'
import { DIRENCLER, yuvarla, type DirencId } from './fizik'
import { GOREVLER, NOT, om, sayi } from './icerik'
import { useLab } from './lab'
import { DEVRELER, G1_DIRENC, G2_DIRENC, G2_VOLT, G5_BAG, PIL_ADI, esdeger, g2Bitti, olc, type F13Veri } from './veri'

const Bos = () => <span className="text-slate-500" aria-label="henüz ölçülmedi">?</span>
// Sayı ile birimi ayrı satırlara düşmez
const amp = (x: number, basamak = 2) => `${sayi(x, basamak)}\u00A0A`
const volt = (x: number) => `${sayi(x, 2)}\u00A0V`

interface Satir {
  id: string
  ad: ReactNode
  hucreler: ReactNode[]
  vurgu?: boolean
}
/** Yer varsa tablo, dar alanda satır başına bir kart */
function Olcumler({ baslik, basliklar, satirlar, kart = true }: { baslik: string; basliklar: ReactNode[]; satirlar: Satir[]; kart?: boolean }) {
  return (
    <div className="@container mt-4">
      <div className={cn('overflow-x-auto rounded-lg border', kart && 'hidden @lg:block')} tabIndex={0} role="region" aria-label={baslik}>
        <table className="w-full text-left text-sm tabular-nums sm:text-[0.95rem]">
          <caption className="sr-only">{baslik}</caption>
          <thead className="bg-muted text-xs sm:text-sm">
            <tr>
              {basliklar.map((b, i) => (
                <th key={i} scope="col" className="px-1.5 py-2 align-bottom font-semibold first:pl-3 sm:px-2">{b}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {satirlar.map((s) => (
              <tr key={s.id} data-satir={s.id} className={cn(s.vurgu && 'bg-emerald-50')}>
                <th scope="row" className="py-2 pr-1 pl-3 font-semibold">{s.ad}</th>
                {s.hucreler.map((h, i) => <td key={i} className="px-1.5 py-2 sm:px-2">{h}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {kart && (
        <ul className="space-y-2.5 @lg:hidden" aria-label={baslik}>
          {satirlar.map((s) => (
            <li key={s.id} data-satir={s.id} className={cn('rounded-lg border px-3.5 py-2.5', s.vurgu && 'border-emerald-600 bg-emerald-50')}>
              <p className="font-semibold">{s.ad}</p>
              <dl className="mt-1 text-[0.95rem] tabular-nums">
                {s.hucreler.map((h, i) => (
                  <div key={i} className="flex justify-between gap-4 py-0.5">
                    <dt className="text-slate-700">{basliklar[i + 1]}</dt>
                    <dd className="shrink-0 text-right font-semibold">{h}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Secim<T extends string | number>({ ad, secenekler, deger, sec }: { ad: string; secenekler: { id: T; ad: ReactNode; alt?: string; kapali?: boolean }[]; deger: T | null; sec: (id: T) => void }) {
  return (
    <fieldset className="mt-4">
      <legend className="mb-1.5 font-semibold">{ad}</legend>
      <div className="flex flex-wrap gap-2">
        {secenekler.map((s) => (
          <button
            key={s.id}
            type="button"
            disabled={s.kapali}
            aria-pressed={s.id === deger}
            onClick={() => sec(s.id)}
            className="min-h-11 cursor-pointer rounded-lg border border-input bg-white px-3.5 py-1.5 text-left font-semibold transition-colors hover:border-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
          >
            {s.ad}
            {s.alt && <span className="block text-sm font-normal">{s.alt}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/** Kurulan devrenin karşılığı; değiştirilen düğmelerin hemen altında durur */
function Uyari() {
  const { uyari } = useLab()
  return (
    <div aria-live="polite">
      {uyari && (
        <div className={cn('mt-3 flex gap-3 rounded-lg border-2 px-3.5 py-2.5', uyari.iyi ? 'border-emerald-600 bg-emerald-50 text-emerald-950' : 'border-amber-500 bg-amber-50 text-amber-950')}>
          {uyari.iyi ? <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden /> : <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />}
          <p><strong>{uyari.b.baslik}</strong> {uyari.b.metin}</p>
        </div>
      )}
    </div>
  )
}
const Not = ({ children }: { children: ReactNode }) => <p className="mt-2 text-sm text-slate-700">{children}</p>
const direncSec = (l: readonly DirencId[]) => l.map((id) => ({ id, ad: DIRENCLER[id].ad }))

/** Görev 1: aletleri yerleştir, dirençleri sırayla dene */
export function Panel1({ veri }: SahneProps) {
  const lab = useLab()
  const { b } = lab
  const k = b.kurulum
  const olculen = (veri as F13Veri).g1 ?? []
  return (
    <>
      <Secim
        ad="Ampermetre"
        deger={k.amper === 'ote' ? 'ana' : (k.amper as string)}
        sec={(x) => lab.kur({ amper: x as 'yok' })}
        secenekler={[{ id: 'yok', ad: 'Masada' }, { id: 'ana', ad: 'Akımın yolunun üstünde' }, { id: 'uc', ad: 'Direncin iki ucunda' }]}
      />
      <Secim
        ad="Voltmetre"
        deger={k.volt === 0 ? 'uc' : (k.volt as string)}
        sec={(x) => lab.kur({ volt: x === 'uc' ? 0 : (x as 'yok') })}
        secenekler={[{ id: 'yok', ad: 'Masada' }, { id: 'yol', ad: 'Akımın yolunun üstünde' }, { id: 'uc', ad: 'Direncin iki ucunda' }]}
      />
      <Button className="mt-4" variant={b.gucAcik ? 'outline' : 'default'} onClick={lab.cikis}>
        <Power aria-hidden /> {b.gucAcik ? 'Çıkışı kapat' : 'Çıkışı aç'}
      </Button>
      <Uyari />
      <Secim ad="Devredeki direnç" deger={k.yuvalar[0]} sec={(r) => lab.kur({ yuvalar: [r] })} secenekler={direncSec(G1_DIRENC)} />
      <Not>Aletleri ve dirençleri sahnede sürükleyerek de yerleştirebilirsin.</Not>
      <Olcumler
        kart={false}
        baslik="Görev 1 ölçümleri"
        basliklar={['Direnç', 'Voltmetre', 'Ampermetre']}
        satirlar={G1_DIRENC.map((r) => {
          const d = olc.tek(r, 6)
          const var_ = olculen.includes(r)
          return { id: DIRENCLER[r].ad, ad: DIRENCLER[r].ad, hucreler: var_ ? [volt(d.voltmetre), amp(d.ampermetre)] : [<Bos />, <Bos />] }
        })}
      />
      <Button variant="outline" className="mt-3 text-left" disabled={k.amper !== 'ana' && k.amper !== 'ote'} onClick={() => lab.kur({ amper: k.amper === 'ote' ? 'ana' : 'ote' })}>
        <ArrowLeftRight aria-hidden /> {k.amper === 'ote' ? 'Ampermetreyi ilk yerine al' : 'Ampermetreyi direncin öbür yanına al'}
      </Button>
      <Not>İsteğe bağlı: Akım direnci geçince azalıyor mu?</Not>
    </>
  )
}

const RENK = { r10a: '#1d4ed8', r20: '#c2410c' } as Record<DirencId, string>

/** Görev 2: direnç sabit, potansiyel fark değişir; noktalar grafiğe yerleşir */
export function Panel2({ veri, veriYaz }: SahneProps) {
  const lab = useLab()
  const k = lab.b.kurulum
  const v = veri as F13Veri
  const var_ = (r: DirencId, x: number) => x === 6 || !!v.g2?.includes(`${r}-${x}`)
  const bolundu = (r: DirencId) => !!v.bol?.includes(r)
  const u = k.uretec
  return (
    <>
      <Secim ad="Devredeki direnç" deger={k.yuvalar[0]} sec={(r) => lab.kur({ yuvalar: [r] })} secenekler={direncSec(G2_DIRENC)} />
      <Secim ad="Güç kaynağı" deger={u.tur === 'guc' ? u.volt : null} sec={(x) => lab.kur({ uretec: { tur: 'guc', volt: x, acik: true } })} secenekler={G2_VOLT.map((x) => ({ id: x as number, ad: `${x} V` }))} />
      <Olcumler
        kart={false}
        baslik="Görev 2 ölçümleri"
        basliklar={['Potansiyel fark', '10 Ω: akım', '10 Ω: volt ÷ amper', '20 Ω: akım', '20 Ω: volt ÷ amper']}
        satirlar={G2_VOLT.map((x) => ({
          id: `${x} V`,
          ad: `${x} V`,
          hucreler: G2_DIRENC.flatMap((r) => {
            const I = olc.tek(r, x).ampermetre
            return [var_(r, x) ? amp(I) : <Bos />, bolundu(r) ? <strong>{om(x / I)}</strong> : <Bos />]
          }),
        }))}
      />
      <Not>6 V ölçümleri Görev 1'den hazır.</Not>
      <div className="mt-3 flex flex-wrap gap-2">
        {G2_DIRENC.map((r) => (
          <Button key={r} variant={bolundu(r) ? 'outline' : 'default'} disabled={!g2Bitti(v, r) || bolundu(r)} onClick={() => veriYaz((e) => ({ ...e, bol: [...((e as F13Veri).bol ?? []), r] }))}>
            <Divide aria-hidden /> Böl: {DIRENCLER[r].ad}
          </Button>
        ))}
      </div>
      {!G2_DIRENC.every((r) => g2Bitti(v, r)) && <Not>Düğme, o direncin 2 V ve 4 V ölçümleri bitince açılır.</Not>}
      <Grafik
        baslik="Potansiyel farkın akıma göre grafiği"
        x={{ ad: 'Akım (A)', enCok: 0.6, aralik: 0.1, yaz: (x) => (x ? sayi(x, 2) : '0') }}
        y={{ ad: 'Potansiyel fark (V)', enCok: 6, aralik: 1, yaz: String }}
        seriler={G2_DIRENC.map((r, i) => ({
          ad: DIRENCLER[r].ad,
          renk: RENK[r],
          isaret: i ? 'kare' : 'daire',
          kesik: !!i,
          noktalar: G2_VOLT.filter((x) => var_(r, x)).map((x) => [olc.tek(r, x).ampermetre, x]),
          dogru: g2Bitti(v, r) ? [[0, 0], [olc.tek(r, 6).ampermetre, 6]] : undefined,
        }))}
      />
      {G2_DIRENC.some(bolundu) && <p className="mt-3 rounded-lg bg-primary-soft px-3.5 py-2.5 text-blue-950">{NOT.grafik}</p>}
    </>
  )
}

const Ikili = ({ I, V }: { I: number; V: number }) => <span className="whitespace-nowrap">{amp(yuvarla(I, 2))} · {volt(V)}</span>
const EsdegerBaslik = <>Eşdeğer direnç (6 V ÷ ana kol akımı)<span className="block text-xs font-normal">{NOT.esdeger}</span></>

/** Görev 3: ikinci direnç önce seri, sonra paralel */
export function Panel3({ veri }: SahneProps) {
  const lab = useLab()
  const k = lab.b.kurulum
  const l = (veri as F13Veri).g3 ?? []
  const yer = k.duzen === 'seri2' ? 'seri' : k.duzen === 'paralel2' ? 'paralel' : 'yok'
  return (
    <>
      <Secim ad="20 Ω'luk direncin yeri" deger={yer} sec={lab.ikinci} secenekler={[{ id: 'yok', ad: 'Masada' }, { id: 'seri', ad: "10 Ω'un arkasında", alt: 'aynı yolun üstünde: seri' }, { id: 'paralel', ad: "10 Ω'un yanında", alt: 'kendi yolunda: paralel' }]} />
      <Secim
        ad="Ölçü aletleri nerede?"
        deger={typeof k.amper === 'number' ? `y${k.amper}` : 'ana'}
        sec={(x) => lab.olc(x === 'ana' ? null : +x[1])}
        secenekler={[{ id: 'ana', ad: 'Ana kolda' }, { id: 'y0', ad: "10 Ω'da", kapali: yer === 'yok' }, { id: 'y1', ad: "20 Ω'da", kapali: yer === 'yok' }]}
      />
      <Not>Sahnede 20 Ω'u sürükleyebilir, ölçmek için dirence dokunabilirsin.</Not>
      <Olcumler
        baslik="Görev 3 ölçümleri"
        basliklar={['Devre', 'Ana kol akımı', '10 Ω', '20 Ω', EsdegerBaslik]}
        satirlar={(['tek', 'seri', 'paralel'] as const).map((d) => {
          const x = olc.iki(d)
          const kuruldu = d === 'tek' || l.includes(d)
          const [a, b] = x.direncler
          return {
            id: { tek: 'Yalnız 10 Ω', seri: 'Seri', paralel: 'Paralel' }[d],
            ad: { tek: 'Yalnız 10 Ω', seri: 'Seri', paralel: 'Paralel' }[d],
            hucreler: [
              kuruldu ? amp(x.ampermetre) : <Bos />,
              d === 'tek' || l.includes(`${d}-r10a`) ? <Ikili I={a.akim} V={a.volt} /> : <Bos />,
              d === 'tek' ? '-' : l.includes(`${d}-r20`) ? <Ikili I={b.akim} V={b.volt} /> : <Bos />,
              kuruldu ? `${om(esdeger(x.ampermetre))} Ω` : <Bos />,
            ],
          }
        })}
      />
    </>
  )
}

const DUZEN: { id: Duzen; ad: string; alt: string }[] = [
  { id: 'seri3', ad: 'Üçü seri', alt: 'tek yol' },
  { id: 'paralel3', ad: 'Üçü paralel', alt: 'üç ayrı yol' },
  { id: 'onceTek', ad: 'Birleşik 1', alt: 'biri, paralel ikiliye seri' },
  { id: 'yolIki', ad: 'Birleşik 2', alt: 'seri ikili, birine paralel' },
]

/** Görev 4: hipotezden sonra öğrenci dirençleri yuvalara kendisi yerleştirir */
export function Panel4({ veri, secimler }: SahneProps) {
  const lab = useLab()
  const { b } = lab
  const k = b.kurulum
  if (!secimler.g4) return null
  const l = (veri as F13Veri).g4 ?? []
  const dolu = k.yuvalar.every(Boolean)
  return (
    <>
      <p className="mt-4">{GOREVLER.g4.metin2}</p>
      <Secim ad="Düzen" deger={k.duzen} sec={lab.duzen} secenekler={DUZEN} />
      <fieldset className="mt-4">
        <legend className="mb-1.5 font-semibold">Yuvalar</legend>
        <div className="grid grid-cols-3 gap-2">
          {k.yuvalar.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={() => (r ? lab.cikar(r) : lab.yuvaSec(i))}
              aria-label={r ? `${i + 1}. yuva: ${DIRENCLER[r].ad}. Çıkar` : `${i + 1}. yuva boş${lab.hedefYuva === i ? ', sıradaki direnç buraya gelir' : '. Seç'}`}
              className={cn('min-h-14 cursor-pointer rounded-lg border-2 px-2 py-1.5 text-center font-semibold', r ? 'border-primary bg-primary-soft' : 'border-dashed', !r && (lab.hedefYuva === i ? 'border-primary' : 'border-slate-400'))}
            >
              <span className="block text-sm font-normal text-slate-700">{i + 1}. yuva</span>
              {r ? DIRENCLER[r].ad : lab.hedefYuva === i ? 'sırada' : 'boş'}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="mb-1.5 font-semibold">Masadaki dirençler</legend>
        <div className="flex min-h-11 flex-wrap items-center gap-2">
          {b.masada.map((r) => (
            <Button key={r} variant="outline" className="px-4" onClick={() => lab.yerlestir(r)} aria-label={`${DIRENCLER[r].ad} direnci yerleştir`}>{DIRENCLER[r].ad}</Button>
          ))}
          {!b.masada.length && <span className="text-slate-700">Hepsi devrede. Değiştirmek için yuvaya dokun.</span>}
        </div>
      </fieldset>
      <Uyari />
      {dolu && (
        <Secim
          ad="Ölçü aletleri nerede?"
          deger={typeof k.amper === 'number' ? `y${k.amper}` : 'ana'}
          sec={(x) => lab.olc(x === 'ana' ? null : +x[1])}
          secenekler={[{ id: 'ana', ad: 'Ana kolda' }, ...k.yuvalar.map((r, i) => ({ id: `y${i}`, ad: DIRENCLER[r!].ad, alt: `${i + 1}. yuva` }))]}
        />
      )}
      {l.length > 0 && (
        <Olcumler
          baslik="Görev 4 ölçümleri"
          basliklar={['Devre', 'Ana kol akımı', EsdegerBaslik]}
          satirlar={l.map((a) => {
            const I = olc.uc(a).ampermetre
            const { ad, hedef } = DEVRELER[a]
            return { id: ad, vurgu: hedef, ad: hedef ? <span className="inline-flex items-start gap-1.5"><CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-label="Hedef devre" /> {ad}</span> : ad, hucreler: [amp(I), `${om(esdeger(I))} Ω`] }
          })}
        />
      )}
    </>
  )
}

/** Görev 5: özdeş pillerin bağlanışı ve dayanma süresi */
export function Panel5({ veri }: SahneProps) {
  const lab = useLab()
  const { b } = lab
  const v = veri as F13Veri
  const bag: PilBag = b.kurulum.uretec.tur === 'pil' ? b.kurulum.uretec.bag : 'tek'
  const [ana, ters] = [bag.replace('-ters', '') as 'tek' | 'seri' | 'paralel', bag.endsWith('ters')]
  return (
    <>
      <Secim ad="Pillerin bağlanışı" deger={ana} sec={(x) => lab.pil(x)} secenekler={[{ id: 'tek', ad: 'Tek pil' }, { id: 'seri', ad: 'Seri iki pil' }, { id: 'paralel', ad: 'Paralel iki pil' }]} />
      <Secim ad="İkinci pilin yönü" deger={ana === 'tek' ? null : ters ? 'ters' : 'duz'} sec={(x) => lab.pil((x === 'ters' ? `${ana}-ters` : ana) as PilBag)} secenekler={[{ id: 'duz', ad: 'Düz', kapali: ana === 'tek' }, { id: 'ters', ad: 'Ters', kapali: ana === 'tek' }]} />
      <Uyari />
      <Button className="mt-4 text-left" disabled={b.calisiyor || b.tasiniyor || b.durum.anaKol === 0 && !b.bitti} onClick={lab.calistir}>
        <BatteryFull aria-hidden /> Pil bitene kadar çalıştır
      </Button>
      <p className="mt-2 text-slate-700 tabular-nums" aria-live="polite">
        {b.bitti ? `Pil bitti: ${sayi(b.saat, 0)} saat dayandı.` : b.calisiyor ? 'Pil çalışıyor…' : !b.tasiniyor && b.durum.anaKol === 0 ? `${NOT.akimYok}.` : ''}
      </p>
      <Olcumler
        baslik="Görev 5 ölçümleri"
        basliklar={['Bağlantı', 'Dirençteki potansiyel fark', 'Ana kol akımı', 'Bir pilden geçen akım', 'Tükenme süresi']}
        satirlar={G5_BAG.map((x) => {
          const d = olc.pil(x)
          const var_ = v.g5?.includes(x)
          return {
            id: PIL_ADI[x],
            ad: PIL_ADI[x],
            hucreler: [
              ...(var_ ? [volt(d.voltmetre), amp(d.ampermetre, 3), amp(yuvarla(d.pilAkimi, 3), 3)] : [<Bos />, <Bos />, <Bos />]),
              d.sure === null ? (var_ ? NOT.akimYok : <Bos />) : v.bitenler?.includes(x) ? `${sayi(d.sure, 0)} saat` : <Bos />,
            ],
          }
        })}
      />
      <Not>{NOT.sure}</Not>
    </>
  )
}
