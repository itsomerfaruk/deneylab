export interface GrafikEksen {
  ad: string
  enCok: number
  /** Çizgi aralığı */
  aralik: number
  yaz: (x: number) => string
}
export interface GrafikSeri {
  ad: string
  renk: string
  /** Seriler yalnızca renkle değil, işaret ve çizgi biçimiyle de ayrılır */
  isaret: 'daire' | 'kare'
  kesik?: boolean
  noktalar: [number, number][]
  /** Verilirse noktaların üstünden geçen çizgi, bu iki uç arasında çizilir */
  dogru?: [[number, number], [number, number]]
}

const [W, H, SOL, SAG, UST, ALT] = [460, 320, 58, 20, 34, 56]

/** Ölçüm noktalarını ve üstlerinden geçen doğruları çizen ortak grafik */
export function Grafik({ baslik, x, y, seriler }: { baslik: string; x: GrafikEksen; y: GrafikEksen; seriler: GrafikSeri[] }) {
  const X = (v: number) => SOL + (v / x.enCok) * (W - SOL - SAG)
  const Y = (v: number) => H - ALT - (v / y.enCok) * (H - UST - ALT)
  const cizgiler = (e: GrafikEksen) => Array.from({ length: Math.round(e.enCok / e.aralik) + 1 }, (_, i) => i * e.aralik)
  const anlatim = seriler.map((s) => `${s.ad}: ${s.noktalar.length ? s.noktalar.map(([a, b]) => `${x.yaz(a)} için ${y.yaz(b)}`).join('; ') : 'henüz ölçüm yok'}`).join('. ')
  return (
    <figure className="mt-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border bg-white font-sans" role="img" aria-label={`${baslik}. Yatay eksen ${x.ad}, düşey eksen ${y.ad}. ${anlatim}`}>
        <g fontSize="15" fill="#334155">
          {cizgiler(x).map((v) => (
            <g key={v}>
              <line x1={X(v)} x2={X(v)} y1={UST} y2={H - ALT} stroke="#dbe3ee" />
              <text x={X(v)} y={H - ALT + 20} textAnchor="middle">{x.yaz(v)}</text>
            </g>
          ))}
          {cizgiler(y).map((v) => (
            <g key={v}>
              <line x1={SOL} x2={W - SAG} y1={Y(v)} y2={Y(v)} stroke="#dbe3ee" />
              <text x={SOL - 10} y={Y(v) + 5} textAnchor="end">{y.yaz(v)}</text>
            </g>
          ))}
        </g>
        <path d={`M${SOL} ${UST - 8}V${H - ALT}H${W - SAG + 8}`} fill="none" stroke="#0f172a" strokeWidth="2" />
        <g fontSize="15" fontWeight="600" fill="#0f172a">
          <text x={W - SAG} y={H - 10} textAnchor="end">{x.ad}</text>
          <text x={10} y={18}>{y.ad}</text>
        </g>
        {seriler.map((s) => (
          <g key={s.ad} stroke={s.renk} fill={s.renk}>
            {s.dogru && <line x1={X(s.dogru[0][0])} y1={Y(s.dogru[0][1])} x2={X(s.dogru[1][0])} y2={Y(s.dogru[1][1])} strokeWidth="3" strokeDasharray={s.kesik ? '10 7' : undefined} />}
            {s.noktalar.map(([a, b]) =>
              s.isaret === 'daire' ? (
                <circle key={`${a}-${b}`} cx={X(a)} cy={Y(b)} r="7" stroke="#fff" strokeWidth="2" />
              ) : (
                <rect key={`${a}-${b}`} x={X(a) - 6.5} y={Y(b) - 6.5} width="13" height="13" stroke="#fff" strokeWidth="2" />
              ),
            )}
            {s.dogru && (
              <text x={X(s.dogru[1][0]) - 18} y={Y(s.dogru[1][1]) + 6} textAnchor="end" fontSize="17" fontWeight="700" stroke="#fff" strokeWidth="5" paintOrder="stroke">
                {s.ad}
              </text>
            )}
          </g>
        ))}
      </svg>
      <figcaption className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {seriler.map((s) => (
          <span key={s.ad} className="inline-flex items-center gap-2 font-semibold">
            <svg viewBox="0 0 34 14" className="h-3.5 w-8.5" aria-hidden>
              <line x1="0" x2="34" y1="7" y2="7" stroke={s.renk} strokeWidth="3" strokeDasharray={s.kesik ? '7 5' : undefined} />
              {s.isaret === 'daire' ? <circle cx="17" cy="7" r="5.5" fill={s.renk} /> : <rect x="12" y="2" width="10" height="10" fill={s.renk} />}
            </svg>
            {s.ad}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
