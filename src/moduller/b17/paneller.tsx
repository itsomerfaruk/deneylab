import { useState, type ReactNode } from 'react'
import { ArrowRight, Clock3, Droplets, Eye, HeartPulse, Lock, Palette, RotateCcw, Save, Undo2, Unlock } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { KartSiralama } from '@/bilesenler/KartSiralama'
import { OkKurma } from '@/bilesenler/OkKurma'
import { okVar, type Ok } from '@/kutuphane/ok'
import { SayiKutusu } from '@/bilesenler/SayiKutusu'
import { TanimKarti } from '@/bilesenler/TanimKarti'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import type { Kapak } from './benzetim'
import { alanYaz, atimYaz, birikmeYaz, hizYaz, litre, mL, mmHg, sayi } from './bicim'
import { ANLAR, DAMARLAR, DURUMLAR, DURUM_SIRA, NOKTALAR, OLCULER, ORGANLAR, OZMOTIK, SAATLER, TUTULAN_HIZ, YONLER, acikMi, agirEgzersiz, birikme, dakikada, kanHizi, net, organToplami, renkAdi, yon, type Yon } from './fizik'
import { DURAKLAR, GOREVLER, KAPAK_KAPANDI, KAPAK_KARTI, MODEL, NOT, YANLIS_SIRA } from './icerik'
import { useLab } from './lab'
import { ModelSemasi } from './Sema'
import { DURAK_SAYISI, YENI_OKLAR, ekle, olculduMu, type B17Veri } from './veri'

const Durum = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>
const Dugmeler = ({ children }: { children: ReactNode }) => <div className="mt-4 flex flex-wrap gap-2">{children}</div>
const Kutu = ({ children }: { children: string }) => <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{children}</Kalin></p>

/** Dokuz kart (2-10. duraklar); ilk durak yerinde durur */
const KARTLAR = DURAKLAR.slice(1).map((d) => d.ad)
const KARISIK = [5, 2, 8, 0, 6, 3, 7, 1, 4]
const KAPAKLAR: { id: Kapak; ad: string }[] = [
  { id: 'uclu', ad: 'Sağ kulakçık ile sağ karıncık arasındaki' }, { id: 'akciger', ad: 'Akciğer atardamarının girişindeki' },
  { id: 'ikili', ad: 'Sol kulakçık ile sol karıncık arasındaki' }, { id: 'aort', ad: 'Aortun girişindeki' },
]

/** Görev 1: modelini öner, alyuvarı izle, modelini düzelt */
export function Panel1({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B17Veri
  if (!v.model)
    return <KartSiralama oneri sabit={DURAKLAR[0].ad} baslik="Kendi modelin" kartlar={KARTLAR} ilk={KARISIK} yanlis={YANLIS_SIRA} tamam={false} bitti={(model) => veriYaz((e) => ({ ...e, model }))} dugme="Modelimi öner" />
  const izlendi = (v.izlendi ?? 0) >= DURAK_SAYISI
  const durak = Math.round(b.yer)
  return (
    <>
      <p className="mt-4"><Kalin>{GOREVLER.g1.metin2}</Kalin></p>
      <Dugmeler>
        {b.gorunum !== 'kalp' ? (
          <Button onClick={() => yap((x) => x.bak('kalp'))}><HeartPulse aria-hidden /> Kalbe gir</Button>
        ) : (
          <Button disabled={b.yer !== b.durak || b.durak >= DURAK_SAYISI} onClick={() => yap((x) => x.sonrakiDurak())}><ArrowRight aria-hidden /> Sonraki durağa git</Button>
        )}
        <Button variant="outline" disabled={!b.durak || b.yer !== b.durak} onClick={() => yap((x) => x.bastan())}><RotateCcw aria-hidden /> Baştan izle</Button>
      </Dugmeler>
      {b.gorunum === 'kalp' && (
        <div className="mt-3 rounded-lg border px-4 py-3" aria-live="polite">
          <p className="text-sm text-slate-700">{durak} / {DURAK_SAYISI} durak izlendi</p>
          <p className="font-semibold">{DURAKLAR[durak % 10].ad}</p>
          {b.yer === b.durak && <p>{b.durak >= DURAK_SAYISI ? 'Kan yeniden başladığı yerde.' : `Kan buradan nereye gider? ${DURAKLAR[durak].sonra}.`}</p>}
        </div>
      )}
      <Secim ad="Bir kapakçık seç" deger={b.kapak} sec={(k) => yap((x) => x.kapakSec(k))} secenekler={KAPAKLAR.map((k) => ({ ...k, kapali: b.yer !== b.durak }))} />
      <Dugmeler>
        <Button variant="outline" disabled={!b.kapak || (b.geri !== null && b.geri < 1)} onClick={() => yap((x) => x.geriIt())}><Undo2 aria-hidden /> Kanı geri it</Button>
      </Dugmeler>
      <div aria-live="polite">{b.geri !== null && b.geri >= 1 && <Uyari iyi b={KAPAK_KAPANDI} />}</div>
      {izlendi ? (
        <KartSiralama
          key="duzelt"
          isaretle
          sabit={DURAKLAR[0].ad}
          baslik={v.sira ? 'Modelin: kanın yolu' : 'Modelini düzelt'}
          kartlar={KARTLAR}
          ilk={v.model}
          yanlis={YANLIS_SIRA}
          tamam={!!v.sira}
          bitti={() => veriYaz((e) => ({ ...e, sira: true }))}
        />
      ) : (
        <Durum>Yolu baştan sona izleyince modelini düzeltebilirsin.</Durum>
      )}
      <details className="mt-4 rounded-lg border px-4 py-1">
        <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-primary">İsteğe bağlı: Kapakçık ne zaman açılır?</summary>
        <p>{KAPAK_KARTI}</p>
        <div className="mb-3">
          <Olcumler
            dar
            sikisik
            baslik="Kalbin sol yanında dört an"
            basliklar={['An', 'Sol kulakçık', 'Sol karıncık', 'Aort', 'Kulakçık-karıncık kapakçığı', 'Aort kapakçığı']}
            satirlar={ANLAR.map((a): Satir => ({ id: a.ad, ad: a.ad, hucreler: [mmHg(a.kulakcik), mmHg(a.karincik), mmHg(a.aort), acikMi(a.kulakcik, a.karincik) ? 'Açık' : 'Kapalı', acikMi(a.karincik, a.aort) ? 'Açık' : 'Kapalı'] }))}
          />
        </div>
      </details>
    </>
  )
}

/** Görev 2: beş damarda yön, doygunluk ve renk */
export function Panel2({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B17Veri
  const [yanlis, setYanlis] = useState(false)
  if (!secimler.g2) return null
  const o = b.olcum
  const kayitli = !!o && !!v.g2?.includes(o.id)
  const bitti = olculduMu('g2', v)
  return (
    <>
      <p className="mt-4"><Kalin>{GOREVLER.g2.metin2}</Kalin></p>
      <Secim ad="Algılayıcının takıldığı damar" deger={b.olcu} sec={(id) => { setYanlis(false); yap((x) => x.olc(id)) }} secenekler={OLCULER.map((x) => ({ id: x.id, ad: x.ad, alt: v.g2?.includes(x.id) ? '✓ kaydedildi' : undefined }))} />
      <Durum>{b.olcu && !b.oturdu ? 'Algılayıcı takılıyor.' : ''}</Durum>
      {o && !kayitli && (
        <fieldset className="rounded-lg border-2 border-primary/40 px-4 pt-1 pb-3">
          <legend className="px-1.5 font-semibold">{o.ad}</legend>
          <p>Akışa bak: Kan kalpten uzaklaşıyor mu?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[true, false].map((x) => (
              <Button key={String(x)} variant="outline" onClick={() => {
                setYanlis(x !== o.uzaklasir)
                if (x !== o.uzaklasir) return
                yap((n) => n.renkli.add(o.id))
                veriYaz((e) => ekle(e as B17Veri, 'g2', o.id))
              }}><Save aria-hidden /> {x ? 'Evet, kaydet' : 'Hayır, kaydet'}</Button>
            ))}
          </div>
          <div aria-live="polite">{yanlis && <Uyari b={{ baslik: 'Akan alyuvarları izle.', metin: `Damarın bir ucunda ${o.kalpUcu.toLocaleLowerCase('tr')} var. Kan o uca mı geliyor, oradan mı çıkıyor?` }} />}</div>
        </fieldset>
      )}
      <Olcumler
        dar
        sikisik
        baslik="Görev 2 ölçümleri"
        basliklar={['Damar', 'Kan nereden nereye?', 'Kalpten uzaklaşıyor mu?', 'Oksijen doygunluğu', 'Kanın rengi']}
        satirlar={OLCULER.map((x): Satir => {
          const var_ = !!v.g2?.includes(x.id)
          return { id: x.ad, ad: x.ad, hucreler: var_ ? [x.yol, x.uzaklasir ? 'Evet' : 'Hayır', <strong key="d">%{x.doygunluk}</strong>, renkAdi(x.doygunluk)] : [0, 1, 2, 3].map((i) => <Bos key={i} />) }
        })}
      />
      {bitti && (
        <>
          <Kutu>{NOT.renk}</Kutu>
          <Dugmeler>
            <Button variant="outline" aria-pressed={b.sema} onClick={() => yap((x) => (x.sema = !x.sema))}><Palette aria-hidden /> {b.sema ? 'Kanın gerçek rengi' : 'Şema renkleri'}</Button>
          </Dugmeler>
        </>
      )}
    </>
  )
}

/** Görev 3: aorttan ana toplardamarlara */
export function Panel3({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B17Veri
  return (
    <>
      <Secim ad="Algılayıcının yeri" deger={b.secildi ? b.damar : null} sec={(i) => yap((x) => x.damarSec(i))} secenekler={DAMARLAR.map((d, i) => ({ id: i as number, ad: d.ad, alt: v.g3?.includes(i) ? '✓ ölçüldü' : undefined }))} />
      <Dugmeler>
        <Button variant="outline" aria-pressed={b.duvar} disabled={!b.secildi || !b.oturdu} onClick={() => yap((x) => (x.duvar = !x.duvar))}><Eye aria-hidden /> {b.duvar ? 'Duvardan uzaklaş' : 'Duvarına yaklaş'}</Button>
      </Dugmeler>
      <Durum>{b.secildi && !b.oturdu ? 'Algılayıcı kayıyor.' : ''}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Görev 3 ölçümleri"
        basliklar={['Damar türü', 'Ortalama kan basıncı', 'Toplam kesit alanı', 'Kanın hızı', 'Duvarı']}
        satirlar={DAMARLAR.map((d, i): Satir => {
          const var_ = !!v.g3?.includes(i)
          return { id: d.ad, ad: d.ad, hucreler: [var_ ? d.basinc : <Bos key="a" />, var_ ? alanYaz(d.alan) : <Bos key="b" />, var_ ? <strong key="h">{hizYaz(kanHizi(d.alan), d.basamak)}</strong> : <Bos key="c" />, v.duvar?.includes(i) ? d.duvar : <Bos key="d" />] }
        })}
      />
      {olculduMu('g3', v) ? <Kutu>{NOT.duvar}</Kutu> : <Durum>{DAMARLAR.every((_, i) => v.g3?.includes(i)) ? 'Şimdi bir atardamarın ve bir kılcal damarın duvarına yaklaş.' : ''}</Durum>}
    </>
  )
}

/** Görev 4: iki basınç, sıvının yönü ve lenf */
export function Panel4({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B17Veri
  const [n, setN] = useState<number | null>(null)
  const [hata, setHata] = useState<'net' | 'yon' | null>(null)
  const i = b.nokta
  const kan = i === null ? 0 : NOKTALAR[i].kan
  const bulundu = i !== null && !!v.g4?.includes(i)
  const uc = [0, 1, 2].every((x) => v.g4?.includes(x))
  return (
    <>
      <Secim ad="Kılcal damarın yeri" deger={i} sec={(x) => { setN(null); setHata(null); yap((y) => (y.nokta = x)) }} secenekler={NOKTALAR.map((x, k) => ({ id: k as number, ad: x.ad, alt: v.g4?.includes(k) ? '✓ bulundu' : undefined }))} />
      {i !== null && !bulundu && (
        <div className="mt-3 rounded-lg border-2 border-primary/40 px-4 py-3">
          <p>Kan basıncı <strong>{mmHg(kan)}</strong>, ozmotik basınç <strong>{mmHg(OZMOTIK)}</strong></p>
          <SayiKutusu key={i} ad="Net basınç" birim="mmHg" degisti={() => { setN(null); setHata(null) }} denetle={(x) => { const iyi = x === net(kan); setN(iyi ? x : null); setHata(iyi ? null : 'net') }} />
          {n !== null && (
            <Secim ad="Sıvının yönü" deger={null as Yon | null} sec={(y) => {
              if (y !== yon(n)) return setHata('yon')
              setHata(null)
              veriYaz((e) => ekle(e as B17Veri, 'g4', i))
            }} secenekler={YONLER.map((y) => ({ id: y, ad: y }))} />
          )}
          <div aria-live="polite">
            {hata === 'net' && <Uyari b={{ baslik: 'Yeniden hesapla.', metin: 'Net basınç = kan basıncı − ozmotik basınç. Sonuç eksi de çıkabilir.' }} />}
            {hata === 'yon' && <Uyari b={{ baslik: 'İşaretine bak.', metin: 'Net basınç artıysa sıvı dışarı çıkar, eksiyse içeri girer.' }} />}
          </div>
        </div>
      )}
      <Olcumler
        kart={false}
        sikisik
        baslik="Görev 4, iki basınç"
        basliklar={['Kılcal damarın yeri', 'Kan basıncı', 'Ozmotik basınç', 'Net basınç', 'Sıvının yönü']}
        satirlar={NOKTALAR.map((x, k): Satir => {
          const var_ = !!v.g4?.includes(k)
          const gorundu = var_ || k === i
          return { id: x.ad, ad: x.ad, hucreler: [gorundu ? mmHg(x.kan) : <Bos key="a" />, gorundu ? mmHg(OZMOTIK) : <Bos key="b" />, var_ ? <strong key="n">{mmHg(net(x.kan), true)}</strong> : <Bos key="c" />, var_ ? yon(net(x.kan)) : <Bos key="d" />] }
        })}
      />
      {uc && (
        <>
          <Kutu>{NOT.gun}</Kutu>
          <Dugmeler>
            <Button variant="outline" onClick={() => yap((x) => x.lenf(!x.lenfKapali))}>{b.lenfKapali ? <><Unlock aria-hidden /> Lenf damarını aç</> : <><Lock aria-hidden /> Lenf damarını kapat</>}</Button>
            <Button disabled={b.saatAkiyor} onClick={() => yap((x) => x.zamaniBaslat())}><Clock3 aria-hidden /> 24 saat izle</Button>
          </Dugmeler>
          <Durum>{b.saatAkiyor ? `${sayi(b.saat)}. saat` : b.saat >= 24 ? (b.lenfKapali ? 'Dokularda 3,6 L fazla sıvı birikti.' : 'Lenf damarı açık: 24 saatte birikme olmadı.') : ''}</Durum>
          <Olcumler
            kart={false}
            baslik="Dokularda biriken fazla sıvı"
            basliklar={['Süre', 'Lenf damarı açık', 'Lenf damarı kapalı']}
            satirlar={SAATLER.map((s): Satir => ({ id: `${s} saat`, ad: `${s} saat`, hucreler: [birikmeYaz(birikme(s, false)), !s || v.saat?.includes(s) ? birikmeYaz(birikme(s, true)) : <Bos key="k" />] }))}
          />
        </>
      )}
      {olculduMu('g4', v) && <Kutu>{NOT.alisveris}</Kutu>}
    </>
  )
}

const DUGUMLER = [
  { id: 'atar', ad: 'Atardamarlar', x: 15, y: 16 }, { id: 'kilcal', ad: 'Kılcal damarlar', x: 50, y: 16, renk: '#b91c1c' }, { id: 'toplar', ad: 'Toplardamarlar', x: 84, y: 16 },
  { id: 'doku', ad: 'Doku sıvısı', x: 50, y: 55, renk: '#0369a1' }, { id: 'hucre', ad: 'Hücreler', x: 15, y: 55 }, { id: 'lenf', ad: 'Lenf damarı', x: 84, y: 86, renk: '#8a8420' },
]
const HAZIR: Ok[] = [['atar', 'kilcal'], ['kilcal', 'toplar'], ['lenf', 'toplar']]

/** Görev 5: üç durum, tutulan hız ve modelin yenilenmesi */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as B17Veri
  const [bilimsel, setBilimsel] = useState(false)
  const var_ = (d: (typeof DURUM_SIRA)[number]) => !!v.g5?.includes(d)
  const uc = DURUM_SIRA.every(var_)
  const oklar = (v.oklar ?? []) as Ok[]
  const okTamam = YENI_OKLAR.every((o) => okVar(oklar, o))
  return (
    <>
      <Secim ad="Durum" deger={b.secildi ? b.durum : null} sec={(d) => yap((x) => x.durumSec(d))} secenekler={DURUM_SIRA.map((d) => ({ id: d, ad: DURUMLAR[d].ad, alt: var_(d) ? '✓ kaydedildi' : undefined }))} />
      <Durum>{b.secildi && !b.yerlesti ? 'Kalp atış hızı değişiyor.' : ''}</Durum>
      <Olcumler
        kart={false}
        sikisik
        baslik="Kalbin pompaladığı kan"
        basliklar={['Durum', 'Kalp atış hızı', 'Bir atışta pompalanan kan', 'Bir dakikada pompalanan kan']}
        satirlar={DURUM_SIRA.map((d): Satir => {
          const x = DURUMLAR[d]
          return { id: x.ad, ad: x.ad, hucreler: var_(d) ? [`Dakikada ${x.hiz}`, atimYaz(x.atim), <strong key="s">{litre(dakikada(x.hiz, x.atim))}</strong>] : [0, 1, 2].map((i) => <Bos key={i} />) }
        })}
      />
      <Olcumler
        kart={false}
        sikisik
        baslik="Organlara bir dakikada giden kan"
        basliklar={['Organ', 'Dinlenme', 'Hafif egzersiz', 'Ağır egzersiz']}
        satirlar={[
          ...ORGANLAR.map((o): Satir => ({ id: o.ad, ad: o.ad, hucreler: DURUM_SIRA.map((d, i) => (var_(d) ? mL(o.kan[i]) : <Bos key={d} />)) })),
          { id: 'Toplam', ad: 'Toplam', hucreler: DURUM_SIRA.map((d) => (var_(d) ? <strong key={d}>{mL(organToplami(d))}</strong> : <Bos key={d} />)) },
        ]}
      />
      {uc && (
        <>
          <Dugmeler>
            <Button disabled={b.durum !== 'agir' || !b.yerlesti} onClick={() => yap((x) => x.hiziTut(!x.tutuldu))}><HeartPulse aria-hidden /> {b.tutuldu ? 'Hızı serbest bırak' : `Hızı ${TUTULAN_HIZ}'de tut`}</Button>
          </Dugmeler>
          <Durum>{b.durum !== 'agir' ? 'Önce ağır egzersizi seç.' : ''}</Durum>
          <Olcumler
            dar
            sikisik
            baslik="Kalp atış hızı 80'de tutulursa (ağır egzersiz)"
            basliklar={['Kalp atış hızı', 'Bir dakikada pompalanan kan', 'Öteki organların ihtiyacı', 'Kaslara kalan', 'Kasların ihtiyacının yüzdesi']}
            satirlar={[DURUMLAR.agir.hiz, TUTULAN_HIZ].map((h, k): Satir => {
              const x = agirEgzersiz(h)
              const g = !k || v.tutuldu
              return { id: k ? 'tutulan' : 'serbest', ad: `Dakikada ${h}${k ? ' (tutulmuş)' : ''}`, hucreler: g ? [litre(x.kan), litre(x.oteki), litre(x.kalan), <strong key="y">%{sayi(x.yuzde)}</strong>] : [0, 1, 2, 3].map((i) => <Bos key={i} />) }
            })}
          />
        </>
      )}
      {uc && v.tutuldu && (
        <section className="mt-5 border-t pt-4">
          <h5 className="text-lg font-semibold">Modelini yenile</h5>
          <p className="mt-1"><Kalin>{MODEL.metin}</Kalin></p>
          {v.model && (
            <details className="mt-1">
              <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary">Görev 1'deki ilk modelin</summary>
              <ol className="list-decimal space-y-0.5 pl-7">{[DURAKLAR[0].ad, ...v.model.map((k) => KARTLAR[k])].map((x, i) => <li key={x} className={i && v.model![i - 1] !== i - 1 ? 'text-amber-900' : ''}>{x}{i && v.model![i - 1] !== i - 1 ? ' (sonra yerini düzelttin)' : ''}</li>)}</ol>
            </details>
          )}
          <OkKurma
            baslik="Oklarını ekle"
            dugumler={DUGUMLER}
            hazir={HAZIR}
            oklar={oklar}
            tamam={okTamam}
            ekle={(o) => veriYaz((e) => ({ ...e, oklar: [...((e as B17Veri).oklar ?? []), o] }))}
            denetle={(o) => (okVar(YENI_OKLAR, o) ? null : { baslik: 'Bu ok, istenen üç oktan biri değil.', metin: "Görev 4'ü hatırla: Kılcal damarın iki ucunda sıvı nereye geçiyordu? Kalan sıvıyı ne topluyordu?" })}
          />
          {okTamam && (
            <>
              <Dugmeler>
                <Button variant="outline" aria-expanded={bilimsel} onClick={() => setBilimsel((x) => !x)}><Droplets aria-hidden /> {bilimsel ? 'Bilimsel modeli gizle' : 'Bilimsel modeli göster'}</Button>
              </Dugmeler>
              {bilimsel && <ModelSemasi ek className="mt-3 w-full rounded-lg border bg-white p-2" etiket="Bilimsel model: küçük ve büyük dolaşım; kılcal damar ile doku sıvısı arasında iki yönlü geçiş, doku sıvısından lenf damarına geçiş." />}
              <TanimKarti baslik="Cümleyi tamamla" metin={MODEL.cumle} ekSecenekler={MODEL.ek} yanlis={MODEL.yanlis} tamam={!!v.cumle} bitti={() => veriYaz((e) => ({ ...e, cumle: true }))} dugme="Cümleyi denetle" />
            </>
          )}
        </section>
      )}
    </>
  )
}
