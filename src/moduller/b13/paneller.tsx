import { useId, useState, type ReactNode } from 'react'
import { Activity, ArrowDownToLine, Hand, Play, Ruler, Scale, Shrink, ZapOff, ZoomIn } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { Button } from '@/bilesenler/ui/button'
import { cn } from '@/kutuphane/cn'
import type { SahneProps } from '@/sablon/tipler'
import type { Benzetim } from './benzetim'
import { N, cm, um } from './bicim'
import { ACI, DOGRU_MODEL, DURUMLAR, OLCUM_ACILARI, UZUNLUKLAR, YUKLER, boyDegisimi, paziKuvveti, sarkomer, type ParcaId, type UzunlukId, type Yuk } from './fizik'
import { DUZEYLER, GOREVLER, MASA, MODEL_YANLIS, NOT, PARCALAR, SINYALLER } from './icerik'
import { useLab } from './lab'
import { DUZEY_ADI } from './Sema'
import { DUZEY_SAYISI, TUM_OLCULER, ekle, modelDogru, olculduMu, olcuAdi, type B13Veri } from './veri'

const Durum = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>
const Dugmeler = ({ children }: { children: ReactNode }) => <div className="mt-4 flex flex-wrap gap-2">{children}</div>
const Kutu = ({ children }: { children: string }) => <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{children}</Kalin></p>
const bosluk = (n: number) => Array.from({ length: n }, (_, i) => <Bos key={i} />)
const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** "Hareketi azalt" açıksa kol bir durumdan ötekine doğrudan geçer */
const useYap = () => {
  const { yap } = useLab()
  return (is: (b: Benzetim) => void) => yap((b) => { is(b); if (azHareket()) b.atla() })
}

/** Görev 1: iki sinyal, dört açı */
export function Panel1({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const yap = useYap()
  const id = useId()
  const v = veri as B13Veri
  const yaz = (f: (e: B13Veri) => B13Veri) => veriYaz((e) => f(e as B13Veri))
  const aci = Math.round(b.aci)
  const olculur = (OLCUM_ACILARI as readonly number[]).includes(b.aci) && !b.mesgul
  return (
    <>
      <Dugmeler>
        {(['pazi', 'uc'] as const).map((k) => (
          <Button key={k} variant={b.sinyal[k] ? 'default' : 'outline'} aria-pressed={b.sinyal[k]} onClick={() => yap((x) => x.sinyalVer(k, !x.sinyal[k]))}>
            {b.sinyal[k] ? <ZapOff aria-hidden /> : <Activity aria-hidden />} {k === 'pazi' ? 'Pazı kası' : 'Üç başlı kol kası'}: {b.sinyal[k] ? 'sinyali kes' : 'sinyal ver'}
          </Button>
        ))}
      </Dugmeler>
      <Durum>{b.ikisiBirden ? 'İki kas birbirine karşı çekiyor. Birinin sinyalini kes.' : b.mesgul ? (b.sinyal.pazi ? 'Pazı kası kasılıyor.' : b.sinyal.uc ? 'Üç başlı kol kası kasılıyor.' : '') : ''}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="İki sinyal"
        basliklar={['Sinyal alan kas', 'Önkolun hareketi', 'Kısalan kas', 'Uzayan kas']}
        satirlar={SINYALLER.map((s, i): Satir => ({ id: s.kas, ad: s.kas, hucreler: v.sinyal?.includes(i ? 'uc' : 'pazi') ? [s.hareket, s.kisalan, s.uzayan] : bosluk(3) }))}
      />
      <div className="mt-5">
        <label htmlFor={id} className="font-semibold">Önkolu elinle getir: {aci}°</label>
        <input id={id} type="range" min={ACI.enAz} max={ACI.enCok} step={5} value={b.istenen ?? aci} onChange={(e) => { const x = +e.target.value; yap((y) => y.getir(x)) }} className="mt-2 h-11 w-full cursor-pointer accent-primary" />
        <div className="flex flex-wrap gap-2">
          {OLCUM_ACILARI.map((x) => <Button key={x} variant="outline" onClick={() => yap((y) => y.getir(x))}>{x}°</Button>)}
          <Button disabled={!olculur || v.aci?.includes(b.aci)} onClick={() => yaz((e) => ekle(e, 'aci', b.aci))}><Ruler aria-hidden /> Boyları ölç</Button>
        </div>
      </div>
      <Olcumler
        kart={false}
        baslik="Dirsek 30° bükülüyken olan boya göre değişim"
        basliklar={['Dirseğin bükülmesi', 'Pazı kası', 'Üç başlı kol kası']}
        satirlar={OLCUM_ACILARI.map((x): Satir => ({ id: `${x}°`, ad: `${x}°${x === 30 ? ' (başlangıç)' : ''}`, hucreler: v.aci?.includes(x) ? [cm(boyDegisimi('pazi', x)), cm(boyDegisimi('uc', x))] : bosluk(2) }))}
      />
      {olculduMu('g1', v) && <Kutu>{NOT.antagonist}</Kutu>}
    </>
  )
}

/** Görev 2: kas itebilir mi? */
export function Panel2({ veri, secimler }: SahneProps) {
  const { b } = useLab()
  const yap = useYap()
  const v = veri as B13Veri
  if (!secimler.g2) return null
  return (
    <>
      <p className="mt-4"><Kalin>{GOREVLER.g2.metin2}</Kalin></p>
      <Dugmeler>
        <Button variant={v.g2?.includes(0) ? 'outline' : 'default'} disabled={b.mesgul} onClick={() => yap((x) => x.dene(0))}><Hand aria-hidden /> Önkolu serbest bırak</Button>
        <Button variant={v.g2?.includes(1) ? 'outline' : 'default'} disabled={b.mesgul || !v.g2?.includes(0)} onClick={() => yap((x) => x.dene(1))}><ZapOff aria-hidden /> 90°'de pazı kasını gevşet</Button>
        <Button variant={v.itme ? 'outline' : 'default'} disabled={b.mesgul || b.deneme !== 1 || b.itildi} onClick={() => yap((x) => x.it())}><Hand aria-hidden /> Önkolu elinle azıcık aç</Button>
        <Button variant={v.g2?.includes(2) ? 'outline' : 'default'} disabled={b.mesgul || !v.itme} onClick={() => yap((x) => x.dene(2))}><Activity aria-hidden /> Üç başlı kol kasına sinyal ver</Button>
      </Dugmeler>
      <Durum>{b.deneme === null ? 'Pazı kası kasılı; önkolu şimdi sen tutuyorsun.' : b.deneme === 0 && b.mesgul ? 'Önkol bükülüyor.' : b.deneme === 1 ? (b.itildi ? 'Önkolu sen açtın. Göstergeye bak: 0 N; kiriş itmiyor.' : b.mesgul ? 'Pazı kası gevşiyor.' : 'Kuvvet göstergesine bak, sonra önkolu elinle azıcık aç.') : b.deneme === 2 && b.mesgul ? 'Önkol açılıyor.' : ''}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Masadaki kolda üç durum"
        basliklar={['Pazı kası', 'Üç başlı kol kası', 'Önkol', 'Pazı kirişindeki kuvvet']}
        satirlar={MASA.map((m, i): Satir => ({ id: `durum ${i + 1}`, ad: m.pazi, hucreler: [m.uc, ...(v.g2?.includes(i) && (i !== 1 || v.itme) ? [m.onkol, <strong key="k">{m.kuvvet}</strong>] : bosluk(2))] }))}
      />
    </>
  )
}

const KOPUSLAR = [4, 0, 2, 1, 3]
/** Görev 3: parçaları tek tek kapatmak */
export function Panel3({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const yap = useYap()
  const v = veri as B13Veri
  const yaz = (f: (e: B13Veri) => B13Veri) => veriYaz((e) => f(e as B13Veri))
  const [hata, setHata] = useState(false)
  const sor = b.denendi && !b.mesgul && v.parca?.includes(b.parca) && !v.kopus?.includes(b.parca)
  return (
    <>
      <Secim ad="Kapatılan parça" deger={b.parca} sec={(i) => { setHata(false); yap((x) => x.parcaKapat(i)) }} secenekler={PARCALAR.map((p, i) => ({ id: i, ad: p.parca, alt: v.kopus?.includes(i) ? '✓ tamam' : v.parca?.includes(i) ? 'zinciri işaretle' : undefined, kapali: b.mesgul }))} />
      <Dugmeler>
        <Button disabled={b.mesgul} onClick={() => { setHata(false); yap((x) => x.parcaDene()) }}><Activity aria-hidden /> Pazı kasına sinyal ver</Button>
      </Dugmeler>
      <Durum>{b.mesgul ? 'Koldaki değişimi izle.' : b.denendi ? `${PARCALAR[b.parca].pazi}. Önkol: ${PARCALAR[b.parca].onkol.toLocaleLowerCase('tr')}.` : ''}</Durum>
      {sor && (
        <Secim ad="Zincir nerede kopuyor?" deger={null} sec={(i) => { const iyi = i === b.parca; setHata(!iyi); if (iyi) yaz((e) => ekle(e, 'kopus', b.parca)) }} secenekler={KOPUSLAR.map((i) => ({ id: i, ad: PARCALAR[i].kopus }))} />
      )}
      <div aria-live="polite">{hata && sor && <Uyari b={{ baslik: 'Zinciri baştan izle.', metin: 'Sinyal, kas, kiriş, kemik, eklem. Hangisine kadar her şey çalıştı?' }} />}</div>
      <Olcumler
        dar
        sikisik
        baslik="Kapatılan parçalar"
        basliklar={['Kapatılan parça', 'Pazı kası', 'Önkol', 'Zincir nerede kopuyor?']}
        satirlar={PARCALAR.map((p, i): Satir => ({ id: p.parca, ad: p.parca, hucreler: [...(v.parca?.includes(i) ? [p.pazi, p.onkol] : bosluk(2)), v.kopus?.includes(i) ? <strong key="k">{p.kopus}</strong> : <Bos key="k" />] }))}
      />
      <Kutu>{NOT.parca}</Kutu>
    </>
  )
}

export const yukAdi = (y: Yuk) => (y ? `${y} kg` : 'Yük yok')
export const G4_SATIRLAR = [
  ...YUKLER.map((y) => [yukAdi(y), "90°'de sabit", 'Değişmiyor', N(paziKuvveti(y))]),
  ['2 kg yavaşça indiriliyor', "90°'den 45°'ye", 'Uzuyor', 'Çekmeyi sürdürüyor'],
]
/** Görev 4: kıpırdamadan çalışmak */
export function Panel4({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const yap = useYap()
  const v = veri as B13Veri
  const yaz = (f: (e: B13Veri) => B13Veri) => veriYaz((e) => f(e as B13Veri))
  const hepsi = YUKLER.every((y) => v.yuk?.includes(y))
  return (
    <>
      <Secim ad="Avuçtaki yük" deger={b.iniyor ? null : b.yuk} sec={(y) => yap((x) => x.yukKoy(y))} secenekler={YUKLER.map((y) => ({ id: y as Yuk, ad: yukAdi(y), alt: v.yuk?.includes(y) ? '✓ kaydedildi' : undefined, kapali: b.mesgul }))} />
      <Dugmeler>
        <Button disabled={b.mesgul || b.iniyor || v.yuk?.includes(b.yuk)} onClick={() => yaz((e) => ekle(e, 'yuk', b.yuk))}><Scale aria-hidden /> Boyu ve kuvveti kaydet</Button>
        <Button disabled={!hepsi || b.mesgul} onClick={() => yap((x) => x.indir())}><ArrowDownToLine aria-hidden /> 2 kg'ı yavaşça indir</Button>
      </Dugmeler>
      <Durum>{b.iniyor ? (b.mesgul ? 'Yük iniyor; pazı kası çekmeyi sürdürüyor.' : 'Kas uzadı, ama hep çekti.') : hepsi && !v.indi ? 'Şimdi 2 kg\'lık yükü yavaşça indir.' : ''}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Sabit tutulan ve indirilen yük"
        basliklar={['Durum', 'Dirsek', 'Pazı kasının boyu', 'Pazı kasının çekme kuvveti']}
        satirlar={G4_SATIRLAR.map(([ad, ...h], i): Satir => ({ id: ad, ad, hucreler: (i < 4 ? v.yuk?.includes(YUKLER[i]) : v.indi) ? h.map((x, k) => (k === 2 ? <strong key={k}>{x}</strong> : x)) : bosluk(3) }))}
      />
      {olculduMu('g4', v) && <Kutu>{NOT.kasilma}</Kutu>}
    </>
  )
}

const MODEL_ADI: Record<ParcaId, string> = { miyozin: 'Miyozin iplikleri', aktin: 'Aktin iplikleri', i: 'I bandı', h: 'H bandı' }
const PARCA_SIRA = Object.keys(DOGRU_MODEL) as ParcaId[]
/** Model önerme kartı: dört parça için "kısalır" veya "aynı kalır" */
function ModelKarti({ baslik, deger, sec, yanlis, kapali }: { baslik: string; deger: Partial<Record<ParcaId, boolean>>; sec: (k: ParcaId, x: boolean) => void; yanlis: ParcaId[]; kapali?: boolean }) {
  return (
    <fieldset disabled={kapali} className={cn('mt-4 min-w-0 rounded-lg border-2 px-4 pt-1 pb-3', kapali ? 'border-emerald-600 bg-emerald-50' : 'border-primary/40')}>
      <legend className="px-1.5 font-semibold">{baslik}</legend>
      {PARCA_SIRA.map((k) => (
        <div key={k} role="group" aria-label={MODEL_ADI[k]} className={cn('mt-2 flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5', yanlis.includes(k) && 'bg-amber-50 outline-2 outline-amber-500')}>
          <span className="min-w-36 grow font-semibold">{MODEL_ADI[k]}</span>
          {[true, false].map((x) => (
            <button key={String(x)} type="button" aria-pressed={deger[k] === x} onClick={() => sec(k, x)} className="min-h-11 cursor-pointer rounded-lg border border-input bg-white px-3 text-sm font-semibold hover:border-primary disabled:cursor-default aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white">{x ? 'kısalır' : 'aynı kalır'}</button>
          ))}
        </div>
      ))}
    </fieldset>
  )
}

export const olcuSatiri = (u: UzunlukId) => DURUMLAR.map((d) => um(sarkomer(d.boy)[u]))
/** Görev 5: kastan sarkomere */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const yap = useYap()
  const v = veri as B13Veri
  const yaz = (f: (e: B13Veri) => B13Veri) => veriYaz((e) => f(e as B13Veri))
  const [secim, setSecim] = useState<Partial<Record<ParcaId, boolean>>>(() => v.oneri ?? {})
  const [yanlis, setYanlis] = useState<ParcaId[]>([])
  const acik = v.duzey ?? [0]
  const derin = Math.max(...acik)
  const hepsiAcik = acik.length >= DUZEY_SAYISI
  const d = DURUMLAR[b.durum]
  const olculen = TUM_OLCULER.every((o) => v.olcu?.includes(o))
  // Uzamış durumda altı uzunluk tek tek ölçülür; ötekilerde birlikte
  const elle = b.durum === 0
  return (
    <>
      <Secim ad="Düzey" deger={b.duzey} sec={(i) => yap((x) => x.duzeyAc(i))} secenekler={DUZEY_ADI.map((ad, i) => ({ id: i, ad, kapali: i > derin }))} />
      <Dugmeler>
        <Button disabled={hepsiAcik || b.mesgul} onClick={() => yap((x) => x.duzeyAc(derin + 1))}><ZoomIn aria-hidden /> {hepsiAcik ? 'Beş düzey açıldı' : `Yakınlaş: ${DUZEY_ADI[derin + 1].toLocaleLowerCase('tr')}`}</Button>
      </Dugmeler>
      <Olcumler kart={false} baslik="Düzeyler ve boyutları" basliklar={['Düzey', 'Yaklaşık boyut']} satirlar={DUZEYLER.map((x, i): Satir => ({ id: x.ad, ad: x.ad, hucreler: [acik.includes(i + 1) ? x.boyut : <Bos key="b" />] }))} />
      {hepsiAcik && !v.oneri && (
        <>
          <ModelKarti baslik="Kas kısalırken ne olur? Modelini öner" deger={secim} sec={(k, x) => setSecim((s) => ({ ...s, [k]: x }))} yanlis={[]} />
          <Dugmeler><Button disabled={PARCA_SIRA.some((k) => secim[k] === undefined)} onClick={() => yaz((e) => ({ ...e, oneri: secim }))}>Modelimi kaydet</Button></Dugmeler>
        </>
      )}
      {v.oneri && (
        <>
          <p className="mt-4"><Kalin>{GOREVLER.g5.metin2}</Kalin></p>
          <Secim ad="Kasın durumu" deger={b.durum} sec={(i) => yap((x) => { if (x.duzey !== 4) x.duzeyAc(4); x.durumSec(i) })} secenekler={DURUMLAR.map((x, i) => ({ id: i, ad: x.ad, kapali: b.mesgul || (i > 0 && !UZUNLUKLAR.every((u) => v.olcu?.includes(olcuAdi('uzamis', u.id)))) }))} />
          {elle ? (
            <Secim ad="Cetvelle ölç" deger={b.olculen as UzunlukId | null} sec={(u) => { yap((x) => { if (x.duzey !== 4) x.duzeyAc(4); x.olculen = u }); yaz((e) => ekle(e, 'olcu', olcuAdi(d.id, u))) }} secenekler={UZUNLUKLAR.map((u) => ({ id: u.id, ad: u.ad, alt: v.olcu?.includes(olcuAdi(d.id, u.id)) ? '✓ ölçüldü' : undefined, kapali: b.mesgul }))} />
          ) : (
            <Dugmeler><Button disabled={b.mesgul || UZUNLUKLAR.every((u) => v.olcu?.includes(olcuAdi(d.id, u.id)))} onClick={() => yaz((e) => ekle(e, 'olcu', ...UZUNLUKLAR.map((u) => olcuAdi(d.id, u.id))))}><Ruler aria-hidden /> Altı uzunluğu da ölç</Button></Dugmeler>
          )}
          <Durum>{b.mesgul && b.duzey === 4 ? 'İplikler kayıyor.' : ''}</Durum>
          <Olcumler
            kart={false}
            sikisik
            baslik="Üç durumda altı uzunluk (µm)"
            basliklar={['Uzunluk (µm)', ...DURUMLAR.map((x) => x.ad)]}
            satirlar={UZUNLUKLAR.map((u): Satir => ({ id: u.ad, ad: u.ad, hucreler: olcuSatiri(u.id).map((x, i) => (v.olcu?.includes(olcuAdi(DURUMLAR[i].id, u.id)) ? x : <Bos key={i} />)) }))}
          />
          {olculen && (
            <>
              <ModelKarti baslik="Modelini kayan iplikler modeliyle karşılaştır" deger={v.model ? DOGRU_MODEL : secim} kapali={!!v.model} yanlis={yanlis} sec={(k, x) => { setYanlis((l) => l.filter((y) => y !== k)); setSecim((s) => ({ ...s, [k]: x })) }} />
              {!v.model && <Dugmeler><Button onClick={() => { const y = PARCA_SIRA.filter((k) => secim[k] !== DOGRU_MODEL[k]); setYanlis(y); if (modelDogru(secim)) yaz((e) => ({ ...e, model: true })) }}><Play aria-hidden /> Modelimi ölçümlerle karşılaştır</Button></Dugmeler>}
              <div aria-live="polite">{yanlis.length > 0 && <Uyari b={MODEL_YANLIS} />}</div>
              {v.model && <p className="mt-2 flex items-center gap-2 text-sm text-slate-700"><Shrink className="size-4 shrink-0" aria-hidden /> İlk önerin: {PARCA_SIRA.map((k) => `${MODEL_ADI[k]} ${v.oneri![k] ? 'kısalır' : 'aynı kalır'}`).join(' · ')}</p>}
              {v.model && <Kutu>{NOT.toplam}</Kutu>}
            </>
          )}
        </>
      )}
    </>
  )
}
