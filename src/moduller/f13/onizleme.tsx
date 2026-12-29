// Yalnızca görünüm onayı içindir; siteye girmez. Görünüm onaylanıp görevler bağlanınca silinir.
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import '@/stil.css'
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, ZoomIn } from 'lucide-react'
import { useAdlar } from './Adlar'
import { Benzetim } from './benzetim'
import type { Kurulum } from './devre'
import type { DirencId } from './fizik'
import Sahne3B, { type Kalite } from './sahne/Sahne3B'

const guc = { tur: 'guc', volt: 6, acik: true } as const
const pil = (bag: 'tek' | 'seri' | 'seri-ters' | 'paralel') => ({ tur: 'pil', bag }) as const
const K = (uretec: Kurulum['uretec'], duzen: Kurulum['duzen'], yuvalar: DirencId[], amper: Kurulum['amper'] = 'ana', volt: Kurulum['volt'] = 'uretec'): Kurulum => ({ uretec, duzen, yuvalar, amper, volt })
const HEPSI: DirencId[] = ['r10a', 'r20', 'r30']
const UC: DirencId[] = ['r10a', 'r10b', 'r20']
export const DUZENLER: { ad: string; grup: string; k: Kurulum; masada: DirencId[] }[] = [
  { grup: 'Görev 1 ve 2: tek direnç', ad: 'Aletler bağlı', k: K(guc, 'tek', ['r10a'], 'ana', 0), masada: HEPSI },
  { grup: 'Görev 1 ve 2: tek direnç', ad: 'Aletler masada', k: K({ ...guc, acik: false }, 'tek', ['r10a'], 'yok', 'yok'), masada: HEPSI },
  { grup: 'Görev 1 ve 2: tek direnç', ad: 'Yanlış: kısa devre', k: K(guc, 'tek', ['r10a'], 'uc', 'yok'), masada: HEPSI },
  { grup: 'Görev 3: iki direnç', ad: 'Seri', k: K(guc, 'seri2', ['r10a', 'r20']), masada: [] },
  { grup: 'Görev 3: iki direnç', ad: 'Paralel', k: K(guc, 'paralel2', ['r10a', 'r20']), masada: [] },
  { grup: 'Görev 3: iki direnç', ad: 'Paralel, 20 Ω ölçülürken', k: K(guc, 'paralel2', ['r10a', 'r20'], 1, 1), masada: [] },
  { grup: 'Görev 4: üç direnç', ad: 'Üçü seri', k: K(guc, 'seri3', UC), masada: [] },
  { grup: 'Görev 4: üç direnç', ad: 'Üçü paralel', k: K(guc, 'paralel3', UC), masada: [] },
  { grup: 'Görev 4: üç direnç', ad: 'Birleşik', k: K(guc, 'onceTek', ['r20', 'r10a', 'r10b']), masada: [] },
  { grup: 'Görev 4: üç direnç', ad: 'Birleşik (öteki)', k: K(guc, 'yolIki', UC), masada: [] },
  { grup: 'Görev 5: piller', ad: 'Tek pil', k: K(pil('tek'), 'tek', ['r10a'], 'ana', 0), masada: [] },
  { grup: 'Görev 5: piller', ad: 'Seri', k: K(pil('seri'), 'tek', ['r10a'], 'ana', 0), masada: [] },
  { grup: 'Görev 5: piller', ad: 'Seri, biri ters', k: K(pil('seri-ters'), 'tek', ['r10a'], 'ana', 0), masada: [] },
  { grup: 'Görev 5: piller', ad: 'Paralel', k: K(pil('paralel'), 'tek', ['r10a'], 'ana', 0), masada: [] },
]

const tr = (x: number, n: number) => x.toFixed(n).replace('.', ',')
const Dugme = ({ basili, tikla, children }: { basili: boolean; tikla: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={basili} onClick={tikla} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-input bg-white px-4 font-semibold hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white">
    {children}
  </button>
)

function Onizleme() {
  const p = new URLSearchParams(location.search)
  const [secili, setSecili] = useState(() => +(p.get('d') ?? 0))
  const [b] = useState(() => {
    const x = new Benzetim({ ...DUZENLER[secili].k, ...JSON.parse(p.get('k') ?? '{}') }, DUZENLER[secili].masada)
    x.masada = x.masada.filter((r) => !x.kurulum.yuvalar.includes(r))
    x.yakin = p.has('yakin')
    x.oklar = p.has('ok')
    return x
  })
  const { adlar, tazele } = useAdlar(b)
  const [kalite, setKalite] = useState<Kalite>(() => (p.has('q') ? (+p.get('q')! as Kalite) : matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700 ? 1 : 2))
  const uyandir = useRef(() => {})
  const [, ciz] = useState(0)
  const yap = (f: () => void) => {
    f()
    ciz((n) => n + 1)
    uyandir.current()
    setTimeout(() => ciz((n) => n + 1), 1100)
  }
  const dus = useCallback(() => setKalite((k) => Math.max(0, k - 1) as Kalite), [])
  const gruplar = [...new Set(DUZENLER.map((d) => d.grup))]
  return (
    <main className="mx-auto max-w-[1700px] p-4 lg:p-8">
      <h1 className="text-2xl sm:text-3xl">Devre Laboratuvarı: görünüm onayı</h1>
      <p className="mt-1 max-w-3xl">Yalnızca sahnenin görünümü için. Görevler ve ders akışı henüz bağlı değil.</p>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(20rem,1fr)]">
        <div className="max-lg:-mx-4">
          <div className="relative h-[44svh] min-h-72 overflow-hidden bg-[#2a56bd] lg:h-[min(72vh,46rem)] lg:rounded-xl">
            <Sahne3B benzetim={b} kalite={kalite} kaliteDus={dus} sabit={p.has('q')} uyandir={uyandir} kare={tazele} etiket="Laboratuvar masasında elektrik devresi" />
            {adlar}
          </div>
          <div className="flex flex-wrap items-center gap-2 p-3 lg:px-0">
            <Dugme basili={b.yakin} tikla={() => yap(() => (b.yakin = !b.yakin))}><ZoomIn className="size-5" aria-hidden /> Yakından bak</Dugme>
            <Dugme basili={b.oklar} tikla={() => yap(() => (b.oklar = !b.oklar))}><ArrowRight className="size-5" aria-hidden /> Akım okları</Dugme>
            <p className="tabular-nums">Ampermetre <strong>{tr(b.durum.ampermetre, 3)} A</strong> · Voltmetre <strong>{tr(b.durum.voltmetre, 2)} V</strong></p>
          </div>
          {b.durum.asiriAkim && <p className="mx-3 rounded-lg bg-amber-100 px-4 py-2 font-semibold text-amber-950 lg:mx-0">Güç kaynağı “aşırı akım” uyarısı verip çıkışı kesti.</p>}
          {b.oklar && <p className="px-3 text-slate-700 lg:px-0">Bu bir modeldir; renkler ve boyutlar temsilîdir.</p>}
        </div>
        <div className="space-y-5">
          {gruplar.map((g) => (
            <section key={g}>
              <h2 className="text-lg">{g}</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {DUZENLER.map((d, i) => d.grup === g && (
                  <Dugme key={d.ad} basili={secili === i} tikla={() => yap(() => { setSecili(i); b.kur(d.k, d.masada) })}>{d.ad}</Dugme>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
createRoot(document.getElementById('kok')!).render(<Onizleme />)
