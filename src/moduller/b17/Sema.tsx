import type { Benzetim } from './benzetim'
import { DURUMLAR, NOKTALAR, OLCULER, OZMOTIK } from './fizik'
import { DURAKLAR } from './icerik'
import { sayi } from './bicim'

/** On durağın şemadaki yeri */
export const YER: [number, number][] = [[128, 176], [72, 92], [170, 34], [268, 92], [216, 128], [216, 176], [292, 232], [170, 282], [48, 232], [128, 128]]
const AD: string[][] = [['Sağ', 'karıncık'], ['Akciğer', 'atardamarı'], ['Akciğer kılcal', 'damarları'], ['Akciğer', 'toplardamarları'], ['Sol', 'kulakçık'], ['Sol', 'karıncık'], ['Aort ve öteki', 'atardamarlar'], ['Vücudun kılcal', 'damarları'], ['Ana', 'toplardamarlar'], ['Sağ', 'kulakçık']]
const YOL = [
  'M100 176H72V112', 'M72 72Q72 34 120 34', 'M220 34Q268 34 268 72', 'M268 112V128H246', 'M216 146V158', 'M244 176H292V212', 'M292 252Q292 282 222 282', 'M118 282Q48 282 48 252', 'M48 212V128H98', 'M128 146V158',
]
const kutu = (i: number) => (i === 0 || i === 4 || i === 5 || i === 9 ? 60 : 98)

/** İki dolaşımın kapalı yolu. ek: Görev 5'teki doku sıvısı ve lenf damarı. */
export function ModelSemasi({ durak, ek, className, etiket }: { durak?: number; ek?: boolean; className?: string; etiket: string }) {
  return (
    <svg viewBox={ek ? '-8 6 356 366' : '-8 6 356 302'} className={className} role="img" aria-label={etiket}>
      <defs>
        <marker id="b17-uc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#475569" /></marker>
        <marker id="b17-mavi" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1d4ed8" /></marker>
      </defs>
      <text x="170" y="74" textAnchor="middle" fontSize="13" fontWeight="700" fill="#334155">Küçük dolaşım</text>
      <text x="170" y="236" textAnchor="middle" fontSize="13" fontWeight="700" fill="#334155">Büyük dolaşım</text>
      <path d="M172 108C150 92 92 100 90 142C88 186 140 208 172 216C204 208 256 186 254 142C252 100 194 92 172 108Z" fill="#fbe3dc" stroke="#b45c4e" strokeWidth="2" />
      <line x1="172" x2="172" y1="110" y2="214" stroke="#b45c4e" strokeWidth="4" />
      {YOL.map((d, i) => <path key={i} d={d} fill="none" stroke="#475569" strokeWidth="3" markerEnd="url(#b17-uc)" />)}
      {YER.map(([x, y], i) => {
        const simdi = durak !== undefined && durak % 10 === i
        const w = kutu(i)
        return (
          <g key={i}>
            <rect x={x - w / 2} y={y - 18} width={w} height="36" rx="7" fill={simdi ? '#1d4ed8' : '#fff'} stroke={simdi ? '#1d4ed8' : '#64748b'} strokeWidth="2" />
            {AD[i].map((s, k) => <text key={k} x={x} y={y - 3 + k * 13} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={simdi ? '#fff' : '#0f172a'}>{s}</text>)}
          </g>
        )
      })}
      {ek && (
        <g fontSize="11.5" fontWeight="700" textAnchor="middle" fill="#0f172a">
          <rect x="112" y="334" width="116" height="30" rx="7" fill="#dbeefb" stroke="#0369a1" strokeWidth="2" />
          <text x="170" y="353">Doku sıvısı</text>
          <rect x="256" y="334" width="76" height="30" rx="7" fill="#f4efb4" stroke="#8a8420" strokeWidth="2" />
          <text x="294" y="353">Lenf damarı</text>
          <g fill="none" stroke="#1d4ed8" strokeWidth="3">
            <path d="M156 301V331" markerEnd="url(#b17-mavi)" />
            <path d="M184 333V303" markerEnd="url(#b17-mavi)" />
            <path d="M229 349H253" markerEnd="url(#b17-mavi)" />
          </g>
        </g>
      )}
    </svg>
  )
}

export function tarif(b: Benzetim) {
  if (b.gorev === 'g1') return b.gorunum === 'kalp' ? `Alyuvar şu durakta: ${DURAKLAR[Math.round(b.yer) % 10].ad}.` : 'Yarı saydam gövdede atan kalp, akciğerler ve büyük damarlar.'
  if (b.gorev === 'g2') {
    const o = OLCULER.find((x) => x.id === b.olcu)
    return !o ? 'Beş damar işaretli, algılayıcı boşta.' : `${o.ad}: kan ${o.yol.toLocaleLowerCase('tr')} gidiyor${b.oturdu ? `, oksijen doygunluğu yüzde ${o.doygunluk}` : ''}.`
  }
  if (b.gorev === 'g4') {
    const n = b.nokta === null ? null : NOKTALAR[b.nokta]
    return `Bir kılcal damar, çevresinde doku sıvısı, hücreler ve lenf damarı. ${n ? `${n.ad}: kan basıncı ${n.kan}, ozmotik basınç ${OZMOTIK} mmHg.` : ''} Lenf damarı ${b.lenfKapali ? `kapalı; dokuda ${sayi(b.birikenSivi, 1)} litre fazla sıvı var` : 'açık'}.`
  }
  if (b.gorev === 'g5') return `${DURUMLAR[b.durum].ad}: kalp dakikada ${sayi(b.atisHizi)} kez atıyor.`
  return 'Algılayıcı damar boyunca kaydırılıyor.'
}

/** 3B görüntünün yerini tutan çizim */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  const durak = b.gorev === 'g1' ? Math.round(b.yer) : b.gorev === 'g2' && b.olcu ? { aort: 6, kol: 6, 'ana-toplar': 8, 'akciger-atar': 1, 'akciger-toplar': 3 }[b.olcu] : b.gorev === 'g3' && b.secildi ? [6, 6, 7, 8, 8][b.damar] : b.gorev === 'g4' ? 7 : undefined
  return <ModelSemasi className={className} durak={durak} etiket={`Dolaşımın çizimi. ${tarif(b)}`} />
}
