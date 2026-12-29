import type { ReactNode } from 'react'
import type { Benzetim } from './benzetim'
import type { Alan, Yuzey } from './fizik'
import { DURUS_ADI, MIKNATIS_ADI, amperYaz, sayi, voltYaz } from './icerik'

const N = '#c4192b'
const S = '#1f55c4'
const BAKIR = '#a8481c'
const KOYU = '#0f172a'
const Yazi = ({ x, y, children, boy = 15, renk = KOYU, orta = true, kalin = 600 }: { x: number; y: number; children: ReactNode; boy?: number; renk?: string; orta?: boolean; kalin?: number }) => (
  <text x={x} y={y} fontSize={boy} fontWeight={kalin} fill={renk} textAnchor={orta ? 'middle' : 'start'}>{children}</text>
)

/** Çerçevenin alandaki duruşu, dönme ekseni boyunca bakışla. Düğmelerdeki küçük çizim de budur. */
export function DurusCizimi({ derece, boy = 13, cizgi = [-8, 0, 8], className }: { derece: number; boy?: number; cizgi?: number[]; className?: string }) {
  const a = (derece * Math.PI) / 180
  const [x, y] = [Math.sin(a) * boy, -Math.cos(a) * boy]
  return (
    <svg viewBox="-22 -16 44 32" className={className} aria-hidden>
      {cizgi.map((d) => <path key={d} d={`M-20 ${d}H15M11 ${d - 3}L16 ${d}L11 ${d + 3}`} fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".6" />)}
      <path d={`M${-x} ${-y}L${x} ${y}`} stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  )
}

/** Alan kutusunun kesiti: içinden geçen çizgiler kalın çizilir */
function Kutu({ alan, yuzey, derece, donuyor }: { alan: Alan; yuzey: Yuzey; derece: number; donuyor?: boolean }) {
  const a = (derece * Math.PI) / 180
  const R = yuzey * 0.66
  const [dx, dy] = [Math.sin(a) * R, -Math.cos(a) * R]
  const adet = alan === 0.1 ? 8 : 4
  const ara = 144 / adet
  return (
    <g>
      <rect x="8" y="8" width="34" height="164" rx="5" fill={N} />
      <rect x="258" y="8" width="34" height="164" rx="5" fill={S} />
      <Yazi x={25} y={98} boy={24} renk="#fff" kalin={800}>N</Yazi>
      <Yazi x={275} y={98} boy={24} renk="#fff" kalin={800}>S</Yazi>
      {Array.from({ length: adet }, (_, i) => {
        // Geçen çizgi sayısı akıyla orantılı kalsın diye seyrek çizgiler biraz kaydırılır
        const y = 18 + (i + 0.5) * ara + (adet === 4 ? ara / 4 : 0)
        const ic = Math.abs(y - 90) < Math.abs(dy) - 0.5
        return <path key={i} d={`M46 ${y}H252M244 ${y - 5}L253 ${y}L244 ${y + 5}`} fill="none" stroke={ic ? '#b45309' : '#94a3b8'} strokeWidth={ic ? 3.5 : 1.5} />
      })}
      <path d={`M${150 - dx} ${90 - dy}L${150 + dx} ${90 + dy}`} stroke={BAKIR} strokeWidth="6" strokeLinecap="round" />
      {[-1, 1].map((s) => <circle key={s} cx={150 + s * dx} cy={90 + s * dy} r="8" fill={s > 0 ? '#fff' : BAKIR} stroke={BAKIR} strokeWidth="4" />)}
      <circle cx="150" cy="90" r="4.5" fill={KOYU} />
      {donuyor && <path d="M118 90a32 32 0 1 1 16 27.7M134 108v11h11" fill="none" stroke={KOYU} strokeWidth="3" />}
    </g>
  )
}
function Gosterge({ x, y, ibre }: { x: number; y: number; ibre: number }) {
  const a = ibre * 0.95
  return (
    <g>
      <circle cx={x} cy={y} r="31" fill="#fff" stroke={KOYU} strokeWidth="2.5" />
      <path d={`M${x} ${y - 28}v7`} stroke={KOYU} strokeWidth="2.5" />
      <Yazi x={x - 20} y={y + 1} boy={17} kalin={800} renk={S}>−</Yazi>
      <Yazi x={x + 20} y={y + 1} boy={17} kalin={800} renk={N}>+</Yazi>
      <path d={`M${x} ${y + 10}L${x + Math.sin(a) * 32} ${y + 10 - Math.cos(a) * 32}`} stroke="#c21020" strokeWidth="3" strokeLinecap="round" />
      <Yazi x={x} y={y + 26} boy={15} kalin={800}>V</Yazi>
    </g>
  )
}

function Bobinli({ b }: { b: Benzetim }) {
  const bobin = b.hareketEden === 'bobin' && b.konum > 0
  const bx = bobin ? 250 - 150 * b.konum : 250
  const mx = bobin ? 40 : 40 + 150 * b.konum
  const guclu = b.miknatis === 'guclu'
  const tel = b.sarim === 600 ? 13 : 7
  return (
    <g>
      <path d={`M${bx + 12} 62V22H400V60M${bx + 64} 62V38H372V90H377`} fill="none" stroke={KOYU} strokeWidth="2" />
      <rect x={bx} y="62" width="76" height="76" rx="4" fill="#fff" stroke="#24406e" strokeWidth="4" />
      <g opacity={guclu ? 1 : 0.62}>
        <rect x={mx} y="87" width="56" height="26" fill={S} />
        <rect x={mx + 56} y="87" width="56" height="26" fill={N} />
      </g>
      <Yazi x={mx + 28} y={106} renk="#fff" kalin={800}>S</Yazi>
      <Yazi x={mx + 84} y={106} renk="#fff" kalin={800}>N</Yazi>
      {Array.from({ length: tel }, (_, i) => <path key={i} d={`M${bx + 8 + (i * 60) / (tel - 1)} 60v80`} stroke={BAKIR} strokeWidth="3" opacity=".85" />)}
      <Yazi x={bx + 38} y={160}>{b.sarim} sarım</Yazi>
      {b.konum < 0.3 && <Yazi x={mx + 56} y={78} boy={14}>{MIKNATIS_ADI[b.miknatis]}</Yazi>}
      <Gosterge x={408} y={90} ibre={b.ibre} />
    </g>
  )
}

function Led({ x, ad, renk, isik }: { x: number; ad: string; renk: string; isik: number }) {
  return (
    <g>
      {isik > 0 && <circle cx={x} cy="58" r={22 + 8 * isik} fill={renk} opacity={0.25 + 0.3 * isik} />}
      <circle cx={x} cy="58" r="16" fill={isik > 0 ? renk : '#e2e8f0'} stroke={KOYU} strokeWidth="2.5" />
      <Yazi x={x} y={64} boy={16} kalin={800}>{ad}</Yazi>
      <Yazi x={x} y={108} boy={14}>{isik > 0 ? 'yanıyor' : 'sönük'}</Yazi>
    </g>
  )
}

function Trafo({ b }: { b: Benzetim }) {
  const t = b.trafo
  const halka = (x: number, n: number) => {
    const adet = Math.max(3, Math.round(n / 100))
    return Array.from({ length: adet }, (_, i) => <path key={i} d={`M${x - 24} ${52 + (i * 76) / (adet - 1)}h48`} stroke={BAKIR} strokeWidth={Math.min(5, 52 / adet)} strokeLinecap="round" />)
  }
  return (
    <g>
      <path d="M140 18H320V162H140ZM176 50V130H284V50Z" fill="#64748b" fillRule="evenodd" />
      {halka(158, 300)}
      {halka(302, b.sarim2)}
      <path d="M134 52H60V68M134 128H60V112M326 52H414V66M326 128H414V114" fill="none" stroke={KOYU} strokeWidth="2.5" />
      <circle cx="60" cy="90" r="22" fill="#fff" stroke={KOYU} strokeWidth="2.5" />
      <Yazi x={60} y={97} boy={b.kaynak === 'ac' ? 26 : 22} kalin={800}>{b.kaynak === 'ac' ? '~' : '='}</Yazi>
      <rect x="401" y="66" width="26" height="48" fill="#fff" stroke={KOYU} strokeWidth="2.5" />
      <Yazi x={444} y={95} boy={12}>120 Ω</Yazi>
      <Yazi x={60} y={150} boy={14}>{b.acik ? 'kaynak açık' : 'kaynak kapalı'}</Yazi>
      {([[107, 300], [357, b.sarim2]] as const).map(([x, n]) => (
        <g key={x}>
          <Yazi x={x} y={88} boy={16} kalin={800}>{n}</Yazi>
          <Yazi x={x} y={104} boy={13}>sarım</Yazi>
        </g>
      ))}
      {t && <Yazi x={404} y={150} boy={15} kalin={800}>{voltYaz(t.volt2)} · {amperYaz(t.amper2)}</Yazi>}
    </g>
  )
}

export function tarif(b: Benzetim): string {
  if (b.duzenek === 'alan') return `Alan kutusu: ${sayi(b.alan, 2)} T, ${b.yuzey} cm² çerçeve, ${DURUS_ADI[b.durus].toLocaleLowerCase('tr')}.`
  if (b.duzenek === 'bobin') return `${b.sarim} sarımlı bobin, ${MIKNATIS_ADI[b.miknatis].toLocaleLowerCase('tr')} mıknatıs ${b.konum === 1 ? 'bobinin içinde' : b.konum === 0 ? 'bobinin dışında' : 'yolda'}; voltmetre bağlı.`
  if (b.duzenek === 'uretec') return `Elle çevrilen üreteç: ${b.cerceveSarim} sarımlı çerçeve, iki LED ve voltmetre.`
  return `Transformatör: birinci bobin 300, ikinci bobin ${b.sarim2} sarım. Kaynak ${b.acik ? 'açık' : 'kapalı'}, ${b.kaynak === 'ac' ? 'alternatif' : 'doğru'} akım.`
}

/** Düzeneğin şeması. 3B görüntü açılmasa da ders bununla yürür. */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  const donuyor = b.donus === 'gercek'
  return (
    <svg viewBox={b.duzenek === 'alan' ? '-80 0 460 180' : '0 0 460 180'} className={className} role="img" aria-label={`Şema. ${tarif(b)}`}>
      {b.duzenek === 'alan' && <Kutu alan={b.alan} yuzey={b.yuzey} derece={b.aci} />}
      {b.duzenek === 'bobin' && <Bobinli b={b} />}
      {b.duzenek === 'uretec' && (
        <>
          {/* Gerçek hızda çerçeve durağan çizilir; hızlı yanıp sönen görüntü olmaz */}
          <Kutu alan={0.1} yuzey={100} derece={donuyor ? 0 : b.aci} donuyor={donuyor} />
          <Led x={345} ad="A" renk="#ff5a4d" isik={b.ledler.a} />
          <Led x={415} ad="B" renk="#34d46a" isik={b.ledler.b} />
          <Yazi x={380} y={150}>{b.cerceveSarim} sarım</Yazi>
        </>
      )}
      {b.duzenek === 'trafo' && <Trafo b={b} />}
    </svg>
  )
}
