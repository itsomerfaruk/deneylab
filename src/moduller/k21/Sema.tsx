import { cn } from '@/kutuphane/cn'
import type { Benzetim } from './benzetim'
import { iletkenlikYaz, ml, sayi } from './bicim'
import { BURET } from './fizik'

const KOYU = '#0f172a'
const pembe = (g: number) => (g > 0 ? `rgba(236,40,140,${(0.18 + 0.6 * g).toFixed(2)})` : 'rgba(186,220,235,.35)')

/** Büretin okunan bölümü, büyütülmüş: 0,1 mL çizgileri ve sıvının çukur yüzeyi */
export function BuretBuyuteci({ b, className }: { b: Benzetim; className?: string }) {
  const [W, H, PX] = [96, 172, 100]
  const v = b.akan
  const Y = (x: number) => H / 2 + (x - v) * PX
  const bas = Math.max(0, Math.ceil((v - 0.85) * 10))
  const l = Array.from({ length: 18 }, (_, i) => (bas + i) / 10).filter((x) => x <= BURET && Y(x) < H - 4)
  return (
    <figure className={cn('w-24 overflow-hidden rounded-lg border-2 border-slate-900 bg-white shadow-lg', className)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`Büretin büyütülmüş ölçeği: ${ml(v)}`}>
        <defs>
          <linearGradient id="buret-cam" x1="0" x2="1">
            <stop offset="0" stopColor="#7c93a3" /><stop offset=".1" stopColor="#e6eff4" /><stop offset=".85" stopColor="#f5fafc" /><stop offset="1" stopColor="#8299a8" />
          </linearGradient>
          <linearGradient id="buret-sivi" x1="0" x2="1">
            <stop offset="0" stopColor="#7ea3b5" stopOpacity=".75" /><stop offset=".3" stopColor="#cfe5ee" stopOpacity=".6" /><stop offset="1" stopColor="#8fb2c3" stopOpacity=".7" />
          </linearGradient>
        </defs>
        <rect x="8" width="80" height={H} fill="url(#buret-cam)" />
        {/* Okunan yer, çukur yüzeyin en alt noktasıdır */}
        <path d={`M8 ${H / 2 - 11}Q48 ${H / 2 + 11} 88 ${H / 2 - 11}V${H}H8Z`} fill="url(#buret-sivi)" stroke="#3f6478" strokeWidth="1.6" />
        {l.map((x) => {
          const n = Math.round(x * 10)
          const tam = n % 10 === 0
          return (
            <g key={n}>
              <line x1="14" x2={tam ? 48 : n % 5 === 0 ? 40 : 32} y1={Y(x)} y2={Y(x)} stroke={KOYU} strokeWidth={tam ? 2 : 1.3} />
              {tam && <text x="53" y={Y(x) + 6} fontSize="18" fontWeight="800" fill={KOYU}>{x}</text>}
            </g>
          )
        })}
        <path d={`M96 ${H / 2 - 7}l-9 7l9 7z`} fill="#c4192b" />
      </svg>
      <figcaption className="border-t-2 border-slate-900 bg-slate-900 py-0.5 text-center font-display text-base font-semibold text-white tabular-nums">{ml(v)}</figcaption>
    </figure>
  )
}

export const tarif = (b: Benzetim) => {
  const d = b.durum
  const o = b.ornek
  return `Büretten ${ml(b.akan)} çözelti aktı. Erlenmayerdeki çözelti ${d.renk}.${o.alet === 'ph' ? ` pH ${sayi(d.ph, 2)}.` : o.alet === 'iletkenlik' ? ` İletkenlik ${iletkenlikYaz(d.iletkenlik)}.` : ''}`
}

/** 3B görüntünün yerini tutan çizim: büret, erlenmayer ve ölçü aleti */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  const d = b.durum
  const o = b.ornek
  const Y = (v: number) => 16 + (v / BURET) * 96
  const duzey = 232 - d.hacim * 0.34
  // Erlenmayerin eğik duvarı: verilen yükseklikteki yarı en
  const en = (y: number) => 14 + ((y - 172) / 60) * 40
  return (
    <svg viewBox="0 0 340 250" className={className} role="img" aria-label={`Düzeneğin çizimi. ${tarif(b)}`}>
      <rect x="112" y="10" width="16" height="106" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
      <rect x="113" y={Y(b.akan)} width="14" height={115 - Y(b.akan)} fill="rgba(150,200,222,.75)" />
      {[0, 10, 20, 30, 40, 50].map((v) => (
        <g key={v}><path d={`M112 ${Y(v)}h9`} stroke={KOYU} strokeWidth="1.5" /><text x="106" y={Y(v) + 5} fontSize="13" fontWeight="600" textAnchor="end" fill={KOYU}>{v}</text></g>
      ))}
      <path d="M116 116h8v14h-2.5l-.5 26h-2l-.5-26h-2.5z" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
      <rect x="104" y="120" width="32" height="7" rx="3" fill="#1f62c6" transform={b.akiyor ? 'rotate(70 120 123.5)' : undefined} />
      {b.akiyor && <path d={`M120 158V${duzey}`} stroke="#5b9fc0" strokeWidth={b.adim?.musluk === 'hizli' ? 4 : 2.5} strokeDasharray={b.adim?.musluk === 'damla' ? '3 14' : undefined} />}
      <path d={`M${120 - en(duzey)} ${duzey}H${120 + en(duzey)}L174 228q1 5-5 5H71q-6 0-5-5z`} fill={pembe(d.pembe)} />
      <path d="M106 142V172L66 226q-2 7 5 7H169q7 0 5-7L134 172V142M103 142h34" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="54" y="236" width="132" height="10" rx="3" fill="#cbd5e1" stroke="#64748b" />
      <text x="194" y="226" fontSize="15" fontWeight="700" fill={KOYU}>{d.renk}</text>
      {o.alet !== 'yok' && (
        <g>
          <path d={`M128 ${Math.min(228, duzey + 4)}V150Q132 70 210 74`} fill="none" stroke="#1e293b" strokeWidth="4" />
          <rect x="208" y="50" width="124" height="56" rx="8" fill="#1e293b" />
          <text x="270" y="69" fontSize="12.5" fontWeight="700" fill="#fff" textAnchor="middle">{o.alet === 'ph' ? 'pH metre' : 'İletkenlik ölçer'}</text>
          <text x="270" y="95" fontSize="21" fontWeight="800" fill="#7dfcb0" textAnchor="middle">{o.alet === 'ph' ? sayi(d.ph, 2) : iletkenlikYaz(d.iletkenlik)}</text>
        </g>
      )}
    </svg>
  )
}
