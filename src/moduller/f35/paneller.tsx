import { useState } from 'react'
import { CircleSlash, Hourglass, Minus, Save, Search, Zap } from 'lucide-react'
import { Bos, Olcumler, Secim, Uyari } from '@/bilesenler/deney'
import { Grafik, type GrafikSeri } from '@/bilesenler/Grafik'
import { SayiKutusu } from '@/bilesenler/SayiKutusu'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import { akimYaz, ev, gerilimYaz, sayi, volt } from './bicim'
import { GIZLI, ISIKLAR, ISIK_SIRASI, METALLER, PARLAKLIKLAR, akim, durdurma, durdurmaDenetle, frekans, kinetik, type IsikId, type MetalId } from './fizik'
import { GOREVLER, NOT, YENIDEN_HESAPLA, durdurmaNotu } from './icerik'
import { Bitti, GerilimAyari, IsikDugmesi, IsikSecimi, ParlaklikSecimi } from './kumanda'
import { useLab } from './lab'
import { G1_ISIK, G2_GERILIM, G3_ISIK, G4_METAL, cift, denendi, ekle, metalBitti, olculdu, type F35Veri } from './veri'

// Sayı ile birimi ayrı satırlara düşmez
const bitisik = (s: string) => s.replaceAll(' ', '\u00A0')

/** Görev 1: kırmızı, mavi-yeşil ve mor ışık; parlaklık ve bekletme */
export function Panel1({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as F35Veri
  const satir = (i: IsikId, ad: string, var_: (p: (typeof PARLAKLIKLAR)[number]) => boolean) => ({
    id: ad,
    ad,
    hucreler: PARLAKLIKLAR.map((p) => (var_(p) ? bitisik(akimYaz(akim('sezyum', i, p, 0))) : <Bos />)),
  })
  const [k, ...oteki] = G1_ISIK.map((i) => satir(i, `${ISIKLAR[i].ad}, ${bitisik(ev(ISIKLAR[i].enerji))}`, (p) => !!v.g1?.includes(`${i}/${p}`)))
  return (
    <>
      <IsikDugmesi />
      <IsikSecimi isiklar={G1_ISIK} />
      <ParlaklikSecimi />
      <Button className="mt-4" variant="outline" disabled={!b.hazir || b.isik !== 'kirmizi' || b.bekleme !== null} onClick={() => yap((x) => x.beklet())}>
        <Hourglass aria-hidden /> 1 saat beklet
      </Button>
      <Olcumler
        kart={false}
        baslik="Görev 1 ölçümleri"
        basliklar={['Işık (sezyum)', 'Parlaklık 1', 'Parlaklık 2', 'Parlaklık 4']}
        satirlar={[k, satir('kirmizi', 'Kırmızı, 1 saat bekletme', (p) => !!v.bekle?.includes(p)), ...oteki]}
      />
    </>
  )
}

/** Durdurma gerilimini arama ve kaydetme düğmeleri; altında düzeneğin o anki karşılığı yazar */
function DurdurmaBulucu({ kayitli, kaydet, yokKaydet, ogren }: { kayitli: boolean; kaydet: () => void; yokKaydet?: () => void; ogren?: boolean }) {
  const { b, yap } = useLab()
  const durum = durdurmaDenetle(b.metal, b.isik, b.gerilim)
  const not = !b.hazir
    ? ''
    : kayitli
      ? ogren ? durdurmaNotu(durdurma(b.metal, b.isik)!) : 'Bu ölçüm tabloda duruyor.'
      : { tamam: '', 'akim-var': `${NOT.akimVar}.`, fazla: `${NOT.fazla}.`, cikmiyor: GOREVLER.g4.ipucu }[durum]
  return (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={!b.hazir || b.araniyor || (b.akim === 0 && b.gerilim >= 0)} onClick={() => yap((x) => x.ara())}>
          <Search aria-hidden /> Sıfır noktasını ara
        </Button>
        <Button disabled={!b.hazir || b.kosuyor || durum !== 'tamam' || kayitli} onClick={kaydet}>
          <Save aria-hidden /> Durdurma gerilimini kaydet
        </Button>
        {yokKaydet && (
          <Button variant="outline" disabled={!b.hazir || b.akim > 0 || b.gerilim < 0 || kayitli} onClick={yokKaydet}>
            <CircleSlash aria-hidden /> {NOT.akimYok}
          </Button>
        )}
      </div>
      <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{not}</p>
    </>
  )
}

/** Görev 2: mor ışıkta gerilimi değiştir, durdurma gerilimini üç parlaklıkta bul */
export function Panel2({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const v = veri as F35Veri
  const buldu = !!v.d2?.length
  const v0 = bitisik(volt(durdurma('sezyum', 'mor')!))
  return (
    <>
      <ParlaklikSecimi biten={(p) => !!v.d2?.includes(p)} />
      {/* −0,90 V'luk satır ve düğme, öğrenci değeri kendisi bulunca görünür */}
      <GerilimAyari hazir={G2_GERILIM.filter((x) => x && (x > -0.9 || buldu))} />
      <DurdurmaBulucu ogren kayitli={!!v.d2?.includes(b.parlaklik)} kaydet={() => veriYaz((e) => ekle(e as F35Veri, 'd2', b.parlaklik))} />
      <Olcumler
        kart={false}
        baslik="Görev 2 ölçümleri"
        basliklar={['Gerilim (sezyum, mor)', 'Parlaklık 1', 'Parlaklık 2', 'Parlaklık 4']}
        satirlar={[
          ...G2_GERILIM.filter((x) => x > -0.9 || buldu).map((x) => ({
            id: gerilimYaz(x),
            ad: bitisik(gerilimYaz(x)),
            hucreler: PARLAKLIKLAR.map((p) => (v.g2?.includes(`${x}/${p}`) ? bitisik(akimYaz(akim('sezyum', 'mor', p, x))) : <Bos />)),
          })),
          { id: 'Durdurma gerilimi', ad: 'Durdurma gerilimi', hucreler: PARLAKLIKLAR.map((p) => (v.d2?.includes(p) ? <strong>{v0}</strong> : <Bos />)), vurgu: buldu },
        ]}
      />
    </>
  )
}

const SERI: Record<string, Pick<GrafikSeri, 'renk' | 'isaret' | 'kesik'>> = {
  sezyum: { renk: '#1d4ed8', isaret: 'daire' },
  kalsiyum: { renk: '#b45309', isaret: 'kare', kesik: '11 6' },
  magnezyum: { renk: '#047857', isaret: 'ucgen', kesik: '3 5' },
}
/** Maksimum kinetik enerji-frekans grafiği. Doğru, metalin bütün ölçümleri bitince çizilir. */
function EnerjiGrafigi({ metaller, v, esikle }: { metaller: MetalId[]; v: F35Veri; esikle?: boolean }) {
  const yaz = (x: number) => sayi(x, Number.isInteger(x) ? 0 : 2)
  return (
    <Grafik
      baslik="Maksimum kinetik enerji-frekans grafiği"
      egikAd
      eksendeAd={esikle ? 'eşik frekansı' : undefined}
      x={{ ad: 'Frekans (× 10¹⁴ Hz)', enCok: 14, aralik: 2, yaz }}
      y={{ ad: 'Maksimum kinetik enerji (eV)', enCok: 3, aralik: 1, yaz }}
      seriler={metaller.map((m) => {
        const hazir = esikle && m === 'sezyum'
        const l = ISIK_SIRASI.filter((i) => kinetik(m, i) !== null && (hazir || olculdu(v, m, i)))
        const bitti = hazir || (m === 'sezyum' ? G3_ISIK.every((i) => olculdu(v, m, i)) : metalBitti(v, m))
        const f0 = frekans(METALLER[m].esik)
        return {
          ad: METALLER[m].ad,
          ...SERI[m],
          noktalar: l.map((i) => [frekans(ISIKLAR[i].enerji), kinetik(m, i)!]),
          dogru: bitti ? [[f0, 0], [frekans(5), kinetik(m, 'morotesi2')!]] : undefined,
          eksende: bitti && esikle ? f0 : undefined,
        } satisfies GrafikSeri
      })}
    />
  )
}

/** Görev 3: sezyumda dört ışık, çıkarma ve grafik */
export function Panel3({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const v = veri as F35Veri
  const hepsi = G3_ISIK.every((i) => olculdu(v, 'sezyum', i))
  return (
    <>
      <IsikSecimi isiklar={G3_ISIK} biten={(i) => olculdu(v, 'sezyum', i)} />
      <GerilimAyari />
      <DurdurmaBulucu kayitli={olculdu(v, 'sezyum', b.isik)} kaydet={() => veriYaz((e) => ekle(e as F35Veri, 'd', cift('sezyum', b.isik)))} />
      <Olcumler
        dar
        baslik="Görev 3 ölçümleri"
        basliklar={['Işık (sezyum)', 'Foton enerjisi', 'Durdurma gerilimi', 'Maksimum kinetik enerji', 'Fark']}
        satirlar={G3_ISIK.map((i) => {
          const e = ISIKLAR[i].enerji
          const k = kinetik('sezyum', i)!
          const var_ = olculdu(v, 'sezyum', i)
          return {
            id: ISIKLAR[i].ad,
            ad: <>{ISIKLAR[i].ad}{i === 'mor' && <span className="block text-sm font-normal">(Görev 2'den)</span>}</>,
            hucreler: [ev(e), var_ && volt(k), var_ && ev(k), var_ && v.cikar && ev(e - k)].map((x) => (x ? bitisik(x) : <Bos />)),
          }
        })}
      />
      {!v.cikar && (
        <Button className="mt-3" variant={hepsi ? 'default' : 'outline'} disabled={!hepsi} onClick={() => veriYaz((e) => ({ ...e, cikar: true }))}>
          <Minus aria-hidden /> Çıkar
        </Button>
      )}
      <EnerjiGrafigi metaller={['sezyum']} v={v} />
    </>
  )
}

/** Görev 4: hipotezden sonra kalsiyum ve magnezyum, beşer ışık */
export function Panel4({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as F35Veri
  if (!secimler.g4) return null
  const yaz = (ad: 'd' | 'yok') => veriYaz((e) => ekle(e as F35Veri, ad, cift(b.metal, b.isik)))
  const metaller: MetalId[] = ['sezyum', ...G4_METAL]
  return (
    <>
      <p className="mt-4">{GOREVLER.g4.metin2}</p>
      <Secim
        ad="Tüpteki metal"
        deger={b.metal as (typeof G4_METAL)[number]}
        sec={(m) => yap((x) => x.metalSec(m))}
        secenekler={G4_METAL.map((id) => ({ id, ad: METALLER[id].ad, alt: `${ISIK_SIRASI.filter((i) => denendi(v, id, i)).length} / 5 ışık`, simge: metalBitti(v, id) ? <Bitti /> : undefined }))}
      />
      <IsikSecimi biten={(i) => denendi(v, b.metal, i)} />
      <GerilimAyari />
      <DurdurmaBulucu kayitli={denendi(v, b.metal, b.isik)} kaydet={() => yaz('d')} yokKaydet={() => yaz('yok')} />
      <Olcumler
        baslik="Görev 4, durdurma gerilimleri"
        basliklar={['Metal', ...ISIK_SIRASI.map((i) => `${ISIKLAR[i].ad} ${bitisik(ev(ISIKLAR[i].enerji))}`), 'Eşik enerjisi', 'Eşik frekansı']}
        satirlar={metaller.map((m) => {
          const hazir = m === 'sezyum'
          const bitti = hazir || metalBitti(v, m)
          return {
            id: METALLER[m].ad,
            ad: METALLER[m].ad,
            hucreler: [
              ...ISIK_SIRASI.map((i) => (hazir || denendi(v, m, i) ? (durdurma(m, i) === null ? NOT.akimYok : bitisik(volt(durdurma(m, i)!))) : <Bos />)),
              bitti ? bitisik(ev(METALLER[m].esik)) : <Bos />,
              bitti ? <>{bitisik(`${sayi(frekans(METALLER[m].esik), 2)} ×`)} {bitisik('10¹⁴ Hz')}</> : <Bos />,
            ],
          }
        })}
      />
      <EnerjiGrafigi metaller={metaller} v={v} esikle />
    </>
  )
}

/** Görev 5: adı yazmayan metali eşik enerjisinden bul */
export function Panel5({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as F35Veri
  const [yanlis, setYanlis] = useState(false)
  const [secilen, setSecilen] = useState<MetalId | null>(null)
  const olctu = olculdu(v, GIZLI, 'morotesi1')
  const acildi = secimler.g5 === 'dogru-hesap'
  const k = kinetik(GIZLI, 'morotesi1')!
  const satir = (ad: string, x: string | false | undefined) => ({ id: ad, ad, hucreler: [x ? bitisik(x) : <Bos />] })
  return (
    <>
      <IsikSecimi kapali={ISIK_SIRASI.filter((i) => i !== 'morotesi1' && !(acildi && i === 'morotesi2'))} />
      <GerilimAyari />
      <DurdurmaBulucu kayitli={olculdu(v, GIZLI, b.isik)} kaydet={() => veriYaz((e) => ekle(e as F35Veri, 'd', cift(GIZLI, b.isik)))} />
      <Olcumler
        kart={false}
        baslik="Görev 5 ölçümleri"
        basliklar={['Ölçüm', 'Değer']}
        satirlar={[
          satir('Foton enerjisi (Morötesi 1)', ev(ISIKLAR.morotesi1.enerji)),
          satir('Durdurma gerilimi', olctu && volt(k)),
          satir('Maksimum kinetik enerji', olctu && ev(k)),
          satir('Eşik enerjisi', v.esik5 && ev(METALLER[GIZLI].esik)),
          ...(olculdu(v, GIZLI, 'morotesi2') ? [satir('Durdurma gerilimi (Morötesi 2)', volt(durdurma(GIZLI, 'morotesi2')!))] : []),
        ]}
      />
      <Olcumler
        kart={false}
        baslik="Eşik enerjileri"
        basliklar={['Metal', 'Eşik enerjisi']}
        satirlar={Object.values(METALLER).map((m) => ({ id: `eşik ${m.ad}`, ad: m.ad, hucreler: [bitisik(ev(m.esik))] }))}
      />
      {olctu && !v.esik5 && (
        <SayiKutusu
          ad="Gizli metalin eşik enerjisi"
          birim="eV"
          degisti={() => setYanlis(false)}
          denetle={(x) => {
            const dogru = Math.abs(x - METALLER[GIZLI].esik) < 0.001
            setYanlis(!dogru)
            if (dogru) veriYaz((e) => ({ ...e, esik5: true }))
          }}
        />
      )}
      {v.esik5 && (
        <Secim
          ad="Bu tüpteki metal hangisi?"
          deger={v.metal5 ? GIZLI : secilen}
          sec={(m) => {
            setSecilen(m)
            setYanlis(m !== GIZLI)
            if (m === GIZLI) veriYaz((e) => ({ ...e, metal5: true }))
          }}
          secenekler={(Object.keys(METALLER) as MetalId[]).map((id) => ({ id, ad: METALLER[id].ad, kapali: !!v.metal5 && id !== GIZLI }))}
        />
      )}
      <div aria-live="polite">
        {yanlis && !v.metal5 && <Uyari b={YENIDEN_HESAPLA} />}
        {v.metal5 && <Uyari iyi b={{ baslik: 'Metali buldun.', metin: 'Bu tüpte potasyum var.' }} />}
      </div>
      {acildi && !olculdu(v, GIZLI, 'morotesi2') && b.isik !== 'morotesi2' && (
        <Button className="mt-4" variant="outline" onClick={() => yap((x) => x.isikSec('morotesi2'))}><Zap aria-hidden /> Ölçerek denetle</Button>
      )}
    </>
  )
}
