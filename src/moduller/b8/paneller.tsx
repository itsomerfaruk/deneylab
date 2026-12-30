import { useState, type ReactNode } from 'react'
import { Camera, CloudDrizzle, CloudRain, FastForward, Footprints, Play } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { KutulaAyirma } from '@/bilesenler/KutulaAyirma'
import { OkKurma, type OkDugumu } from '@/bilesenler/OkKurma'
import { SayiKutusu } from '@/bilesenler/SayiKutusu'
import { Button } from '@/bilesenler/ui/button'
import { okVar, type Ok } from '@/kutuphane/ok'
import type { Bildirim, SahneProps } from '@/sablon/tipler'
import { geyikYaz, kJ, sayi, yaklasik, yuzde } from './bicim'
import { BASAMAKLAR, G1_YILLAR, G3_YILLAR, G4_SAYILAR, ORANLAR, birikim, deneme, enerji, yillar, type G4Sayi } from './fizik'
import { BIRIKIM_KARTI, GOREVLER, ILISKILER, KAPASITE, KAYITLAR, YANLIS_ISARET, YUZDE_KARTI } from './icerik'
import { ikili } from './iliski'
import { useLab } from './lab'
import { AYRISTIRICI, DENEMELER, HAZIR1, HESAPLAR, KAYIT_SAYISI, OKLAR1, OKLAR5, denemeAdi, ekle, olculduMu, tamAg, type B8Veri } from './veri'

const Durum = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>
const Dugmeler = ({ children }: { children: ReactNode }) => <div className="mt-4 flex flex-wrap gap-2">{children}</div>
const Kutu = ({ children }: { children: string }) => <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{children}</Kalin></p>
const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Yillar({ secenekler, kapali }: { secenekler: number[]; kapali?: boolean }) {
  const { b, yap } = useLab()
  return (
    <>
      {secenekler.map((n) => (
        <Button key={n} disabled={kapali || b.mesgul || b.yil >= b.enCok} onClick={() => yap((x) => x.yilIlerlet(n, azHareket()))}>
          {n > 10 ? <FastForward aria-hidden /> : <Play aria-hidden />} {n} yıl ilerlet
        </Button>
      ))}
    </>
  )
}
const Ilerleyis = ({ children }: { children?: ReactNode }) => {
  const { b } = useLab()
  return <Durum>{b.mesgul ? `${Math.floor(b.yil)}. yıl` : children}</Durum>
}

const ORMAN_KARTLARI = [['Işık', 0], ['Kızılgeyik', 1], ['Toprağın mineralleri', 0], ['Mantar ve bakteriler', 1], ['Su', 0], ['Meşe', 1], ['Sıcaklık', 0], ['Kurt', 1], ['Karbondioksit', 0], ['Otlar', 1]].map(([ad, c]) => ({ id: ad as string, ad: ad as string, kutu: c ? 'Canlı' : 'Cansız' }))
const [YESIL, KAHVE, MAVI] = ['#15803d', '#9a3412', '#0369a1']
const DUGUM1: OkDugumu[] = [
  { id: 'isik', ad: 'Işık', x: 12, y: 9, renk: MAVI }, { id: 'su', ad: 'Su', x: 37, y: 9, renk: MAVI }, { id: 'co2', ad: 'Karbondioksit', x: 63, y: 9, renk: MAVI }, { id: 'mineral', ad: 'Toprağın mineralleri', x: 87, y: 9, renk: MAVI },
  { id: 'bitki', ad: 'Bitkiler: meşe ve otlar', x: 42, y: 41, renk: YESIL }, { id: 'mantar', ad: 'Mantar ve bakteriler', x: 85, y: 46, renk: YESIL },
  { id: 'geyik', ad: 'Kızılgeyik', x: 42, y: 69, renk: KAHVE }, { id: 'kurt', ad: 'Kurt', x: 73, y: 91, renk: KAHVE }, { id: 'sicaklik', ad: 'Sıcaklık', x: 12, y: 91, renk: MAVI },
]
/** Gerçekte de olan, ama bu çizimde kurulmayan etkiler */
const BASKA: Ok[] = [['su', 'geyik'], ['su', 'kurt'], ['su', 'mantar'], ['su', 'mineral'], ['bitki', 'mantar'], ['geyik', 'mantar'], ['kurt', 'mantar'], ['mineral', 'mantar'], ['geyik', 'bitki'], ['kurt', 'geyik'], ['isik', 'sicaklik'], ['bitki', 'co2'], ['mantar', 'co2'], ['geyik', 'co2'], ['kurt', 'co2']]
const denetle1 = (o: Ok): Bildirim | null =>
  okVar(OKLAR1, o) ? null
    : okVar(BASKA, o) ? { baslik: 'Bu etki de vardır.', metin: 'Bu çizimde yalnızca bitkilerin neye gerek duyduğunu, kimin kime besin olduğunu ve minerallerin nereden geldiğini gösteriyoruz.' }
      : okVar(OKLAR1, [o[1], o[0]]) ? { baslik: 'Okun yönüne bak.', metin: 'Ok, etkileyenden çıkar; etkilenene varır.' }
        : { baslik: 'Aradaki bağı düşün.', metin: 'Biri ötekini doğrudan mı etkiliyor, yoksa arada başka bir bileşen mi var?' }

/** Görev 1: canlı ve cansız bileşenler, oklar, az yağış */
export function Panel1({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B8Veri
  const yaz = (f: (e: B8Veri) => B8Veri) => veriYaz((e) => f(e as B8Veri))
  const okTamam = tamAg(v.ok, OKLAR1)
  const az = b.yagis === 'az'
  return (
    <>
      <KutulaAyirma geriDoner baslik="On bileşen" kartlar={ORMAN_KARTLARI} kutular={['Canlı', 'Cansız']} yanlis={{ baslik: 'Kutudan çıkan kartlara bak.', metin: 'Beslenir, büyür ve çoğalır mı?' }} tamam={!!v.ayir} bitti={() => yaz((e) => ({ ...e, ayir: true }))} />
      {v.ayir && (
        <>
          <OkKurma baslik="Hangisi hangisini doğrudan etkiliyor?" oran="aspect-[1/1]" dugumler={DUGUM1} hazir={HAZIR1} oklar={v.ok ?? []} ekle={(o) => yaz((e) => ({ ...e, ok: [...(e.ok ?? []), o] }))} denetle={denetle1} tamam={okTamam} />
          <p className="text-sm text-slate-700">Sıcaklık bütün canlıları etkiler; onun okları örnek olarak çizildi. {okTamam ? '' : `Kalan ok: ${OKLAR1.length - (v.ok?.length ?? 0)}`}</p>
        </>
      )}
      {okTamam && (
        <>
          <p className="mt-4"><Kalin>{GOREVLER.g1.metin2}</Kalin></p>
          <Dugmeler>
            <Button variant={az ? 'outline' : 'default'} disabled={b.mesgul} onClick={() => yap((x) => x.yagisSec(az ? 'olagan' : 'az'))}>{az ? <CloudRain aria-hidden /> : <CloudDrizzle aria-hidden />} {az ? 'Yağışı olağana döndür' : "Yağışı %60'a indir"}</Button>
            <Yillar secenekler={[1, 5, 10]} />
          </Dugmeler>
          <Ilerleyis>{b.yil >= 10 && !az ? 'Yağış olağanken üç çizgi de düz gitti.' : ''}</Ilerleyis>
          <Olcumler
            kart={false}
            baslik="Az yağışta orman"
            basliklar={['Yıl', 'Bitki miktarı', 'Kızılgeyik', 'Kurt']}
            satirlar={G1_YILLAR.map((y): Satir => {
              const o = yillar(y, 'az')[y]
              return { id: `${y}. yıl`, ad: `${y}. yıl`, hucreler: v.g1?.includes(y) ? [yuzde(o.b), geyikYaz(o.g), sayi(o.w)] : [0, 1, 2].map((i) => <Bos key={i} />) }
            })}
          />
        </>
      )}
    </>
  )
}

const SIRA = [4, 0, 5, 2, 3, 1]
/** Görev 2: altı ilişkinin işaretleri ve adları */
export function Panel2({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B8Veri
  const yaz = (f: (e: B8Veri) => B8Veri) => veriYaz((e) => f(e as B8Veri))
  const i = b.iliski
  return (
    <>
      <Secim ad="İzlenen ilişki" deger={i} sec={(k) => yap((x) => (x.iliski = k))} secenekler={SIRA.map((k) => ({ id: k, ad: ILISKILER[k].canlilar, alt: v.ad?.includes(k) ? '✓ tamam' : v.isaret?.includes(k) ? 'adını seç' : undefined }))} />
      <Karar key={i} i={i} v={v} yaz={yaz} />
      <Olcumler
        dar
        sikisik
        baslik="Altı ilişki"
        basliklar={['Canlılar', 'Ne oluyor?', 'Birinci', 'İkinci', 'İlişkinin adı']}
        satirlar={ILISKILER.map((x, k): Satir => {
          const [p, a] = [v.isaret?.includes(k), v.ad?.includes(k)]
          return { id: x.canlilar, ad: x.canlilar, hucreler: [p ? x.olay : <Bos key="o" />, p ? <strong key="1">{x.bir}</strong> : <Bos key="a" />, p ? <strong key="2">{x.iki}</strong> : <Bos key="b" />, a ? x.ad : <Bos key="c" />] }
        })}
      />
    </>
  )
}
const ISARET = [['+', 'yarar'], ['−', 'zarar'], ['0', 'etkilenmiyor']] as const
function Karar({ i, v, yaz }: { i: number; v: B8Veri; yaz: (f: (e: B8Veri) => B8Veri) => void }) {
  const x = ILISKILER[i]
  const adlar = ikili(i)
  const [secim, setSecim] = useState<(string | null)[]>([null, null])
  const [hata, setHata] = useState<'isaret' | 'ad' | null>(null)
  const isaret = !!v.isaret?.includes(i)
  if (v.ad?.includes(i)) return <Durum>{x.ad}: {adlar[0]} {x.bir}, {adlar[1]} {x.iki}</Durum>
  return (
    <>
      {!isaret && (
        <>
          {adlar.map((ad, k) => <Secim key={ad} ad={ad} deger={secim[k]} sec={(id) => { setHata(null); setSecim((s) => s.map((y, j) => (j === k ? id : y))) }} secenekler={ISARET.map(([id, a]) => ({ id: id as string, ad: `${id} ${a}` }))} />)}
          <Dugmeler>
            <Button disabled={secim.includes(null)} onClick={() => (secim[0] === x.bir && secim[1] === x.iki ? yaz((e) => ekle(e, 'isaret', i)) : setHata('isaret'))}>İşaretleri denetle</Button>
          </Dugmeler>
        </>
      )}
      {isaret && <Secim ad="İlişkinin adı" deger={null} sec={(ad) => (ad === x.ad ? yaz((e) => ekle(e, 'ad', i)) : setHata('ad'))} secenekler={[...ILISKILER].sort((a, b) => a.ad.localeCompare(b.ad, 'tr')).map((y) => ({ id: y.ad, ad: y.ad }))} />}
      <div aria-live="polite">
        {hata === 'isaret' && <Uyari b={YANLIS_ISARET} />}
        {hata === 'ad' && <Uyari b={{ baslik: 'İşaretlere yeniden bak.', metin: `Bu ilişkide işaretler ${x.bir} ve ${x.iki}. Canlılar aynı türden mi, biri ötekini öldürüyor mu?` }} />}
      </div>
    </>
  )
}

/** Görev 3: kurtlar gidince */
export function Panel3({ veri, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B8Veri
  if (!secimler.g3) return null
  return (
    <>
      <p className="mt-4"><Kalin>{GOREVLER.g3.metin2}</Kalin></p>
      <Dugmeler>
        <Button disabled={!b.kurt || b.mesgul} onClick={() => yap((x) => x.kurtlariCikar())}><Footprints aria-hidden /> Kurtları çıkar</Button>
        <Yillar secenekler={[1, 5, 10]} />
      </Dugmeler>
      <Ilerleyis>{b.kurt && b.yil >= 5 ? 'Kurtlar ormandayken üç çizgi de düz gidiyor.' : ''}</Ilerleyis>
      <Olcumler
        dar
        sikisik
        baslik="Kurtlu ve kurtsuz orman"
        basliklar={['Yıl', 'Kurtlu orman: geyik', 'Kurtlu orman: bitki', 'Kurtsuz orman: geyik', 'Kurtsuz orman: bitki']}
        satirlar={G3_YILLAR.map((y): Satir => {
          const [k, s] = [yillar(y, 'olagan')[y], KURTSUZ[y]]
          return { id: `${y}. yıl`, ad: `${y}. yıl`, hucreler: v.g3?.includes(y) ? [geyikYaz(k.g), yuzde(k.b), <strong key="g">{geyikYaz(s.g)}{y === EN_YUKSEK && ' (en yüksek)'}</strong>, yuzde(s.b)] : [0, 1, 2, 3].map((i) => <Bos key={i} />) }
        })}
      />
    </>
  )
}
const KURTSUZ = yillar(40, 'olagan', { b: 70, g: 1000, w: 0 })
export const EN_YUKSEK = KURTSUZ.reduce((e, o, i) => (o.g > KURTSUZ[e].g ? i : e), 0)

/** Görev 4: üç başlangıç sayısı, iki yağış */
export function Panel4({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B8Veri
  return (
    <>
      <Secim ad="Yağış" deger={b.yagis} sec={(y) => yap((x) => x.yagisSec(y))} secenekler={[{ id: 'olagan' as const, ad: 'Olağan', kapali: b.mesgul }, { id: 'az' as const, ad: "Olağanın %60'ı", kapali: b.mesgul }]} />
      <Secim ad="Başlangıçtaki geyik sayısı" deger={b.bas} sec={(g) => yap((x) => x.basla(g))} secenekler={G4_SAYILAR.map((g) => ({ id: g as G4Sayi, ad: String(g), alt: v.g4?.includes(denemeAdi(g, b.yagis)) ? '✓ izlendi' : undefined, kapali: b.mesgul }))} />
      <Dugmeler><Yillar secenekler={[1, 5, 10, 100]} kapali={!b.bas} /></Dugmeler>
      <Ilerleyis>{!b.bas ? 'Önce geyik sayısını seç.' : b.yil >= 100 && !olculduMu('g4', v) ? 'Şimdi başka bir sayıyla veya yağışla dene.' : ''}</Ilerleyis>
      <Olcumler
        kart={false}
        baslik="Kurtsuz ormanda 100 yıl"
        basliklar={['Yağış', 'Başlangıçtaki geyik', 'En yüksek sayı', '100. yıldaki sayı']}
        satirlar={DENEMELER.map(([g, y]): Satir => {
          const d = v.g4?.includes(denemeAdi(g, y)) ? deneme(g, y) : null
          return { id: denemeAdi(g, y), ad: y === 'az' ? "Olağanın %60'ı" : 'Olağan', hucreler: [g, d ? geyikYaz(d.enCok) : <Bos key="a" />, d ? <strong key="s">{yaklasik(d.son)}</strong> : <Bos key="b" />] }
        })}
      />
      {olculduMu('g4', v) && <Kutu>{KAPASITE}</Kutu>}
    </>
  )
}

const DUGUM5: OkDugumu[] = [
  { id: 'kurt', ad: 'Kurt', x: 55, y: 9, renk: KAHVE }, { id: 'tilki', ad: 'Kızıl tilki', x: 15, y: 32, renk: KAHVE },
  { id: 'tavsan', ad: 'Tavşan', x: 30, y: 58, renk: KAHVE }, { id: 'geyik', ad: 'Kızılgeyik', x: 58, y: 50, renk: KAHVE }, { id: 'domuz', ad: 'Yaban domuzu', x: 84, y: 36, renk: KAHVE },
  { id: 'bitki', ad: 'Meşe ve otlar', x: 38, y: 91, renk: YESIL }, { id: 'mantar', ad: 'Mantar ve bakteriler', x: 85, y: 80, renk: '#6d28d9' },
]
const denetle5 = (o: Ok): Bildirim | null =>
  okVar(OKLAR5, o) ? null
    : o.includes('mantar') ? { baslik: 'Ayrıştırıcıların oklarını sona bırak.', metin: 'Bütün ölü kalıntılardan beslenirler. Önce kimin kimi yediğini kur; onların okları sonra eklenecek.' }
      : okVar(OKLAR5, [o[1], o[0]]) ? { baslik: 'Okun yönüne bak.', metin: 'Okun ucu, enerjinin geçtiği canlıyı göstersin.' }
        : { baslik: 'Kayda yeniden bak.', metin: 'Bu iki canlıdan biri ötekini yiyor mu?' }

/** Görev 5: fotokapan, besin ağı, piramit, iki kart */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B8Veri
  const yaz = (f: (e: B8Veri) => B8Veri) => veriYaz((e) => f(e as B8Veri))
  const [hata, setHata] = useState(false)
  const kayitlar = (v.kayit?.length ?? 0) >= KAYIT_SAYISI
  const ag = tamAg(v.ag, OKLAR5)
  const sira = HESAPLAR.find((h) => !v.piramit?.includes(h.id))
  return (
    <>
      <Secim ad="Fotokapan kayıtları" deger={b.kayit} sec={(k) => yap((x) => (x.kayit = k))} secenekler={KAYITLAR.map((k, i) => ({ id: i, ad: `${i + 1}. kayıt`, simge: <Camera className="size-4" aria-hidden />, alt: v.kayit?.includes(i) ? k.canli : 'kapalı' }))} />
      <Olcumler
        dar
        sikisik
        baslik="Kim ne yiyor?"
        basliklar={['Canlı', 'Kayıtta ne yiyor?', 'Beslenme biçimi']}
        satirlar={KAYITLAR.map((k, i): Satir => ({ id: k.canli, ad: v.kayit?.includes(i) ? k.canli : `${i + 1}. kayıt`, hucreler: v.kayit?.includes(i) ? [k.besin, k.bicim] : [<Bos key="a" />, <Bos key="b" />] }))}
      />
      {kayitlar && (
        <>
          <OkKurma baslik="Besin ağı" oran="aspect-[1/1]" dugumler={DUGUM5} hazir={ag ? AYRISTIRICI : []} oklar={v.ag ?? []} ekle={(o) => yaz((e) => ({ ...e, ag: [...(e.ag ?? []), o] }))} denetle={denetle5} tamam={ag} />
          <p className="text-sm text-slate-700">{ag ? 'Mantar ve bakteriler hepsinin ölü kalıntılarından beslenir; bu oklar gri çizildi.' : `Kalan ok: ${OKLAR5.length - (v.ag?.length ?? 0)}`}</p>
        </>
      )}
      {ag && (
        <>
          <p className="mt-4"><Kalin>{GOREVLER.g5.metin2}</Kalin></p>
          <Olcumler
            kart={false}
            sikisik
            baslik="Basamaklarda depolanan enerji"
            basliklar={['Basamak', '%5 aktarılırsa', '%10 aktarılırsa', '%20 aktarılırsa']}
            satirlar={BASAMAKLAR.map((ad, i): Satir => ({ id: ad, ad, hucreler: [...ORANLAR].sort((a, c) => a - c).map((o) => (!i || v.piramit?.includes(`${o}/${i}`) ? <span key={o} className="whitespace-nowrap">{kJ(enerji(i, o))}</span> : <Bos key={o} />)) }))}
          />
          {sira && (
            <div className="mt-3 rounded-lg border-2 border-primary/40 px-4 py-3">
              <p>%{sira.oran} aktarım. Bir alttaki basamak, {['bitki', 'kızılgeyik'][sira.basamak - 1]}: <strong>{kJ(enerji(sira.basamak - 1, sira.oran))}</strong></p>
              <SayiKutusu key={sira.id} ad={`${BASAMAKLAR[sira.basamak]} basamağındaki enerji`} birim="kJ" degisti={() => setHata(false)} denetle={(x) => { const iyi = Math.abs(x - sira.deger) < 0.001; setHata(!iyi); if (iyi) yaz((e) => ekle(e, 'piramit', sira.id)) }} />
              <div aria-live="polite">{hata && <Uyari b={{ baslik: 'Yeniden hesapla.', metin: `${kJ(enerji(sira.basamak - 1, sira.oran))} × ${sira.oran} ÷ 100` }} />}</div>
            </div>
          )}
          {!sira && (
            <>
              <Dugmeler>
                {([['yuzde', 'Yüzde kartını aç'], ['birikim', 'Biyolojik birikim kartını aç']] as const).map(([k, ad]) => <Button key={k} disabled={v.kart?.includes(k)} onClick={() => yaz((e) => ekle(e, 'kart', k))}>{ad}</Button>)}
              </Dugmeler>
              {v.kart?.includes('yuzde') && <Kutu>{YUZDE_KARTI}</Kutu>}
              {v.kart?.includes('birikim') && (
                <>
                  <Kutu>{BIRIKIM_KARTI}</Kutu>
                  <Olcumler kart={false} sikisik baslik="Enerji ve atılamayan madde" basliklar={['Basamak', 'Enerji (%10 aktarım)', 'Atılamayan maddenin yoğunluğu']} satirlar={['Bitki', 'Kızılgeyik', 'Kurt'].map((ad, i): Satir => ({ id: `birikim ${ad}`, ad, hucreler: [kJ(enerji(i, 10)), `${birikim(i)} birim`] }))} />
                </>
              )}
            </>
          )}
        </>
      )}
    </>
  )
}
