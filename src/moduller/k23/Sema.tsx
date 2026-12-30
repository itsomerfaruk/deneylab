import type { ReactNode } from 'react'
import { DENEMELER } from './baslangic'
import type { Benzetim } from './benzetim'
import { mA, molar, volt } from './bicim'
import { METAL, tepkimeOlur, type Metal } from './fizik'

const KOYU = '#0f172a'
const RENK: Record<Metal, string> = { zn: '#a7b2bd', fe: '#6d747c', cu: '#c8713a', ag: '#e4e7eb' }
const SIVI: Record<Metal, string> = { zn: '#e6eef5', fe: '#cfe8cb', cu: '#8ec1f5', ag: '#eceff3' }
const KOPRU = { kno3: 'KNO₃ köprüsü', seker: 'şekerli su köprüsü', yok: 'köprü yok' } as const

export function tarif(b: Benzetim) {
  if (b.gorev === 'g1') {
    const d = b.denemeBilgi
    const p = b.ilerleme[b.deneme]
    return `Dört beher. Seçili olan: ${METAL[d.levha].ad} levha ve ${METAL[d.iyon].cozelti} çözeltisi. ${p === undefined ? 'Levha kuru, dışarıda.' : p < 1 ? 'Levha çözeltide.' : `${d.gorunen}.`}`
  }
  const kap = (yan: 'sol' | 'sag') => {
    const { metal, iyon } = b[yan]
    if (!iyon) return 'boş kap'
    const kutup = metal && b.adiGorunur ? (metal === b.anot ? ' anot' : ' katot') : metal ? ' levha' : ''
    return metal ? `${METAL[metal].ad.toLocaleLowerCase('tr')}${kutup}` : `${METAL[iyon].cozelti} çözeltisi, levha yok`
  }
  const alet = b.alet === 'volt' ? `gerilim ${volt(b.voltmetre).replace('\u00A0V', ' volt')}` : `akım ${mA(b.miliamper).replace('\u00A0mA', ' miliamper')}`
  return `Solda ${kap('sol')}, sağda ${kap('sag')}, ${KOPRU[b.kopru]}, ${b.tel ? alet : 'teller bağlı değil'}.`
}
const Yazi = ({ x, y, children, boy = 13, yer = 'middle', renk = KOYU }: { x: number; y: number; children: ReactNode; boy?: number; yer?: 'start' | 'middle' | 'end'; renk?: string }) => (
  <text x={x} y={y} fontSize={boy} fontWeight={700} fill={renk} textAnchor={yer}>{children}</text>
)
const Kap = ({ x, iyon, guc = 1, en = 84 }: { x: number; iyon: Metal | null; guc?: number; en?: number }) => (
  <g>
    {iyon && <path d={`M${x + 3} 140H${x + en - 3}V190Q${x + en - 3} 196 ${x + en - 9} 196H${x + 9}Q${x + 3} 196 ${x + 3} 190Z`} fill={SIVI[iyon]} opacity={iyon === 'cu' ? 0.2 + 0.8 * guc : 1} />}
    <path d={`M${x} 96V190Q${x} 199 ${x + 9} 199H${x + en - 9}Q${x + en} 199 ${x + en} 190V96`} fill="none" stroke="#475569" strokeWidth="3" />
    {iyon && <Yazi x={x + en / 2} y={215}>{METAL[iyon].cozelti}</Yazi>}
  </g>
)

/** 3B görüntünün yerini tutan çizim */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  if (b.gorev === 'g1')
    return (
      <svg viewBox="0 0 400 226" className={className} role="img" aria-label={`Düzeneğin çizimi. ${tarif(b)}`}>
        {DENEMELER.map((d, i) => {
          const x = 10 + i * 98
          const p = b.ilerleme[d.id] ?? 0
          const suda = (b.dalma[d.id] ?? 0) === 1
          const olur = tepkimeOlur(d.levha, d.iyon)
          const cu = d.id === 'zn-cu' ? 0.5 * (1 - 0.8 * p) : d.id === 'cu-ag' ? 0.35 * p : 0.5
          return (
            <g key={d.id}>
              {d.id === b.deneme && <rect x={x - 6} y="4" width="96" height="219" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />}
              <Kap x={x} iyon={d.iyon} guc={cu} />
              {d.id === 'cu-ag' && p > 0 && <rect x={x + 3} y="140" width="78" height="56" fill={SIVI.cu} opacity={cu} />}
              <rect x={x + 32} y={suda ? 74 : 22} width="20" height={suda ? 118 : 68} fill={RENK[d.levha]} stroke={KOYU} />
              {suda && olur && p > 0 && Array.from({ length: Math.round(p * 34) }, (_, k) => <circle key={k} cx={x + 30 + ((k * 13) % 25)} cy={144 + ((k * 17) % 46)} r={2.4} fill={d.iyon === 'cu' ? '#8a3d22' : '#f8fafc'} stroke={d.iyon === 'cu' ? 'none' : '#475569'} strokeWidth="0.8" />)}
              <Yazi x={x + 42} y={18}>{METAL[d.levha].ad}</Yazi>
            </g>
          )
        })}
      </svg>
    )
  const kutup = (m: Metal) => (b.adiGorunur ? (m === b.anot ? ' (A −)' : ' (K +)') : '')
  const kopru = b.kalkan ?? b.kopru
  return (
    <svg viewBox="0 0 400 226" className={className} role="img" aria-label={`Düzeneğin çizimi. ${tarif(b)}`}>
      {(['sol', 'sag'] as const).map((yan) => {
        const { metal, iyon } = b[yan]
        const x = yan === 'sol' ? 60 : 236
        const px = yan === 'sol' ? 74 : 306
        const e = b.gorev === 'g5' && !b.derisim ? b.derisimler.zn - 1 : 0
        const w = metal === 'zn' ? 20 * (1 - 0.6 * e) : metal === 'cu' ? 20 * (1 + 0.6 * e) : 20
        return (
          <g key={yan}>
            <Kap x={x} iyon={iyon} guc={b.derisimler.cu} en={104} />
            {metal && <><rect x={px} y="74" width="20" height="66" fill={RENK[metal]} stroke={KOYU} /><rect x={px + 10 - w / 2} y="139" width={w} height="52" fill={RENK[metal]} stroke={KOYU} /></>}
            {metal && <Yazi x={yan === 'sol' ? 52 : 348} y={78} yer={yan === 'sol' ? 'end' : 'start'} boy={12}>{METAL[metal].ad}</Yazi>}
            {metal && b.adiGorunur && <Yazi x={yan === 'sol' ? 52 : 348} y={94} yer={yan === 'sol' ? 'end' : 'start'} boy={12}>{kutup(metal).trim()}</Yazi>}
          </g>
        )
      })}
      {kopru !== 'yok' && (
        <g transform={`translate(0 ${-(1 - b.kopruY) * 60})`}>
          <path d="M142 172V92Q142 80 154 80H246Q258 80 258 92V172" fill="none" stroke="#64748b" strokeWidth="15" />
          <path d="M142 172V92Q142 80 154 80H246Q258 80 258 92V172" fill="none" stroke={kopru === 'kno3' ? '#eef3ff' : '#f6e7c8'} strokeWidth="11" />
          <Yazi x={200} y={84} boy={11}>{kopru === 'kno3' ? 'KNO₃' : 'şekerli su'}</Yazi>
        </g>
      )}
      {b.tel && b.sol.metal && b.sag.metal && <path d="M84 74V24H316V74" fill="none" stroke={KOYU} strokeWidth="3" />}
      <rect x="140" y="4" width="120" height="42" rx="7" fill="#1e293b" />
      <Yazi x={200} y={18} boy={11} renk="#fff">{b.alet === 'volt' ? 'Voltmetre' : 'Ampermetre'}</Yazi>
      <Yazi x={200} y={39} boy={19} renk="#7dfcb0">{b.alet === 'volt' ? volt(b.voltmetre) : mA(b.miliamper)}</Yazi>
      {b.gorev === 'g5' && <Yazi x={200} y={140} boy={11}>Cu²⁺: {molar(b.derisimler.cu)}</Yazi>}
    </svg>
  )
}
