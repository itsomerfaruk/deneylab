import type { ReactNode } from 'react'
import type { Benzetim } from './benzetim'
import { oranYaz, sayi } from './bicim'
import { DIRENCLI_KOLONI, oran, say } from './fizik'
import { KOLONI_YERI } from './koloniler'

export const kapAdi = (i: number) => (i ? `Kopya ${i}` : 'Ana kap')
const topluluk = (b: Benzetim, a: boolean) => {
  const t = a ? b.a : b.y
  return `${sayi(say(t).toplam)} bakteri, yüzde ${oranYaz(oran(t)).slice(1)} dirençli`
}
/** Görev 4'te kaptaki ortamın o anki adı */
export function tarif(b: Benzetim) {
  if (b.gorev === 'g1') return `Kapağı kapalı bir kap. ${b.verildi ? (b.mesgul ? 'Antibiyotik verildi; duyarlı bakteriler ölüyor.' : 'Antibiyotik verildi; yalnızca C bakterisi ve yavruları kaldı.') : 'Antibiyotik yok.'}`
  if (b.gorev === 'g2') return b.kopyaT !== null ? `Kadife damgayla ${b.kopya + 1}. kopya yapılıyor.` : `Ana kapta 100 koloni; ${b.kopya} kopya kap yapıldı${b.kopya ? ', her birinde 17, 42 ve 88 numaralı koloniler büyüdü' : ''}.`
  if (b.gorev === 'g4') return `${b.nesil}. nesil, ${b.antibiyotik ? 'antibiyotikli' : 'antibiyotiksiz'} kap: ${topluluk(b, true)}.`
  const z = b.gorev === 'g5' ? `${sayi(b.gun, b.gun % 1 ? 1 : 0)}. gün` : `${b.nesil}. nesil`
  return `${z}, ${b.antibiyotik ? 'antibiyotikli' : 'birinci'} kap: ${topluluk(b, true)}. Antibiyotiksiz kap: ${topluluk(b, false)}.${b.gorev === 'g5' ? ` Virüs, iki modelde de ${sayi(b.virus)} birim.` : ''}`
}
/** Kabın üstten görünüşü: numaralı koloniler */
export function KoloniHaritasi({ b, kap, okunan, sec, className }: { b: Benzetim; kap: number; okunan: number[]; sec?: (n: number) => void; className?: string }) {
  const buyuk = (n: number) => (kap === 0 ? 1 : DIRENCLI_KOLONI.includes(n) ? b.buyume(kap - 1) : 0)
  const l = kap ? DIRENCLI_KOLONI.filter((n) => buyuk(n) > 0.5) : []
  return (
    <svg viewBox="-112 -112 224 224" className={className} role="img" aria-label={kap ? `${kapAdi(kap)}, üstten. ${l.length ? `Büyüyen koloniler: ${l.join(', ')}.` : 'Koloni yok.'}` : `Ana kap, üstten. 1'den 100'e numaralı koloniler. Geni okunanlar: ${okunan.join(', ') || 'yok'}.`}>
      <circle r="110" fill="#e8eef2" stroke="#94a3b8" strokeWidth="2" />
      <circle r="103" fill={kap ? '#e3c68c' : '#ecd6a4'} stroke="#b99655" />
      {KOLONI_YERI.map(([x, y], i) => {
        const n = i + 1
        const [d, var_] = [buyuk(n), okunan.includes(n) && kap === 0]
        const D = DIRENCLI_KOLONI.includes(n) && (var_ || kap > 0)
        return (
          <g key={n} transform={`translate(${x * 98} ${y * 98})`} onClick={sec && kap === 0 ? () => sec(n) : undefined} className={sec && kap === 0 ? 'cursor-pointer' : undefined}>
            {d > 0 && <circle r={6.6 * d} cy={-1.5} fill={D ? '#f0a765' : '#fdf8ea'} stroke={D ? '#7c2d12' : '#a58a58'} strokeWidth={D ? 1.6 : 0.8} />}
            {var_ && <circle r="9.4" cy={-1.5} fill="none" stroke={D ? '#9a3412' : '#1d4ed8'} strokeWidth="1.4" strokeDasharray={D ? undefined : '2 2'} />}
            <text textAnchor="middle" y={1.4} fontSize="7.4" fontWeight="700" fill={d > 0.4 ? '#0f172a' : '#8b7340'}>{n}</text>
          </g>
        )
      })}
    </svg>
  )
}
const Yazi = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => <text x={x} y={y} fontSize="13" fontWeight="700" fill="#0f172a" textAnchor="middle">{children}</text>
function Kap({ x, dolu, direncli, ad }: { x: number; dolu: number; direncli: number; ad: string }) {
  const n = Math.round(90 * dolu)
  return (
    <g>
      <circle cx={x} cy="104" r="76" fill="#e8eef2" stroke="#94a3b8" strokeWidth="2.5" />
      <circle cx={x} cy="104" r="70" fill="#e6cb92" stroke="#b99655" />
      {Array.from({ length: n }, (_, i) => {
        const [r, a] = [66 * Math.sqrt((((i * 37) % 90) + 0.5) / 90), i * 2.4]
        const D = i < n * direncli
        return <circle key={i} cx={x + Math.cos(a) * r} cy={104 + Math.sin(a) * r} r="4" fill={D ? '#f0a765' : '#fdf8ea'} stroke={D ? '#7c2d12' : '#a58a58'} />
      })}
      <Yazi x={x} y={202}>{ad}</Yazi>
    </g>
  )
}
/** Kapta görünen koloni yoğunluğu: sayı çok geniş aralıkta değiştiği için on katları eşit basamak sayılır */
export const dolulukPayi = (toplam: number) => Math.max(0, Math.min(1, (Math.log10(Math.max(1, toplam)) - 1.6) / 4.4))
/** 3B görüntünün yerini tutan çizim */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  if (b.gorev === 'g2') return <KoloniHaritasi b={b} kap={b.kap} okunan={[]} className={className} />
  const [a, y] = [say(b.a), say(b.y)]
  const p = b.etki / 4
  return (
    <svg viewBox="0 0 340 214" className={className} role="img" aria-label={`Kapların çizimi. ${tarif(b)}`}>
      {b.gorev === 'g1' ? <Kap x={170} dolu={1 - 0.9 * p} direncli={0} ad={b.verildi ? 'Antibiyotikli' : 'Antibiyotiksiz'} />
        : b.gorev === 'g4' ? <Kap x={170} dolu={dolulukPayi(a.toplam)} direncli={1} ad={b.antibiyotik ? 'Antibiyotikli' : 'Antibiyotiksiz'} />
          : (
            <>
              <Kap x={86} dolu={dolulukPayi(a.toplam)} direncli={oran(b.a) / 100} ad={b.antibiyotik ? 'Antibiyotikli' : 'Birinci kap'} />
              <Kap x={254} dolu={dolulukPayi(y.toplam)} direncli={oran(b.y) / 100} ad="Antibiyotiksiz" />
            </>
          )}
    </svg>
  )
}
