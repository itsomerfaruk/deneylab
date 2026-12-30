import type { ReactNode } from 'react'
import { MADDE } from './baslangic'
import type { Benzetim } from './benzetim'
import { derece, gram, sayi } from './bicim'

const KOYU = '#0f172a'
export function tarif(b: Benzetim) {
  if (b.sisede) return `Basınçölçerli 1 litrelik şişe, ${derece(b.suSicakligi)}. ${b.acik ? 'Kapak açık, sudan kabarcık çıkıyor.' : `Üstteki CO₂ basıncı ${b.atm} atm.`} 100 g suda ${sayi(b.gaz, 2)} g CO₂ çözünmüş.`
  const m = MADDE[b.madde].kisa
  if (!b.toplam) return `Beherde 100 g saf su, ${derece(b.sicaklik)}. Yanında tartılmış ${m} duruyor.`
  return `Beherde ${m} çözeltisi, ${derece(b.sicaklik)}. Çözünmüş: ${gram(b.derisim)}. Dipte kalan: ${gram(b.suzuldu ? 0 : b.kati)}.${b.suzuldu ? ` Süzülen katı terazide: ${gram(b.kati)}.` : ''}`
}
const Yazi = ({ x, y, children, boy = 14, yer = 'start' }: { x: number; y: number; children: ReactNode; boy?: number; yer?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} fontSize={boy} fontWeight={700} fill={KOYU} textAnchor={yer}>{children}</text>
)

/** 3B görüntünün yerini tutan çizim */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  const kati = b.sisede || b.suzuldu ? 0 : b.kati
  const h = Math.min(58, Math.sqrt(kati) * 5.4)
  return (
    <svg viewBox="0 0 340 236" className={className} role="img" aria-label={`Düzeneğin çizimi. ${tarif(b)}`}>
      {b.sisede ? (
        <g>
          <rect x="46" y="138" width="150" height="76" rx="6" fill="rgba(150,205,230,.35)" stroke="#64748b" strokeWidth="2.5" />
          <path d="M88 132H156V204Q156 210 150 210H94Q88 210 88 204Z" fill="rgba(140,200,226,.7)" />
          <path d="M108 52V66Q88 76 88 96V204Q88 211 95 211H149Q156 211 156 204V96Q156 76 136 66V52Z" fill="none" stroke="#475569" strokeWidth="3" />
          {!b.acik && <rect x="104" y="40" width="36" height="14" rx="3" fill="#c4192b" />}
          {b.acik && <g fill="#fff" stroke="#2f7ea3" strokeWidth="1.5">{Array.from({ length: 18 }, (_, i) => <circle key={i} cx={96 + ((i * 29) % 54)} cy={200 - ((i * 17) % 66)} r={2 + (i % 3)} />)}</g>}
          <Yazi x={212} y={70}>{b.acik ? 'Kapak açık' : `CO₂: ${b.atm} atm`}</Yazi>
          <Yazi x={212} y={92}>Su: {derece(b.suSicakligi)}</Yazi>
          <Yazi x={212} y={170} boy={13}>Çözünen CO₂</Yazi>
          <Yazi x={212} y={192} boy={16}>{sayi(b.gaz, 2)} g</Yazi>
        </g>
      ) : (
        <g>
          <rect x="34" y="196" width="156" height="28" rx="5" fill="#334155" />
          <path d="M64 104H160V188Q160 194 154 194H70Q64 194 64 188Z" fill="rgba(140,200,226,.55)" />
          {h > 2 && <path d={`M68 192Q74 ${190 - h * 0.6} 112 ${190 - h}Q150 ${190 - h * 0.6} 156 192Z`} fill="#f8fafc" stroke="#64748b" strokeWidth="2" />}
          {b.madde === 'asetat' && b.tohum !== null && (
            <g stroke="#475569" strokeWidth="1.5">{Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 6.28; const r = Math.min(38, b.kristalMol * 70); return <path key={i} d={`M112 150L${112 + Math.cos(a) * r} ${150 + Math.sin(a) * r}`} /> })}</g>
          )}
          <path d="M60 78H164M64 80V188Q64 194 70 194H154Q160 194 160 188V80" fill="none" stroke="#475569" strokeWidth="3" />
          <Yazi x={204} y={100}>{MADDE[b.madde].kisa}</Yazi>
          <Yazi x={204} y={122}>Sıcaklık: {derece(b.sicaklik)}</Yazi>
          <Yazi x={204} y={144} boy={13}>{b.toplam ? `Dipte: ${gram(kati)}` : 'Saf su, 100 g'}</Yazi>
          {b.suzuldu && <Yazi x={204} y={166} boy={13}>Terazide: {gram(b.kati)}</Yazi>}
        </g>
      )}
    </svg>
  )
}
