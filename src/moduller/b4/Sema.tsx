import type { ReactNode } from 'react'
import type { Benzetim } from './benzetim'
import { molarAdi, sayi, sekerliAdi, tuzluAdi } from './bicim'
import { PATATES, TANECIK } from './fizik'
import { MADDELER_TABLO } from './icerik'
import { MADDE_SIRA } from './fizik'

export const maddeAdi = (b: Benzetim) => (b.madde ? MADDELER_TABLO[MADDE_SIRA.indexOf(b.madde)].ad : '')
export function tarif(b: Benzetim) {
  if (b.gorev === 'g1') return `Zarla bölünmüş cam kap, ${b.dk}. dakika. Solda ${b.sayilar.sol}, sağda ${b.sayilar.sag} boya taneciği.`
  if (b.gorev === 'g2') return b.madde ? `Hücre zarının yakın görünüşü. ${maddeAdi(b)}: ${b.geciyor ? 'zardan geçiyor' : 'geçiş durdu'}. Enerji ${b.enerji ? 'açık' : 'kesik'}.` : 'Hücre zarının yakın görünüşü.'
  if (b.gorev === 'g3') return b.patladi ? 'Saf suda alyuvarın zarı yırtıldı.' : `${tuzluAdi(b.tuzlu)} içinde alyuvar, hacmi yüzde ${sayi(b.hacim)}.`
  if (b.gorev === 'g4') return `${sekerliAdi(b.sekerli)} içinde soğan hücresi. Zarın içindeki bölümün hacmi yüzde ${sayi(b.hacim)}; hücre duvarı yerinde.`
  return `Sekiz beher, sekiz patates parçası ve terazi. ${b.asama === 'bekliyor' ? `Çözeltide ${Math.round(b.sureDk)} dakika geçti.` : ''}`
}
const Yazi = ({ x, y, children, boy = 13 }: { x: number; y: number; children: ReactNode; boy?: number }) => <text x={x} y={y} fontSize={boy} fontWeight={700} fill="#0f172a" textAnchor="middle">{children}</text>

/** 3B görüntünün yerini tutan çizim */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  const g = b.gorev
  return (
    <svg viewBox="0 0 340 236" className={className} role="img" aria-label={`Düzeneğin çizimi. ${tarif(b)}`}>
      {g === 'g1' && (
        <g>
          <rect x="40" y="60" width="128" height="140" fill="#c2185b" fillOpacity={0.08 + (0.8 * b.sayilar.sol) / TANECIK} />
          <rect x="172" y="60" width="128" height="140" fill="#c2185b" fillOpacity={0.08 + (0.8 * b.sayilar.sag) / TANECIK} />
          <path d="M40 40V200H300V40" fill="none" stroke="#475569" strokeWidth="4" />
          <line x1="170" x2="170" y1="40" y2="200" stroke="#b45309" strokeWidth="4" strokeDasharray="7 5" />
          <Yazi x={104} y={224}>Solda: {b.sayilar.sol}</Yazi>
          <Yazi x={236} y={224}>Sağda: {b.sayilar.sag}</Yazi>
        </g>
      )}
      {g === 'g2' && (
        <g>
          {Array.from({ length: 20 }, (_, i) => (
            <g key={i} stroke="#c9a357" strokeWidth="2">
              <path d={`M${18 + i * 16} 100v14M${22 + i * 16} 100v14M${18 + i * 16} 118v14M${22 + i * 16} 118v14`} />
              <circle cx={20 + i * 16} cy="94" r="6.5" fill="#e07a5f" stroke="#7c2d12" />
              <circle cx={20 + i * 16} cy="138" r="6.5" fill="#e07a5f" stroke="#7c2d12" />
            </g>
          ))}
          <Yazi x={170} y={40}>Hücrenin dışı</Yazi>
          <Yazi x={170} y={214}>Hücrenin içi</Yazi>
          <Yazi x={170} y={180}>{b.madde ? `${maddeAdi(b)}: ${b.geciyor ? 'geçiyor' : 'durdu'}` : ''}</Yazi>
        </g>
      )}
      {g === 'g3' && (b.patladi ? (
        <g><path d="M96 118Q120 60 190 70T250 130Q230 176 160 166T96 118Z" fill="#f3d3c5" stroke="#b45c4e" strokeWidth="3" strokeDasharray="16 9" /><Yazi x={170} y={216}>Zar yırtıldı</Yazi></g>
      ) : (
        <g>
          <path d={b.hacim < 90 ? Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 6.283; const r = 58 + (i % 2 ? -8 : 7); return `${i ? 'L' : 'M'}${170 + Math.cos(a) * r} ${112 + Math.sin(a) * r}` }).join('') + 'Z' : `M${170 - 72} 112a72 72 0 1 0 144 0a72 72 0 1 0 -144 0`} fill="#dd7a5f" stroke="#9a3f2b" strokeWidth="3" />
          <circle cx="170" cy="112" r={Math.max(0, 34 - Math.abs(b.hacim - 100) * 0.9)} fill="#efb19c" />
          <Yazi x={170} y={216}>{tuzluAdi(b.tuzlu)}</Yazi>
        </g>
      ))}
      {g === 'g4' && (() => {
        const v = Math.min(1, b.hacim / 100)
        const [w, h] = [220 * Math.sqrt(v) * (0.94 + 0.06 * v), 116 * Math.sqrt(v)]
        return (
          <g>
            <rect x="52" y="46" width="236" height="132" rx="8" fill="#f8f1e4" stroke="#8a7a52" strokeWidth="9" />
            <rect x={170 - w / 2} y={112 - h / 2} width={w} height={h} rx={8 + (1 - v) * 70} fill="#c65a93" stroke="#7a1f52" strokeWidth="3" />
            <Yazi x={170} y={212}>{sekerliAdi(b.sekerli)}</Yazi>
          </g>
        )
      })()}
      {g === 'g5' && PATATES.map(([m], i) => {
        const [x, y] = [48 + (i % 4) * 66, i < 4 ? 26 : 122]
        const icinde = ['cozeltide', 'bekliyor', 'bitti'].includes(b.asama)
        return (
          <g key={m}>
            <rect x={x - 20} y={y + 18} width="40" height="46" fill="#cfe8ef" />
            {icinde && <rect x={x - 7} y={y + 26} width="14" height="36" rx="3" fill="#ead58b" stroke="#a88b35" />}
            <path d={`M${x - 21} ${y}V${y + 65}H${x + 21}V${y}`} fill="none" stroke="#475569" strokeWidth="2.5" />
            <Yazi x={x} y={y + 80} boy={12}>{molarAdi(m)}</Yazi>
          </g>
        )
      })}
      {g === 'g5' && b.tartilan !== null && <Yazi x={308} y={120}>{sayi(b.terazi, 1)} g</Yazi>}
    </svg>
  )
}
