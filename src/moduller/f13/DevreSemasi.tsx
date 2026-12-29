import type { ReactNode } from 'react'
import { YUVA_SAYISI, type Kurulum } from './devre'
import { DIRENCLER } from './fizik'

/**
 * Kurulan devrenin simgelerle çizimi. Dirençler alttaki telde, masadaki sırayla durur (0 numaralı yuva sağda);
 * akım üstten sağa, alttan sola döner. Böylece şema ile sahne aynı yönde okunur.
 */
type Dugum = { tur: 'r'; i: number } | { tur: 'alet'; ad: 'A' | 'V' } | { tur: 'seri' | 'par'; c: Dugum[] }
interface Olcu { w: number; ust: number; alt: number }

const seri = (...c: (Dugum | null)[]): Dugum => ({ tur: 'seri', c: c.filter((x) => x !== null) })
const par = (...c: Dugum[]): Dugum => ({ tur: 'par', c })
const A: Dugum = { tur: 'alet', ad: 'A' }
const V: Dugum = { tur: 'alet', ad: 'V' }

function yuk(k: Kurulum): Dugum {
  const kol = Array.from({ length: YUVA_SAYISI[k.duzen] }, (_, i): Dugum => {
    const r: Dugum = { tur: 'r', i }
    const v = k.volt === i ? par(r, V) : r
    return k.amper === i ? seri(v, A) : v
  })
  const [a, b, c] = kol
  let y: Dugum
  if (k.duzen.startsWith('paralel')) y = par(...kol)
  else if (k.duzen === 'onceTek') y = seri(par(b, c), a)
  else if (k.duzen === 'yolIki') y = par(seri(b, a), c)
  else y = kol.length > 1 ? seri(...kol.reverse()) : a
  if (k.amper === 'uc') y = par(...(y.tur === 'par' ? y.c : [y]), A)
  return k.amper === 'ote' ? seri(A, y) : y
}

const ARA = 8
function olcu(d: Dugum): Olcu {
  if (d.tur === 'r') return { w: 92, ust: 30, alt: 14 }
  if (d.tur === 'alet') return { w: 56, ust: 18, alt: 18 }
  const l = d.c.map(olcu)
  if (d.tur === 'seri') return { w: l.reduce((t, x) => t + x.w, 0), ust: Math.max(...l.map((x) => x.ust)), alt: Math.max(...l.map((x) => x.alt)) }
  let alt = l[0].alt
  for (const x of l.slice(1)) alt += ARA + x.ust + x.alt
  return { w: Math.max(...l.map((x) => x.w)) + 32, ust: l[0].ust, alt }
}

const Tel = ({ d }: { d: string }) => <path d={d} fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
const Dugme = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="4.5" fill="#0f172a" />
function Alet({ ad, x, y }: { ad: 'A' | 'V'; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="16" fill="#fff" stroke="#1d4ed8" strokeWidth="2.5" />
      <text x={x} y={y + 6.5} textAnchor="middle" fontSize="18" fontWeight="800" fill="#1d4ed8">{ad}</text>
    </g>
  )
}

function ciz(d: Dugum, x: number, y: number, k: Kurulum, anahtar: string): ReactNode {
  const { w } = olcu(d)
  if (d.tur === 'alet')
    return (
      <g key={anahtar}>
        <Tel d={`M${x} ${y}H${x + w}`} />
        <Alet ad={d.ad} x={x + w / 2} y={y} />
      </g>
    )
  if (d.tur === 'r') {
    const id = k.yuvalar[d.i]
    const m = x + w / 2
    const zikzak = Array.from({ length: 6 }, (_, i) => `L${m - 21 + i * 8.4} ${y + (i % 2 ? 9 : -9)}`).join('')
    return (
      <g key={anahtar}>
        {id ? (
          <>
            <Tel d={`M${x} ${y}H${m - 26}${zikzak}L${m + 26} ${y}H${x + w}`} />
            <text x={m} y={y - 15} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">{DIRENCLER[id].ad}</text>
          </>
        ) : (
          <>
            <Tel d={`M${x} ${y}H${m - 28}M${m + 28} ${y}H${x + w}`} />
            <rect x={m - 28} y={y - 13} width="56" height="26" rx="5" fill="#fff" stroke="#475569" strokeWidth="2" strokeDasharray="6 5" />
            <text x={m} y={y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill="#475569">{d.i + 1}</text>
          </>
        )}
      </g>
    )
  }
  if (d.tur === 'seri') {
    let X = x
    return (
      <g key={anahtar}>
        {d.c.map((c, i) => {
          const o = ciz(c, X, y, k, `${anahtar}${i}`)
          X += olcu(c).w
          return o
        })}
      </g>
    )
  }
  const kollar = d.c.map(olcu)
  const satir = kollar.map((_, i) => y + (i ? kollar.slice(0, i).reduce((t, o, j) => t + o.alt + (j ? o.ust : 0) + ARA, 0) + kollar[i].ust : 0))
  const son = satir.at(-1)!
  return (
    <g key={anahtar}>
      <Tel d={`M${x} ${y}H${x + 8}V${son}M${x + w} ${y}H${x + w - 8}V${son}`} />
      {d.c.map((c, i) => {
        const o = kollar[i]
        const bas = x + (w - o.w) / 2
        return (
          <g key={i}>
            <Tel d={`M${x + 8} ${satir[i]}H${bas}M${bas + o.w} ${satir[i]}H${x + w - 8}`} />
            {ciz(c, bas, satir[i], k, `${anahtar}${i}`)}
            {i < kollar.length - 1 && (
              <>
                <Dugme x={x + 8} y={satir[i]} />
                <Dugme x={x + w - 8} y={satir[i]} />
              </>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** Üreteç simgesi: uzun ince çizgi artı, kısa kalın çizgi eksi uç */
function Uretec({ x, y0, y1, hucreler, yazi, sag }: { x: number; y0: number; y1: number; hucreler: boolean[]; yazi: string; sag?: boolean }) {
  const orta = hucreler.map((_, i) => y0 + ((y1 - y0) * (i + 1)) / (hucreler.length + 1))
  return (
    <g>
      <Tel d={`M${x} ${y0}${orta.map((m) => `V${m - 5}M${x} ${m + 5}`).join('')}V${y1}`} />
      {orta.map((m, i) => {
        const [arti, eksi] = hucreler[i] ? [m - 5, m + 5] : [m + 5, m - 5]
        const yon = hucreler[i] ? 1 : -1
        return (
          <g key={m}>
            <path d={`M${x - 17} ${arti}H${x + 17}`} stroke="#0f172a" strokeWidth="2.5" />
            <path d={`M${x - 9} ${eksi}H${x + 9}`} stroke="#0f172a" strokeWidth="5.5" />
            <text x={x + 22} y={arti + (yon > 0 ? -2 : 15)} fontSize="18" fontWeight="800" fill="#c01022">+</text>
            <text x={x + 22} y={eksi + (yon > 0 ? 15 : -2)} fontSize="18" fontWeight="800" fill="#0f172a">−</text>
            {!sag && <text x={x - 23} y={m + 6} textAnchor="end" fontSize="16" fontWeight="700" fill="#0f172a">{yazi}</text>}
          </g>
        )
      })}
    </g>
  )
}

/** Şemanın ekran okuyucuya anlatımı */
export function tarif(k: Kurulum): string {
  const r = (i: number) => (k.yuvalar[i] ? DIRENCLER[k.yuvalar[i]!].ad : `boş ${i + 1}. yuva`)
  const u = k.uretec
  const kaynak = u.tur === 'guc' ? `${u.volt} volt güç kaynağı` : { tek: 'tek pil', seri: 'seri iki pil', 'seri-ters': 'biri ters seri iki pil', paralel: 'paralel iki pil', 'paralel-ters': '' }[u.bag]
  const yuk = { tek: r(0), seri2: `${r(0)} ve ${r(1)} seri`, paralel2: `${r(0)} ve ${r(1)} paralel`, seri3: `${r(0)}, ${r(1)} ve ${r(2)} seri`, paralel3: `${r(0)}, ${r(1)} ve ${r(2)} paralel`, onceTek: `${r(0)}, paralel ${r(1)} ile ${r(2)} ikilisine seri`, yolIki: `seri ${r(0)} ile ${r(1)}, ${r(2)} ile paralel` }[k.duzen]
  const a = typeof k.amper === 'number' ? `${r(k.amper)} kolunda` : { yok: 'bağlı değil', ana: 'ana kolda', ote: 'ana kolda, direncin öbür yanında', uc: 'direncin iki ucunda' }[k.amper]
  const v = typeof k.volt === 'number' ? `${r(k.volt)} direncinin iki ucunda` : { yok: 'bağlı değil', yol: 'akımın yolunun üstünde', uretec: 'üretecin uçlarında' }[k.volt]
  return `Devre şeması: ${kaynak}; ${yuk}. Ampermetre ${a}, voltmetre ${v}.`
}

export function DevreSemasi({ k, className }: { k: Kurulum; className?: string }) {
  const y = yuk(k)
  const o = olcu(y)
  const u = k.uretec
  const [X, UST] = [84, 26]
  const pilParalel = u.tur === 'pil' && u.bag === 'paralel'
  const voltUretec = k.volt === 'uretec'
  // Üstteki telde ana koldaki aletler
  const ustAlet = [k.amper === 'ana' && A, k.volt === 'yol' && V].filter(Boolean) as Dugum[]
  const bas = X + (pilParalel ? 64 : 0) + (voltUretec ? 66 : 0) + 30
  const w = Math.max(o.w, ustAlet.length * 56)
  const sagX = bas + w + 16
  const altY = UST + Math.max(94, o.ust + 40)
  const [W, H] = [Math.max(400, sagX + 14), altY + Math.max(o.alt, 14) + 12]
  const ustBas = bas + (w - ustAlet.length * 56) / 2
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={tarif(k)}>
      <g transform={`translate(${(W - sagX - 14) / 2} 0)`}>
        <Tel d={`M${X} ${UST}H${sagX}V${altY}H${bas + (w + o.w) / 2}M${bas + (w - o.w) / 2} ${altY}H${X}`} />
        {u.tur === 'guc' ? (
          <Uretec x={X} y0={UST} y1={altY} hucreler={[true]} yazi={`${u.volt} V`} />
        ) : (
          <>
            <Uretec x={X} y0={UST} y1={altY} hucreler={u.bag === 'seri' ? [true, true] : u.bag === 'seri-ters' ? [true, false] : [true]} yazi="1,5 V" />
            {pilParalel && (
              <>
                <Uretec x={X + 64} y0={UST} y1={altY} hucreler={[true]} yazi="1,5 V" sag />
                <Dugme x={X + 64} y={UST} />
                <Dugme x={X + 64} y={altY} />
              </>
            )}
          </>
        )}
        {voltUretec && (
          <>
            <Tel d={`M${X + 72} ${UST}V${altY}`} />
            <Alet ad="V" x={X + 72} y={(UST + altY) / 2} />
            <Dugme x={X + 72} y={UST} />
            <Dugme x={X + 72} y={altY} />
          </>
        )}
        {ustAlet.map((a, i) => ciz(a, ustBas + i * 56, UST, k, `ust${i}`))}
        {ciz(y, bas + (w - o.w) / 2, altY, k, 'yuk')}
      </g>
    </svg>
  )
}
