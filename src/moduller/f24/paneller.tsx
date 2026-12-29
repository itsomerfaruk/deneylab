import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Gauge, Hand, LogIn, LogOut, Magnet, Play, Power, RotateCw, Square } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari } from '@/bilesenler/deney'
import { ZamanGrafigi } from '@/bilesenler/ZamanGrafigi'
import { Button } from '@/bilesenler/ui/button'
import { cn } from '@/kutuphane/cn'
import type { SahneProps } from '@/sablon/tipler'
import type { Benzetim } from './benzetim'
import { ALANLAR, DURUSLAR, HIZLAR, MIKNATIS, SARIMLAR2, SURELER, YUZEYLER, donen, gerilimUcu, ledDurumu, ortalamaGerilim, tepe } from './fizik'
import { DURUS_ADI, FARK_YOK, GOREVLER, KONUM, LED_ADI, MIKNATIS_ADI, NOT, OLAY, akiYaz, amperYaz, gucYaz, hangisi, ledYanmadi, sayi, voltYaz, yonlu } from './icerik'
import { useLab } from './lab'
import { DurusCizimi } from './Sema'
import { KONUMLAR, OLAYLAR, TAHMIN_CIFTI, aki1, ekle, g5Oku, gerilim3, hizDurumu, hizOku, karar1, karar3, oku1, oku3, olcumler3, yaz1, type F24Veri, type Karar } from './veri'

const Not = ({ children }: { children: ReactNode }) => <p className="mt-2 text-sm text-slate-700">{children}</p>
const Bilgi = ({ children }: { children: string }) => <p className="mt-3 rounded-lg bg-primary-soft px-3.5 py-2.5 text-blue-950"><Kalin>{children}</Kalin></p>
// Sayı ile birimi ayrı satırlara düşmez
const bitisik = (s: string) => s.replaceAll(' ', '\u00A0')
const mWb = (x: number) => bitisik(akiYaz(x) === '0' ? '0' : `${akiYaz(x)} mWb`)

const Durumlar = ({ ad, l }: { ad: string; l: { ad: string; tamam: boolean; evet: string; hayir: string }[] }) => (
  <ul className="mt-4 flex flex-wrap gap-2" aria-label={ad}>
    {l.map((d) => (
      <li key={d.ad} className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold', d.tamam ? 'border-emerald-700 text-emerald-800' : 'border-dashed border-slate-400 text-slate-700')}>
        {d.tamam && <Check className="size-4" aria-hidden />}
        {d.ad}: {d.tamam ? d.evet : d.hayir}
      </li>
    ))}
  </ul>
)

/** Ölçüm tablosu; işaretli iki satır karşılaştırılır. Yeni ölçüm, bir öncekiyle birlikte kendiliğinden işaretlenir. */
function Karsilastir<D extends string>({ no, olcumler, sutun, ad, deger, karar, adlar, nicelik, kaydet, tahminMetni }: {
  no: number
  olcumler: string[]
  sutun: string
  ad: (k: string) => string
  deger: (k: string) => string
  karar: (a: string, b: string) => Karar<D>
  adlar: Record<D, string>
  nicelik: string
  kaydet: (d: D, c: [string, string]) => void
  tahminMetni?: string
}) {
  const [secili, setSecili] = useState<string[]>([])
  const isaretle = (yeni: string[]) => {
    setSecili(yeni)
    if (yeni.length < 2) return
    const k = karar(yeni[0], yeni[1])
    if (k.tur === 'gecerli') kaydet(k.d, [yeni[0], yeni[1]])
  }
  const onceki = useRef(olcumler.length)
  useEffect(() => {
    if (olcumler.length > onceki.current && olcumler.length > 1) isaretle(olcumler.slice(-2))
    onceki.current = olcumler.length
  })
  const cift = secili.filter((x) => olcumler.includes(x))
  const k = cift.length === 2 ? karar(cift[0], cift[1]) : null
  return (
    <>
      <h5 className="mt-5 font-semibold">Ölçümlerin</h5>
      {olcumler.length > 1 && <p className="text-slate-700">Karşılaştırmak istediğin iki satırı işaretle.</p>}
      <div className="mt-2 overflow-x-auto rounded-lg border" tabIndex={0} role="region" aria-label={`Görev ${no} ölçümleri`}>
        <table className="w-full text-left text-sm tabular-nums sm:text-[0.95rem]">
          <caption className="sr-only">Görev {no} ölçümleri</caption>
          <thead className="bg-muted text-xs sm:text-sm">
            <tr>
              <th scope="col" className="py-2 pr-1 pl-3 font-semibold">Ölçüm</th>
              <th scope="col" className="px-2 py-2 font-semibold">{sutun}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {olcumler.map((x) => (
              <tr key={x} data-satir={ad(x)} className={cn(cift.includes(x) && 'bg-primary-soft')}>
                <th scope="row" className="py-1 pr-1 pl-3 font-semibold">
                  <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
                    <input type="checkbox" checked={cift.includes(x)} onChange={() => isaretle(cift.includes(x) ? cift.filter((y) => y !== x) : [...cift.slice(-1), x])} className="size-5 shrink-0 accent-primary" />
                    <span>{ad(x)}</span>
                  </label>
                </th>
                <td className="px-2 py-1 font-semibold whitespace-nowrap">{deger(x)}</td>
              </tr>
            ))}
            {!olcumler.length && <tr><td colSpan={2} className="px-3 py-3 text-slate-700">Henüz ölçüm yok.</td></tr>}
          </tbody>
        </table>
      </div>
      <div aria-live="polite">
        {k?.tur === 'gecerli' && <Uyari iyi b={{ baslik: `Adil karşılaştırma: yalnızca ${adlar[k.d]} farklı.`, metin: `${nicelik} ${deger(cift[0])} ve ${deger(cift[1])}.` }} />}
        {k?.tur === 'cok' && <Uyari b={hangisi(k.d.map((d) => adlar[d]))} />}
        {k?.tur === 'sifir' && <Uyari b={FARK_YOK} />}
        {k?.tur === 'tahmin' && tahminMetni && <Bilgi>{tahminMetni}</Bilgi>}
      </div>
    </>
  )
}

const AD1 = { alan: 'alan', yuzey: 'yüzey', durus: 'duruş' } as const
/** Görev 1: alan, yüzey ve duruş */
export function Panel1({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as F24Veri
  const l = v.g1 ?? []
  const simdi = yaz1({ alan: b.alan, yuzey: b.yuzey, durus: b.durus })
  return (
    <>
      <Secim ad="Manyetik alan" deger={b.alan} sec={(x) => yap((z) => z.degistir({ alan: x }))} secenekler={ALANLAR.map((id) => ({ id, ad: `${sayi(id, 2)} T` }))} />
      <Secim ad="Çerçeve" deger={b.yuzey} sec={(x) => yap((z) => z.degistir({ yuzey: x }))} secenekler={YUZEYLER.map((id) => ({ id, ad: `${id} cm²`, alt: id === 50 ? '10 × 5 cm' : '10 × 10 cm' }))} />
      <Secim ad="Duruş" deger={b.durus} sec={(x) => yap((z) => (z.durus = x))} secenekler={DURUSLAR.map((id) => ({ id, ad: DURUS_ADI[id], simge: <DurusCizimi derece={id} className="h-8 w-11 shrink-0" /> }))} />
      <Button className="mt-4" disabled={b.hareketli} onClick={() => veriYaz((e) => ekle(e as F24Veri, 'g1', simdi))}>
        <Gauge aria-hidden /> Akıyı ölç
      </Button>
      {l.includes(simdi) && !b.hareketli && <Not>Bu ölçüm tabloda duruyor.</Not>}
      <Karsilastir
        no={1}
        olcumler={l}
        sutun="Akı"
        ad={(k) => {
          const o = oku1(k)
          return `${sayi(o.alan, 2)} T, ${o.yuzey} cm², ${DURUS_ADI[o.durus].toLocaleLowerCase('tr')}`
        }}
        deger={(k) => mWb(aki1(k))}
        karar={karar1}
        adlar={AD1}
        nicelik="Akı"
        kaydet={(d, c) => veriYaz((e) => ({ ...e, k1: { ...(e as F24Veri).k1, [d]: c } }))}
      />
      <Durumlar
        ad="Sınanan etmenler"
        l={[
          ...(['alan', 'yuzey', 'durus'] as const).map((d) => ({ ad: { alan: 'Alan', yuzey: 'Yüzey', durus: 'Duruş' }[d], tamam: !!v.k1?.[d], evet: 'sınandı', hayir: 'sınanmadı' })),
          { ad: DURUS_ADI[90], tamam: l.some((x) => oku1(x).durus === 90), evet: 'ölçüldü', hayir: 'ölçülmedi' },
        ]}
      />
    </>
  )
}

/** Hareketin akısı ve gerilimi, aynı zaman ekseninde */
function HareketGrafigi({ b, eksi }: { b: Benzetim; eksi?: boolean }) {
  const tam = gerilimUcu(b.sarim, b.miknatis)
  const adim = Math.max(1, Math.floor(b.iz.length / 160))
  const iz = b.iz.filter((_, i) => i % adim === 0 || i === b.iz.length - 1)
  const s = b.sonuc
  return (
    <figure className="mt-4">
      <ZamanGrafigi
        baslik="Akı ve gerilimin zamana göre grafiği"
        anlatim={s ? `Son hareket: ${OLAY[s.olay].toLocaleLowerCase('tr')}. Ortalama gerilim ${yonlu(s.gerilim)} V.` : 'Henüz ölçüm yok.'}
        x={{ ad: 'Zaman (s)', enAz: -0.1, enCok: 0.7, isaretler: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map((t) => ({ t, ad: t ? sayi(t, 1) : '0' })) }}
        seriler={[
          { ad: 'Akı', birim: 'mWb', renk: '#1d4ed8', enAz: 0, enCok: 0.3, yaz: (x) => (x ? sayi(x, 2) : '0'), noktalar: iz.map((o) => [o.t, o.aki]) },
          { ad: 'Gerilim', birim: 'V', renk: '#b45309', enAz: eksi ? -tam : 0, enCok: tam, yaz: (x) => (x ? sayi(x, x % 1 ? 1 : 0) : '0'), noktalar: iz.map((o) => [o.t, o.gerilim]) },
        ]}
      />
      <figcaption className="mt-1.5 text-sm text-slate-700"><Kalin>{NOT.ortalama}</Kalin></figcaption>
    </figure>
  )
}
const Yarida = () => (useLab().b.yarida ? <Uyari b={{ baslik: `${NOT.tamamla}.`, metin: '' }} /> : null)

const AKI2 = { gir: '0 → 0,30 mWb', dur: '0,30 mWb, sabit', cik: '0,30 mWb → 0', bobin: '0 → 0,30 mWb' } as const
/** Görev 2: sok, beklet, çıkar; sonra bobini götür */
export function Panel2({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const l = (veri as F24Veri).g2 ?? []
  const mesgul = b.hareketli && !b.yarida
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Hareket">
        <Button disabled={mesgul} onClick={() => yap((x) => x.sok())}><LogIn aria-hidden /> Sok</Button>
        <Button variant="outline" disabled={!b.icerde} onClick={() => yap((x) => x.beklet())}><Hand aria-hidden /> Beklet</Button>
        <Button variant="outline" disabled={!b.icerde} onClick={() => yap((x) => x.cikar())}><LogOut aria-hidden /> Çıkar</Button>
        <Button variant="outline" disabled={mesgul} onClick={() => yap((x) => x.sok('bobin'))}><Magnet aria-hidden /> Bobini mıknatısa götür</Button>
      </div>
      <Not>“Beklet” ve “Çıkar”, mıknatıs içerideyken çalışır. Mıknatısı sahnede sürükleyebilirsin; hareket sonra 0,1{'\u00A0'}s'de baştan ölçülür.</Not>
      <Yarida />
      <Olcumler
        kart={false}
        baslik="Görev 2 ölçümleri"
        basliklar={['Hareket (600 sarım, 0,1 s)', 'Akı', 'Ortalama gerilim']}
        satirlar={OLAYLAR.map((o) => {
          const v = o === 'dur' ? 0 : ortalamaGerilim(600, (o === 'cik' ? -1 : 1) * MIKNATIS.guclu, 0.1)
          return {
            id: OLAY[o],
            ad: OLAY[o],
            hucreler: l.includes(o) ? [bitisik(AKI2[o]), <>{bitisik(`${yonlu(v)} V`)}{v < 0 && <span className="block text-sm font-normal">{NOT.tersYon}</span>}</>] : [<Bos />, <Bos />],
          }
        })}
      />
      <HareketGrafigi b={b} eksi />
    </>
  )
}

const AD3 = { miknatis: 'mıknatıs', sure: 'süre', sarim: 'sarım sayısı' } as const
/** Görev 3: mıknatıs, süre ve sarım sayısı */
export function Panel3({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as F24Veri
  const l = olcumler3(v)
  const tahmin = TAHMIN_CIFTI.filter((x) => l.includes(x)).length
  return (
    <>
      <Secim ad="Mıknatıs" deger={b.miknatis} sec={(x) => yap((z) => z.degistir({ miknatis: x }))} secenekler={(['guclu', 'zayif'] as const).map((id) => ({ id, ad: MIKNATIS_ADI[id], alt: `akısı ${sayi(MIKNATIS[id], 2)} mWb` }))} />
      <Secim ad="Sokma süresi" deger={b.sure} sec={(x) => yap((z) => (z.sure = x))} secenekler={SURELER.map((id) => ({ id, ad: `${sayi(id, 1)} s` }))} />
      <Secim ad="Bobin" deger={b.sarim} sec={(x) => yap((z) => z.degistir({ sarim: x }))} secenekler={([300, 600] as const).map((id) => ({ id, ad: `${id} sarım` }))} />
      <Button className="mt-4" disabled={b.hareketli && !b.yarida} onClick={() => yap((x) => x.sok())}><LogIn aria-hidden /> Sok</Button>
      <Yarida />
      <HareketGrafigi b={b} />
      <Karsilastir
        no={3}
        olcumler={l}
        sutun="Ortalama gerilim"
        ad={(k) => {
          const o = oku3(k)
          return `${o.sarim} sarım, ${MIKNATIS_ADI[o.miknatis].toLocaleLowerCase('tr')}, ${sayi(o.sure, 1)} s`
        }}
        deger={(k) => bitisik(`${sayi(gerilim3(k), 2)} V`)}
        karar={karar3}
        adlar={AD3}
        nicelik="Ortalama gerilim"
        kaydet={(d, c) => veriYaz((e) => ({ ...e, k3: { ...(e as F24Veri).k3, [d]: c } }))}
        tahminMetni="**1. tahminindeki iki durum.** Güçlü ve yavaş mıknatıs 0,18 V, zayıf ve hızlı mıknatıs 0,30 V verdi."
      />
      <Durumlar
        ad="Sınanan etmenler"
        l={[
          ...(['miknatis', 'sure', 'sarim'] as const).map((d) => ({ ad: { miknatis: 'Mıknatıs', sure: 'Süre', sarim: 'Sarım sayısı' }[d], tamam: !!v.k3?.[d], evet: 'sınandı', hayir: 'sınanmadı' })),
          { ad: '1. tahminindeki iki durum', tamam: tahmin === 2, evet: 'ölçüldü', hayir: `${tahmin} / 2 ölçüldü` },
        ]}
      />
    </>
  )
}

const EGRI = Array.from({ length: 361 }, (_, i) => i)
/** Dönen çerçevenin akısı ve gerilimi. Yavaş çekimde çizgi çerçeveyle ilerler; gerçek hızda bir saniyelik bölüm durağan çizilir. */
function DonusGrafigi({ b, tamTur }: { b: Benzetim; tamTur: boolean }) {
  const gercek = b.donus === 'gercek'
  const son = gercek ? 360 : b.donus === 'dur' ? (tamTur ? 360 : -1) : b.aci
  const tur = gercek ? b.hiz : 1
  const n = EGRI.filter((d) => d <= son && d % 2 === 0).map((d) => ({ t: d / 360, ...donen(d * tur, b.cerceveSarim, b.hiz) }))
  if (son > 0 && son < 360) n.push({ t: son / 360, ...donen(son, b.cerceveSarim, b.hiz) })
  const enBuyuk = sayi(tepe(b.cerceveSarim, b.hiz), 2)
  return (
    <figure className="mt-4">
      <ZamanGrafigi
        baslik="Dönen çerçevede akı ve gerilim"
        anlatim={n.length ? `Akı 1,00 ile −1,00 mWb arasında, gerilim ${enBuyuk} ile −${enBuyuk} V arasında değişir. Akı sıfırdan geçerken gerilimin büyüklüğü en fazladır.` : 'Çerçeve dönünce çizilir.'}
        x={gercek
          ? { ad: 'Zaman (s)', enAz: 0, enCok: 1, isaretler: [0, 0.25, 0.5, 0.75, 1].map((t) => ({ t, ad: t % 1 ? sayi(t, t === 0.5 ? 1 : 2) : String(t) })) }
          : { ad: 'Tur', enAz: 0, enCok: 1, isaretler: [['0', 0], ['¼', 0.25], ['½', 0.5], ['¾', 0.75], ['1', 1]].map(([ad, t]) => ({ ad: ad as string, t: t as number })) }}
        seriler={[
          { ad: 'Akı', birim: 'mWb', renk: '#1d4ed8', enAz: -1, enCok: 1, yaz: (x) => sayi(x, 0), noktalar: n.map((o) => [o.t, o.aki]) },
          { ad: 'Gerilim', birim: 'V', renk: '#b45309', enAz: -4, enCok: 4, yaz: (x) => sayi(x, 0), noktalar: n.map((o) => [o.t, o.gerilim]) },
        ]}
      />
    </figure>
  )
}

function LedCubuklari({ b }: { b: Benzetim }) {
  return (
    <div className="mt-4">
      <p className="mb-1.5 font-semibold">LED'lerin parlaklığı</p>
      <ul className="space-y-1.5">
        {([['A', 'kırmızı', b.ledler.a, 'bg-red-600'], ['B', 'yeşil', b.ledler.b, 'bg-emerald-600']] as const).map(([ad, renk, x, cls]) => (
          <li key={ad} className="grid grid-cols-[6rem_1fr_4.5rem] items-center gap-3">
            <span><strong>{ad}</strong> ({renk})</span>
            <span className="h-4 overflow-hidden rounded-full border border-slate-400 bg-white" aria-hidden><span className={cn('block h-full', cls)} style={{ width: `${x * 100}%` }} /></span>
            <span className="text-sm">{x > 0 ? 'yanıyor' : 'sönük'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Görev 4: hipotezden sonra yavaş bir tur, ardından hız ve sarım */
export function Panel4({ veri, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as F24Veri
  if (!secimler.g4) return null
  const okunan = v.g4 ?? []
  const acik = KONUMLAR.every((k) => okunan.includes(k))
  const hizlar = [...(v.hizlar ?? [])].map(hizOku).sort((x, y) => x.sarim - y.sarim || x.hiz - y.hiz)
  const d = hizDurumu(v)
  const E = tepe(b.cerceveSarim, b.hiz)
  const olculdu = b.donus === 'gercek' && b.gercekSure >= 1
  return (
    <>
      <p className="mt-4">{GOREVLER.g4.metin2}</p>
      <Secim
        ad="Yavaş çekimde şu konuma çevir"
        deger={b.donus === 'bekle' ? (b.aci as 0) : null}
        sec={(x) => yap((z) => z.konumaGit(x))}
        secenekler={KONUMLAR.map((id) => ({ id, ad: KONUM[id].ad, kapali: b.donus === 'yavas' }))}
      />
      <Button variant="outline" className="mt-3" disabled={b.donus === 'yavas'} onClick={() => yap((z) => z.dondur('yavas'))}><RotateCw aria-hidden /> Bir turu durmadan izle</Button>
      <Not>{NOT.yavas}</Not>
      <DonusGrafigi b={b} tamTur={acik} />
      <Olcumler
        dar
        baslik="Görev 4, bir tur"
        basliklar={['Konum', 'Çerçeve', 'Akı', 'Gerilim']}
        satirlar={KONUMLAR.map((k) => {
          const [x, o] = [donen(k, 200, 1), KONUM[k]]
          const a = Math.abs(x.aki) < 1e-9 ? '0' : `${sayi(x.aki, 2)} mWb`
          return {
            id: o.ad,
            ad: o.ad,
            hucreler: okunan.includes(k)
              ? [o.cerceve, <>{bitisik(a)} {o.aki}{x.aki < -0.5 && <span className="block text-sm font-normal">{NOT.oburYuz}</span>}</>, bitisik(`${yonlu(x.gerilim)} V`)]
              : [o.cerceve, <Bos />, <Bos />],
          }
        })}
      />
      <Secim ad="Dönme hızı" deger={b.hiz} sec={(x) => yap((z) => z.hizSec(x))} secenekler={HIZLAR.map((id) => ({ id, ad: `Saniyede ${id} tur`, kapali: !acik }))} />
      <Secim ad="Çerçevenin sarım sayısı" deger={b.cerceveSarim} sec={(x) => yap((z) => {
        const donuyordu = z.donus === 'gercek'
        z.degistir({ cerceveSarim: x })
        if (donuyordu) z.dondur('gercek')
      })} secenekler={([100, 200] as const).map((id) => ({ id, ad: `${id} sarım`, kapali: !acik }))} />
      {!acik && <Not>Düğmeler, dört konumu da okuyunca açılır.</Not>}
      {acik && (
        <>
          <Button className="mt-4" variant={b.donus === 'gercek' ? 'outline' : 'default'} onClick={() => yap((z) => (z.donus === 'gercek' ? z.dur() : z.dondur('gercek')))}>
            {b.donus === 'gercek' ? <><Square aria-hidden /> Durdur</> : <><Play aria-hidden /> Gerçek hızda çevir</>}
          </Button>
          <LedCubuklari b={b} />
          <div aria-live="polite">{olculdu && ledDurumu(E) === 'yanmaz' && <Uyari b={ledYanmadi(sayi(E, 2))} />}</div>
          {d.led && <Bilgi>{NOT.ledYandi}</Bilgi>}
          <Olcumler
            kart={false}
            baslik="Görev 4, en büyük gerilimler"
            basliklar={['Sarım', 'Hız', 'En büyük gerilim', 'LED']}
            satirlar={hizlar.map((x) => ({ id: `${x.sarim} sarım, saniyede ${x.hiz} tur`, ad: x.sarim, hucreler: [`Saniyede ${x.hiz} tur`, bitisik(`${sayi(x.tepe, 2)} V`), LED_ADI[ledDurumu(x.tepe)]], vurgu: x.tepe > 2 }))}
          />
          <Durumlar
            ad="Sınanan etmenler"
            l={[
              { ad: 'Dönme hızı', tamam: d.hiz, evet: 'karşılaştırıldı', hayir: 'karşılaştırılmadı' },
              { ad: 'Sarım sayısı', tamam: d.sarim, evet: 'karşılaştırıldı', hayir: 'karşılaştırılmadı' },
              { ad: "LED'in yandığı durum", tamam: d.led, evet: 'bulundu', hayir: 'bulunmadı' },
            ]}
          />
        </>
      )}
    </>
  )
}

const BASLIK5 = ['İkinci bobin', 'Birinci gerilim', 'İkinci gerilim', 'İkinci akım', 'Birinci akım', 'Birinci güç', 'İkinci güç']
/** Dar ekranda bobin başına bir kart: iki bobin yan yana, aynı satırda karşılaştırılır */
const Kart5 = ({ hucreler: [v1, v2, i2, i1, p1, p2] }: { hucreler: ReactNode[] }) => (
  <table className="mt-1 w-full text-[0.95rem] tabular-nums">
    <thead className="text-sm text-slate-700">
      <tr><td /><th scope="col" className="py-0.5 text-right font-normal">Birinci bobin</th><th scope="col" className="py-0.5 text-right font-normal">İkinci bobin</th></tr>
    </thead>
    <tbody>
      {([['Gerilim', v1, v2], ['Akım', i1, i2], ['Güç', p1, p2]] as const).map(([ad, x, y]) => (
        <tr key={ad}><th scope="row" className="py-0.5 text-left font-normal text-slate-700">{ad}</th><td className="py-0.5 text-right font-semibold">{x}</td><td className="py-0.5 text-right font-semibold">{y}</td></tr>
      ))}
    </tbody>
  </table>
)
/** Görev 5: ikinci bobin, alternatif ve doğru akım */
export function Panel5({ veri, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const l = (veri as F24Veri).g5 ?? []
  const dogru = l.filter((x) => x.startsWith('dc'))
  const satir = (k: string, ad: ReactNode, id: string) => {
    const d = g5Oku(k)
    return { id, ad, hucreler: l.includes(k) ? [voltYaz(d.volt1), voltYaz(d.volt2), amperYaz(d.amper2), amperYaz(d.amper1), gucYaz(d.guc1), gucYaz(d.guc2)].map(bitisik) : Array.from({ length: 6 }, () => <Bos />) }
  }
  return (
    <>
      <Secim ad="İkinci bobin" deger={b.sarim2} sec={(x) => yap((z) => z.degistir({ sarim2: x }))} secenekler={SARIMLAR2.map((id) => ({ id, ad: `${id} sarım` }))} />
      <Secim ad="Kaynak" deger={b.kaynak} sec={(x) => yap((z) => z.guc({ kaynak: x }))} secenekler={[{ id: 'ac', ad: 'Alternatif akım', alt: '6 V' }, { id: 'dc', ad: 'Doğru akım', alt: '0,50 A, sabit' }]} />
      <Button className="mt-4" variant={b.acik ? 'outline' : 'default'} onClick={() => yap((z) => z.guc({ acik: !z.acik }))}><Power aria-hidden /> {b.acik ? 'Kaynağı kapat' : 'Kaynağı aç'}</Button>
      {!b.acik && <Uyari b={{ baslik: `${NOT.kaynak}.`, metin: '' }} />}
      {dogru.length > 0 && <Bilgi>{NOT.kipirti}</Bilgi>}
      <p className="mt-4 font-semibold">{NOT.satir}</p>
      <Olcumler
        dar
        KartIci={Kart5}
        baslik="Görev 5 ölçümleri"
        basliklar={BASLIK5}
        satirlar={[
          ...SARIMLAR2.map((n) => satir(`ac/${n}`, `${n} sarım`, `${n} sarım`)),
          ...(dogru.length ? dogru : ['dc/600']).map((k) => {
            const ad = dogru.length ? `${g5Oku(k).sarim} sarım, doğru akım` : 'Doğru akım'
            return satir(k, ad, ad)
          }),
        ]}
      />
      {secimler.g5 === 'tasir' && <Bilgi>{NOT.guc}</Bilgi>}
    </>
  )
}
