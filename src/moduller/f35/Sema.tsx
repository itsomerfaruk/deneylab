import type { ReactNode } from 'react'
import type { Benzetim } from './benzetim'
import { akimYaz, gerilimYaz } from './bicim'
import { BIRIM_AKIM, ISIKLAR, METALLER, kinetik, morotesiMi } from './fizik'
import { NOT } from './icerik'

const KOYU = '#0f172a'
/** Beyaz üstünde okunan ışık renkleri */
const RENK = { kirmizi: '#dc2626', 'mavi-yesil': '#0f766e', mor: '#7c3aed', morotesi1: '#334155', morotesi2: '#334155' } as const
const Yazi = ({ x, y, children, boy = 14, kalin = 600, yer = 'middle' }: { x: number; y: number; children: ReactNode; boy?: number; kalin?: number; yer?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} fontSize={boy} fontWeight={kalin} fill={KOYU} textAnchor={yer}>{children}</text>
)
const Alet = ({ x, y, ad }: { x: number; y: number; ad: string }) => (
  <g>
    <circle cx={x} cy={y} r="17" fill="#fff" stroke={KOYU} strokeWidth="2.5" />
    <Yazi x={x} y={y + 5} boy={14} kalin={800}>{ad}</Yazi>
  </g>
)

export const tarif = (b: Benzetim) =>
  `Fotosel: ${b.gizli ? 'adı yazmayan metal' : METALLER[b.metal].ad}. Işık ${b.acik ? `açık: ${b.isikAdi}, parlaklık ${b.parlaklik}` : 'kapalı'}. Gerilim ${gerilimYaz(b.gerilim)}, akım ${akimYaz(b.akim)}.`

/** Düzeneğin şeması: üstte ışık ve tüp, altta devre. 3B görüntü açılmasa da ders bununla yürür. */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  const uv = morotesiMi(b.isik)
  const renk = RENK[b.isik]
  const n = b.parlaklik
  const cikiyor = b.hazir && kinetik(b.metal, b.isik) !== null
  // Çizilen elektronlardan akıma katılanların payı ampermetreyle aynıdır
  const adet = n * 2
  const ulasan = Math.round((adet * b.akim) / (BIRIM_AKIM * n))
  const satir = (i: number, k: number) => 36 + ((i + 0.5) * 52) / k
  return (
    <svg viewBox="0 0 500 250" className={className} role="img" aria-label={`Şema. ${tarif(b)}`}>
      <rect x="6" y="28" width="112" height="68" rx="6" fill="#1e293b" />
      <text x="62" y="56" fontSize="15" fontWeight="800" fill="#fff" textAnchor="middle">{ISIKLAR[b.isik].ad}</text>
      <text x="62" y="76" fontSize="14" fontWeight="600" fill="#fff" textAnchor="middle">{b.acik ? `${ISIKLAR[b.isik].nm} nm` : 'kapalı'}</text>
      <Yazi x={62} y={114} boy={13}>Parlaklık {b.parlaklik}</Yazi>

      <rect x="186" y="16" width="230" height="92" rx="16" fill="#eff6ff" stroke="#475569" strokeWidth="2.5" />
      <path d="M186 30V94" stroke="#0ea5e9" strokeWidth="6" />
      {b.hazir && (
        <g stroke={renk} fill="none">
          {uv ? <path d="M120 34H388M120 90H388" stroke={renk} strokeWidth="2" strokeDasharray="9 6" /> : <rect x="120" y="36" width="268" height="52" fill={renk} fillOpacity={0.08 + 0.05 * n} stroke="none" />}
          {Array.from({ length: n }, (_, i) => {
            const y = satir(i, n)
            return <path key={i} d={`M126 ${y}q5-9 10 0t10 0t10 0t10 0h8m-6-5l7 5l-7 5`} strokeWidth="2.2" />
          })}
        </g>
      )}
      {b.hazir && uv && <Yazi x={181} y={23} boy={12} yer="end">{NOT.gorulmez}</Yazi>}
      {/* Halkanın kesiti ve metal yüzey */}
      <circle cx="232" cy="28" r="5" fill={KOYU} />
      <circle cx="232" cy="96" r="5" fill={KOYU} />
      <rect x="388" y="34" width="9" height="56" fill="#b45309" />
      {cikiyor && Array.from({ length: adet }, (_, i) => {
        const y = satir(i, adet)
        const gider = i < ulasan
        return (
          <g key={i}>
            <path d={gider ? `M376 ${y}H246m6-4l-7 4l7 4` : `M376 ${y}H290q-9 2 0 5h22m-5-3l6 3l-6 3`} fill="none" stroke={KOYU} strokeWidth="1.5" />
            <circle cx={gider ? 330 - (i % 3) * 26 : 340} cy={y} r="5" fill="#ffd84a" stroke={KOYU} strokeWidth="1.4" />
          </g>
        )
      })}
      <Yazi x={426} y={58} yer="start" boy={13}>{b.gizli ? '?' : METALLER[b.metal].ad}</Yazi>

      {/* Devre: nanoampermetre sırada, voltmetre uçlar arasında */}
      <g fill="none" stroke={KOYU} strokeWidth="2">
        <path d="M232 101V186H262M392 90V128M392 162V186H362M232 186V226H295M329 226H392V186" />
      </g>
      <rect x="262" y="168" width="100" height="36" rx="4" fill="#fff" stroke={KOYU} strokeWidth="2.5" />
      <Yazi x={312} y={183} boy={12}>Gerilim</Yazi>
      <Yazi x={312} y={197} boy={12}>kaynağı</Yazi>
      <Alet x={392} y={145} ad="nA" />
      <Alet x={312} y={226} ad="V" />
      <Yazi x={416} y={150} yer="start" kalin={800} boy={15}>{akimYaz(b.akim)}</Yazi>
      <Yazi x={222} y={231} yer="end" kalin={800} boy={15}>{gerilimYaz(b.gerilim)}</Yazi>
      <Yazi x={222} y={130} yer="end" boy={13}>Toplayıcı uç</Yazi>
    </svg>
  )
}
