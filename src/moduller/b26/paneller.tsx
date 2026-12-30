import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { Clock3, Copy, Pill, PillBottle, Play } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { Grafik } from '@/bilesenler/Grafik'
import { SayiKutusu } from '@/bilesenler/SayiKutusu'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import { birim, oranYaz, sayi } from './bicim'
import { BAKTERILER, DIRENCLI_BAKTERI, DIRENCLI_KOLONI, GUNDE_NESIL, GUNLER, KOLONI, KOPYA, NESILLER, SINIR, VIRUS, enDusuk, nesiller, oran, say, type Topluluk } from './fizik'
import { GOREVLER, NOT } from './icerik'
import { useLab } from './lab'
import { kapAdi } from './Sema'
import { ekle, olculduMu, type B26Veri } from './veri'

const Durum = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>
const Dugmeler = ({ children }: { children: ReactNode }) => <div className="mt-4 flex flex-wrap gap-2">{children}</div>
const Kutu = ({ children }: { children: string }) => <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{children}</Kalin></p>
const bosluk = (n: number) => Array.from({ length: n }, (_, i) => <Bos key={i} />)
const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Görev 1: beş bakteri, önce ve sonra */
export function Panel1({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B26Veri
  const hepsi = BAKTERILER.every((x) => v.once?.includes(x))
  return (
    <>
      <Secim ad={b.verildi ? 'Sağ kalan bakterinin DNA\'sı' : 'DNA\'sına bakılan bakteri'} deger={b.secili} sec={(x) => yap((y) => (y.secili = x))} secenekler={BAKTERILER.map((x) => ({ id: x as string, ad: x, kapali: b.verildi && (b.mesgul || x !== DIRENCLI_BAKTERI) }))} />
      <Dugmeler>
        <Button disabled={!hepsi || b.verildi} onClick={() => yap((x) => x.antibiyotikVer())}><Pill aria-hidden /> Antibiyotik ver</Button>
      </Dugmeler>
      <Durum>{b.verildi ? (b.mesgul ? 'Duyarlı bakteriler ölüyor.' : v.sonra ? '' : "Şimdi C'nin DNA'sına yeniden bak.") : hepsi ? '' : 'Önce beş bakterinin de DNA\'sına bak.'}</Durum>
      <Olcumler
        kart={false}
        baslik="Beş bakterinin direnç geni"
        basliklar={['Bakteri', 'Antibiyotikten önce direnç geni', 'Antibiyotik verilince', 'Sonra direnç geni']}
        satirlar={BAKTERILER.map((x): Satir => {
          const s = besSatiri(x)
          return { id: x, ad: x, hucreler: [v.once?.includes(x) ? s[0] : <Bos key="a" />, v.verildi ? s[1] : <Bos key="b" />, x === DIRENCLI_BAKTERI ? (v.sonra ? <strong key="c">{s[2]}</strong> : <Bos key="c" />) : v.verildi ? s[2] : <Bos key="c" />] }
        })}
      />
      {olculduMu('g1', v) && <Kutu>{NOT.varyasyon}</Kutu>}
    </>
  )
}
export const besSatiri = (x: string) => (x === DIRENCLI_BAKTERI ? ['Var', 'Yaşadı ve bölündü', 'Var; değişmedi'] : ['Yok', 'Öldü', '-'])

/** Öğrencinin birkaç numarayı birlikte yazdığı kutu: "17, 42, 88" */
function NumaraKutusu({ ad, denetle, degisti }: { ad: string; denetle: (l: number[]) => void; degisti: () => void }) {
  const id = useId()
  const [yazi, setYazi] = useState('')
  const l = (yazi.match(/\d+/g) ?? []).map(Number)
  const gonder = (e: FormEvent) => {
    e.preventDefault()
    if (l.length) denetle(l)
  }
  return (
    <form onSubmit={gonder} noValidate className="mt-4">
      <label htmlFor={id} className="font-semibold">{ad}</label>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <input id={id} type="text" autoComplete="off" value={yazi} onChange={(e) => { setYazi(e.target.value); degisti() }} className="h-11 w-44 rounded-lg border border-input bg-white px-3 text-lg font-semibold tabular-nums" />
        <Button type="submit" disabled={!l.length}>Yaz</Button>
      </div>
      <p className="mt-1 text-sm text-slate-700">Aralarına virgül koy. Örnek: 3, 9</p>
    </form>
  )
}
/** Görev 2: kopya kaplar */
export function Panel2({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B26Veri
  const [hata, setHata] = useState(false)
  if (!secimler.g2) return null
  const yaz = (f: (e: B26Veri) => B26Veri) => veriYaz((e) => f(e as B26Veri))
  const sira = [1, 2, 3].find((k) => k <= b.kopya && !v.yazilan?.includes(k))
  const yazildi = (v.yazilan?.length ?? 0) >= KOPYA
  return (
    <>
      <p className="mt-4"><Kalin>{GOREVLER.g2.metin2}</Kalin></p>
      <Dugmeler>
        <Button disabled={b.kopyaT !== null || b.kopya >= KOPYA} onClick={() => yap((x) => x.kopyala())}><Copy aria-hidden /> {b.kopya < KOPYA ? `Kopya ${b.kopya + 1}'${b.kopya === 2 ? 'ü' : b.kopya ? 'yi' : 'i'} yap` : 'Üç kopya yapıldı'}</Button>
      </Dugmeler>
      <Durum>{b.kopyaT !== null ? (b.buyume(b.kopya) > 0 ? 'Koloniler büyüyor.' : 'Damga, kolonileri aynı yerleriyle taşıyor.') : ''}</Durum>
      <Secim ad="Yakından bakılan kap" deger={b.kap} sec={(k) => yap((x) => (x.kap = k))} secenekler={[0, 1, 2, 3].map((k) => ({ id: k, ad: kapAdi(k), kapali: k > b.kopya }))} />
      {sira && (
        <div className="mt-3 rounded-lg border-2 border-primary/40 px-4 pb-3">
          <NumaraKutusu key={sira} ad={`Kopya ${sira}: büyüyen kolonilerin numaraları`} degisti={() => setHata(false)} denetle={(l) => {
            const iyi = [...new Set(l)].sort((x, y) => x - y).join() === DIRENCLI_KOLONI.join()
            setHata(!iyi)
            if (iyi) yaz((e) => ekle(e, 'yazilan', sira))
          }} />
          <div aria-live="polite">{hata && <Uyari b={{ baslik: 'Kaba yeniden bak.', metin: 'Yalnızca daire olarak görünen, büyümüş kolonilerin numarasını yaz.' }} />}</div>
        </div>
      )}
      <Olcumler
        dar
        sikisik
        baslik="Kaplardaki koloniler"
        basliklar={['Kap', 'Antibiyotik', 'Büyüyen koloni sayısı', 'Kolonilerin numarası']}
        satirlar={[0, 1, 2, 3].map((k): Satir => ({ id: kapAdi(k), ad: kapAdi(k), hucreler: k === 0 || v.yazilan?.includes(k) ? kapSatiri(k) : ['Var', ...bosluk(2)] }))}
      />
      {yazildi && (
        <>
          <Durum>{DIRENCLI_KOLONI.every((k) => v.koloni?.includes(k)) ? '' : 'Şimdi ana kaba dön. Aynı numaralı kolonilerin genini oku.'}</Durum>
          <SayiKutusu ad="Ana kapta geni okunacak koloninin numarası" birim="" denetle={(n) => { if (Number.isInteger(n) && n >= 1 && n <= KOLONI) yap((x) => { x.kap = 0; x.koloni = n }) }} />
          {!!v.koloni?.length && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Ana kapta gen göstergesi">
              {[...v.koloni].sort((x, y) => x - y).map((n) => <li key={n} className={`rounded-lg border-2 px-2.5 py-1 text-sm font-semibold ${DIRENCLI_KOLONI.includes(n) ? 'border-orange-800 bg-orange-50' : 'border-slate-300'}`}>{n}: direnç geni {DIRENCLI_KOLONI.includes(n) ? 'var' : 'yok'}</li>)}
            </ul>
          )}
        </>
      )}
      {olculduMu('g2', v) && <Kutu>{NOT.lederberg}</Kutu>}
    </>
  )
}
export const kapSatiri = (k: number) => (k ? ['Var', String(DIRENCLI_KOLONI.length), DIRENCLI_KOLONI.join(', ')] : ['Yok', String(KOLONI), `1-${KOLONI}`])

function Ilerlet({ secenekler, ad = 'nesil', kat = 1, kapali }: { secenekler: number[]; ad?: string; kat?: number; kapali?: boolean }) {
  const { b, yap } = useLab()
  return secenekler.map((n) => (
    <Button key={n} disabled={kapali || b.mesgul || b.nesil >= b.enCok} onClick={() => yap((x) => x.ilerlet(n * kat, azHareket()))}><Play aria-hidden /> {n} {ad} ilerlet</Button>
  ))
}
export const nesilSatiri = (t: Topluluk) => {
  const s = say(t)
  return [sayi(s.toplam), sayi(s.duyarli), sayi(s.direncli), oranYaz(oran(t))]
}
const [VAR, YOK] = [nesiller(20, true), nesiller(20, false)]
const TICK = (x: number) => sayi(x)
/** Her aralığı 10 kat olan eksen; sıfıra inen çizgi burada biter */
const SERI = [['Toplam', '#0f172a', 'kare', undefined, (t: Topluluk) => say(t).toplam], ['Duyarlı', '#2f6f7e', 'daire', '9 5', (t: Topluluk) => say(t).duyarli], ['Dirençli', '#c2570c', 'ucgen', '3 4', (t: Topluluk) => say(t).direncli]] as const

/** Görev 3: yirmi nesil */
export function Panel3({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B26Veri
  const son = Math.max(-1, ...(v.g3 ?? []))
  const Tablo = ({ a }: { a: boolean }) => (
    <Olcumler
      kart={false}
      sikisik
      baslik={a ? 'Antibiyotikli kap' : 'Antibiyotiksiz kap'}
      basliklar={['Nesil', 'Toplam', 'Duyarlı', 'Dirençli', 'Dirençlilerin oranı']}
      satirlar={(a ? [...NESILLER] : [0, 20]).map((n): Satir => ({ id: `${a ? 'var' : 'yok'} ${n}`, ad: String(n), hucreler: v.g3?.includes(n) ? nesilSatiri((a ? VAR : YOK)[n]).map((x, i) => (i === 3 ? <strong key={i}>{x}</strong> : <span key={i} className="whitespace-nowrap">{x}</span>)) : bosluk(4) }))}
    />
  )
  return (
    <>
      <Dugmeler>
        <Button variant={b.antibiyotik ? 'outline' : 'default'} disabled={b.mesgul || b.antibiyotik} onClick={() => yap((x) => x.ortamSec(true))}><Pill aria-hidden /> {b.antibiyotik ? 'Birinci kap antibiyotikli' : 'Birinci kaba antibiyotik ver'}</Button>
        <Ilerlet secenekler={[1, 5]} kapali={!b.antibiyotik} />
      </Dugmeler>
      <Durum>{b.mesgul ? `${b.nesil}. nesil` : !b.antibiyotik ? 'İkinci kaba antibiyotik verilmeyecek.' : ''}</Durum>
      <p className="mt-3 font-semibold">Antibiyotikli kap</p>
      <Tablo a />
      <p className="mt-4 font-semibold">Antibiyotiksiz kap</p>
      <Tablo a={false} />
      {son >= 0 && (
        <Grafik
          baslik="Antibiyotikli kapta bakteri sayısı"
          x={{ ad: 'Nesil', enCok: 20, aralik: 5, yaz: String }}
          y={{ ad: 'Bakteri sayısı (her aralık 10 kat)', enAz: 1, enCok: SINIR, aralik: 10, kat: true, yaz: TICK }}
          seriler={SERI.map(([ad, renk, isaret, kesik, f]) => ({
            ad, renk, isaret, kesik,
            noktalar: NESILLER.filter((n) => v.g3?.includes(n) && f(VAR[n]) > 0).map((n): [number, number] => [n, f(VAR[n])]),
            egri: VAR.slice(0, son + 1).flatMap((t, n): [number, number][] => (f(t) > 0 ? [[n, f(t)]] : [])),
          }))}
        />
      )}
    </>
  )
}

/** Görev 4: aynı antibiyotik yeniden */
export const G4_SATIRLAR = [
  ['İlk kez verildi (Görev 3)', oranYaz(oran(VAR[0])), sayi(say(VAR[0]).toplam), sayi(enDusuk(VAR))],
  ...[['20 nesil antibiyotiksiz bekletildi', false], ['Aynı antibiyotik yeniden verildi', true]].map(([ad, ab]) => {
    const l = nesiller(20, ab as boolean, VAR[20])
    return [ad as string, oranYaz(oran(l[0])), sayi(say(l[0]).toplam), sayi(enDusuk(l))]
  }),
]
export function Panel4({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B26Veri
  const var_ = [true, !!v.bekledi, !!v.yeniden]
  return (
    <>
      <Dugmeler>
        <Button disabled={b.asama !== 'hazir'} onClick={() => yap((x) => x.ortamSec(false))}><PillBottle aria-hidden /> Antibiyotiği kaldır</Button>
        <Button disabled={b.asama !== 'bekle' || b.mesgul || b.nesil < 20} onClick={() => yap((x) => x.ortamSec(true))}><Pill aria-hidden /> Aynı antibiyotiği yeniden ver</Button>
      </Dugmeler>
      <Dugmeler><Ilerlet secenekler={[1, 5]} kapali={b.asama === 'hazir'} /></Dugmeler>
      <Durum>{b.mesgul ? `${b.nesil}. nesil` : b.asama === 'hazir' ? 'Kaptaki bakterilerin hepsi dirençli.' : b.asama === 'bekle' ? (b.nesil < 20 ? `Antibiyotiksiz ${b.nesil} nesil geçti; 20 nesil bekle.` : '') : b.nesil < 5 ? 'Birkaç nesil ilerlet; sayı düşüyor mu?' : ''}</Durum>
      <Olcumler dar sikisik baslik="Üç deneme" basliklar={['Deneme', 'Başlangıçta dirençlilerin oranı', 'Verilmeden önce toplam', 'En düşük toplam']} satirlar={G4_SATIRLAR.map(([ad, ...h], i): Satir => ({ id: ad, ad, hucreler: var_[i] ? h.map((x, k) => (k === 2 ? <strong key={k} className="whitespace-nowrap">{x}</strong> : <span key={k} className="whitespace-nowrap">{x}</span>)) : bosluk(3) }))} />
    </>
  )
}

export const gunSatiri = (i: number) => [birim(VIRUS[i]), birim(VIRUS[i]), oranYaz(oran(YOK[GUNLER[i] * GUNDE_NESIL])), oranYaz(oran(VAR[GUNLER[i] * GUNDE_NESIL]))]
/** Görev 5: virüs ve zararsız bakteriler */
export function Panel5({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B26Veri
  return (
    <>
      <Dugmeler>
        <Button variant={b.antibiyotik ? 'outline' : 'default'} disabled={b.mesgul || b.antibiyotik} onClick={() => yap((x) => x.ortamSec(true))}><Pill aria-hidden /> {b.antibiyotik ? 'Birinci model antibiyotikli' : 'Birinci modele antibiyotik ver'}</Button>
        <Ilerlet secenekler={[1]} ad="gün" kat={GUNDE_NESIL} kapali={!b.antibiyotik} />
        <Button disabled={!b.antibiyotik || b.mesgul || b.nesil >= b.enCok} onClick={() => yap((x) => x.ilerlet(x.enCok, azHareket()))}><Clock3 aria-hidden /> 8. güne kadar izle</Button>
      </Dugmeler>
      <Durum>{b.mesgul ? `${Math.floor(b.gun)}. gün` : !b.antibiyotik ? 'İkinci modele antibiyotik verilmeyecek.' : ''}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Virüsler ve dirençli bakteriler"
        basliklar={['Gün', 'Virüs, antibiyotiksiz', 'Virüs, antibiyotikli', 'Dirençli oranı, antibiyotiksiz', 'Dirençli oranı, antibiyotikli']}
        satirlar={GUNLER.map((g, i): Satir => ({ id: `${g}. gün`, ad: `${g}. gün`, hucreler: v.g5?.includes(g) ? gunSatiri(i).map((x, k) => (k === 3 ? <strong key={k}>{x}</strong> : x)) : bosluk(4) }))}
      />
      {olculduMu('g5', v) && <Kutu>{NOT.model}</Kutu>}
    </>
  )
}
