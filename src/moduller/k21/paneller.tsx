import { useState } from 'react'
import { Calculator } from 'lucide-react'
import { Bos, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { Grafik } from '@/bilesenler/Grafik'
import { KartSiralama } from '@/bilesenler/KartSiralama'
import { SayiKutusu } from '@/bilesenler/SayiKutusu'
import { TanimKarti } from '@/bilesenler/TanimKarti'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import { ORNEKLER, type OrnekId } from './baslangic'
import { buyukHarfle, iletkenlikYaz, ml, mmol, mmolH, molar, sayi } from './bicim'
import { DAMLA, durum, esDegerlik } from './fizik'
import { GOREVLER, NOT, PLAN, TANIM, YENIDEN_HESAPLA } from './icerik'
import { DonumBildirimi, MuslukKumandasi, YeniOrnek } from './kumanda'
import { useLab } from './lab'
import { G1_SATIR, G2_SATIR, denemeler, g1Durumu, g4Ciftleri, okunan, tamlar, type K21Veri } from './veri'

const bitisik = (s: string) => s.replaceAll(' ', '\u00A0')
const mmol3 = (x: number) => `${sayi(x, 3)} mmol`

/** Öğrencinin geldiği yere kadar, ölçülen eğri: metre akış boyunca açıktı */
const egri = (son: number, f: (v: number) => number): [number, number][] =>
  Array.from({ length: Math.round(son / DAMLA / 2) + 1 }, (_, i) => [i * DAMLA * 2, f(i * DAMLA * 2)])

const Kosul = ({ tamam, children }: { tamam: boolean; children: string }) => (
  <li className={tamam ? 'text-emerald-800' : ''}>{tamam ? '✓ ' : '• '}{children}{tamam && <span className="sr-only"> (tamam)</span>}</li>
)

/** Görev 1: pH metreyle titrasyon */
export function Panel1({ veri }: SahneProps) {
  const { b } = useLab()
  const v = veri as K21Veri
  const o = ORNEKLER.g1
  const l = okunan(v, 'g1')
  const d = g1Durumu(v)
  const son = l.at(-1) ?? 0
  const kacan = denemeler(v, 'g1').filter((x) => x.tur !== 'tam')
  return (
    <>
      <MuslukKumandasi />
      <DonumBildirimi not={NOT.donum} />
      <YeniOrnek one={!!b.donum && b.donum.tur !== 'tam' && !d.renk} />
      <ul className="mt-3 text-sm font-semibold tabular-nums" aria-label="Bu görevde yapılacak okumalar">
        <Kosul tamam={d.once >= 3}>{`0 ile 24 mL arasında ${Math.min(3, d.once)} / 3 okuma`}</Kosul>
        <Kosul tamam={d.sonra >= 3}>{`24 mL'den sonra ${Math.min(3, d.sonra)} / 3 okuma`}</Kosul>
        <Kosul tamam={d.renk}>İlk kalıcı pembe, damla damla</Kosul>
      </ul>
      <Olcumler
        kart={false}
        baslik="Görev 1 ölçümleri"
        basliklar={['Eklenen NaOH', 'Kaptaki H⁺', 'pH', 'Renk']}
        satirlar={[
          ...G1_SATIR.filter((x) => l.includes(x)).map((x): Satir => {
            const s = durum(o, x)
            return { id: ml(x), ad: bitisik(ml(x)), hucreler: [bitisik(mmolH(s.h)), sayi(s.ph, 2), buyukHarfle(s.renk)], vurgu: d.renk && x === 25.05 }
          }),
          ...kacan.map((x, i): Satir => ({ id: `kaçan ${i + 1}`, ad: bitisik(ml(x.v)), hucreler: ['', '', 'kaçtı'] })),
        ]}
      />
      <p className="mt-1.5 text-sm text-slate-700">Bütün okumaların grafikte; tabloda bir bölümü yazar.</p>
      <Grafik
        baslik="pH-eklenen NaOH grafiği"
        x={{ ad: 'Eklenen NaOH (mL)', enCok: 50, aralik: 10, yaz: String }}
        y={{ ad: 'pH', enCok: 14, aralik: 2, yaz: String }}
        dikey={d.renk ? [{ x: esDegerlik(o), ad: 'eş değerlik noktası' }] : []}
        seriler={[{ ad: 'Okunan pH', renk: '#be185d', isaret: 'daire', noktalar: l.map((x) => [x, durum(o, x).ph]), egri: egri(son, (x) => durum(o, x).ph) }]}
      />
    </>
  )
}

/** Görev 2: hipotezden sonra iletkenlik */
export function Panel2({ veri, secimler }: SahneProps) {
  const v = veri as K21Veri
  if (!secimler.g2) return null
  const o = ORNEKLER.g2
  const l = okunan(v, 'g2')
  const hepsi = G2_SATIR.every((x) => l.includes(x))
  return (
    <>
      <p className="mt-4">{GOREVLER.g2.metin2}</p>
      <MuslukKumandasi />
      <YeniOrnek />
      <Olcumler
        dar
        sikisik
        baslik="Görev 2 ölçümleri"
        basliklar={['Eklenen NaOH', 'H⁺', 'OH⁻', 'Na⁺', 'Cl⁻', 'İletkenlik']}
        satirlar={G2_SATIR.map((x) => {
          const s = durum(o, x)
          return { id: ml(x), ad: bitisik(ml(x)), hucreler: l.includes(x) ? [mmol(s.h), mmol(s.oh), mmol(s.na), mmol(s.cl), iletkenlikYaz(s.iletkenlik)].map(bitisik) : Array.from({ length: 5 }, () => <Bos />), vurgu: hepsi && x === 25 }
        })}
      />
      <p className="mt-1.5 text-sm text-slate-700">{NOT.sifir}</p>
      <Grafik
        baslik="İletkenlik-eklenen NaOH grafiği"
        x={{ ad: 'Eklenen NaOH (mL)', enCok: 50, aralik: 10, yaz: String }}
        y={{ ad: 'İletkenlik (mS/cm)', enCok: 50, aralik: 10, yaz: String }}
        dikey={hepsi ? [{ x: esDegerlik(o), ad: 'eş değerlik noktası' }] : []}
        seriler={[{ ad: 'Okunan iletkenlik', renk: '#0f766e', isaret: 'kare', noktalar: G2_SATIR.filter((x) => l.includes(x)).map((x) => [x, durum(o, x).iletkenlik]), egri: egri(l.at(-1) ?? 0, (x) => durum(o, x).iletkenlik) }]}
      />
    </>
  )
}

const G3 = [['a060', 0.06], ['g1', 0.1], ['a140', 0.14]] as const
/** Görev 3: farklı derişimde iki asit, milimoller ve tanım kartı */
export function Panel3({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K21Veri
  const harcanan = (o: OrnekId) => (o === 'g1' ? 25.05 : tamlar(v, o)[0]?.v)
  const hepsi = G3.every(([o]) => harcanan(o))
  return (
    <>
      <Secim
        ad="Erlenmayerdeki asit (25,00 mL)"
        deger={b.ornekId}
        sec={(id) => yap((x) => x.hazirla(id))}
        secenekler={(['a060', 'a140'] as const).map((id) => ({ id, ad: `${molar(ORNEKLER[id].derisim)} HCl`, alt: harcanan(id) ? '✓ titre edildi' : 'titre edilecek', kapali: b.mesgul }))}
      />
      <MuslukKumandasi son />
      <DonumBildirimi />
      <YeniOrnek one={!!b.donum && b.donum.tur !== 'tam'} />
      <Olcumler
        baslik="Görev 3 ölçümleri"
        basliklar={['HCl (25,00 mL)', 'Asitteki H⁺', 'Harcanan 0,100 M NaOH (ilk kalıcı pembe)', 'Eklenen OH⁻']}
        satirlar={G3.flatMap(([o, m]): Satir[] => {
          const h = harcanan(o)
          return [
            { id: molar(m), ad: <>{bitisik(molar(m))}{o === 'g1' && <span className="block text-sm font-normal">(Görev 1'den)</span>}</>, hucreler: [v.hesap ? bitisik(mmol(m * 25)) : <Bos />, h ? bitisik(ml(h)) : <Bos />, v.hesap && h ? bitisik(mmol3(0.1 * h)) : <Bos />] },
            ...(o === 'g1' ? [] : denemeler(v, o).filter((x) => x.tur !== 'tam').map((x, i): Satir => ({ id: `${molar(m)} kaçan ${i + 1}`, ad: bitisik(molar(m)), hucreler: ['', `${bitisik(ml(x.v))}, kaçtı`, ''] }))),
          ]
        })}
      />
      {!v.hesap && (
        <Button className="mt-3" variant={hepsi ? 'default' : 'outline'} disabled={!hepsi} onClick={() => veriYaz((e) => ({ ...e, hesap: true }))}>
          <Calculator aria-hidden /> Hesapla
        </Button>
      )}
      {v.hesap && <TanimKarti baslik="Tanım kartı" metin={TANIM.metin} ekSecenekler={TANIM.ek} yanlis={TANIM.yanlis} tamam={!!v.tanim} bitti={() => veriYaz((e) => ({ ...e, tanim: true }))} />}
    </>
  )
}

/** Yazılan derişimi denetleyen kutu */
function DerisimKutusu({ ad, aralik, bitti }: { ad: string; aralik: [number, number]; bitti: () => void }) {
  const [yanlis, setYanlis] = useState(false)
  return (
    <>
      <SayiKutusu
        ad={ad}
        birim="M"
        degisti={() => setYanlis(false)}
        denetle={(x) => {
          const dogru = x >= aralik[0] - 1e-9 && x <= aralik[1] + 1e-9
          setYanlis(!dogru)
          if (dogru) bitti()
        }}
      />
      <div aria-live="polite">{yanlis && <Uyari b={YENIDEN_HESAPLA} />}</div>
    </>
  )
}

/** Görev 4: deney planı, kaba ve dikkatli denemeler, derişim */
export function Panel4({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const v = veri as K21Veri
  const plan = (
    <KartSiralama
      baslik={PLAN.metin}
      kartlar={PLAN.kartlar}
      ilk={[2, 4, 0, 3, 1]}
      yanlis={PLAN.yanlis}
      tamam={!!v.plan}
      bitti={() => veriYaz((e) => ({ ...e, plan: true }))}
    />
  )
  if (!v.plan) return plan
  const { kaba, dikkatli, uyumlu } = g4Ciftleri(v)
  let n = 0
  const l = denemeler(v, 'g4')
  const satirlar = l.map((x, i): Satir => {
    if (x === kaba) return { id: 'Kaba', ad: 'Kaba', hucreler: [bitisik(ml(x.v)), 'Hayır; yalnızca yer gösterir'] }
    if (x.tur !== 'tam') return { id: `${i + 1}. örnek`, ad: `${i + 1}. örnek`, hucreler: [bitisik(ml(x.v)), 'Hayır; nokta kaçtı'] }
    n++
    return { id: `${n}. dikkatli`, ad: `${n}. dikkatli`, hucreler: [bitisik(ml(x.v)), 'Evet'], vurgu: uyumlu && dikkatli.includes(x) }
  })
  const ort = uyumlu ? (dikkatli[0].v + dikkatli[1].v) / 2 : 0
  return (
    <>
      <details className="mt-3">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary">Deney planını göster</summary>
        <ol className="list-decimal space-y-1 pl-5">{PLAN.kartlar.map((k) => <li key={k}>{k}</li>)}</ol>
      </details>
      <MuslukKumandasi son />
      <DonumBildirimi kabaOlur={b.donum !== null && l.at(-1) === kaba} />
      <YeniOrnek one={!!b.donum && !uyumlu} />
      {satirlar.length > 0 && <Olcumler kart={false} baslik="Görev 4 denemeleri" basliklar={['Deneme', 'Harcanan 0,100 M NaOH', 'Kullanılır mı?']} satirlar={satirlar} />}
      <p className="mt-2 text-sm font-semibold" aria-live="polite">
        {!kaba ? 'Sırada: kaba deneme' : uyumlu ? `Dikkatli denemelerin ortalaması: ${ml(ort)}` : `Sırada: ${Math.min(2, dikkatli.length + 1)}. dikkatli deneme`}
      </p>
      {uyumlu && !v.derisim4 && <DerisimKutusu ad="Asidin derişimi" aralik={[0.081, 0.083]} bitti={() => veriYaz((e) => ({ ...e, derisim4: true }))} />}
      {uyumlu && v.derisim4 && (
        <>
          <Olcumler
            kart={false}
            baslik="Görev 4 hesabı"
            basliklar={['Hesap', 'Değer']}
            satirlar={[
              { id: 'Eklenen OH⁻', ad: 'Eklenen OH⁻', hucreler: [`0,100 M × ${ml(ort)} = ${mmol3(0.1 * ort)}`] },
              { id: 'Asidin derişimi', ad: 'Asidin derişimi', hucreler: [`${mmol3(0.1 * ort)} ÷ 25,00 mL = ${molar((0.1 * ort) / 25, 4)}`] },
            ]}
          />
          <Uyari iyi b={{ baslik: 'Derişimi buldun.', metin: NOT.etiket }} />
        </>
      )}
    </>
  )
}

/** Görev 5: bilinmeyen baz, büretten asit */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const { b } = useLab()
  const v = veri as K21Veri
  const h = tamlar(v, 'g5')[0]?.v
  const satir = (ad: string, x: string | number | boolean | undefined): Satir => ({ id: ad, ad, hucreler: [x || <Bos />] })
  return (
    <>
      <MuslukKumandasi son />
      <DonumBildirimi />
      <YeniOrnek one={!!b.donum && !h} />
      <Olcumler
        kart={false}
        baslik="Görev 5 ölçümleri"
        basliklar={['Ölçüm', 'Değer']}
        satirlar={[
          satir('Harcanan 0,100 M HCl', h && bitisik(ml(h))),
          satir('Eklenen H⁺', h && v.derisim5 && bitisik(mmol3(0.1 * h))),
          satir('Bazın derişimi', h && v.derisim5 && `${mmol3(0.1 * h)} ÷ 20,00 mL = ${molar((0.1 * h) / 20)}`),
          ...denemeler(v, 'g5').filter((x) => x.tur !== 'tam').map((x, i): Satir => ({ id: `kaçan ${i + 1}`, ad: 'Kaçan deneme', hucreler: [`${bitisik(ml(x.v))}, kaçtı`] })),
        ]}
      />
      {h && !v.derisim5 && <DerisimKutusu ad="Bazın derişimi" aralik={[0.149, 0.151]} bitti={() => veriYaz((e) => ({ ...e, derisim5: true }))} />}
    </>
  )
}
