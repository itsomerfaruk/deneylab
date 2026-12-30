import { Suspense, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'
import type * as THREE from 'three'
import { cn } from '@/kutuphane/cn'
import type { CanliDuzenek, Tezgah } from '@/kutuphane/tezgah'
import { adlariYaz } from '@/sahne3b/adlar'
import { ilkKalite, webglVar, type Kalite } from '@/sahne3b/cihaz'
import type { SahneOzellik, Yansit } from '@/sahne3b/SahneTuvali'
import { EKRANDA_KALAN } from '@/sablon/SimulasyonSablonu'
import { KaliteSecimi, SahneDugmesi } from './sahne'

export const MODEL_UYARISI = 'Bu bir modeldir; renkler ve boyutlar temsilîdir.'

const Baslik = ({ children, sag }: { children: ReactNode; sag?: ReactNode }) => (
  <div className="flex min-h-10 items-center justify-between gap-2 bg-slate-800 px-3 py-1 text-white">
    <h4 className="text-base font-semibold">{children}</h4>
    {sag}
  </div>
)

/**
 * Kimya simülasyonlarının üç görünümü: kapta görünen, taneciklerde olan, denklemde (veya simgede) yazan. Biyolojide iki görünüm vardır.
 * Üçü de aynı benzetimden beslenir. Geniş ekranda yan yana, telefonda alt altadır; telefonda "Kapta" ekranda kalır.
 */
export function KimyaSahnesi<B extends CanliDuzenek>({ t, Sahne3B, Sema, etiket, tarif, gostergeler, dugmeler, ustunde, tanecik, tanecikAlti, denklem, denklemAdi = 'Denklemde', kaptaYerine, yatay, buyukAd = 'Kapta', ortaAd = 'Taneciklerde', modelUyarisi = ortaAd === 'Taneciklerde', hazirla, zemin = 'bg-[#2a56bd]' }: {
  t: Tezgah<B>
  /** Sahnenin 3B çizimi; ilk gerektiğinde yüklenir */
  Sahne3B: ComponentType<Omit<SahneOzellik<B>, 'duzenAdi' | 'duzenYap' | 'ortamYap' | 'oncesi'>>
  /** 3B açılmayan cihazda onun yerini tutan çizim */
  Sema: ComponentType<{ b: B; className?: string }>
  etiket: string
  /** Ekran okuyucuya sahnenin o anki hâli */
  tarif: string
  gostergeler: ReactNode
  dugmeler?: ReactNode
  /** Sahnenin üstünde duran parçalar (büyütülmüş ölçek gibi) */
  ustunde?: ReactNode
  tanecik: ReactNode
  tanecikAlti?: ReactNode
  /** Verilmezse iki görünüm vardır (biyoloji) */
  denklem?: ReactNode
  denklemAdi?: string
  /** Kapta yapılan ölçüm yoksa sahnenin yerine geçen kart */
  kaptaYerine?: ReactNode
  /**
   * Kapta ölçüm yapılmayan görevlerde büyük alan başka bir görünümündür (K4: büyük alanda döndürülen model, yanında kapta duran madde).
   * Model uyarısı hep "Taneciklerde" görünümünün altındadır.
   */
  buyukAd?: string
  ortaAd?: string
  /** Geniş düzenekler: sahne üstte boydan boya, öteki iki görünüm altında */
  yatay?: boolean
  /** Ortadaki görünümün altında model uyarısı */
  modelUyarisi?: boolean
  /** 3B modeller indirilir; indirilemezse ders çizim ve düğmelerle yürür */
  hazirla?: () => Promise<unknown>
  /** Sahne açılana kadar görünen zemin */
  zemin?: string
}) {
  const { b, yap, uyandir, cizimYok } = t
  // İki görünümlü geniş düzende alttaki görünüm boydan boyadır: solda çizim, sağda sayaçlar
  const genisOrta = yatay && !denklem
  const [hazir, setHazir] = useState<null | boolean>(null)
  const [kalite, setKalite] = useState<Kalite>(2)
  const [otomatik, setOtomatik] = useState(true)
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  const adlar = useRef<HTMLDivElement>(null)
  const tazele = useCallback((f: Yansit, l: Record<string, THREE.Vector3>) => {
    if (adlar.current) adlariYaz(adlar.current, f, l)
  }, [])
  useEffect(() => {
    const v = webglVar()
    setKalite(ilkKalite())
    if (!v || !hazirla) return setHazir(v)
    let gecerli = true
    hazirla().then(() => gecerli && setHazir(true), () => gecerli && setHazir(false))
    return () => void (gecerli = false)
  }, [hazirla])
  // Sahne çiziliyorsa hareketi çizim döngüsü, çizilmiyorsa tezgâhın saati ilerletir
  useEffect(() => {
    cizimYok.current = !hazir || !!kaptaYerine
  }, [hazir, kaptaYerine, cizimYok])

  return (
    <div className={cn('max-lg:contents lg:grid lg:gap-3', yatay ? 'lg:grid-cols-2' : 'lg:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)]')}>
      <section aria-label={buyukAd} className={cn(EKRANDA_KALAN, 'lg:static! lg:z-auto', yatay ? 'lg:col-span-2' : denklem && 'lg:row-span-2')}>
        <div className="overflow-hidden lg:rounded-xl lg:border">
          <Baslik
            sag={
              <span className="flex gap-1.5">
                {dugmeler}
                {!kaptaYerine && (
                  <SahneDugmesi className="min-h-8! px-2! py-0! text-sm! text-slate-900 max-lg:min-h-9! [&_svg]:size-4" ad={b.oynuyor ? 'Durdur' : 'Oynat'} basili={false} tikla={() => yap((x) => (x.oynuyor = !x.oynuyor))}>
                    {b.oynuyor ? <Pause aria-hidden /> : <Play aria-hidden />}
                  </SahneDugmesi>
                )}
              </span>
            }
          >
            {buyukAd}
          </Baslik>
          {kaptaYerine ?? (
            <div className={cn('relative h-[34svh] min-h-64 overflow-hidden select-none sm:h-[44svh]', yatay ? 'lg:h-[min(40vh,30rem)]' : 'lg:h-[min(58vh,43rem)]', zemin)}>
              {hazir === null && hazirla && <p className="grid h-full place-items-center text-lg text-white">Model yükleniyor…</p>}
              {hazir === false && (
                <div className="flex h-full flex-col bg-white">
                  <p className="bg-primary-soft px-4 py-2 text-center text-sm text-blue-950">
                    Bu cihazın tarayıcısı 3B görüntüyü açamıyor. Deneyi çizim, düğmeler ve tabloyla yine yapabilirsin.
                  </p>
                  <Sema b={b} className="min-h-0 w-full grow p-2" />
                </div>
              )}
              {hazir && (
                <Suspense fallback={<p className="grid h-full place-items-center text-lg text-white">Laboratuvar hazırlanıyor…</p>}>
                  <Sahne3B benzetim={b} kalite={kalite} kaliteDus={kaliteDus} sabit={!otomatik} uyandir={uyandir} kare={tazele} etiket={`${etiket} ${tarif}`} />
                  <div ref={adlar} aria-hidden className="pointer-events-none absolute inset-0" />
                </Suspense>
              )}
              {ustunde}
            </div>
          )}
          {!kaptaYerine && <dl className="flex flex-wrap gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-3">{gostergeler}</dl>}
          {buyukAd === 'Taneciklerde' && <p className="px-3 pb-2 text-sm text-slate-700">{MODEL_UYARISI}</p>}
        </div>
      </section>
      <section aria-label={ortaAd} className={cn('flex min-w-0 flex-col overflow-hidden rounded-xl border', genisOrta && 'lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]')}>
        <div className={cn(genisOrta && 'lg:col-span-2')}><Baslik>{ortaAd}</Baslik></div>
        {tanecik}
        <div className="px-3 py-2 text-sm">
          {tanecikAlti}
          {modelUyarisi && <p className="mt-1 text-slate-700">{MODEL_UYARISI}</p>}
        </div>
      </section>
      {denklem && (
        <section aria-label={denklemAdi} className="min-w-0 overflow-hidden rounded-xl border">
          <Baslik>{denklemAdi}</Baslik>
          <div className="px-3 py-2.5">{denklem}</div>
        </section>
      )}
      {hazir && !kaptaYerine && <div className="lg:col-span-2 max-lg:hidden"><KaliteSecimi kalite={kalite} otomatik={otomatik} sec={(k, o) => { setOtomatik(o); setKalite(k) }} /></div>}
    </div>
  )
}
