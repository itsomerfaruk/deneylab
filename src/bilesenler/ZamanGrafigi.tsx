export interface ZamanSerisi {
  ad: string
  birim: string
  renk: string
  /** Düşey eksenin uçları; sıfır her zaman çizilir */
  enAz: number
  enCok: number
  yaz: (x: number) => string
  /** [zaman, değer] */
  noktalar: [number, number][]
  /** Çizgiler yalnızca renkle değil, biçimle de ayrılır */
  kesik?: string
  /** Karşılaştırılan ince çizgiler (öteki denemeler); ad verilirse ucunda yazar */
  esler?: { im: string; ad?: string; kesik?: string; noktalar: [number, number][] }[]
  /** Ölçüm alınan zamanlar */
  olcum?: [number, number][]
}
export interface ZamanEkseni {
  ad: string
  enAz: number
  enCok: number
  /** İşaretli zamanlar ve adları */
  isaretler: { t: number; ad: string }[]
}

const [W, SOL, SAG, H, ARA, UST, ALT] = [460, 58, 14, 92, 34, 28, 46]

/** Birden fazla niceliği aynı zaman ekseninde alt alta çizer; aynı anda olanlar aynı düşey çizgidedir. */
export function ZamanGrafigi({ baslik, anlatim, x, seriler }: { baslik: string; anlatim: string; x: ZamanEkseni; seriler: ZamanSerisi[] }) {
  const X = (t: number) => SOL + ((t - x.enAz) / (x.enCok - x.enAz)) * (W - SOL - SAG)
  const boy = UST + seriler.length * H + (seriler.length - 1) * ARA + ALT
  return (
    <svg viewBox={`0 0 ${W} ${boy}`} className="w-full rounded-lg border bg-white font-sans" role="img" aria-label={`${baslik}. ${anlatim}`}>
      {seriler.map((s, i) => {
        const ust = UST + i * (H + ARA)
        const Y = (v: number) => ust + ((s.enCok - v) / (s.enCok - s.enAz)) * H
        const son = s.noktalar.at(-1)
        const duzeyler = [...new Set([s.enCok, 0, s.enAz])]
        return (
          <g key={s.ad}>
            <text x={SOL - 48} y={ust - 11} fontSize="15" fontWeight="700" fill={s.renk}>{s.ad} ({s.birim})</text>
            {x.isaretler.map(({ t }) => <line key={t} x1={X(t)} x2={X(t)} y1={ust} y2={ust + H} stroke="#cbd5e1" strokeDasharray="3 4" />)}
            {duzeyler.map((v) => (
              <g key={v}>
                <line x1={SOL} x2={W - SAG} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? '#0f172a' : '#dbe3ee'} strokeWidth={v === 0 ? 1.5 : 1} />
                <text x={SOL - 8} y={Y(v) + 5} fontSize="14" textAnchor="end" fill="#334155">{s.yaz(v)}</text>
              </g>
            ))}
            {s.esler?.map((e) => (
              <g key={e.im}>
                <polyline points={e.noktalar.map(([t, v]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} fill="none" stroke="#475569" strokeWidth="2" strokeLinejoin="round" strokeDasharray={e.kesik} />
                {e.ad && e.noktalar.length > 1 && <text x={X(e.noktalar.at(-1)![0]) - 4} y={Y(e.noktalar.at(-1)![1]) - 6} fontSize="13" fontWeight="700" textAnchor="end" fill="#334155" stroke="#fff" strokeWidth="4" paintOrder="stroke">{e.ad}</text>}
              </g>
            ))}
            {s.noktalar.length > 1 && <polyline points={s.noktalar.map(([t, v]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} fill="none" stroke={s.renk} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap={s.kesik ? 'butt' : 'round'} strokeDasharray={s.kesik} />}
            {s.olcum?.map(([t, v]) => <circle key={t} cx={X(t)} cy={Y(v)} r="4.5" fill="#fff" stroke={s.renk} strokeWidth="2.5" />)}
            {son && <circle cx={X(son[0])} cy={Y(son[1])} r="5.5" fill={s.renk} stroke="#fff" strokeWidth="2" />}
          </g>
        )
      })}
      {x.isaretler.map(({ t, ad }) => (
        <text key={t} x={X(t)} y={boy - ALT + 18} fontSize="14" textAnchor={t === x.enCok ? 'end' : 'middle'} fill="#334155">{ad}</text>
      ))}
      <text x={W - SAG} y={boy - 8} fontSize="15" fontWeight="600" textAnchor="end" fill="#0f172a">{x.ad}</text>
    </svg>
  )
}
