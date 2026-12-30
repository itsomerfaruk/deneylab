import { cn } from '@/kutuphane/cn'
import { dondur, type Benzetim, type Dordey } from './benzetim'
import { aciYaz, pf } from './bicim'
import type { Element, GazId } from './fizik'
import { KAGIT, bostaki, dogruYapi, type LewisId, type Yapi } from './lewis'
import { MOLEKULLER, bagAcisi, bagDipolleri, carp, type MolekulId, type V3 } from './molekuller'

const KOYU = '#0f172a'
const RENK: Record<Element, [string, string]> = { H: ['#eef1f4', KOYU], Be: ['#c5e08a', KOYU], B: ['#f6bfae', KOYU], C: ['#3b424d', '#fff'], N: ['#2f5fd0', '#fff'], O: ['#c92a30', '#fff'], Cl: ['#1f7a3d', '#fff'] }

/** Elektron çifti: iki nokta */
const Cift = ({ x, y, dik }: { x: number; y: number; dik?: boolean }) => (
  <g fill={KOYU}><circle cx={x - (dik ? 0 : 5)} cy={y - (dik ? 5 : 0)} r="3.2" /><circle cx={x + (dik ? 0 : 5)} cy={y + (dik ? 5 : 0)} r="3.2" /></g>
)
const YON = [[0, -1], [0, 1], [1, 0], [-1, 0]] as const
export const ARA = 84
/** Atomun boş yanları: bağ olmayan yönlerden başlanır */
export function bosYonler(id: LewisId, i: number) {
  const k = KAGIT[id]
  const dolu = MOLEKULLER[id].baglar.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])).map((j) => [Math.round(k[j][0] - k[i][0]), Math.round(k[j][1] - k[i][1])])
  const bos = YON.filter(([x, y]) => !dolu.some(([a, b]) => a === x && b === y))
  return [...bos, ...YON.filter((y) => !bos.includes(y))]
}
export function cizimAlani(id: LewisId) {
  const k = KAGIT[id]
  const [xs, ys] = [k.map((p) => p[0]), k.map((p) => p[1])]
  const [w, h] = [(Math.max(...xs) - Math.min(...xs)) * ARA + 108, (Math.max(...ys) - Math.min(...ys)) * ARA + 108]
  return { w, h, x: (v: number) => (v - Math.min(...xs)) * ARA + 54, y: (v: number) => (v - Math.min(...ys)) * ARA + 54 }
}
/** Yerleştirilmemiş elektronlar atomun boş yanlarında, önce teker teker durur (Lewis simgesi) */
function bosNoktalar(id: LewisId, y: Yapi, i: number, n: number): [number, number][] {
  const k = KAGIT[id]
  const bagli = MOLEKULLER[id].baglar.flatMap(([p, q], j) => (p === i || q === i ? [{ yon: [k[p === i ? q : p][0] - k[i][0], k[p === i ? q : p][1] - k[i][1]], adet: y.bag[j] }] : []))
  const yanlar = [...bagli.filter((x) => !x.adet).map((x) => x.yon), ...bosYonler(id, i).filter(([a, b]) => !bagli.some((x) => x.yon[0] === a && x.yon[1] === b)).slice(y.tek[i])]
  return Array.from({ length: Math.min(n, yanlar.length * 2) }, (_, j) => {
    const [a, b] = yanlar[j % yanlar.length]
    // Aynı yandaki ikinci elektron yanına oturur
    const cift = n > yanlar.length + (j % yanlar.length) ? (j < yanlar.length ? -5 : 5) : 0
    return [a * 24 + (a ? 0 : cift), b * 22 + (a ? cift : 0)]
  })
}
/** Lewis yapısının içi: atom simgeleri, bağlayıcı ve ortaklanmamış çiftler */
export function LewisIci({ id, y, isaretli = [], bos }: { id: LewisId; y: Yapi; isaretli?: number[]; bos?: boolean }) {
  const m = MOLEKULLER[id]
  const k = KAGIT[id]
  const a = cizimAlani(id)
  const bosta = bos ? bostaki(id, y) : []
  return (
    <>
      {m.baglar.map(([p, q], i) => {
        const [x1, y1, x2, y2] = [a.x(k[p][0]), a.y(k[p][1]), a.x(k[q][0]), a.y(k[q][1])]
        const yatay = y1 === y2
        return Array.from({ length: y.bag[i] }, (_, n) => {
          const kay = (n - (y.bag[i] - 1) / 2) * 9
          return <line key={`${i}-${n}`} x1={x1 + (yatay ? (x2 > x1 ? 21 : -21) : kay)} x2={x2 - (yatay ? (x2 > x1 ? 21 : -21) : -kay)} y1={y1 + (yatay ? kay : y2 > y1 ? 21 : -21)} y2={y2 - (yatay ? -kay : y2 > y1 ? 21 : -21)} stroke={KOYU} strokeWidth="3.4" strokeLinecap="round" />
        })
      })}
      {m.atomlar.map((t, i) => {
        const [x, yy] = [a.x(k[i][0]), a.y(k[i][1])]
        const yon = bosYonler(id, i)
        return (
          <g key={i}>
            {isaretli.includes(i) && <circle cx={x} cy={yy} r="26" fill="#fff7e0" stroke="#d97706" strokeWidth="3" strokeDasharray="6 4" />}
            <text x={x} y={yy + 10} fontSize="28" fontWeight="800" textAnchor="middle" fill={KOYU}>{t.e}</text>
            {bos && bosNoktalar(id, y, i, bosta[i]).map(([dx, dy], n) => <circle key={`b${n}`} cx={x + dx} cy={yy + dy} r="3.6" fill="#2563eb" stroke="#fff" strokeWidth="1" />)}
            {Array.from({ length: y.tek[i] }, (_, n) => <Cift key={n} x={x + yon[n][0] * 27} y={yy + yon[n][1] * 25} dik={yon[n][0] !== 0} />)}
          </g>
        )
      })}
    </>
  )
}
export function LewisCizimi({ id, y = dogruYapi(id), className }: { id: LewisId; y?: Yapi; className?: string }) {
  const a = cizimAlani(id)
  const m = MOLEKULLER[id]
  return (
    <svg viewBox={`0 0 ${a.w} ${a.h}`} className={className} role="img" aria-label={`${m.formul} Lewis yapısı: ${m.baglar.map(([p, q], i) => `${m.atomlar[p].e} ile ${m.atomlar[q].e} arasında ${y.bag[i]} çift`).join(', ')}.`}>
      <LewisIci id={id} y={y} />
    </svg>
  )
}

const GORUS: Partial<Record<MolekulId, [number, number]>> = { nh3: [0, 16], ch4: [0, 22], ch3cl: [0, 22] }
/** Molekülün kâğıda düşürülmüş uzay görünüşü */
function izdusum(id: MolekulId) {
  const [yaw, pitch] = (GORUS[id] ?? [0, 0]).map((x) => (x * Math.PI) / 180)
  return ([x, y, z]: V3): [number, number, number] => {
    const [x1, z1] = [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)]
    return [x1, y * Math.cos(pitch) - z1 * Math.sin(pitch), y * Math.sin(pitch) + z1 * Math.cos(pitch)]
  }
}
/** Elektronları daha çok çeken atoma doğru çizilen dipol oku */
function Ok({ a, b, renk, kalin = 3.4, yuklu }: { a: [number, number]; b: [number, number]; renk: string; kalin?: number; yuklu?: boolean }) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const [ux, uy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  const uc = Math.min(12, d * 0.5)
  return (
    <g stroke={renk} fill={renk}>
      <line x1={a[0]} y1={a[1]} x2={b[0] - ux * uc} y2={b[1] - uy * uc} strokeWidth={kalin} />
      <path d={`M${b[0]} ${b[1]}L${b[0] - ux * uc - uy * uc * 0.55} ${b[1] - uy * uc + ux * uc * 0.55}L${b[0] - ux * uc + uy * uc * 0.55} ${b[1] - uy * uc - ux * uc * 0.55}Z`} strokeWidth="1" />
      {yuklu && <line x1={a[0] + ux * 5 - uy * 5} y1={a[1] + uy * 5 + ux * 5} x2={a[0] + ux * 5 + uy * 5} y2={a[1] + uy * 5 - ux * 5} strokeWidth={kalin * 0.8} />}
    </g>
  )
}
const OKRENK = ['#1d4ed8', '#b45309', '#7c3aed', '#047857']

/** Bağ dipolleri molekülün üstünde; toplanınca yanda uç uca eklenir */
export function DipolCizimi({ id, topla, className }: { id: GazId; topla: boolean; className?: string }) {
  const m = MOLEKULLER[id]
  const f = izdusum(id)
  const S = 52
  const P = (p: V3): [number, number] => {
    const [x, y] = f(p)
    return [115 + x * S, 95 - (y - (id === 'ch3cl' ? 0.45 : 0)) * S]
  }
  const l = bagDipolleri(m)
  const derin = m.atomlar.map((a, i) => ({ a, i, z: f(a.p)[2] })).sort((a, b) => a.z - b.z)
  // Çizim, molekülün kapladığı yere kırpılır; dar panelde de büyük görünür
  const yler = m.atomlar.map((a) => P(a.p)[1])
  const [ust, alt] = [Math.min(...yler) - (id === 'co2' || id === 'n2' ? 44 : 42), Math.max(...yler) + 40]
  // Toplam: okların uç uca eklenmesi. Kısa oklar da görünsün diye ölçek moleküle göre büyür
  const K = Math.min(150, 62 / Math.max(0.3, ...l.map((d) => Math.hypot(...d.v))))
  // Eklenme sırası sonucu değiştirmez; oklar üst üste binmesin diye seçildi
  const sira = { nh3: [1, 0, 2], ch4: [0, 2, 1, 3], ch3cl: [2, 0, 1, 3] }[id as 'nh3'] ?? l.map((_, i) => i)
  const yol: [number, number][] = [[0, 0]]
  for (const i of sira) {
    const [x, y] = f(l[i].v)
    const [px, py] = yol[yol.length - 1]
    yol.push([px + x * K, py - y * K])
  }
  const son = yol[yol.length - 1]
  const sifir = Math.hypot(...son) < 0.5
  const [enX, bX, enY, bY] = [Math.min(...yol.map((p) => p[0])), Math.max(...yol.map((p) => p[0])), Math.min(...yol.map((p) => p[1])), Math.max(...yol.map((p) => p[1]))]
  const T = ([x, y]: [number, number]): [number, number] => [115 + x - (enX + bX) / 2, 42 + y - enY]
  const boy = 42 + (bY - enY) + 40
  // CO₂'de gidiş ve dönüş oku üst üste binmesin diye ikinci ok biraz kayar
  const kay = (i: number, p: [number, number]): [number, number] => (id === 'co2' ? [p[0], p[1] + (i ? 7 : -7)] : p)
  const yukler = ([...[...new Set(l.map((d) => d.arti))].map((i): [number, string] => [i, 'δ⁺']), ...[...new Set(l.map((d) => d.eksi))].map((i): [number, string] => [i, 'δ⁻'])] as [number, string][])
    // Hem artı hem eksi uç olan karbon (CH₃Cl) molekülün ucu değildir
    .filter(([i]) => !(l.some((d) => d.arti === i) && l.some((d) => d.eksi === i)))
  return (
    <div className={cn('flex flex-wrap justify-center gap-2', className)}>
    <svg viewBox={`0 ${ust} 230 ${alt - ust}`} className="max-h-56 min-w-52 flex-1 basis-52" role="img" aria-label={`${m.formul}: ${l.length ? `${l.length} bağ dipolü, ${l.map((d) => `${m.atomlar[d.arti].e} atomundan ${m.atomlar[d.eksi].e} atomuna`).join(', ')}.` : 'bağ dipolü yok.'}`}>
      {m.baglar.map(([a, b, n], i) => {
        const [p, q] = [P(m.atomlar[a].p), P(m.atomlar[b].p)]
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
        const [nx, ny] = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]
        return Array.from({ length: n }, (_, k) => {
          const s = (k - (n - 1) / 2) * 7
          return <line key={`${i}-${k}`} x1={p[0] + nx * s} y1={p[1] + ny * s} x2={q[0] + nx * s} y2={q[1] + ny * s} stroke="#94a3b8" strokeWidth="4" />
        })
      })}
      {derin.map(({ a, i }) => {
        const [x, y] = P(a.p)
        return <g key={i}><circle cx={x} cy={y} r={a.e === 'H' ? 12 : 16} fill={RENK[a.e][0]} stroke={KOYU} strokeWidth="1.5" /><text x={x} y={y + 5.5} fontSize="15" fontWeight="800" textAnchor="middle" fill={RENK[a.e][1]}>{a.e}</text></g>
      })}
      {l.map((d, i) => {
        const [p, q] = [P(m.atomlar[d.arti].p), P(m.atomlar[d.eksi].p)]
        const u = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
        const [nx, ny] = [-(q[1] - p[1]) / u, (q[0] - p[0]) / u]
        const s = (p[0] + q[0]) / 2 + nx * 5 < 115 === nx < 0 ? 21 : -21
        const [c0, c1] = [[(p[0] + q[0]) / 2 + nx * s, (p[1] + q[1]) / 2 + ny * s], [(q[0] - p[0]) / u, (q[1] - p[1]) / u]]
        const yari = 11 + Math.hypot(...d.v) * 16
        return <Ok key={i} a={[c0[0] - c1[0] * yari, c0[1] - c1[1] * yari]} b={[c0[0] + c1[0] * yari, c0[1] + c1[1] * yari]} renk={OKRENK[i]} yuklu />
      })}
      {yukler.map(([i, ad]) => {
        const [x, y] = P(m.atomlar[i].p)
        const [mx, my] = [115, 95]
        const u = Math.hypot(x - mx, y - my)
        const [dx, dy] = u < 6 ? (id === 'h2o' || id === 'nh3' ? [0, -1] : [0.75, -0.75]) : [(x - mx) / u, (y - my) / u]
        return <text key={i} x={x + dx * 27} y={y + dy * 27 + 6} fontSize="17" fontWeight="800" textAnchor="middle" fill={ad === 'δ⁺' ? '#b91c1c' : '#1d4ed8'} stroke="#fff" strokeWidth="4" paintOrder="stroke">{ad}</text>
      })}
    </svg>
      {topla && (
        <svg viewBox={`0 0 230 ${boy}`} className="max-h-56 min-w-52 flex-1 basis-52 rounded-lg bg-slate-50" role="img" aria-label={sifir ? 'Bağ okları uç uca eklendi. Okların toplamı sıfır.' : 'Bağ okları uç uca eklendi. Okların toplamı sıfır değil.'}>
          <text x="115" y="18" fontSize="14" fontWeight="700" textAnchor="middle" fill={KOYU}>Oklar uç uca</text>
          {sira.map((k, i) => <Ok key={i} a={kay(i, T(yol[i]))} b={kay(i, T(yol[i + 1]))} renk={OKRENK[k]} kalin={4} />)}
          {!sifir && l.length > 1 && <Ok a={[T([0, 0])[0] + 0, T([0, 0])[1]]} b={T(son)} renk="#be123c" kalin={6.5} />}
          {(sifir || l.length === 0) && <circle cx={T([0, 0])[0]} cy={T([0, 0])[1]} r="7" fill="none" stroke="#be123c" strokeWidth="3" />}
          <text x="115" y={boy - 9} fontSize="16" fontWeight="800" textAnchor="middle" fill="#be123c">{sifir ? 'Toplam sıfır' : 'Toplam sıfır değil'}</text>
        </svg>
      )}
    </div>
  )
}

/** 3B görüntünün yerini tutan model çizimi: aynı duruş, aynı açı */
export function ModelSema({ b, className }: { b: Benzetim; className?: string }) {
  const m = MOLEKULLER[b.molekul]
  const orbital = b.gorev === 'g4' && b.sinif === 12
  const f = 1 + 0.62 * (1 - b.birlesme)
  const S = orbital || m.atomlar.length > 5 ? 50 : 66
  const P = (p: V3) => {
    const [x, y, z] = dondur(b.durus as Dordey, carp(p, f))
    return { x: 170 + x * S, y: 112 - y * S, z }
  }
  const parca: { z: number; e: React.ReactNode }[] = []
  if (b.birlesme > 0.97)
    m.baglar.forEach(([a, c, n], i) => {
      const [p, q] = [P(m.atomlar[a].p), P(m.atomlar[c].p)]
      const u = Math.hypot(q.x - p.x, q.y - p.y) || 1
      const [nx, ny] = [-(q.y - p.y) / u, (q.x - p.x) / u]
      parca.push({ z: (p.z + q.z) / 2 - 0.2, e: <g key={`b${i}`} stroke="#94a3b8" strokeWidth={n > 1 ? 5 : 8}>{Array.from({ length: n }, (_, k) => { const s = (k - (n - 1) / 2) * 9; return <line key={k} x1={p.x + nx * s} y1={p.y + ny * s} x2={q.x + nx * s} y2={q.y + ny * s} /> })}</g> })
    })
  m.atomlar.forEach((a, i) => {
    const p = P(a.p)
    const r = (a.e === 'H' ? 17 : a.e === 'Cl' ? 27 : 23) * (1 + p.z * 0.08)
    parca.push({ z: p.z, e: <g key={`a${i}`}><circle cx={p.x} cy={p.y} r={r} fill={RENK[a.e][0]} stroke={KOYU} strokeWidth="2" /><text x={p.x} y={p.y + 6} fontSize="18" fontWeight="800" textAnchor="middle" fill={RENK[a.e][1]}>{a.e}</text></g> })
  })
  if (b.cift)
    m.ciftler.forEach(([i, y], k) => {
      const p = P([m.atomlar[i].p[0] + y[0] * 0.75, m.atomlar[i].p[1] + y[1] * 0.75, m.atomlar[i].p[2] + y[2] * 0.75])
      parca.push({ z: p.z, e: <g key={`c${k}`}><ellipse cx={p.x} cy={p.y} rx="17" ry="13" fill="rgba(247,197,49,.6)" stroke="#a16207" strokeWidth="1.5" /><Cift x={p.x} y={p.y} /></g> })
    })
  return (
    <svg viewBox="0 0 340 224" className={className} role="img" aria-label={`Model çizimi. ${modelTarifi(b)}`}>
      {parca.sort((a, c) => a.z - c.z).map((x) => x.e)}
      {b.aci && m.merkez !== null && <text x="332" y="26" fontSize="19" fontWeight="800" textAnchor="end" fill={KOYU}>{aciYaz(bagAcisi(m))}</text>}
      {orbital && (
        <text x="170" y="214" fontSize="15" fontWeight="700" textAnchor="middle" fill={KOYU}>
          {b.hibrit === null ? 'Her karbonda: 2s ve üç 2p' : `Her karbonda: ${b.hibrit} ${b.hibritAdi}${b.kalanP ? ` ve ${b.kalanP} p` : ''}${b.sigma === 1 ? ' · σ bağı' : ''}${b.pi === 1 ? ` · ${b.kalanP} π bağı` : ''}`}
        </text>
      )}
    </svg>
  )
}
/** Ekran okuyucu için kısa betimleme */
export function modelTarifi(b: Benzetim) {
  const m = MOLEKULLER[b.molekul]
  if (!b.bagli) return `${m.formul} için ${m.atomlar.length} atom ayrı duruyor; Lewis yapısı henüz kurulmadı.`
  const c = m.merkez === null ? m.atomlar[0].e : m.atomlar[m.merkez].e
  return `${m.formul} modeli: ${c} atomuna ${m.baglar.filter(([a, d]) => a === (m.merkez ?? 0) || d === (m.merkez ?? 0)).length} atom bağlı${b.aci && m.merkez !== null ? `, bağ açısı ${aciYaz(bagAcisi(m)).replace('°', ' derece')}` : ''}.${b.cift ? ` Ortaklanmamış çift sayısı ${m.ciftler.length}.` : ''}`
}
export const hucreTarifi = (b: Benzetim) => `Gaz hücresi, 120 °C. ${b.gaz ? `İçinde ${MOLEKULLER[b.gaz].formul} var.` : 'Hücre boş.'} Elektrik alanı ${b.alan ? 'açık' : 'kapalı'}. Sığaölçer ${pf(b.gosterge)}.`

export function HucreSema({ b, className }: { b: Benzetim; className?: string }) {
  const [u, a] = b.ters ? ['−', '+'] : ['+', '−']
  return (
    <svg viewBox="0 0 340 224" className={className} role="img" aria-label={`Düzeneğin çizimi. ${hucreTarifi(b)}`}>
      <rect x="40" y="36" width="150" height="128" rx="6" fill="#eff6ff" stroke="#475569" strokeWidth="3" />
      <rect x="28" y="164" width="174" height="22" rx="4" fill="#334155" />
      <rect x="62" y="84" width="106" height="9" fill="#d9a520" stroke={KOYU} />
      <rect x="62" y="106" width="106" height="9" fill="#d9a520" stroke={KOYU} />
      <path d="M115 84V20H248V74M115 115V200H300V130" fill="none" stroke={KOYU} strokeWidth="3" />
      {b.alan && <g fontSize="20" fontWeight="800"><text x="48" y="94" fill={u === '+' ? '#b91c1c' : '#1d4ed8'}>{u}</text><text x="48" y="118" fill={a === '+' ? '#b91c1c' : '#1d4ed8'}>{a}</text></g>}
      <rect x="212" y="72" width="120" height="58" rx="8" fill="#1e293b" />
      <text x="272" y="92" fontSize="13" fontWeight="700" fill="#fff" textAnchor="middle">Sığaölçer</text>
      <text x="272" y="118" fontSize="20" fontWeight="800" fill="#7dfcb0" textAnchor="middle">{pf(b.gosterge)}</text>
      <text x="115" y="153" fontSize="16" fontWeight="800" fill={KOYU} textAnchor="middle">{b.sirada ? `${MOLEKULLER[b.sirada].formul} doluyor` : b.gaz ? MOLEKULLER[b.gaz].formul : 'boş'}</text>
      <text x="212" y="160" fontSize="14" fontWeight="700" fill={KOYU}>Alan {b.alan ? 'açık' : 'kapalı'}</text>
    </svg>
  )
}
export const K4Sema = ({ b, className }: { b: Benzetim; className?: string }) => (b.duzen === 'hucre' ? <HucreSema b={b} className={className} /> : <ModelSema b={b} className={className} />)
