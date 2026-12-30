import type { Benzetim } from './benzetim'
import { geyikYaz, sayi } from './bicim'

/** Ekrandaki bir hayvanın temsil ettiği sayı */
export const TEMSIL = { geyik: 100, kurt: 5 }
export const gorunen = (b: Benzetim) => ({ geyik: Math.min(44, Math.max(b.o.g > 0 ? 1 : 0, Math.round(b.o.g / TEMSIL.geyik))), kurt: Math.round(b.o.w / TEMSIL.kurt) })
export const TEMSIL_METNI = `Görüntüde bir geyik yaklaşık ${TEMSIL.geyik} geyiği, bir kurt yaklaşık ${TEMSIL.kurt} kurdu gösterir.`

export const tarif = (b: Benzetim) =>
  `${Math.floor(b.yil)}. yıl: ${geyikYaz(b.o.g)} kızılgeyik, bitki yüzde ${sayi(b.o.b)}, ${b.o.w ? `${sayi(b.o.w)} kurt` : 'kurt yok'}. Yağış ${b.yagis === 'az' ? "olağanın yüzde 60'ı" : 'olağan'}.`

const Hayvan = ({ x, y, k, renk, boynuz }: { x: number; y: number; k: number; renk: string; boynuz?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill={renk} stroke={renk}>
    <ellipse cx="0" cy="-11" rx="9" ry="4.2" />
    <path d="M6-13L12-19L16-18L13-15L9-9Z" />
    <path d="M-7-9V0M-5-9V0M5-9V0M7-9V0" strokeWidth="1.6" fill="none" />
    {boynuz && <path d="M12-19L10-26M12-19L15-26M11-23L8-24" strokeWidth="1" fill="none" />}
  </g>
)
/** 3B görüntünün yerini tutan çizim: aynı sayıda hayvan, aynı oranda ot */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  const g = gorunen(b)
  const ot = Math.round(b.o.b * 1.4)
  const r = (i: number, k: number) => (((Math.sin(i * k) * 43758.5) % 1) + 1) % 1
  return (
    <svg viewBox="0 0 340 236" className={className} role="img" aria-label={`Ormanın çizimi. ${tarif(b)}`}>
      <rect width="340" height="236" fill="#dbeafe" />
      <path d="M0 96Q90 70 180 88T340 80V236H0Z" fill="#c7d2a0" />
      {Array.from({ length: 17 }, (_, i) => (
        <g key={i} transform={`translate(${10 + i * 20 + r(i, 3) * 6} ${96 + r(i, 7) * 8})`}>
          <rect x="-1.5" y="-14" width="3" height="14" fill="#6b4f34" />
          {i % 2 ? <path d="M0-50L-9-10H9Z" fill="#2f5d3a" /> : <circle cy="-27" r="13" fill="#3f7a35" />}
        </g>
      ))}
      {Array.from({ length: ot }, (_, i) => <path key={i} d={`M${r(i, 12.9) * 336} ${112 + r(i, 78.2) * 118}l-2-6m2 6v-8m0 8l2-6`} stroke={b.yagis === 'az' && i % 3 === 0 ? '#a58a3a' : '#3b7d23'} strokeWidth="1.3" fill="none" />)}
      {Array.from({ length: g.geyik }, (_, i) => <Hayvan key={i} x={20 + r(i, 31.7) * 296} y={130 + r(i, 17.3) * 96} k={0.75 + r(i, 17.3) * 0.5} renk="#8a4b24" boynuz={i % 4 === 0} />)}
      {Array.from({ length: g.kurt }, (_, i) => <Hayvan key={i} x={36 + i * 34} y={118 + (i % 2) * 6} k={0.62} renk="#4b5563" />)}
    </svg>
  )
}
