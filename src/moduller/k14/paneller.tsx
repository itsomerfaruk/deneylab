import type { ReactNode } from 'react'
import { Beaker, Filter, FlaskConical, Hammer, PackageOpen, RotateCw, Sparkles, Thermometer, Weight, Zap } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { Grafik, type GrafikSeri } from '@/bilesenler/Grafik'
import { KutulaAyirma } from '@/bilesenler/KutulaAyirma'
import { TanimKarti } from '@/bilesenler/TanimKarti'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import { BASINCLAR, G1_DOKULEN, G3_KNO3, GAZ_SICAKLIK, MADDE, SICAKLIKLAR, type G2Madde } from './baslangic'
import { ASETAT_TEPE } from './benzetim'
import { cozYaz, derece, gram, kutleYaz, sayi } from './bicim'
import { ASETAT, ILETIR, co2, cozunurluk, dagilim, doygunluk } from './fizik'
import { AYIR, GOREVLER, NOT, TANIM } from './icerik'
import { useLab } from './lab'
import { G1_SIRA, G2_SIRA, ekle, g2Olculdu, g5Olculdu, type K14Veri } from './veri'

const bitisik = (s: string) => s.replaceAll(' ', '\u00A0')
const Durum = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>
const Dugmeler = ({ children }: { children: ReactNode }) => <div className="mt-4 flex flex-wrap gap-2">{children}</div>

/** Görev 1: üç katı, süzme ve tartma */
export function Panel1({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K14Veri
  const m = b.madde as keyof typeof G1_DOKULEN
  const ucu = G1_SIRA.every((x) => v.g1?.includes(x) && v.ilet?.includes(x))
  const olctu = !!v.ilet?.includes(m)
  const karisti = b.karisiyor && b.dengede
  return (
    <>
      <Secim
        ad="Suya dökülecek madde"
        deger={m}
        sec={(id) => yap((x) => x.maddeSec(id))}
        secenekler={G1_SIRA.map((id) => ({ id, ad: MADDE[id].kisa, alt: v.g1?.includes(id) && v.ilet?.includes(id) ? '✓ ölçüldü' : gram(G1_DOKULEN[id]) }))}
      />
      <Dugmeler>
        <Button disabled={b.toplam > 0 || b.dokme !== null} onClick={() => yap((x) => x.dok())}><Beaker aria-hidden /> Dök</Button>
        <Button disabled={!b.toplam || b.karisiyor} onClick={() => yap((x) => x.karistir())}><RotateCw aria-hidden /> Karıştır</Button>
        <Button disabled={!karisti || olctu} onClick={() => veriYaz((e) => ekle(e as K14Veri, 'ilet', m))}><Zap aria-hidden /> İletkenliği ölç</Button>
        <Button disabled={!karisti || b.suzuldu || b.suzme !== null} onClick={() => yap((x) => x.suzVeTart())}><Filter aria-hidden /> Süz ve tart</Button>
      </Dugmeler>
      <Durum>
        {b.dokme !== null ? 'Dökülüyor.' : b.suzme !== null ? 'Süzülüyor, kurutuluyor, tartılıyor.' : b.suzuldu ? `Terazi: ${gram(b.kati)}` : b.uzun !== null ? 'Karıştırma sürüyor.' : b.toplam && !b.dengede ? `${NOT.bekle}.` : karisti ? (b.uzunBitti || b.ezik ? 'Dipteki katı yine azalmadı.' : 'Dipteki katı artık azalmıyor.') : ''}
      </Durum>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={!karisti || b.suzuldu || b.suzme !== null} onClick={() => yap((x) => x.uzunKaristir())}><RotateCw aria-hidden /> Daha uzun karıştır</Button>
        <Button variant="outline" disabled={!b.toplam || b.ezik || b.suzuldu || b.suzme !== null} onClick={() => yap((x) => x.ez())}><Hammer aria-hidden /> Katıyı ez</Button>
      </div>
      <Olcumler
        dar
        sikisik
        baslik="Görev 1 ölçümleri"
        basliklar={['Madde (20 °C, 100 g su)', 'Dökülen', 'Dipte kalan', 'Çözünen', 'Elektriği iletiyor mu?']}
        satirlar={G1_SIRA.map((id): Satir => {
          const d = dagilim(id, G1_DOKULEN[id], 20)
          const var_ = !!v.g1?.includes(id)
          return { id: MADDE[id].kisa, ad: MADDE[id].kisa, hucreler: [gram(G1_DOKULEN[id]), var_ ? gram(d.kati) : <Bos />, var_ ? <strong>{gram(d.cozunen)}</strong> : <Bos />, v.ilet?.includes(id) ? (ILETIR[id] ? 'Evet' : 'Hayır') : <Bos />] }
        })}
      />
      {ucu && <TanimKarti baslik="Tanım kartı" metin={TANIM.metin} ekSecenekler={TANIM.ek} yanlis={TANIM.yanlis} tamam={!!v.tanim} bitti={() => veriYaz((e) => ({ ...e, tanim: true }))} />}
      {v.tanim && <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{NOT.elektrolit}</Kalin></p>}
    </>
  )
}
function SicaklikSecimi({ biten }: { biten?: (t: number) => boolean }) {
  const { b, yap } = useLab()
  return <Secim ad="Isıtıcının sıcaklığı" deger={b.hedefSicaklik} sec={(t) => yap((x) => x.isit(t as 20))} secenekler={SICAKLIKLAR.map((id) => ({ id: id as number, ad: `${id} °C`, alt: biten?.(id) ? '✓ ölçüldü' : undefined }))} />
}

const SERI: Record<G2Madde, Pick<GrafikSeri, 'renk' | 'isaret' | 'kesik'>> = {
  kno3: { renk: '#1d4ed8', isaret: 'daire' },
  nacl: { renk: '#b45309', isaret: 'kare', kesik: '11 6' },
  seryum: { renk: '#047857', isaret: 'ucgen', kesik: '3 5' },
}
/** Görev 2: üç madde, üç sıcaklık ve grafik */
export function Panel2({ veri, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K14Veri
  if (!secimler.g2) return null
  const m = b.madde as G2Madde
  return (
    <>
      <p className="mt-4">{GOREVLER.g2.metin2}</p>
      <Secim ad="Isıtıcıdaki beher" deger={m} sec={(id) => yap((x) => x.beherSec(id))} secenekler={G2_SIRA.map((id) => ({ id, ad: MADDE[id].kisa, alt: `${SICAKLIKLAR.filter((t) => g2Olculdu(v, id, t)).length} / 3 sıcaklık` }))} />
      <SicaklikSecimi biten={(t) => g2Olculdu(v, m, t as 20)} />
      <Durum>{b.dengede ? `Dipteki katı artık değişmiyor. Çözünmüş: ${cozYaz(b.cozunmus)} g` : b.olay === 'kristal' ? 'Bekle, dipte yeni katı oluşuyor.' : `${NOT.bekle}.`}</Durum>
      <Olcumler
        kart={false}
        baslik="Görev 2, çözünürlük (g / 100 g su)"
        basliklar={['Çözünürlük (g / 100 g su)', '20 °C', '40 °C', '60 °C']}
        satirlar={G2_SIRA.map((id): Satir => ({ id: MADDE[id].kisa, ad: MADDE[id].kisa, hucreler: SICAKLIKLAR.map((t) => (g2Olculdu(v, id, t) ? cozYaz(cozunurluk(id, t)) : <Bos />)) }))}
      />
      <Grafik
        baslik="Çözünürlük-sıcaklık grafiği"
        x={{ ad: 'Sıcaklık (°C)', enCok: 80, aralik: 20, yaz: String }}
        y={{ ad: 'Çözünürlük (g / 100 g su)', enCok: 120, aralik: 20, yaz: (x) => (Number.isInteger(x) ? String(x) : sayi(x, 1)) }}
        seriler={G2_SIRA.map((id) => {
          const l = SICAKLIKLAR.filter((t) => g2Olculdu(v, id, t)).map((t): [number, number] => [t, cozunurluk(id, t)])
          return { ad: MADDE[id].kisa, ...SERI[id], noktalar: l, egri: l }
        })}
      />
    </>
  )
}

/** Görev 3: sıcak doymamış çözeltiden kristal */
export function Panel3({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K14Veri
  return (
    <>
      <Dugmeler>
        <Button disabled={b.toplam > 0 || b.dokme !== null} onClick={() => yap((x) => { x.dok(); x.karistir() })}><Beaker aria-hidden /> {gram(G3_KNO3)} KNO₃ dök</Button>
      </Dugmeler>
      {b.toplam > 0 && <SicaklikSecimi biten={(t) => !!v.g3?.includes(t as 20)} />}
      <Durum>{!b.toplam ? '' : !b.dengede ? (b.olay === 'kristal' ? 'Bekle, kristal büyüyor.' : b.olay === 'cozunuyor' ? `${NOT.bekle}.` : 'Bekle, sıcaklık değişiyor.') : b.kati > 0.05 ? `Dipte ${gram(b.kati)} kristal var.` : `${NOT.katiYok}.`}</Durum>
      <Olcumler
        kart={false}
        sikisik
        baslik="Görev 3 ölçümleri"
        basliklar={['Sıcaklık', 'Suyun çözebileceği en çok', 'Çözünmüş KNO₃', 'Kristal', 'Çözelti']}
        satirlar={[60, 40, 20].map((t): Satir => {
          const d = dagilim('kno3', G3_KNO3, t)
          const var_ = !!v.g3?.includes(t as 20)
          return { id: `${t} °C`, ad: bitisik(`${t} °C`), hucreler: [kutleYaz(cozunurluk('kno3', t)), var_ ? kutleYaz(d.cozunen) : '', var_ ? kutleYaz(d.kati) : '', var_ ? doygunluk('kno3', d.cozunen, t) : ''].map((x) => (x ? bitisik(x) : <Bos />)) }
        })}
      />
    </>
  )
}

/** Görev 4: aşırı doymuş çözelti ve sınıflandırma */
export function Panel4({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K14Veri
  const var_ = (x: string) => !!v.g4?.includes(x)
  const satir = (id: string, ad: string, goster: boolean, h: ReactNode[]): Satir => ({ id, ad, hucreler: goster ? h : h.map(() => <Bos />) })
  return (
    <>
      <Dugmeler>
        <Button disabled={b.hedefSicaklik === 20} onClick={() => yap((x) => x.isit(20))}><Thermometer aria-hidden /> Sarsmadan 20 °C'a soğut</Button>
        <Button disabled={b.sicaklik !== 20 || b.tohum !== null} onClick={() => yap((x) => x.kristalAt())}><Sparkles aria-hidden /> Kristal at</Button>
        <Button variant="outline" disabled={b.tohum === null || !b.dengede} onClick={() => yap((x) => x.hazirla('g4'))}><FlaskConical aria-hidden /> Yeniden hazırla</Button>
      </Dugmeler>
      <Durum>
        {b.tohum !== null ? (b.dengede ? `Yaklaşık ${sayi(b.suluKristal, 0)} g sulu kristal toplandı.` : b.tepeGoruldu ? 'Çözelti yeniden soğuyor.' : `Kristalleşiyor: ${derece(b.sicaklik)}`) : b.sicaklik === 20 ? 'Çözelti berrak; kristal oluşmadı.' : b.hedefSicaklik === 20 ? 'Soğuyor.' : ''}
      </Durum>
      <Olcumler
        dar
        sikisik
        baslik="Görev 4 ölçümleri"
        basliklar={['Durum', 'Çözünürlük (g / 100 g su)', '100 g suda çözünmüş', 'Termometre', 'Çözelti']}
        satirlar={[
          satir('sicak', "60 °C'ta", true, [cozYaz(cozunurluk('asetat', 60)), gram(ASETAT.susuz), derece(60), 'Doymamış']),
          satir('soguk', "20 °C'a sarsmadan soğutulunca", var_('soguk'), [cozYaz(cozunurluk('asetat', 20)), gram(ASETAT.susuz), derece(20), <strong key="a">Aşırı doymuş</strong>]),
          satir('kristal', 'Kristal atılınca', var_('tepe'), ['Değişiyor', 'Azalıyor', `20 °C'tan yaklaşık ${derece(ASETAT_TEPE)}'a`, 'Kristalleşiyor']),
          satir('son', "Yeniden 20 °C'a inince", var_('son'), [cozYaz(cozunurluk('asetat', 20)), gram(cozunurluk('asetat', 20)), derece(20), 'Doymuş; dibinde kristal var']),
        ]}
      />
      {var_('son') && (
        <>
          <p className="mt-5 border-t pt-4">{AYIR.metin}</p>
          <KutulaAyirma
            baslik="1. ayırma: doygunluk (100 g suda)"
            kartlar={AYIR.cozeltiler.map((c) => ({ id: c.id, ad: c.ad, kutu: c.doygunluk }))}
            kutular={['Doymamış', 'Doymuş', 'Aşırı doymuş']}
            yanlis={AYIR.yanlis1}
            tamam={!!v.ayir1}
            bitti={() => veriYaz((e) => ({ ...e, ayir1: true }))}
          />
          {v.ayir1 && (
            <KutulaAyirma
              baslik="2. ayırma: elektriği iletmesi"
              kartlar={AYIR.cozeltiler.map((c) => ({ id: c.id, ad: c.ad, kutu: c.elektrolit }))}
              kutular={['Elektrolit', 'Elektrolit olmayan']}
              yanlis={AYIR.yanlis2}
              tamam={!!v.ayir2}
              bitti={() => veriYaz((e) => ({ ...e, ayir2: true }))}
            />
          )}
        </>
      )}
    </>
  )
}

/** Görev 5: gazda basınç ve sıcaklık, kapağın açılması */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K14Veri
  const acilir = b.dengede && b.gazSicaklik === 20 && b.atm === 4
  const olculdu = BASINCLAR.every((p) => g5Olculdu(v, 20, p)) && g5Olculdu(v, 5, 4) && g5Olculdu(v, 40, 4)
  return (
    <>
      <Secim ad="CO₂ basıncı" deger={b.atm} sec={(atm) => yap((x) => x.gazAyarla({ atm }))} secenekler={BASINCLAR.map((id) => ({ id, ad: `${id} atm`, kapali: b.acik }))} />
      <Secim ad="Su banyosunun sıcaklığı" deger={b.gazSicaklik} sec={(gazSicaklik) => yap((x) => x.gazAyarla({ gazSicaklik }))} secenekler={GAZ_SICAKLIK.map((id) => ({ id, ad: `${id} °C`, kapali: b.acik }))} />
      <Dugmeler>
        <Button variant="outline" disabled={!!v.kati} onClick={() => veriYaz((e) => ({ ...e, kati: true }))}><Weight aria-hidden /> Bir de katıyı dene</Button>
        {b.acik ? (
          <Button variant="outline" onClick={() => yap((x) => x.yeniSise())}><FlaskConical aria-hidden /> Yeni şişe</Button>
        ) : (
          <Button disabled={!acilir || !olculdu} onClick={() => {
            yap((x) => x.kapagiAc())
            veriYaz((e) => ({ ...e, kapak: true }))
          }}><PackageOpen aria-hidden /> Kapağı aç</Button>
        )}
      </Dugmeler>
      <Durum>{b.acik ? 'Kapak açık: gaz kabarcık olarak çıkıyor.' : !b.dengede ? 'Bekle, çözünen gaz değişiyor.' : olculdu && !acilir ? "Kapağı açmak için 20 °C'a ve 4 atm'ye dön." : !olculdu ? 'Kapak, ölçümler bitince açılır.' : ''}</Durum>
      <Olcumler
        kart={false}
        baslik="Görev 5, çözünen CO₂ (g / 100 g su)"
        basliklar={['Çözünen CO₂ (g / 100 g su)', '1 atm', '2 atm', '4 atm']}
        satirlar={[
          ...GAZ_SICAKLIK.map((t): Satir => ({ id: `${t} °C`, ad: bitisik(`${t} °C`), hucreler: BASINCLAR.map((p) => (g5Olculdu(v, t, p) ? sayi(co2(t, p), 2) : <Bos />)) })),
          ...(v.kati ? [{ id: 'KNO₃', ad: "KNO₃, 20 °C (katı)", hucreler: BASINCLAR.map(() => cozYaz(cozunurluk('kno3', 20))), vurgu: true }] : []),
        ]}
      />
      {v.kati && <Uyari iyi b={{ baslik: 'Katı denendi.', metin: NOT.basincKati }} />}
    </>
  )
}
