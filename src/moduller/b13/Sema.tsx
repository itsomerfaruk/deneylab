import type { ReactNode } from 'react'
import { PARCA, type Benzetim } from './benzetim'
import { sayi, um } from './bicim'
import { AKTIN, MIYOZIN } from './fizik'
import { PARCALAR } from './icerik'
import { kasEgrisi } from './egri'

export const DUZEY_ADI = ['Kas', 'Lif demeti', 'Kas lifi', 'Miyofibril', 'Sarkomer'] as const
const kasYaz = (b: Benzetim, k: 'pazi' | 'uc') => (b.ceken(k) ? 'kasılı' : 'gevşek')
export function tarif(b: Benzetim) {
  if (b.gorev === 'g5') return `Kasın içinde: ${DUZEY_ADI[b.duzey].toLocaleLowerCase('tr')}.${b.duzey === 4 ? ` Sarkomer ${um(b.boy)} mikrometre; aktin ${um(AKTIN)} ve miyozin ${um(MIYOZIN)} mikrometre.` : ''}`
  const ek = b.gorev === 'g3' && b.parca ? ` Kapatılan parça: ${PARCALAR[b.parca].parca.toLocaleLowerCase('tr')}.` : b.gorev === 'g4' ? ` ${b.yuk ? `Avuçta ${b.yuk} kilogram` : 'Avuç boş'}.` : ''
  return `Dirsek ${Math.round(b.aci)} derece, pazı kası ${kasYaz(b, 'pazi')}, üç başlı kol kası ${kasYaz(b, 'uc')}.${ek}`
}
const Yazi = ({ x, y, children, son }: { x: number; y: number; children: ReactNode; son?: boolean }) => <text x={x} y={y} fontSize="12.5" fontWeight="700" fill="#0f172a" textAnchor={son ? 'end' : 'middle'}>{children}</text>

/** Sarkomerin cetvelli çizimi: 1 µm her durumda aynı uzunluktadır; ipliklerin çizilen boyu hiç değişmez */
export const BIRIM = 88
export function SarkomerCizimi({ boy, olculen, className }: { boy: number; /** Ölçü çizgisi çizilen uzunluk */ olculen?: string | null; className?: string }) {
  const [M, z] = [170, (boy * BIRIM) / 2]
  const [a, m] = [AKTIN * BIRIM, (MIYOZIN * BIRIM) / 2]
  const h = z - a
  const OLCU: Record<string, [number, number, number]> = { sarkomer: [M - z, M + z, 24], miyozin: [M - m, M + m, 38], aktin: [M - z, M - z + a, 176], i: [M + m, M + z, 176], h: [M - h, M + h, 190], ust: [M + h, M + m, 190] }
  const o = olculen ? OLCU[olculen] : null
  return (
    <svg viewBox="0 0 340 226" className={className} role="img" aria-label={`Sarkomerin çizimi: Z'den Z'ye ${um(boy)} mikrometre. Miyozin ${um(MIYOZIN)}, aktin ${um(AKTIN)} mikrometre.`}>
      <rect x={M - m} y="48" width={2 * m} height="112" fill="#fee2e2" />
      <rect x={M - z} y="48" width={z - m} height="112" fill="#dbeafe" />
      <rect x={M + m} y="48" width={z - m} height="112" fill="#dbeafe" />
      {[0, 1, 2, 3].map((i) => <g key={i} stroke="#2563eb" strokeWidth="2.6">{[-1, 1].map((s) => <line key={s} data-iplik="aktin" x1={M + s * z} x2={M + s * (z - a)} y1={60 + i * 29} y2={60 + i * 29} />)}</g>)}
      {[0, 1, 2].map((i) => <line key={i} data-iplik="miyozin" x1={M - m} x2={M + m} y1={74.5 + i * 29} y2={74.5 + i * 29} stroke="#b3261e" strokeWidth="8" strokeLinecap="butt" />)}
      {[-1, 1].map((s) => <polyline key={s} points={Array.from({ length: 15 }, (_, i) => `${M + s * z + (i % 2 ? 3 : -3)},${48 + i * 8}`).join(' ')} fill="none" stroke="#1e293b" strokeWidth="3" />)}
      <g fontSize="12" fontWeight="700" textAnchor="middle" fill="#0f172a">
        <text x={M - z} y="174">Z</text><text x={M + z} y="174">Z</text>
        {!o && <><text x={M} y="174">A bandı</text><text x={M + (m + z) / 2} y="188">I</text><text x={M - (m + z) / 2} y="188">I</text>{h * 2 > 14 && <text x={M} y="44">H</text>}</>}
      </g>
      {o && (
        <g stroke="#0f172a" strokeWidth="1.8" fill="#0f172a">
          <path d={`M${o[0]} ${o[2] - 6}V${o[2] + 6}M${o[1]} ${o[2] - 6}V${o[2] + 6}M${o[0]} ${o[2]}H${o[1]}`} fill="none" />
          <path d={`M${o[0]} ${o[2]}V104M${o[1]} ${o[2]}V104`} strokeWidth="1" strokeDasharray="3 3" fill="none" opacity=".55" />
        </g>
      )}
      <g fontSize="11" fill="#334155" stroke="#334155" strokeWidth="1.2">
        <path d={`M${M - 1.75 * BIRIM} 204H${M + 1.75 * BIRIM}`} />
        {Array.from({ length: 36 }, (_, i) => <path key={i} d={`M${M + (i / 10 - 1.75) * BIRIM} 204v${i % 5 ? 4 : 8}`} />)}
        <g stroke="none" textAnchor="middle">{[0, 1, 2, 3].map((x) => <text key={x} x={M + (x - 1.75) * BIRIM} y="223">{x}</text>)}<text x={M + 1.6 * BIRIM} y="223">µm</text></g>
      </g>
    </svg>
  )
}

/** 3B görüntünün yerini tutan çizim */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  if (b.gorev === 'g5') {
    if (b.duzey === 4) return <SarkomerCizimi boy={b.boy} className={className} />
    const n = [1, 7, 12, 1][b.duzey]
    return (
      <svg viewBox="0 0 340 226" className={className} role="img" aria-label={tarif(b)}>
        {Array.from({ length: n }, (_, i) => {
          const h = [96, 17, 9, 70][b.duzey]
          const y = 113 - (n * (h + 3)) / 2 + i * (h + 3)
          return b.duzey === 0 ? <path key={i} d="M10 108Q80 104 110 80T230 80T330 108V118Q260 122 230 146T110 146T10 118Z" fill="#a5362c" stroke="#5f130e" strokeWidth="2.5" />
            : <g key={i}><rect x="20" y={y} width="300" height={h} rx={h / 2.4} fill={b.duzey === 3 ? '#e7b7aa' : '#b9564a'} stroke="#5f130e" />{b.duzey === 3 && [0, 1, 2, 3, 4].map((k) => <g key={k}><rect x={34 + k * 60} y={y} width="28" height={h} fill="#8f2f2a" /><line x1={18 + k * 60} x2={18 + k * 60} y1={y} y2={y + h} stroke="#2f0d0b" strokeWidth="3" /></g>)}</g>
        })}
        <Yazi x={170} y={218}>{DUZEY_ADI[b.duzey]}</Yazi>
      </svg>
    )
  }
  const S = 3.05
  const masa = b.gorev === 'g1' || b.gorev === 'g2'
  const d = (b.aci * Math.PI) / 180
  const [cx, cy] = masa ? [128, 186] : [104, 112]
  // Masada kol yan yatar: omuz solda, önkol yukarı bükülür
  const p = (x: number, y: number): string => (masa ? `${(cx - y * S).toFixed(1)},${(cy - x * S).toFixed(1)}` : `${(cx + x * S).toFixed(1)},${(cy - y * S).toFixed(1)}`)
  const egri = (bas: 'pazi-uzun' | 'uc-basli-uzun', k: 'pazi' | 'uc') => {
    const e = kasEgrisi(bas, b.aci, { kasili: b.kasili[k], gevsek: k === 'pazi' && masa ? 1 - b.kasili.pazi : 0, kopuk: k === 'pazi' ? b.geriCekilme : 0 })
    const yan = (s: number) => e.yer.map((q, i) => { const g = i > 5 && i < 17 ? 2.3 * Math.sin(((i - 5) / 12) * Math.PI) * e.kalin[i] + 0.25 : 0.25; return p(q[0] + s * g, q[1]) })
    return `M${yan(1).join('L')}L${yan(-1).reverse().join('L')}Z`
  }
  const uc = (r: number): [number, number] => [Math.sin(d) * r, -Math.cos(d) * r]
  return (
    <svg viewBox="0 0 340 226" className={className} role="img" aria-label={`Kolun çizimi. ${tarif(b)}`}>
      <g strokeLinecap="round" fill="none">
        <path d={`M${p(0, 30)}L${p(0, 0)}`} stroke="#fbe3d6" strokeWidth="44" />
        <path d={`M${p(0, 0)}L${p(...uc(38))}`} stroke="#fbe3d6" strokeWidth="30" />
        <path d={`M${p(0, 30)}L${p(0, 0)}`} stroke="#d9c8a4" strokeWidth="9" />
        <path d={b.egrilme ? `M${p(0, 0)}Q${p(uc(12)[0] + 5, uc(12)[1] + 5)} ${p(uc(27)[0] - 3, uc(27)[1] - 3)}` : `M${p(0, 0)}L${p(...uc(27))}`} stroke="#d9c8a4" strokeWidth="8" />
        <path d={`M${p(...uc(28))}L${p(...uc(40))}`} stroke="#d9c8a4" strokeWidth="13" />
      </g>
      <path d={egri('uc-basli-uzun', 'uc')} fill={b.ceken('uc') ? '#8a1410' : '#cf8579'} stroke="#5f130e" strokeWidth="1.5" />
      <path d={egri('pazi-uzun', 'pazi')} fill={b.ceken('pazi') ? '#8a1410' : '#cf8579'} stroke="#5f130e" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="6" fill="#fff" stroke="#334155" strokeWidth="2.5" />
      {b.gorev === 'g3' && b.parca === PARCA.eklem && <circle cx={cx} cy={cy} r="15" fill="none" stroke="#475569" strokeWidth="5" />}
      {b.gorev === 'g4' && b.yuk > 0 && (() => { const [x, y] = uc(34); const [X, Y] = p(x, y).split(',').map(Number); return <g><rect x={X - 17} y={Y - 34} width="34" height="24" rx="3" fill="#334155" /><text x={X} y={Y - 17} fontSize="12" fontWeight="700" fill="#fff" textAnchor="middle">{b.yuk} kg</text></g> })()}
      <Yazi x={334} y={18} son>Dirsek {sayi(b.aci)}°</Yazi>
      <Yazi x={334} y={36} son>Pazı: {b.ceken('pazi') ? 'çekiyor' : 'gevşek'}</Yazi>
      <Yazi x={334} y={54} son>Üç başlı: {b.ceken('uc') ? 'çekiyor' : 'gevşek'}</Yazi>
    </svg>
  )
}
