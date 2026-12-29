import { useState } from 'react'
import { Armchair, CupSoda, Divide, Hand, Lamp, Package, PersonStanding } from 'lucide-react'
import { Bos, Olcumler, Secim, Uyari } from '@/bilesenler/deney'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import { SAYMA, type Nokta } from './benzetim'
import { modelAdi, sayi } from './bicim'
import { BUYUKLUKLER, FREKANSLAR, ILCELER, ILCE_SIRASI, MODELLER, UC_MODEL, genlik, siddet, type Buyukluk, type ModelId, type Siddet } from './fizik'
import { ETIKET, GOREVLER, NOT, ONERI, SIDDET_KARTI, TABLO_ALTI, oneriUyari } from './icerik'
import { DOGRU_YER, etiketUyarisi, useIslemler, type EtiketId } from './islemler'
import { Bitti, FrekansAyari, KonumGrafigi, TablaDugmesi } from './kumanda'
import { useLab } from './lab'
import { SIDDET_RENK } from './renk'
import { COZUMLER, G3_FREKANS, ONERI_DOGRU, g3Olculdu, g5Okundu, kartAcik, type Cozum, type F16Veri } from './veri'

const bitisik = (s: string) => s.replaceAll(' ', '\u00A0')
const deger = (m: ModelId, f: number) => genlik(MODELLER[m], f)
/** Tablodaki genlik; rezonanstaki değer kalın yazılır */
const Genlik = ({ m, f }: { m: ModelId; f: number }) => (f === MODELLER[m].dogal ? <strong>{sayi(deger(m, f), 1)}</strong> : <>{sayi(deger(m, f), 1)}</>)

const CEKIS = [{ id: 6, ad: 'Az' }, { id: 18, ad: 'Çok' }]
/** Modeli düğmeyle çekip bırakma */
function CekBirak({ modeller, sayilan = [] }: { modeller: readonly ModelId[]; sayilan?: readonly ModelId[] }) {
  const { b, yap, aktif } = useLab()
  const [cekis, setCekis] = useState(6)
  return (
    <>
      <Secim ad="Ne kadar çekeceksin?" deger={cekis} sec={setCekis} secenekler={CEKIS} />
      <fieldset className="mt-4">
        <legend className="mb-1.5 font-semibold">{NOT.cek}</legend>
        <div className="flex flex-wrap gap-2">
          {modeller.map((m) => (
            <Button key={m} variant="outline" disabled={b.acik || !!b.cekilen?.birak} onClick={() => yap((x) => x.cekBirak(m, cekis))}>
              {sayilan.includes(m) ? <Bitti /> : <Hand aria-hidden />} {modelAdi(m, aktif === 'g3')}
            </Button>
          ))}
        </div>
      </fieldset>
    </>
  )
}

/** Görev 1: her modelin 2 saniyedeki titreşim sayısı */
export function Panel1({ veri, veriYaz }: SahneProps) {
  const v = veri as F16Veri
  const sayilan = UC_MODEL.filter((m) => v.sayilan?.includes(m))
  return (
    <>
      <CekBirak modeller={UC_MODEL} sayilan={sayilan} />
      <Olcumler
        kart={false}
        baslik="Görev 1 ölçümleri"
        basliklar={['Model', 'Boy', '2 saniyedeki titreşim', 'Bir saniyede']}
        satirlar={UC_MODEL.map((m) => {
          const { ad, boy, dogal } = MODELLER[m]
          const var_ = sayilan.includes(m)
          return { id: ad, ad, hucreler: [bitisik(`${boy} cm`), var_ ? dogal * SAYMA : <Bos />, var_ && v.bol ? bitisik(`${dogal} Hz`) : <Bos />] }
        })}
      />
      {!v.bol && (
        <Button className="mt-3" variant={sayilan.length === 3 ? 'default' : 'outline'} disabled={!sayilan.length} onClick={() => veriYaz((e) => ({ ...e, bol: true }))}>
          <Divide aria-hidden /> 2'ye böl
        </Button>
      )}
      <KonumGrafigi modeller={UC_MODEL} />
    </>
  )
}

/** Görev 2: tablanın frekansı değişir, üç tepenin genliği okunur */
export function Panel2({ veri }: SahneProps) {
  const v = veri as F16Veri
  const olculen = FREKANSLAR.filter((f) => v.g2?.includes(f))
  // Telefonda önce öğrencinin ölçtüğü sütunlar gelir
  const tablo = (frekanslar: readonly number[]) => (
    <Olcumler
      kart={false}
      baslik="Görev 2 ölçümleri: tepenin hareketi (genlik, mm)"
      basliklar={['Model (doğal frekansı)', ...frekanslar.map((f) => bitisik(`${f} Hz`))]}
      satirlar={UC_MODEL.map((m) => ({
        id: MODELLER[m].ad,
        ad: <>{MODELLER[m].ad} <span className="font-normal">({bitisik(`${MODELLER[m].dogal} Hz`)})</span></>,
        hucreler: frekanslar.map((f) => (olculen.includes(f as (typeof FREKANSLAR)[number]) ? <Genlik m={m} f={f} /> : <Bos />)),
      }))}
    />
  )
  return (
    <>
      <FrekansAyari />
      <TablaDugmesi />
      <p className="mt-4 -mb-2.5 font-semibold">Tepenin hareketi (genlik, mm)</p>
      <div className="sm:hidden">{tablo([...olculen, ...FREKANSLAR.filter((f) => !olculen.includes(f))])}</div>
      <div className="max-sm:hidden">{tablo(FREKANSLAR)}</div>
      <p className="mt-2 text-slate-700">{TABLO_ALTI}</p>
      <KonumGrafigi modeller={UC_MODEL} />
    </>
  )
}

/** Öneri kartı: öğrenci boşlukları kendi ölçümünden seçer; ölçümle uyuşan her seçim kabul edilir */
function OneriKarti({ v, veriYaz }: { v: F16Veri; veriYaz: SahneProps['veriYaz'] }) {
  const [model, setModel] = useState<Cozum | null>(v.oneri ?? null)
  const [azaltti, setAzaltti] = useState<number | null>(v.oneri ? ONERI_DOGRU.azaltti : null)
  const [yaramadi, setYaramadi] = useState<number | null>(v.oneri ? ONERI_DOGRU.yaramadi : null)
  const secenek = [1, 4].map((f) => ({ id: f, ad: bitisik(`${f} Hz`) }))
  const yanlis = [azaltti !== null && azaltti !== ONERI_DOGRU.azaltti && azaltti, yaramadi !== null && yaramadi !== ONERI_DOGRU.yaramadi && yaramadi].find((x) => x)
  const yaz = (m: Cozum | null, a: number | null, y: number | null) => {
    setModel(m)
    setAzaltti(a)
    setYaramadi(y)
    const uyar = m && a === ONERI_DOGRU.azaltti && y === ONERI_DOGRU.yaramadi
    veriYaz((e) => ((e.oneri ?? null) === (uyar ? m : null) ? e : { ...e, oneri: uyar ? m : undefined }))
  }
  return (
    <section className="mt-5 rounded-xl border-2 border-primary px-4 pt-1 pb-4" aria-label="Öneri kartı">
      <Secim ad={`${ONERI.model}:`} deger={model} sec={(m) => yaz(m, azaltti, yaramadi)} secenekler={COZUMLER.map((m) => ({ id: m, ad: ONERI[m] }))} />
      <Secim ad={`${ONERI.azaltti}:`} deger={azaltti} sec={(f) => yaz(model, f, yaramadi)} secenekler={secenek} />
      <Secim ad={`${ONERI.yaramadi}:`} deger={yaramadi} sec={(f) => yaz(model, azaltti, f)} secenekler={secenek} />
      <div aria-live="polite">{model && yanlis && <Uyari b={oneriUyari(deger('orta', yanlis), deger(model, yanlis))} />}</div>
    </section>
  )
}

/** Görev 3: hipotezden sonra izolatörlü ve sönümleyicili model */
export function Panel3({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as F16Veri
  if (!secimler.g3) return null
  const modeller: ModelId[] = ['orta', ...COZUMLER]
  const simdi = b.modeller[0]
  const frekanslar = FREKANSLAR.filter((f) => G3_FREKANS.some((x) => x === f) || modeller.some((m) => g3Olculdu(v, m, f)))
  // Şerit ve plaka aynıdır: sönümleyicili modelin doğal frekansı ilk ölçümüyle birlikte yazılır
  const dogal = (m: ModelId) => m === 'orta' || !!v.sayilan?.includes(m) || (m === 'sonumleyicili' && !!v.g3?.some((x) => x.startsWith(m))) || kartAcik(v)
  const bitti = (m: ModelId) => m !== 'orta' && g3Olculdu(v, m, 1) && g3Olculdu(v, m, 4)
  return (
    <>
      <p className="mt-4">{GOREVLER.g3.metin2.split('**').map((x, i) => (i % 2 ? <strong key={i}>{x}</strong> : x))}</p>
      <Secim ad="Tabladaki model" deger={simdi} sec={(m) => m !== simdi && yap((x) => x.modelKoy([m]))} secenekler={modeller.map((m) => ({ id: m, ad: modelAdi(m, true), simge: bitti(m) ? <Bitti /> : undefined }))} />
      <FrekansAyari />
      <TablaDugmesi />
      <CekBirak modeller={[simdi]} />
      <p className="mt-4 -mb-2.5 font-semibold">Tepenin hareketi (mm)</p>
      <Olcumler
        kart={false}
        baslik="Görev 3 ölçümleri: tepenin hareketi (mm)"
        basliklar={['Model', 'Doğal frekansı', ...frekanslar.map((f) => bitisik(`${f} Hz`))]}
        satirlar={modeller.map((m) => ({
          id: modelAdi(m, true),
          ad: modelAdi(m, true),
          hucreler: [dogal(m) ? bitisik(`${MODELLER[m].dogal} Hz`) : <Bos />, ...frekanslar.map((f) => (g3Olculdu(v, m, f) ? <Genlik m={m} f={f} /> : <Bos />))],
        }))}
      />
      {kartAcik(v) && <OneriKarti v={v} veriYaz={veriYaz} />}
      <KonumGrafigi modeller={modeller} />
    </>
  )
}

const NOKTA_ADI: Record<Nokta, string> = { 'fay-cikisi': 'A', ust: 'B', odak: 'C' }
/** Görev 4: iki etiketi kesitte yerine koyma */
export function Panel4({ veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const { etiketKoy } = useIslemler({ veriYaz })
  const s = b.sonEtiket
  const uyari = s && etiketUyarisi(s.e, s.n)
  const etiketler = ['odak', 'merkez'] as EtiketId[]
  const tamam = (e: EtiketId) => b.etiket[e] === DOGRU_YER[e]
  return (
    <>
      <Secim ad="Etiket" deger={b.seciliEtiket} sec={(e) => yap((x) => (x.seciliEtiket = e))} secenekler={etiketler.map((e) => ({ id: e, ad: ETIKET[e].baslik, simge: tamam(e) ? <Bitti /> : undefined }))} />
      <Secim ad="Kesitteki yeri" deger={b.etiket[b.seciliEtiket] ?? null} sec={etiketKoy} secenekler={(Object.keys(NOKTA_ADI) as Nokta[]).map((n) => ({ id: n, ad: NOKTA_ADI[n], kapali: etiketler.every(tamam) }))} />
      <div aria-live="polite">
        {uyari && <Uyari b={uyari} />}
        {etiketler.filter(tamam).map((e) => <Uyari key={e} iyi b={{ baslik: `${ETIKET[e].baslik}:`, metin: `${ETIKET[e].metin}.` }} />)}
      </div>
    </>
  )
}

const SIMGE: Record<Siddet, typeof Lamp> = { III: Lamp, IV: CupSoda, V: Package, VI: Armchair, VII: PersonStanding }
export const RomaRozeti = ({ s, className = 'size-14 text-2xl' }: { s: Siddet; className?: string }) => (
  <span className={`grid shrink-0 place-items-center rounded-full border-2 border-slate-950 font-display font-bold text-slate-950 ${className}`} style={{ background: SIDDET_RENK[s] }}>{s}</span>
)
/** Görev 5: dört ilçe, iki büyüklük */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const v = veri as F16Veri
  const { ilceOku, buyuklukSec } = useIslemler({ veriYaz })
  const s = b.ilce && siddet(b.ilce, b.buyukluk)
  const Simge = s && SIMGE[s]
  return (
    <>
      <Secim<Buyukluk>
        ad="Depremin büyüklüğü"
        deger={b.buyukluk}
        sec={(m) => buyuklukSec(m, v)}
        secenekler={BUYUKLUKLER.map((m) => ({ id: m, ad: sayi(m, 1), simge: ILCE_SIRASI.every((i) => g5Okundu(v, i, m)) ? <Bitti /> : undefined }))}
      />
      <Secim ad="İlçe" deger={b.ilce} sec={ilceOku} secenekler={ILCE_SIRASI.map((i) => ({ id: i, ad: ILCELER[i].ad, alt: bitisik(`${ILCELER[i].km} km`), simge: g5Okundu(v, i, b.buyukluk) ? <Bitti /> : undefined }))} />
      <div aria-live="polite">
        {b.ilce && s && Simge && (
          <section className="mt-4 flex items-center gap-4 rounded-xl border px-4 py-3">
            <RomaRozeti s={s} />
            <div className="grow">
              <p className="font-semibold">{ILCELER[b.ilce].ad}: şiddet {s}</p>
              <p className="mt-0.5">{SIDDET_KARTI[s]}</p>
            </div>
            <Simge className="size-8 shrink-0 text-slate-700 max-sm:hidden" aria-hidden />
          </section>
        )}
      </div>
      <Olcumler
        kart={false}
        baslik="Görev 5: ilçelerde şiddet"
        basliklar={['İlçe (merkez üssüne uzaklığı)', ...BUYUKLUKLER.map((m) => `Büyüklük ${sayi(m, 1)}`)]}
        satirlar={ILCE_SIRASI.map((i) => ({
          id: ILCELER[i].ad,
          ad: <>{ILCELER[i].ad} <span className="font-normal">({bitisik(`${ILCELER[i].km} km`)})</span></>,
          hucreler: BUYUKLUKLER.map((m) => (g5Okundu(v, i, m) ? <RomaRozeti s={siddet(i, m)} className="size-9 text-base" /> : <Bos />)),
        }))}
      />
    </>
  )
}
