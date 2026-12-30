export interface GrafikEksen {
  ad: string
  enCok: number
  /** Düşey eksen sıfırın altına iniyorsa en küçük değer (B4: kütledeki azalma) */
  enAz?: number
  /** Çizgi aralığı */
  aralik: number
  /** Düşey eksende her aralık öncekinin "aralik" katıdır (B26: 1'den 1 000 000'a); enAz sıfırdan büyük verilir */
  kat?: boolean
  yaz: (x: number) => string
}
export interface GrafikSeri {
  ad: string
  renk: string
  /** Seriler yalnızca renkle değil, işaret ve çizgi biçimiyle de ayrılır */
  isaret: 'daire' | 'kare' | 'ucgen'
  /** true: kesikli; sayılar verilirse çizginin kendi deseni */
  kesik?: boolean | string
  noktalar: [number, number][]
  /** Verilirse noktaların üstünden geçen çizgi, bu iki uç arasında çizilir */
  dogru?: [[number, number], [number, number]]
  /** Verilirse noktaların arasından geçen eğri; sık aralıklı noktalarla verilir */
  egri?: [number, number][]
  /** Verilirse yatay eksenin altında, bu değerin yerinde yazar (örneğin doğrunun ekseni kestiği nokta) */
  eksende?: number
}

const [W, SAG, UST] = [460, 20, 34]

const desen = (k: GrafikSeri['kesik'], kucuk?: boolean) => (typeof k === 'string' ? k : k ? (kucuk ? '7 5' : '10 7') : undefined)
function Isaret({ tur, x, y, r, renk, cizgi = 0 }: { tur: GrafikSeri['isaret']; x: number; y: number; r: number; renk: string; cizgi?: number }) {
  const o = { fill: renk, stroke: '#fff', strokeWidth: cizgi }
  if (tur === 'daire') return <circle cx={x} cy={y} r={r} {...o} />
  if (tur === 'kare') return <rect x={x - r * 0.93} y={y - r * 0.93} width={r * 1.86} height={r * 1.86} {...o} />
  return <path d={`M${x} ${y - r * 1.2}L${x + r * 1.15} ${y + r * 0.85}H${x - r * 1.15}Z`} {...o} />
}

/** İki noktanın ortasında, doğruya yaslanan ad */
function EgikAd({ ad, a: [x1, y1], b: [x2, y2] }: { ad: string; a: [number, number]; b: [number, number] }) {
  const aci = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  return (
    <text transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${aci})`} y={-9} textAnchor="middle" fontSize="15" fontWeight="700" stroke="#fff" strokeWidth="4" paintOrder="stroke">
      {ad}
    </text>
  )
}

/** Ölçüm noktalarını ve üstlerinden geçen doğruları çizen ortak grafik */
export function Grafik({ baslik, x, y, seriler, eksendeAd, egikAd, dikey = [], yatay = [], isaretler = [] }: {
  baslik: string
  x: GrafikEksen
  y: GrafikEksen
  seriler: GrafikSeri[]
  /** Serilerin "eksende" değerlerinin ortak adı */
  eksendeAd?: string
  /** Doğruların adı ucunda değil, son iki noktanın arasında ve doğruya yaslanarak yazar; yakın duran doğrular için */
  egikAd?: boolean
  /** Adıyla işaretlenen düşey ve yatay çizgiler (eş değerlik noktası, dış basınç) */
  dikey?: { x: number; ad: string }[]
  yatay?: { y: number; ad: string }[]
  /** Eğri ile çizginin kesişimi gibi, adıyla gösterilen noktalar */
  isaretler?: { x: number; y: number; ad: string }[]
}) {
  const ALT = eksendeAd ? 84 : 56
  const SOL = y.kat ? 88 : 58
  const H = 264 + ALT
  const X = (v: number) => SOL + (v / x.enCok) * (W - SOL - SAG)
  const yAlt = y.enAz ?? 0
  const yPay = (v: number) => (y.kat ? Math.log(v / yAlt) / Math.log(y.enCok / yAlt) : (v - yAlt) / (y.enCok - yAlt))
  const Y = (v: number) => H - ALT - yPay(v) * (H - UST - ALT)
  const cizgiler = (e: GrafikEksen) => e.kat ? Array.from({ length: Math.round(Math.log(e.enCok / e.enAz!) / Math.log(e.aralik)) + 1 }, (_, i) => e.enAz! * e.aralik ** i) : Array.from({ length: Math.round((e.enCok - (e.enAz ?? 0)) / e.aralik) + 1 }, (_, i) => (e.enAz ?? 0) + i * e.aralik)
  const anlatim = [...dikey, ...yatay].map((d) => `${d.ad}. `).join('') + seriler.map((s) => `${s.ad}: ${s.noktalar.length ? s.noktalar.map(([a, b]) => `${x.yaz(a)} için ${y.yaz(b)}`).join('; ') : 'henüz ölçüm yok'}${eksendeAd && s.eksende !== undefined ? `; ${eksendeAd} ${x.yaz(s.eksende)}` : ''}`).join('. ')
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
        {yAlt < 0 && <line x1={SOL} x2={W - SAG} y1={Y(0)} y2={Y(0)} stroke="#0f172a" strokeWidth="2" />}
        <g fontSize="15" fontWeight="600" fill="#0f172a">
          <text x={W - SAG} y={H - 10} textAnchor="end">{x.ad}</text>
          <text x={10} y={18}>{y.ad}</text>
        </g>
        {eksendeAd && seriler.some((s) => s.eksende !== undefined) && (
          <g fontSize="15" fontWeight="700">
            <text x={X(Math.min(...seriler.flatMap((s) => s.eksende ?? []))) - 22} y={H - ALT + 41} textAnchor="end" fill="#0f172a">{eksendeAd}</text>
            {seriler.map((s) => s.eksende !== undefined && (
              <g key={s.ad} fill={s.renk}>
                <path d={`M${X(s.eksende)} ${H - ALT}v26`} stroke={s.renk} strokeWidth="2" />
                <circle cx={X(s.eksende)} cy={H - ALT} r="5" fill="#fff" stroke={s.renk} strokeWidth="2.5" />
                <text x={X(s.eksende)} y={H - ALT + 41} textAnchor="middle">{x.yaz(s.eksende)}</text>
              </g>
            ))}
          </g>
        )}
        {dikey.map((d) => (
          <g key={d.ad}>
            <line x1={X(d.x)} x2={X(d.x)} y1={UST} y2={H - ALT} stroke="#0f172a" strokeWidth="2" strokeDasharray="6 5" />
            <text x={X(d.x) + (d.x > x.enCok * 0.6 ? -7 : 7)} y={UST + 14} textAnchor={d.x > x.enCok * 0.6 ? 'end' : 'start'} fontSize="14" fontWeight="700" fill="#0f172a" stroke="#fff" strokeWidth="4" paintOrder="stroke">{d.ad}</text>
          </g>
        ))}
        {yatay.map((d) => (
          <g key={d.ad}>
            <line x1={SOL} x2={W - SAG} y1={Y(d.y)} y2={Y(d.y)} stroke="#0f172a" strokeWidth="2" strokeDasharray="6 5" />
            <text x={SOL + 8} y={Y(d.y) - 6} fontSize="14" fontWeight="700" fill="#0f172a" stroke="#fff" strokeWidth="4" paintOrder="stroke">{d.ad}</text>
          </g>
        ))}
        {seriler.map((s) => s.egri && s.egri.length > 1 && (
          <polyline key={`${s.ad} eğri`} points={s.egri.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')} fill="none" stroke={s.renk} strokeWidth="3" strokeLinejoin="round" strokeDasharray={desen(s.kesik)} />
        ))}
        {seriler.map((s) => (
          <g key={s.ad} stroke={s.renk} fill={s.renk}>
            {s.dogru && <line x1={X(s.dogru[0][0])} y1={Y(s.dogru[0][1])} x2={X(s.dogru[1][0])} y2={Y(s.dogru[1][1])} strokeWidth="3" strokeDasharray={desen(s.kesik)} />}
            {s.noktalar.map(([a, b]) => <Isaret key={`${a}-${b}`} tur={s.isaret} x={X(a)} y={Y(b)} r={7} renk={s.renk} cizgi={2} />)}
            {s.dogru && egikAd && (() => {
              // Ad, son iki noktanın arasında durur; noktaların üstüne binmez
              const [a, b] = s.noktalar.length > 1 ? s.noktalar.slice(-2) : s.dogru
              return <EgikAd ad={s.ad} a={[X(a[0]), Y(a[1])]} b={[X(b[0]), Y(b[1])]} />
            })()}
            {s.dogru && !egikAd && (
              <text x={X(s.dogru[1][0]) - 18} y={Y(s.dogru[1][1]) + 6} textAnchor="end" fontSize="17" fontWeight="700" stroke="#fff" strokeWidth="5" paintOrder="stroke">
                {s.ad}
              </text>
            )}
          </g>
        ))}
        {isaretler.map((n) => (
          <g key={`${n.x}-${n.y}`}>
            <circle cx={X(n.x)} cy={Y(n.y)} r="8" fill="none" stroke="#0f172a" strokeWidth="2.5" />
            {n.ad && <text x={X(n.x) + 13} y={Y(n.y) + 16} fontSize="14" fontWeight="700" fill="#0f172a" stroke="#fff" strokeWidth="4" paintOrder="stroke">{n.ad}</text>}
          </g>
        ))}
      </svg>
      <figcaption className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {seriler.map((s) => (
          <span key={s.ad} className="inline-flex items-center gap-2 font-semibold">
            <svg viewBox="0 0 34 14" className="h-3.5 w-8.5" aria-hidden>
              <line x1="0" x2="34" y1="7" y2="7" stroke={s.renk} strokeWidth="3" strokeDasharray={desen(s.kesik, true)} />
              <Isaret tur={s.isaret} x={17} y={7} r={5.4} renk={s.renk} />
            </svg>
            {s.ad}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
