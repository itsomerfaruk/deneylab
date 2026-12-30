import { useState, type ReactNode } from 'react'
import { Beaker, BrickWall, Calculator, ChartLine, Clock3, FastForward, Gauge, Play, Scale, Target, Zap, ZapOff } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { Grafik } from '@/bilesenler/Grafik'
import { KutulaAyirma } from '@/bilesenler/KutulaAyirma'
import { SayiKutusu } from '@/bilesenler/SayiKutusu'
import { TanimKarti } from '@/bilesenler/TanimKarti'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import { SURE } from './benzetim'
import { degisimYaz, gram, molarAdi, sekerliAdi, tuzluAdi, yuzde } from './bicim'
import { GECIS, MADDE_SIRA, PASIF, PATATES, SAYIM_DAKIKALARI, SEKERLI, TUZLU, YOLLAR, alyuvarHacmi, alyuvarPatlar, degisim, sayim, soganHacmi, suGecisi, suYonu, type MaddeId, type Sekerli, type Tuzlu } from './fizik'
import { ADLAR, GOREVLER, GRUPLAR, MADDELER_TABLO, NOT, PLAN } from './icerik'
import { useLab } from './lab'
import { ELLE, ekle, hesaplandi, olculduMu, type B4Veri } from './veri'

const Durum = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>
const Dugmeler = ({ children }: { children: ReactNode }) => <div className="mt-4 flex flex-wrap gap-2">{children}</div>
const Kutu = ({ children }: { children: string }) => <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{children}</Kalin></p>
const bosluk = (n: number) => Array.from({ length: n }, (_, i) => <Bos key={i} />)

/** Görev 1: iki yöndeki geçişin sayılması */
export function Panel1({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B4Veri
  const mesgul = b.pay !== null || b.hedef !== null
  return (
    <>
      <Dugmeler>
        {b.dk >= 5 && b.dk < 20 ? (
          <Button disabled={mesgul} onClick={() => yap((x) => x.hizlandir())}><FastForward aria-hidden /> 20. dakikaya kadar hızlandır</Button>
        ) : (
          <Button disabled={mesgul} onClick={() => yap((x) => x.dakikaIzle())}><Play aria-hidden /> {b.dk ? 'Bir dakika daha izle' : 'Süreyi başlat'}</Button>
        )}
        <Button variant="outline" disabled={b.dk < 20 || (b.isaretli && b.izleme < SURE.izle)} onClick={() => yap((x) => x.isaretle())}><Target aria-hidden /> Bir taneciği işaretle</Button>
      </Dugmeler>
      <Durum>
        {b.pay !== null ? `${b.dk}. dakika sürüyor; geçenler sayılıyor.` : b.hedef !== null ? `${b.dk}. dakika` : b.isaretli ? (b.izleme >= SURE.izle ? 'İşaretlediğin tanecik hâlâ hareket ediyor.' : 'İşaretlediğin taneciği izle.') : b.dk >= 20 ? 'Tanecik işaretleyip izleyebilirsin.' : ''}
      </Durum>
      <Olcumler
        kart={false}
        sikisik
        baslik="Görev 1 sayımları"
        basliklar={['Süre', 'Solda', 'Sağda', 'Sonraki dakikada soldan sağa', 'Sonraki dakikada sağdan sola', 'Net geçiş']}
        satirlar={SAYIM_DAKIKALARI.map((d): Satir => {
          const s = sayim(d)
          return { id: `${d}. dakika`, ad: `${d}. dakika`, hucreler: v.g1?.includes(d) ? [s.sol, s.sag, s.saga, s.sola, <strong key="n">{s.net ? `${s.net} sağa` : '0'}</strong>] : bosluk(5) }
        })}
      />
      <Grafik
        baslik="İki yandaki tanecik sayısı"
        x={{ ad: 'Süre (dakika)', enCok: 20, aralik: 5, yaz: String }}
        y={{ ad: 'Tanecik sayısı', enCok: 640, aralik: 160, yaz: String }}
        seriler={([['Solda', '#1d4ed8', 'daire', undefined], ['Sağda', '#b45309', 'kare', '10 6']] as const).map(([ad, renk, isaret, kesik], i) => {
          const l = SAYIM_DAKIKALARI.filter((d) => v.g1?.includes(d)).map((d): [number, number] => [d, i ? sayim(d).sag : sayim(d).sol])
          const son = l.at(-1)?.[0] ?? -1
          return { ad, renk, isaret, kesik, noktalar: l, egri: Array.from({ length: son + 1 }, (_, d): [number, number] => [d, i ? sayim(d).sag : sayim(d).sol]) }
        })}
      />
      {olculduMu('g1', v) && <Kutu>{NOT.difuzyon}</Kutu>}
    </>
  )
}

const KARISIK: MaddeId[] = ['glikoz', 'bakteri', 'su', 'sodyum', 'oksijen', 'salgi', 'potasyum', 'karbondioksit']
/** Görev 2: sekiz madde, dört nitelik, iki ayırma */
export function Panel2({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B4Veri
  const m = (id: MaddeId) => MADDELER_TABLO[MADDE_SIRA.indexOf(id)]
  const izlendi = (id: MaddeId) => +!!v.acik?.includes(id) + +!!v.kesik?.includes(id)
  const hepsi = MADDE_SIRA.every((x) => izlendi(x) === 2)
  const kart = KARISIK.map((id) => ({ id, ad: m(id).ad }))
  return (
    <>
      <Secim ad="İzlenecek madde" deger={b.madde} sec={(id) => yap((x) => x.maddeSec(id))} secenekler={KARISIK.map((id) => ({ id, ad: m(id).ad, alt: izlendi(id) === 2 ? '✓ kaydedildi' : v.acik?.includes(id) ? 'enerjiyi kes' : v.kesik?.includes(id) ? 'enerjiyi aç' : undefined }))} />
      <Dugmeler>
        <Button variant={b.enerji ? 'default' : 'outline'} onClick={() => yap((x) => x.enerjiAyarla(!x.enerji))}>{b.enerji ? <><ZapOff aria-hidden /> Enerjiyi kes</> : <><Zap aria-hidden /> Enerjiyi aç</>}</Button>
      </Dugmeler>
      <Durum>{b.madde && !b.gozlendi ? `${m(b.madde).ad} izleniyor.` : b.madde && izlendi(b.madde) < 2 ? (b.enerji ? 'Şimdi enerjiyi kes ve yeniden izle.' : 'Şimdi enerjiyi aç ve yeniden izle.') : ''}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Sekiz maddenin nitelikleri"
        basliklar={['Madde', 'Büyüklük', 'Geçiş yönü', 'Protein gerekir mi?', 'Enerji kesilince']}
        satirlar={MADDE_SIRA.map((id): Satir => {
          const x = m(id)
          const a = !!v.acik?.includes(id)
          return { id: x.ad, ad: x.ad, hucreler: [...(a ? [x.buyukluk, x.yon, x.protein] : bosluk(3)), v.kesik?.includes(id) ? <strong key="e">{x.enerji}</strong> : <Bos key="e" />] }
        })}
      />
      {v.acik?.some((x) => x === 'sodyum' || x === 'potasyum') && <Kutu>{NOT.iyon}</Kutu>}
      {hepsi && (
        <>
          <KutulaAyirma geriDoner baslik="1. ayırma: hücre enerji harcıyor mu?" kartlar={kart.map((k) => ({ ...k, kutu: PASIF.includes(GECIS[k.id].yol) ? 'Pasif taşıma' : 'Enerji harcanan geçişler' }))} kutular={['Pasif taşıma', 'Enerji harcanan geçişler']} yanlis={GRUPLAR.yanlis} tamam={!!v.grup} bitti={() => veriYaz((e) => ({ ...e, grup: true }))} />
          {v.grup && <KutulaAyirma geriDoner baslik="2. ayırma: geçiş yolunun adı" kartlar={kart.map((k) => ({ ...k, kutu: GECIS[k.id].yol }))} kutular={YOLLAR} yanlis={{ baslik: 'Kaydına bak.', metin: 'Protein gerekiyor muydu, yönü çoktan aza mıydı, kesecik oluştu mu?' }} tamam={!!v.ad} bitti={() => veriYaz((e) => ({ ...e, ad: true }))} />}
          {v.ad && <Kutu>{GRUPLAR.metin}</Kutu>}
        </>
      )}
    </>
  )
}

const GORUNUS: Record<Tuzlu, string> = { 0.9: 'Ortası çukur disk', 1.8: 'Büzüşmüş, kenarları girintili', 0.6: 'Şişkin', 0: 'Zar yırtıldı' }
const TUZ: Record<Tuzlu, string> = { 0.9: 'Hücrenin içine denk', 1.8: 'İki katı', 0.6: 'Üçte ikisi', 0: 'Yok' }
export function alyuvarSatiri(t: Tuzlu): string[] {
  const p = alyuvarPatlar(t)
  return [TUZ[t], p ? 'Ölçülemez; hücre patladı' : yuzde(alyuvarHacmi(t)), suYonu(suGecisi(p ? 160 : alyuvarHacmi(t))), t ? 'Yok denecek kadar az' : 'Yok', GORUNUS[t]]
}
const ALYUVAR_BASLIK = ['Çözelti', 'Dışarıdaki tuz', 'Hücrenin hacmi', 'Zardan geçen su', 'Zardan geçen tuz', 'Görünüş']

/** Görev 3: alyuvar dört çözeltide */
export function Panel3({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B4Veri
  if (!secimler.g3) return null
  const yaz = (f: (e: B4Veri) => B4Veri) => veriYaz((e) => f(e as B4Veri))
  return (
    <>
      <p className="mt-4"><Kalin>{GOREVLER.g3.metin2}</Kalin></p>
      <Secim ad="Alyuvarın konduğu çözelti" deger={b.tuzlu} sec={(t) => yap((x) => x.cozeltiSec(t))} secenekler={TUZLU.map((t) => ({ id: t as Tuzlu, ad: tuzluAdi(t), alt: v.g3?.includes(t) ? '✓ ölçüldü' : undefined, kapali: !b.yerlesti }))} />
      <Secim ad="Sayaç" deger={b.sayac} sec={(s) => { yap((x) => (x.sayac = s)); if (s === 'tuz' && b.degisti) yaz((e) => ({ ...e, tuz: true })) }} secenekler={[{ id: 'su' as const, ad: 'Su' }, { id: 'tuz' as const, ad: 'Tuz', alt: v.tuz ? '✓ okundu' : undefined, kapali: !b.degisti }]} />
      <Dugmeler>
        <Button disabled={!b.yerlesti || !!v.g3?.includes(b.tuzlu)} onClick={() => yaz((e) => ekle(e, 'g3', b.tuzlu))}><Gauge aria-hidden /> Hacmi ölç</Button>
      </Dugmeler>
      <Durum>{!b.yerlesti ? (b.patladi ? 'Zar yırtıldı.' : 'Bekle, hücrenin hacmi değişiyor.') : TUZLU.every((t) => v.g3?.includes(t)) && !v.tuz ? 'Tuz sayacını da oku.' : ''}</Durum>
      <Olcumler dar sikisik baslik="Alyuvarın ölçümleri" basliklar={ALYUVAR_BASLIK} satirlar={TUZLU.map((t): Satir => ({ id: tuzluAdi(t), ad: tuzluAdi(t), hucreler: v.g3?.includes(t) ? alyuvarSatiri(t).map((x, i) => (i === 3 && !v.tuz ? <Bos key={i} /> : i === 1 ? <strong key={i}>{x}</strong> : x)) : bosluk(5) }))} />
      {olculduMu('g3', v) && <Kutu>{NOT.ozmoz}</Kutu>}
      <Adlar />
    </>
  )
}
const Adlar = () => (
  <details className="mt-4 rounded-lg border px-4 py-1">
    <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-primary">İsteğe bağlı: Bu ortamların adı var mı?</summary>
    <p className="mb-3"><Kalin>{ADLAR}</Kalin></p>
  </details>
)

const SEKER: Record<Sekerli, [string, string]> = { 0.3: ['Hücrenin içine denk', 'Yerinde'], 0.6: ['İki katı', 'Yerinde; renkli bölüm duvardan ayrıldı'], 0: ['Yok', 'Çok az gerildi; hücre sertleşti, patlamadı'] }
export const soganSatiri = (s: Sekerli): string[] => [SEKER[s][0], yuzde(soganHacmi(s)), SEKER[s][1]]

/** Görev 4: soğan hücresi */
export function Panel4({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B4Veri
  const yaz = (f: (e: B4Veri) => B4Veri) => veriYaz((e) => f(e as B4Veri))
  const [acik, setAcik] = useState(false)
  return (
    <>
      <Secim ad="Soğan zarının konduğu çözelti" deger={b.sekerli} sec={(t) => yap((x) => x.cozeltiSec(t))} secenekler={SEKERLI.map((t) => ({ id: t as Sekerli, ad: sekerliAdi(t), alt: v.g4?.includes(t) && v.duvar?.includes(t) ? '✓ ölçüldü' : undefined, kapali: !b.yerlesti }))} />
      <Dugmeler>
        <Button disabled={!b.yerlesti || !!v.g4?.includes(b.sekerli)} onClick={() => yaz((e) => ekle(e, 'g4', b.sekerli))}><Gauge aria-hidden /> Hacmi ölç</Button>
        <Button variant="outline" disabled={!b.yerlesti || !!v.duvar?.includes(b.sekerli)} onClick={() => yaz((e) => ekle(e, 'duvar', b.sekerli))}><BrickWall aria-hidden /> Duvara bak</Button>
      </Dugmeler>
      <Durum>{!b.yerlesti ? 'Bekle, zarın içindeki bölüm değişiyor.' : ''}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Soğan hücresinin ölçümleri"
        basliklar={['Çözelti', 'Dışarıdaki çözünmüş madde', 'Zarın içindeki bölümün hacmi', 'Hücre duvarı']}
        satirlar={SEKERLI.map((t): Satir => {
          const s = soganSatiri(t)
          const [h, d] = [v.g4?.includes(t), v.duvar?.includes(t)]
          return { id: sekerliAdi(t), ad: sekerliAdi(t), hucreler: [h || d ? s[0] : <Bos key="a" />, h ? <strong key="h">{s[1]}</strong> : <Bos key="b" />, d ? s[2] : <Bos key="c" />] }
        })}
      />
      <Dugmeler>
        <Button variant="outline" aria-expanded={acik} onClick={() => { setAcik(!acik); yaz((e) => (e.kiyas ? e : { ...e, kiyas: true })) }}>Alyuvarın tablosuyla karşılaştır</Button>
      </Dugmeler>
      {acik && <Olcumler dar sikisik baslik="Görev 3'ten: alyuvar" basliklar={['Çözelti', 'Dışarıdaki tuz', 'Hücrenin hacmi', 'Görünüş']} satirlar={([1.8, 0] as const).map((t): Satir => { const s = alyuvarSatiri(t); return { id: `alyuvar ${t}`, ad: `Alyuvar, ${tuzluAdi(t).toLocaleLowerCase('tr')}`, hucreler: [s[0], s[1], s[4]] } })} />}
      {olculduMu('g4', v) && <Kutu>{NOT.duvar}</Kutu>}
      <Adlar />
    </>
  )
}

/** Görev 5: patates deneyi */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B4Veri
  const yaz = (f: (e: B4Veri) => B4Veri) => veriYaz((e) => f(e as B4Veri))
  const [hata, setHata] = useState<'isaret' | 'yanlis' | null>(null)
  if (!v.plan) return <TanimKarti baslik="Deney planı kartı" metin={PLAN.cumle} ekSecenekler={PLAN.ek} yanlis={PLAN.yanlis} tamam={false} bitti={() => yaz((e) => ({ ...e, plan: true }))} dugme="Planı denetle" />
  const tarti = v.tarti ?? 0
  const sira = ELLE.find((i) => !hesaplandi(v, i))
  const hesapBitti = PATATES.every((_, i) => hesaplandi(v, i))
  const tartilan = b.tartilan
  return (
    <>
      <p className="mt-4"><Kalin>{GOREVLER.g5.metin2}</Kalin></p>
      <Dugmeler>
        <Button disabled={b.asama !== 'hazir' && b.asama !== 'bitti'} onClick={() => yap((x) => x.tart())}><Scale aria-hidden /> {b.asama === 'bitti' || tarti > 1 ? 'Kurula ve yeniden tart' : 'Parçaları tart'}</Button>
        <Button disabled={b.asama !== 'tartildi'} onClick={() => yap((x) => x.koy())}><Beaker aria-hidden /> Çözeltilere koy</Button>
        <Button disabled={b.asama !== 'cozeltide'} onClick={() => yap((x) => x.bekle())}><Clock3 aria-hidden /> 30 dakika bekle</Button>
      </Dugmeler>
      <Durum>{tartilan !== null ? `${molarAdi(PATATES[tartilan][0])}: ${gram(b.terazi)}` : b.asama === 'bekliyor' ? `${Math.round(b.sureDk)}. dakika` : b.asama === 'bitti' ? '30 dakika doldu.' : ''}</Durum>
      <Secim ad="Yakından bakılan beher" deger={b.beher} sec={(i) => yap((x) => (x.beher = i))} secenekler={PATATES.map(([m], i) => ({ id: i, ad: molarAdi(m) }))} />
      <Olcumler
        kart={false}
        sikisik
        baslik="Patates parçalarının kütlesi"
        basliklar={['Sorbitol konsantrasyonu', 'İlk kütle', 'Son kütle', 'Kütledeki değişim']}
        satirlar={PATATES.map(([m, ilk, son], i): Satir => {
          const [bir, iki] = [tarti >= 1 || (b.asama === 'tartiliyor' && i <= tartilan!), tarti >= 2 || (b.asama === 'yenidenTartiliyor' && i <= tartilan!)]
          return { id: molarAdi(m), ad: `${molarAdi(m)}${i ? '' : ' (saf su)'}`, hucreler: [bir ? gram(ilk) : <Bos key="a" />, iki ? gram(son) : <Bos key="b" />, hesaplandi(v, i) ? <strong key="d">{degisimYaz(degisim(ilk, son))}</strong> : <Bos key="c" />], vurgu: tarti >= 2 && i === sira }
        })}
      />
      {tarti >= 2 && sira !== undefined && (
        <div className="mt-3 rounded-lg border-2 border-primary/40 px-4 py-3">
          <p>{molarAdi(PATATES[sira][0])}: ilk kütle <strong>{gram(PATATES[sira][1])}</strong>, son kütle <strong>{gram(PATATES[sira][2])}</strong></p>
          <SayiKutusu key={sira} ad="Kütledeki değişim" birim="%" degisti={() => setHata(null)} denetle={(x) => {
            const d = degisim(PATATES[sira][1], PATATES[sira][2])
            if (Math.abs(x - d) < 0.11) { setHata(null); return yaz((e) => ekle(e, 'hesap', sira)) }
            setHata(Math.abs(x + d) < 0.11 ? 'isaret' : 'yanlis')
          }} />
          <div aria-live="polite">
            {hata === 'yanlis' && <Uyari b={{ baslik: 'Yeniden hesapla.', metin: '(son kütle − ilk kütle) ÷ ilk kütle × 100. Virgülden sonra bir basamak yeter.' }} />}
            {hata === 'isaret' && <Uyari b={{ baslik: 'Sayı doğru, işaretine bak.', metin: 'Parça ağırlaştıysa değişim artı, hafiflediyse eksidir.' }} />}
          </div>
        </div>
      )}
      {tarti >= 2 && sira === undefined && (
        <Dugmeler>
          <Button disabled={hesapBitti} onClick={() => yaz((e) => ({ ...e, hepsi: true }))}><Calculator aria-hidden /> Kalanları da hesapla</Button>
          <Button disabled={!hesapBitti || !!v.grafik} onClick={() => yaz((e) => ({ ...e, grafik: true }))}><ChartLine aria-hidden /> Grafiği çiz</Button>
        </Dugmeler>
      )}
      {v.grafik && (() => {
        const l = PATATES.map(([m, a, s]): [number, number] => [m, degisim(a, s)])
        return <Grafik baslik="Kütledeki değişim" x={{ ad: 'Sorbitol konsantrasyonu (M)', enCok: 0.8, aralik: 0.2, yaz: (x) => molarAdi(x).replace(' M', '') }} y={{ ad: 'Kütledeki değişim (%)', enAz: -20, enCok: 20, aralik: 10, yaz: (x) => (Number.isInteger(x) ? String(x).replace('-', '−') : degisimYaz(x).replace('%', '')) }} seriler={[{ ad: 'Patates parçaları', renk: '#1d4ed8', isaret: 'daire', noktalar: l, egri: l }]} />
      })()}
    </>
  )
}
