import { mm, modelAdi } from './bicim'
import type { Benzetim, Nokta } from './benzetim'
import { ILCELER, ILCE_SIRASI, MODELLER, siddet } from './fizik'
import { SIDDET_RENK } from './renk'

const KOYU = '#0f172a'
const adi = (b: Benzetim) => (m: Benzetim['modeller'][number]) => modelAdi(m, b.modeller.length === 1)
export function tarif(b: Benzetim) {
  if (b.duzen === 'kesit') return `Yer kesiti. Eğimli bir fay yeryüzüne A noktasında çıkıyor; C noktası fayın üstünde, 10 km derinde; B noktası C'nin tam üstünde, yeryüzünde.`
  if (b.duzen === 'harita') return `Harita. ${ILCE_SIRASI.map((i) => `${ILCELER[i].ad} ${ILCELER[i].km} km${b.okunan.includes(i) ? `, şiddet ${siddet(i, b.buyukluk)}` : ''}`).join('; ')}.`
  const olcum = b.modeller.map((m) => `${adi(b)(m)}${b.olcum(m) === null ? '' : `: ${mm(b.olcum(m)!)}`}`).join('; ')
  return `Sarsma tablası ${b.frekans} Hz'e ayarlı, ${b.acik ? 'çalışıyor' : 'duruyor'}. Modeller: ${olcum}.`
}

function Tabla({ b }: { b: Benzetim }) {
  const Y = 206
  const X = (i: number) => (b.modeller.length === 1 ? 250 : 100 + i * 150)
  return (
    <>
      <rect x="30" y={Y} width="440" height="11" fill="#cbd5e1" stroke={KOYU} strokeWidth="2" />
      <rect x="46" y={Y + 15} width="408" height="26" rx="4" fill="#1e293b" />
      <text x="250" y={Y + 33} fontSize="15" fontWeight="700" fill="#fff" textAnchor="middle">{b.frekans} Hz · genlik 2 mm</text>
      {b.modeller.map((m, i) => {
        const h = MODELLER[m].boy * 4.9
        const x = X(i)
        const ust = Y - (m === 'izolatorlu' ? 16 : 0) - h
        const dip = ust + h
        const a = b.aralik(m)
        // 1 mm, şemada 0,5 birim; büyütme seçiliyse 2,5 birim
        const k = (a ?? 0) * 0.5 * b.buyutme
        const serit = (s: number) => `M${x} ${dip}C${x} ${dip - h * 0.4} ${x + s * k * 0.5} ${ust + h * 0.3} ${x + s * k} ${ust}`
        return (
          <g key={m}>
            {m === 'izolatorlu' && (
              <g stroke={KOYU} strokeWidth="1.5">
                <rect x={x - 26} y={Y - 5} width="52" height="5" fill="#cbd5e1" />
                {[-16, 0, 16].map((d) => <circle key={d} cx={x + d} cy={Y - 9} r="3.6" fill="#fff" />)}
                <rect x={x - 26} y={Y - 17} width="52" height="4.5" fill="#60a5fa" />
              </g>
            )}
            {a !== null && k > 0.6 && [-1, 1].map((s) => <path key={s} d={serit(s)} fill="none" stroke="#b45309" strokeWidth="2" strokeDasharray="5 4" />)}
            <path d={serit(0)} stroke="#475569" strokeWidth="4" fill="none" />
            <rect x={x - 15} y={ust - 5} width="30" height="6" fill="#94a3b8" stroke={KOYU} strokeWidth="1.5" />
            {m === 'sonumleyicili' && <path d={`M${x + 34} ${dip}L${x + 18} ${dip - 34}M${x + 18} ${dip - 34}L${x} ${dip - 62}`} stroke="#b45309" strokeWidth="2.5" />}
            {m === 'sonumleyicili' && <path d={`M${x + 34} ${dip}L${x + 18} ${dip - 34}`} stroke="#b45309" strokeWidth="11" />}
            {a !== null && <path d={`M${x - k} ${ust - 17}v12M${x + k} ${ust - 17}v12M${x - k} ${ust - 11}H${x + k}`} stroke="#b45309" strokeWidth="2.5" fill="none" />}
            <text x={x} y={ust - 24} fontSize="15" fontWeight="700" fill={KOYU} textAnchor="middle">{adi(b)(m)}{b.olcum(m) === null ? '' : `: ${mm(b.olcum(m)!)}`}</text>
          </g>
        )
      })}
    </>
  )
}
function Kesit({ b }: { b: Benzetim }) {
  // 1 km = 10 birim; yeryüzü y = 60
  const YER: Record<Nokta, [number, number, string]> = { 'fay-cikisi': [190, 60, 'A'], ust: [257, 60, 'B'], odak: [257, 160, 'C'] }
  return (
    <>
      <rect x="40" y="60" width="420" height="165" fill="#e7d3b0" stroke={KOYU} strokeWidth="2" />
      <path d="M40 60H460" stroke="#3f7d20" strokeWidth="8" />
      <path d="M40 95H460M40 130H460M40 180H460" stroke="#a08055" strokeWidth="1.5" />
      <path d="M190 60L300 225" stroke="#7f1d1d" strokeWidth="4" />
      <text x="205" y="118" fontSize="15" fontWeight="700" fill={KOYU} textAnchor="end">Fay</text>
      {[0, 5, 10, 15].map((d) => (
        <g key={d}>
          <path d={`M40 ${60 + d * 10}h12`} stroke={KOYU} strokeWidth="2" />
          <text x="57" y={60 + d * 10 + (d ? 5 : 20)} fontSize="14" fontWeight="600" fill={KOYU}>{d} km</text>
        </g>
      ))}
      {(Object.keys(YER) as Nokta[]).map((n) => {
        const [x, y, harf] = YER[n]
        const ad = b.etiket.odak === n ? 'Odak noktası' : b.etiket.merkez === n ? 'Merkez üssü' : null
        return (
          <g key={n}>
            <circle cx={x} cy={y} r="14" fill={ad ? '#ffd21f' : '#fff'} stroke={KOYU} strokeWidth="2.5" />
            <text x={x} y={y + 5.5} fontSize="15" fontWeight="800" fill={KOYU} textAnchor="middle">{harf}</text>
            {ad && <text x={x + (n === 'fay-cikisi' ? -4 : 4)} y={n === 'odak' ? y + 34 : y - 24} fontSize="15" fontWeight="700" fill={KOYU} textAnchor={n === 'odak' ? 'middle' : n === 'ust' ? 'start' : 'end'}>{ad}</text>}
          </g>
        )
      })}
    </>
  )
}
function Harita({ b }: { b: Benzetim }) {
  return (
    <>
      <rect x="6" y="10" width="488" height="230" rx="8" fill="#e6f0d8" stroke="#64748b" strokeWidth="1.5" />
      <path d="M60 120H440" stroke="#64748b" strokeWidth="2.5" />
      {ILCE_SIRASI.map((i, k) => {
        const x = 60 + ILCELER[i].km * 3.8
        const s = b.okunan.includes(i) ? siddet(i, b.buyukluk) : null
        // Yakın duran ilk iki ilçenin adları alt alta gelmez
        const alt = k === 1
        return (
          <g key={i}>
            {b.ilce === i && <circle cx={x} cy="120" r="29" fill="none" stroke={KOYU} strokeWidth="4" />}
            <circle cx={x} cy="120" r="23" fill={s ? SIDDET_RENK[s] : '#fff'} stroke={KOYU} strokeWidth="2.5" />
            <text x={x} y="126" fontSize="17" fontWeight="800" fill={KOYU} textAnchor="middle">{s ?? '?'}</text>
            <text x={x} y={alt ? 70 : 170} fontSize="15" fontWeight="700" fill={KOYU} textAnchor="middle">{ILCELER[i].ad}</text>
            <text x={x} y={alt ? 88 : 188} fontSize="14" fontWeight="600" fill={KOYU} textAnchor="middle">{ILCELER[i].km} km</text>
          </g>
        )
      })}
      <text x="22" y="224" fontSize="14" fontWeight="600" fill={KOYU}>Merkez üssü: Akçadüz</text>
    </>
  )
}
/** Düzeneğin şeması: 3B görüntü açılmasa da ders bununla yürür. Hareket yerine tepenin gidip geldiği aralık çizilir. */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  return (
    <svg viewBox="0 0 500 250" className={className} role="img" aria-label={`Şema. ${tarif(b)}`}>
      {b.duzen === 'tabla' ? <Tabla b={b} /> : b.duzen === 'kesit' ? <Kesit b={b} /> : <Harita b={b} />}
    </svg>
  )
}
