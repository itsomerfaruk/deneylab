// GEÇİCİ: F16 sahnelerinin görünüm onayı için. Onaydan sonra bu dosya, Uygulama.tsx ve DenemeYonlendirici.tsx içindeki satırlarıyla kaldırılır.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, Pause, Play, ZoomIn } from 'lucide-react'
import type * as THREE from 'three'
import { Secim } from '@/bilesenler/deney'
import { KaliteSecimi, SahneDugmesi } from '@/bilesenler/sahne'
import { Button } from '@/bilesenler/ui/button'
import { useBaslik } from '@/kutuphane/baslik'
import { Benzetim, type DuzenAdi } from '@/moduller/f16/benzetim'
import { mm } from '@/moduller/f16/bicim'
import { FREKANSLAR, ILCELER, ILCE_SIRASI, MODELLER, UC_MODEL, type Buyukluk, type IlceId, type ModelId } from '@/moduller/f16/fizik'
import { adlariYaz } from '@/sahne3b/adlar'
import { ilkKalite, webglVar, type Kalite } from '@/sahne3b/cihaz'
import type { Yansit } from '@/sahne3b/SahneTuvali'

const Sahne3B = lazy(() => import('@/moduller/f16/sahne/Sahne3B'))
const UYARI = 'Bunlar laboratuvar modelleridir. Sonuçlar gerçek bir binanın güvenliği hakkında bilgi vermez.'
const DUZEN: { id: string; ad: string; duzen: DuzenAdi; modeller?: readonly ModelId[] }[] = [
  { id: 'uc', ad: 'Üç bina modeli', duzen: 'tabla', modeller: UC_MODEL },
  { id: 'yalin', ad: 'Yalın orta model', duzen: 'tabla', modeller: ['orta'] },
  { id: 'izolator', ad: 'İzolatörlü', duzen: 'tabla', modeller: ['izolatorlu'] },
  { id: 'sonum', ad: 'Sönümleyicili', duzen: 'tabla', modeller: ['sonumleyicili'] },
  { id: 'kesit', ad: 'Yer kesiti', duzen: 'kesit' },
  { id: 'harita', ad: 'Harita', duzen: 'harita' },
]

export function F16Deneme() {
  useBaslik('F16 sahne denemesi', 'Geçici sayfa: Deprem ve Rezonans sahnelerinin görünüm onayı.', true)
  const [b] = useState(() => new Benzetim())
  const [, ciz] = useState(0)
  const [secili, setSecili] = useState('uc')
  const [hazir, setHazir] = useState<boolean | null>(null)
  const [kalite, setKalite] = useState<Kalite>(2)
  const [otomatik, setOtomatik] = useState(true)
  const uyandir = useRef(() => {})
  const adlar = useRef<HTMLDivElement>(null)
  const yap = useCallback((is: (b: Benzetim) => void) => {
    is(b)
    ciz((n) => n + 1)
    uyandir.current()
  }, [b])
  const kare = useCallback((f: Yansit, l: Record<string, THREE.Vector3>) => {
    if (adlar.current) adlariYaz(adlar.current, f, l)
  }, [])
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  useEffect(() => {
    setKalite(ilkKalite())
    setHazir(webglVar())
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) b.oynuyor = false
    // Görüntü denemeleri için
    ;(window as unknown as { f16: unknown }).f16 = { b, yap }
    let eski = false
    const t = setInterval(() => {
      if (b.kosuyor || eski) ciz((n) => n + 1)
      eski = b.kosuyor
    }, 100)
    return () => clearInterval(t)
  }, [b, yap])
  const ac = (id: string) => {
    const d = DUZEN.find((x) => x.id === id)!
    setSecili(id)
    yap((x) => x.hazirla({ duzen: d.duzen, modeller: d.modeller ?? UC_MODEL, frekans: 4, okunan: ILCE_SIRASI }))
  }
  const tabla = b.duzen === 'tabla'
  return (
    <div className="kap py-6">
      <h1 tabIndex={-1} className="text-2xl sm:text-3xl">Deprem ve Rezonans: sahne denemesi</h1>
      <p className="mt-1 text-slate-700">Geçici sayfa. Yalnızca görünüm onayı içindir; görevler, tablolar ve grafikler sonra eklenecek.</p>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(22rem,1fr)]">
        <div className="max-lg:-mx-4 sm:max-lg:-mx-8">
          <div className="relative h-[34svh] min-h-64 overflow-hidden bg-[#2a56bd] select-none sm:h-[44svh] lg:h-[min(56vh,40rem)] lg:rounded-xl">
            {hazir === false && <p className="grid h-full place-items-center p-4 text-center text-white">Bu cihazın tarayıcısı 3B görüntüyü açamıyor.</p>}
            {hazir && (
              <Suspense fallback={<p className="grid h-full place-items-center text-lg text-white">Laboratuvar hazırlanıyor…</p>}>
                <Sahne3B benzetim={b} kalite={kalite} kaliteDus={kaliteDus} sabit={!otomatik} uyandir={uyandir} kare={kare} etiket="F16 sahne denemesi" />
                <div ref={adlar} aria-hidden className="pointer-events-none absolute inset-0" />
              </Suspense>
            )}
            {tabla && (
              <div className="pointer-events-none absolute inset-x-2 top-2 flex flex-wrap justify-between gap-1.5 text-xs font-semibold text-white sm:text-sm">
                <span role="status">{b.acik && !b.yerlesti && <span className="rounded bg-slate-950/85 px-2 py-1">Bekle, hareket yerleşiyor</span>}</span>
                {b.buyutme > 1 && <span className="rounded bg-amber-300 px-2 py-1 text-slate-950">Görüntü 5 kat büyütüldü</span>}
              </div>
            )}
          </div>
          <p className="mt-1.5 text-sm text-slate-700 max-lg:px-4 sm:max-lg:px-8">{UYARI}</p>
          {tabla && (
            <div className="mt-2 flex flex-wrap gap-2 max-lg:px-4 sm:max-lg:px-8">
              <SahneDugmesi ad="Hareketi 5 kat büyüt" basili={b.buyutme > 1} tikla={() => yap((x) => (x.buyutme = x.buyutme > 1 ? 1 : 5))}><Maximize2 aria-hidden /></SahneDugmesi>
              <SahneDugmesi ad={b.oynuyor ? 'Hareketi durdur' : 'Hareketi göster'} basili={false} tikla={() => yap((x) => (x.oynuyor = !x.oynuyor))}>{b.oynuyor ? <Pause aria-hidden /> : <Play aria-hidden />}</SahneDugmesi>
              <SahneDugmesi ad="Yakından bak" basili={b.yakin} tikla={() => yap((x) => (x.yakin = !x.yakin))}><ZoomIn aria-hidden /></SahneDugmesi>
            </div>
          )}
          {hazir && <KaliteSecimi kalite={kalite} otomatik={otomatik} sec={(k, o) => { setOtomatik(o); setKalite(k) }} />}
        </div>
        <div>
          <Secim ad="Sahne" deger={secili} sec={ac} secenekler={DUZEN.map((d) => ({ id: d.id, ad: d.ad }))} />
          {tabla && (
            <>
              <Secim ad="Tablanın frekansı" deger={b.frekans} sec={(f) => yap((x) => x.frekansSec(f))} secenekler={FREKANSLAR.map((f) => ({ id: f, ad: `${f} Hz` }))} />
              <Button className="mt-4" variant={b.acik ? 'outline' : 'default'} onClick={() => yap((x) => x.calistir(!x.acik))}>{b.acik ? 'Tablayı durdur' : 'Tablayı çalıştır'}</Button>
              <Secim ad="Tabla dururken çek ve bırak" deger={null} sec={(m) => yap((x) => x.cekBirak(m, 15))} secenekler={b.modeller.map((m) => ({ id: m, ad: MODELLER[m].ad, kapali: b.acik }))} />
              <ul className="mt-4 space-y-1 tabular-nums">
                {b.modeller.map((m) => <li key={m}><strong>{MODELLER[m].ad}:</strong> {b.olcum(m) === null ? '?' : mm(b.olcum(m)!)}</li>)}
              </ul>
            </>
          )}
          {b.duzen === 'kesit' && (
            <Button className="mt-4" onClick={() => yap((x) => (x.etiket = x.etiket.odak ? {} : { odak: 'odak', merkez: 'ust' }))}>{b.etiket.odak ? 'Etiketleri kaldır' : 'Etiketleri yerinde göster'}</Button>
          )}
          {b.duzen === 'harita' && (
            <>
              <Secim<Buyukluk> ad="Depremin büyüklüğü" deger={b.buyukluk} sec={(m) => yap((x) => (x.buyukluk = m))} secenekler={[{ id: 6, ad: '6,0' }, { id: 5, ad: '5,0' }]} />
              <Secim<IlceId> ad="İlçe" deger={b.ilce} sec={(i) => yap((x) => (x.ilce = i))} secenekler={ILCE_SIRASI.map((i) => ({ id: i, ad: ILCELER[i].ad }))} />
              <Button className="mt-4" variant="outline" onClick={() => yap((x) => (x.okunan = x.okunan.length ? [] : ILCE_SIRASI))}>{b.okunan.length ? 'Şiddetleri gizle' : 'Şiddetleri göster'}</Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
