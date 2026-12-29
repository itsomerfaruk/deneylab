import { useState, type ReactNode } from 'react'
import { Coffee, Flame, FlameKindling, Gauge, RotateCcw, Soup, Wind } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { Grafik } from '@/bilesenler/Grafik'
import { KartSiralama } from '@/bilesenler/KartSiralama'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import { DENEMELER, SIVI_ADI, denemeBul, farkSayisi, type DenemeId } from './baslangic'
import type { Guc } from './benzetim'
import { derece, kpa, sayi, sure } from './bicim'
import { DENIZ, DUDUKLU_FARK, YUKSEKLIKLER, buharBasinci, buharlasma, cayRengi, havaBasinci, isinmaSuresi, kaynamaSicakligi, type Yukseklik } from './fizik'
import { ADIL_DEGIL, DEGISKEN, GOREVLER, KARTLAR, NOT } from './icerik'
import { useLab } from './lab'
import { G2_SICAKLIK, KARSILASTIRMA, ekle, type K6Veri } from './veri'

const bitisik = (s: string) => s.replaceAll(' ', '\u00A0')
const Satir2 = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>

const ETKEN: Record<(typeof KARSILASTIRMA)[number], { ad: string; kontrol: string }> = {
  miktar: { ad: 'sıvının miktarı', kontrol: 'sıcaklık ve sıvının cinsi' },
  sicaklik: { ad: 'sıcaklık', kontrol: 'sıvının miktarı ve cinsi' },
  cins: { ad: 'sıvının cinsi', kontrol: 'sıvının miktarı ve sıcaklık' },
}

/** Değişken kartı: neyi değiştirdim, neyi ölçtüm, neyi aynı tuttum? */
function DegiskenKarti({ id, bitti }: { id: (typeof KARSILASTIRMA)[number]; bitti: () => void }) {
  const [s, setS] = useState(['', '', ''])
  const [hata, setHata] = useState(false)
  const deneme = DENEMELER.find((x) => x.id === id)!
  const alan = [
    { bas: DEGISKEN.bas, dogru: ETKEN[id].ad, liste: [...KARSILASTIRMA.map((k) => ETKEN[k].ad), DEGISKEN.olcum] },
    { bas: DEGISKEN.olctugum, dogru: DEGISKEN.olcum, liste: [...KARSILASTIRMA.map((k) => ETKEN[k].ad), DEGISKEN.olcum] },
    { bas: DEGISKEN.kontrol, dogru: ETKEN[id].kontrol, liste: KARSILASTIRMA.map((k) => ETKEN[k].kontrol) },
  ]
  return (
    <fieldset className="mt-4 rounded-lg border-2 border-primary/40 px-4 pt-1 pb-4">
      <legend className="px-1.5 font-semibold">Değişken kartı: {deneme.ad}</legend>
      <p className="text-sm text-slate-700">Bu denemeyi "Başlangıç" satırıyla karşılaştır.</p>
      {alan.map((a, i) => (
        <label key={a.bas} className="mt-2 block">
          <span className="text-[0.95rem]">{a.bas}</span>
          <select
            value={s[i]}
            onChange={(e) => {
              setHata(false)
              setS((l) => l.map((x, k) => (k === i ? e.target.value : x)))
            }}
            className="mt-1 block h-11 w-full rounded-lg border border-input bg-white px-2 font-semibold"
          >
            <option value="">Seç…</option>
            {a.liste.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      ))}
      <Button
        className="mt-3"
        disabled={s.some((x) => !x)}
        onClick={() => {
          const iyi = alan.every((a, i) => a.dogru === s[i])
          setHata(!iyi)
          if (iyi) bitti()
        }}
      >
        Kartı denetle
      </Button>
      <div aria-live="polite">{hata && <Uyari b={{ baslik: 'Kartı yeniden düşün.', metin: 'Bu satırı "Başlangıç" satırıyla yan yana oku: hangi sütun farklı, hangileri aynı?' }} />}</div>
    </fieldset>
  )
}

/** Görev 1: kapalı şişede buhar basıncı */
export function Panel1({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K6Veri
  if (!secimler.g1) return null
  const deneme = denemeBul(b.sise)
  const adil = farkSayisi(b.sise) < 2
  const okundu = !!deneme && !!v.g1?.includes(deneme.id)
  const siradaki = KARSILASTIRMA.find((k) => v.g1?.includes(k) && !v.kart?.includes(k))
  const satirlar = DENEMELER.filter((d) => d.id !== 'istege-bagli' || v.g1?.includes(d.id))
  return (
    <>
      <p className="mt-4"><Kalin>{GOREVLER.g1.metin2}</Kalin></p>
      <Secim ad="Sıvı" deger={b.sise.sivi} sec={(sivi) => yap((x) => x.siseAyarla({ sivi }))} secenekler={(['su', 'etanol'] as const).map((id) => ({ id, ad: SIVI_ADI[id] }))} />
      <Secim ad="Miktar" deger={b.sise.miktar} sec={(miktar) => yap((x) => x.siseAyarla({ miktar }))} secenekler={([50, 100] as const).map((id) => ({ id, ad: `${id} mL` }))} />
      <Secim ad="Su banyosunun sıcaklığı" deger={b.sise.sicaklik} sec={(sicaklik) => yap((x) => x.siseAyarla({ sicaklik }))} secenekler={([25, 50] as const).map((id) => ({ id, ad: `${id} °C` }))} />
      <Button className="mt-4" disabled={!b.siseYerlesti || okundu || !deneme} onClick={() => deneme && veriYaz((e) => ekle(e as K6Veri, 'g1', deneme.id))}>
        <Gauge aria-hidden /> Basınçölçeri oku
      </Button>
      <Satir2>{!b.siseYerlesti ? 'Bekle, basınç değişiyor.' : okundu ? 'Bu ölçüm tabloda duruyor.' : ''}</Satir2>
      <div aria-live="polite">{!adil && <Uyari b={ADIL_DEGIL} />}</div>
      <Olcumler
        dar
        baslik="Görev 1 ölçümleri"
        basliklar={['Deneme', 'Sıvı', 'Miktar', 'Sıcaklık', 'Buhar basıncı']}
        satirlar={satirlar.map((d): Satir => ({
          id: d.ad,
          ad: d.ad,
          hucreler: [SIVI_ADI[d.sivi], `${d.miktar} mL`, `${d.sicaklik} °C`, v.g1?.includes(d.id) ? kpa(buharBasinci(d.sivi, d.sicaklik)) : ''].map((x) => (x ? bitisik(x) : <Bos />)),
          vurgu: !!v.kart?.includes(d.id as DenemeId),
        }))}
      />
      {siradaki && <DegiskenKarti key={siradaki} id={siradaki} bitti={() => veriYaz((e) => ekle(e as K6Veri, 'kart', siradaki))} />}
      {!!v.kart?.length && <Uyari iyi b={{ baslik: 'Kart doğru.', metin: `${v.kart.length} / 3 karşılaştırma tamam.` }} />}
    </>
  )
}

function OcakSecimi() {
  const { b, yap } = useLab()
  return <Secim ad="Ocağın gücü" deger={b.guc} sec={(g) => yap((x) => x.gucSec(g))} secenekler={([0, 1000, 2000] as Guc[]).map((id) => ({ id, ad: id ? `${id} W` : 'Kapalı', simge: id ? <Flame className="size-4" aria-hidden /> : undefined }))} />
}
const YeniSu = () => {
  const { b, yap } = useLab()
  return (
    <Button className="mt-3" variant="outline" disabled={b.sicaklik <= 20} onClick={() => yap((x) => x.suyuYenile())}>
      <RotateCcw aria-hidden /> 20 °C'ta yeni su koy
    </Button>
  )
}
const Bekle = () => {
  const { b } = useLab()
  return <Satir2>{b.kayniyor ? `Termometre ${derece(b.sicaklik)}'ta duruyor: su kaynıyor.` : b.guc ? `${NOT.bekle}. Geçen süre: ${sure(b.sure)}` : ''}</Satir2>
}

/** Görev 2: deniz kıyısında iki ocak gücü */
export function Panel2({ veri }: SahneProps) {
  const v = veri as K6Veri
  const ikisi = [1000, 2000].every((g) => v.g2g?.includes(g))
  return (
    <>
      <OcakSecimi />
      <Bekle />
      <YeniSu />
      <Olcumler
        kart={false}
        baslik="Görev 2, ısınırken"
        basliklar={['Su sıcaklığı', 'Suyun buhar basıncı', 'Dış basınç', 'Kapta']}
        satirlar={G2_SICAKLIK.map((t): Satir => {
          const var_ = !!v.g2t?.includes(t)
          const kaynadi = t === 100
          return {
            id: `${t} °C`,
            ad: bitisik(`${t} °C`),
            hucreler: [var_ ? bitisik(kpa(kaynadi ? DENIZ : buharBasinci('su', t))) : <Bos />, bitisik(kpa(DENIZ)), var_ ? (kaynadi ? 'Sıvının her yerinde kabarcık: kaynıyor' : 'Kaynama yok') : <Bos />],
            vurgu: var_ && kaynadi,
          }
        })}
      />
      <Olcumler
        dar
        baslik="Görev 2, iki ocak gücü"
        basliklar={['Suya geçen güç', "20 °C'tan kaynamaya kadar", 'Kaynarken sıcaklık', 'Dakikada buharlaşan su']}
        satirlar={([1000, 2000] as const).map((g): Satir => {
          const okundu = !!v.g2g?.includes(g)
          return {
            id: `${g} W`,
            ad: bitisik(`${g} W`),
            hucreler: [v.g2s?.includes(g) || ikisi ? bitisik(sure(isinmaSuresi(g, 20))) : <Bos />, okundu ? bitisik(derece(kaynamaSicakligi(DENIZ))) : <Bos />, okundu ? bitisik(`${sayi(buharlasma(g), 0)} g`) : <Bos />],
          }
        })}
      />
      {ikisi && <p className="mt-1.5 text-sm text-slate-700">İlk sütun, suyun baştan sona o güçle ısıtıldığı süredir. "Yeni su koy" ile sen de deneyebilirsin.</p>}
    </>
  )
}

const YERLER: Record<Yukseklik, string> = { 0: 'deniz kıyısı', 2000: 'yayla', 4000: 'yüksek dağ kampı' }
/** Buhar basıncı eğrisi ve üstündeki basıncı gösteren yatay çizgiler */
function BuharGrafigi({ basinclar, ek = [] }: { basinclar: { ad: string; p: number }[]; ek?: { ad: string; p: number }[] }) {
  const hepsi = [...basinclar, ...ek]
  return (
    <Grafik
      baslik="Suyun buhar basıncı eğrisi"
      x={{ ad: 'Sıcaklık (°C)', enCok: 120, aralik: 20, yaz: String }}
      y={{ ad: 'Basınç (kPa)', enCok: 200, aralik: 50, yaz: String }}
      yatay={basinclar.map(({ ad, p }) => ({ y: p, ad: `${ad}: ${kpa(p)}` }))}
      isaretler={hepsi.map(({ p }, i) => ({ x: kaynamaSicakligi(p), y: p, ad: i === 0 ? NOT.kesisme : '' }))}
      seriler={[{ ad: 'Suyun buhar basıncı', renk: '#0369a1', isaret: 'daire', noktalar: hepsi.map(({ p }) => [kaynamaSicakligi(p), p]), egri: Array.from({ length: 61 }, (_, i) => [i * 2, buharBasinci('su', i * 2)] as [number, number]).filter(([, p]) => p <= 200) }]}
    />
  )
}

/** Görev 3: iki yükseklik, çay ve grafik */
export function Panel3({ veri, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K6Veri
  if (!secimler.g3) return null
  const olculdu = (h: Yukseklik) => h === 0 || !!v.g3?.includes(h)
  return (
    <>
      <p className="mt-4">{GOREVLER.g3.metin2}</p>
      <Secim ad="Yükseklik" deger={b.yukseklik} sec={(h) => yap((x) => x.yukseklikSec(h))} secenekler={YUKSEKLIKLER.map((id) => ({ id, ad: `${id} m`, alt: YERLER[id] }))} />
      <OcakSecimi />
      <Bekle />
      <Button className="mt-1" variant="outline" disabled={!b.kayniyor || b.demleme !== null} onClick={() => yap((x) => x.demle())}>
        <Coffee aria-hidden /> Çayı 5 dakika demle
      </Button>
      <Satir2>{b.demleme === null ? '' : b.demleme < 1 ? `Demleniyor: ${sure(b.demleme * 300)}` : `Çay hazır: ${cayRengi(b.sicaklik).toLocaleLowerCase('tr')}.`}</Satir2>
      <Olcumler
        kart={false}
        baslik="Görev 3 ölçümleri"
        basliklar={['Yükseklik', 'Dış basınç', 'Kaynama sıcaklığı', '5 dakika sonra çay']}
        satirlar={YUKSEKLIKLER.map((h): Satir => {
          const p = havaBasinci(h)
          const t = kaynamaSicakligi(p)
          return { id: `${h} m`, ad: bitisik(`${h} m`), hucreler: [olculdu(h) || b.yukseklik === h ? bitisik(kpa(p)) : <Bos />, olculdu(h) ? bitisik(derece(t)) : <Bos />, h === 0 || v.cay?.includes(h) ? cayRengi(t) : <Bos />] }
        })}
      />
      <BuharGrafigi basinclar={YUKSEKLIKLER.filter(olculdu).map((h) => ({ ad: `${h} m`, p: havaBasinci(h) }))} />
    </>
  )
}

const G4: { id: string; kap: string; p: number }[] = [
  { id: 'v20', kap: 'Vakum kabı', p: buharBasinci('su', 20) },
  { id: 'v60', kap: 'Vakum kabı', p: buharBasinci('su', 60) },
  { id: 'cay', kap: 'Açık çaydanlık, deniz kıyısı', p: DENIZ },
  { id: 'duduklu', kap: 'Düdüklü tencere, deniz kıyısı', p: DENIZ + DUDUKLU_FARK },
]
/** Görev 4: vakum kabı ve düdüklü tencere */
export function Panel4({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K6Veri
  const dudukluda = b.duzen === 'duduklu'
  return (
    <>
      <Secim
        ad="Düzenek"
        deger={dudukluda ? 'duduklu' : b.vakumSu}
        sec={(x) => yap((y) => (x === 'duduklu' ? !dudukluda && (y.dudukluCalistir(), y.gucSec(0)) : y.vakumSec(x)))}
        secenekler={[{ id: 60 as const, ad: 'Vakum kabı', alt: "60 °C'taki su" }, { id: 20 as const, ad: 'Vakum kabı', alt: "20 °C'taki su" }, { id: 'duduklu' as const, ad: 'Düdüklü', alt: 'deniz kıyısı' }]}
      />
      {dudukluda ? (
        <Button className="mt-4" disabled={b.guc > 0} onClick={() => yap((x) => x.dudukluCalistir())}><Soup aria-hidden /> Düdüklüyü çalıştır</Button>
      ) : (
        <Button className="mt-4" disabled={b.pompa || b.kayniyor} onClick={() => yap((x) => x.havayiCek())}><Wind aria-hidden /> Havayı çek</Button>
      )}
      <Satir2>
        {b.kayniyor ? `Su ${derece(b.suSicakligi, 0)}'ta kaynıyor.` : b.pompa ? 'Pompa havayı çekiyor, basınç düşüyor.' : dudukluda && b.guc ? NOT.bekle : ''}
      </Satir2>
      <Olcumler
        kart={false}
        baslik="Görev 4 ölçümleri"
        basliklar={['Kap', 'Suyun üstündeki basınç', 'Kaynama sıcaklığı']}
        satirlar={G4.map(({ id, kap, p }): Satir => {
          const var_ = id === 'cay' || !!v.g4?.includes(id)
          return { id, ad: kap, hucreler: [var_ ? bitisik(kpa(p, id === 'duduklu' ? 0 : 1)) : <Bos />, var_ ? bitisik(derece(kaynamaSicakligi(p), 0)) : <Bos />] }
        })}
      />
    </>
  )
}

// Altı maddenin kaynama sıcaklığına göre sırası (düşükten yükseğe)
const SIRALI = [...KARTLAR[0].satirlar, ...KARTLAR[1].satirlar].map((r) => ({ ad: r[0], t: Number(r[3].replace('−', '-').replace(' °C', '')) })).sort((a, b) => a.t - b.t)
/** Görev 5: kanıt kartları ve sıralama */
export function Panel5({ veri, veriYaz, secimler }: SahneProps) {
  const v = veri as K6Veri
  const acik = (n: number) => !!v.acik?.includes(n)
  const ucuncu = secimler.g5 === 'hidrojen-bagi'
  return (
    <>
      {KARTLAR.map((k, i) => {
        const n = i + 1
        if (n === 3 && !ucuncu) return null
        return acik(n) ? (
          <section key={n} className="mt-4 rounded-lg border-2 border-slate-300 px-3 pt-2.5 pb-3">
            <h5 className="font-semibold">{n}. kart: {k.baslik}</h5>
            <Olcumler kart={false} sikisik baslik={`${n}. kart`} basliklar={k.sutunlar} satirlar={k.satirlar.map(([ad, ...h]): Satir => ({ id: `${n}/${ad}`, ad, hucreler: h.map(bitisik) }))} />
            {n === 3 && <p className="mt-2 text-sm">{NOT.kart3}</p>}
          </section>
        ) : (
          <Button key={n} className="mt-4 mr-2" variant={n === 3 ? 'outline' : 'default'} onClick={() => veriYaz((e) => ekle(e as K6Veri, 'acik', n))}>
            <FlameKindling aria-hidden /> {n}. kartı aç{n === 3 && ' (isteğe bağlı)'}
          </Button>
        )
      })}
      {acik(1) && acik(2) && (
        <KartSiralama
          baslik="Altı maddeyi kaynama sıcaklığına göre, düşükten yükseğe sırala:"
          kartlar={SIRALI.map((x) => x.ad)}
          ilk={[5, 1, 4, 0, 3, 2]}
          yanlis={{ baslik: 'Sırayı yeniden düşün.', metin: 'Kartların son sütununa bak. Eksi değerlerde sıfırdan uzak olan daha düşüktür.' }}
          tamam={!!v.sira}
          bitti={() => veriYaz((e) => ({ ...e, sira: true }))}
        />
      )}
      <BuharGrafigi basinclar={YUKSEKLIKLER.map((h) => ({ ad: `${h} m`, p: havaBasinci(h) }))} ek={G4.filter((x) => x.id !== 'cay').map(({ kap, p }) => ({ ad: kap, p }))} />
    </>
  )
}
