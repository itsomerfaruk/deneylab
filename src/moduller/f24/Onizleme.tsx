import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { cn } from '@/kutuphane/cn'
import { useBaslik } from '@/kutuphane/baslik'
import { Benzetim, type Duzenek } from './benzetim'
import { SARIMLAR2, SURELER } from './fizik'
import type { Kalite, Yansit } from './sahne/Sahne3B'
import { sayi } from './sahne/ortak'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const AD: Record<Duzenek, string> = { alan: 'Alan kutusu', bobin: 'Mıknatıs ve bobin', uretec: 'Elle çevrilen üreteç', trafo: 'Transformatör' }

const D = ({ basili, tikla, children, pasif }: { basili?: boolean; tikla: () => void; children: ReactNode; pasif?: boolean }) => (
  <button type="button" aria-pressed={basili} disabled={pasif} onClick={tikla} className={cn('inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-input bg-white px-3.5 font-semibold hover:border-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-50', basili && 'border-primary bg-primary text-white hover:bg-primary')}>
    {children}
  </button>
)
const Grup = ({ ad, children }: { ad: string; children: ReactNode }) => (
  <div role="group" aria-label={ad} className="flex flex-wrap items-center gap-2">
    <span className="w-full text-sm font-semibold text-slate-700 sm:w-32">{ad}</span>
    {children}
  </div>
)

/** Yalnızca görünüm onayı için: dört düzenek ders metinleri olmadan gezilir. Yayın sürümüne girmez. */
export default function Onizleme() {
  useBaslik('F24 görünüm denemesi', 'Elektriği Üret simülasyonunun 3B düzenekleri, görünüm onayı için.', true)
  const [b, setB] = useState(() => new Benzetim('alan'))
  const [, ciz] = useState(0)
  const [kalite, setKalite] = useState<Kalite>(() => (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700 ? 1 : 2))
  const uyandir = useRef(() => {})
  const katman = useRef<HTMLDivElement>(null)
  const yap = useCallback((is: (b: Benzetim) => void) => {
    is(b)
    ciz((n) => n + 1)
    uyandir.current()
  }, [b])
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { f24: b, f24yap: yap })
    let eski = false
    const t = setInterval(() => {
      const h = b.hareketli
      if (h || eski) ciz((n) => n + 1)
      eski = h
    }, 80)
    return () => clearInterval(t)
  }, [b, yap])
  useEffect(() => uyandir.current(), [b])
  const kaliteDus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  const kare = useCallback((y: Yansit, adlar: Record<string, THREE.Vector3>) => {
    const k = katman.current
    if (!k) return
    const l = Object.entries(adlar)
    while (k.children.length < l.length) k.appendChild(Object.assign(document.createElement('span'), { className: 'absolute top-0 left-0 rounded bg-slate-950/85 px-1.5 py-0.5 text-[0.6875rem] font-semibold whitespace-nowrap text-white sm:px-2 sm:text-sm' }))
    ;[...k.children].forEach((e, i) => {
      const el = e as HTMLElement
      el.hidden = !l[i]
      if (!l[i]) return
      const p = y(l[i][1])
      el.textContent = l[i][0]
      el.style.transform = `translate(${p.sol}px, ${p.ust}px) translate(-50%, -100%)`
    })
  }, [])
  const sec = (d: Duzenek) => {
    const y = new Benzetim(d)
    y.ikiMiknatis = d === 'bobin'
    setB(y)
  }
  return (
    <div className="kap py-6">
      <h1 tabIndex={-1} className="text-2xl sm:text-3xl">Elektriği Üret: görünüm denemesi</h1>
      <p className="mt-2 max-w-3xl">Burada yalnızca görüntü var; görevler, tablolar ve ders metinleri görünüm onayından sonra eklenecek.</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Düzenek">
        {(Object.keys(AD) as Duzenek[]).map((d) => <D key={d} basili={b.duzenek === d} tikla={() => sec(d)}>{AD[d]}</D>)}
      </div>
      <div className="relative mt-4 h-[44svh] min-h-64 overflow-hidden rounded-xl bg-[#2a56bd] select-none lg:h-[min(62vh,46rem)]">
        <Suspense fallback={<p className="grid h-full place-items-center text-lg text-white">Laboratuvar hazırlanıyor…</p>}>
          <Sahne3B benzetim={b} kalite={kalite} kaliteDus={kaliteDus} sabit={import.meta.env.DEV} uyandir={uyandir} kare={kare} etiket={AD[b.duzenek]} />
          <div ref={katman} aria-hidden className="pointer-events-none absolute inset-0" />
        </Suspense>
      </div>
      <div className="mt-4 grid gap-3">
        <Grup ad="Görüntü">
          <D basili={b.yakin} tikla={() => yap((x) => (x.yakin = !x.yakin))}>Yakından bak</D>
          {b.duzenek !== 'trafo' && <D basili={b.cizgiler} tikla={() => yap((x) => (x.cizgiler = !x.cizgiler))}>Alan çizgileri</D>}
          {b.duzenek !== 'trafo' && <span className="font-display text-lg font-semibold tabular-nums">Akı: {sayi(b.aki, 3)} mWb</span>}
        </Grup>
        {b.cizgiler && <p className="text-sm text-slate-700">Bu bir modeldir; renkler ve boyutlar temsilîdir.</p>}
        {b.duzenek === 'alan' && (
          <>
            <Grup ad="Duruş">
              {([[0, 'Alana dik'], [60, '60° döndürülmüş'], [90, 'Alana paralel']] as const).map(([a, ad]) => <D key={a} basili={b.durus === a} tikla={() => yap((x) => (x.durus = a))}>{ad}</D>)}
            </Grup>
            <Grup ad="Çerçeve">{([50, 100] as const).map((a) => <D key={a} basili={b.yuzey === a} tikla={() => yap((x) => x.degistir({ yuzey: a }))}>{a} cm²</D>)}</Grup>
            <Grup ad="Alan">{([0.05, 0.1] as const).map((a) => <D key={a} basili={b.alan === a} tikla={() => yap((x) => x.degistir({ alan: a }))}>{sayi(a, 2)} T</D>)}</Grup>
          </>
        )}
        {b.duzenek === 'bobin' && (
          <>
            <Grup ad="Hareket">
              <D tikla={() => yap((x) => x.sok())}>Sok</D>
              <D pasif={!b.icerde} tikla={() => yap((x) => x.beklet())}>Beklet</D>
              <D pasif={!b.icerde} tikla={() => yap((x) => x.cikar())}>Çıkar</D>
              <D tikla={() => yap((x) => x.sok('bobin'))}>Bobini götür</D>
            </Grup>
            <Grup ad="Süre">{SURELER.map((a) => <D key={a} basili={b.sure === a} tikla={() => yap((x) => (x.sure = a))}>{sayi(a, 1)} s</D>)}</Grup>
            <Grup ad="Mıknatıs">{([['guclu', 'Güçlü'], ['zayif', 'Zayıf']] as const).map(([a, ad]) => <D key={a} basili={b.miknatis === a} tikla={() => yap((x) => x.degistir({ miknatis: a }))}>{ad}</D>)}</Grup>
            <Grup ad="Bobin">{([300, 600] as const).map((a) => <D key={a} basili={b.sarim === a} tikla={() => yap((x) => x.degistir({ sarim: a }))}>{a} sarım</D>)}</Grup>
          </>
        )}
        {b.duzenek === 'uretec' && (
          <>
            <Grup ad="Çevir">
              <D basili={b.donus === 'yavas'} tikla={() => yap((x) => x.dondur('yavas'))}>Yavaş çekimde bir tur</D>
              <D basili={b.donus === 'gercek'} tikla={() => yap((x) => x.dondur('gercek'))}>Gerçek hızda</D>
              <D tikla={() => yap((x) => x.dur())}>Dur</D>
            </Grup>
            <Grup ad="Dönme hızı">{([1, 2, 3] as const).map((a) => <D key={a} basili={b.hiz === a} tikla={() => yap((x) => (x.hiz = a))}>Saniyede {a} tur</D>)}</Grup>
            <Grup ad="Çerçeve">{([100, 200] as const).map((a) => <D key={a} basili={b.cerceveSarim === a} tikla={() => yap((x) => (x.cerceveSarim = a))}>{a} sarım</D>)}</Grup>
          </>
        )}
        {b.duzenek === 'trafo' && (
          <>
            <Grup ad="Kaynak">
              <D basili={b.acik} tikla={() => yap((x) => x.guc({ acik: !x.acik }))}>{b.acik ? 'Kapat' : 'Aç'}</D>
              <D basili={b.kaynak === 'ac'} tikla={() => yap((x) => x.guc({ kaynak: 'ac' }))}>Alternatif akım</D>
              <D basili={b.kaynak === 'dc'} tikla={() => yap((x) => x.guc({ kaynak: 'dc' }))}>Doğru akım</D>
            </Grup>
            <Grup ad="İkinci bobin">{SARIMLAR2.map((a) => <D key={a} basili={b.sarim2 === a} tikla={() => yap((x) => x.degistir({ sarim2: a }))}>{a} sarım</D>)}</Grup>
          </>
        )}
      </div>
    </div>
  )
}
