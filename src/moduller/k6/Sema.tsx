import type { ReactNode } from 'react'
import { SIVI_ADI } from './baslangic'
import type { Benzetim } from './benzetim'
import { derece, kpa } from './bicim'

const KOYU = '#0f172a'
const YER = { 0: 'deniz kıyısı', 2000: 'yayla', 4000: 'yüksek dağ kampı' } as const
export const yerAdi = (b: Benzetim) => YER[b.yukseklik]

export function tarif(b: Benzetim) {
  if (b.duzen === 'sise') return `Kapalı şişede ${b.sise.miktar} mL ${SIVI_ADI[b.sise.sivi].toLocaleLowerCase('tr')}, ${derece(b.siseSicaklik, 0)}. Buhar basıncı ${kpa(b.siseBasinc)}.`
  const kap = b.duzen === 'vakum' ? 'Vakum kabındaki beher' : b.duzen === 'duduklu' ? 'Düdüklü tencere, deniz kıyısı' : `Cam çaydanlık, ${b.yukseklik} m (${yerAdi(b)})`
  return `${kap}. Su ${derece(b.suSicakligi)}, üstündeki basınç ${kpa(b.disBasinc)}. ${b.kayniyor ? 'Su kaynıyor: her yerinde kabarcık var.' : 'Kaynama yok.'}`
}

const Yazi = ({ x, y, children, boy = 14, kalin = 700, yer = 'start' }: { x: number; y: number; children: ReactNode; boy?: number; kalin?: number; yer?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} fontSize={boy} fontWeight={kalin} fill={KOYU} textAnchor={yer}>{children}</text>
)
/** Kabarcıkların yerleri: kaynarken suyun her yerinde, ısınırken yalnızca dipte */
const Kabarcik = ({ x, y, en, boy, b }: { x: number; y: number; en: number; boy: number; b: Benzetim }) => (
  <g fill="#fff" stroke="#2f7ea3" strokeWidth="1.5">
    {b.kayniyor
      ? Array.from({ length: 16 }, (_, i) => <circle key={i} cx={x + 8 + ((i * 37) % (en - 16))} cy={y + boy - 6 - ((i * 23) % (boy - 10))} r={2.5 + ((i * 7) % 5)} />)
      : b.kucukKabarcik > 0.2 && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={x + 8 + (i * (en - 16)) / 8} cy={y + boy - 3} r="1.8" />)}
  </g>
)

/** 3B görüntünün yerini tutan çizim */
export function Sema({ b, className }: { b: Benzetim; className?: string }) {
  const su = 'rgba(140,200,226,.65)'
  return (
    <svg viewBox="0 0 340 236" className={className} role="img" aria-label={`Düzeneğin çizimi. ${tarif(b)}`}>
      {b.duzen === 'sise' && (
        <g>
          <rect x="62" y="150" width="150" height="66" rx="6" fill="rgba(150,205,230,.35)" stroke="#64748b" strokeWidth="2.5" />
          <rect x="102" y={208 - b.sise.miktar * 0.24} width="70" height={b.sise.miktar * 0.24} fill={su} />
          <path d="M100 210V104Q100 90 118 84V66H156V84Q174 90 174 104V210Z" fill="none" stroke="#475569" strokeWidth="3" />
          <rect x="112" y="54" width="50" height="14" rx="3" fill="#1f62c6" />
          <circle cx="137" cy="30" r="24" fill="#1e293b" />
          <text x="137" y="35" fontSize="13" fontWeight="800" fill="#7dfcb0" textAnchor="middle">{kpa(b.siseBasinc).replace(' kPa', '')}</text>
          <Yazi x={137} y={142} yer="middle">{SIVI_ADI[b.sise.sivi].toLocaleUpperCase('tr')}</Yazi>
          <Yazi x={226} y={34}>{kpa(b.siseBasinc)}</Yazi>
          <Yazi x={226} y={186}>Su banyosu</Yazi>
          <Yazi x={226} y={204}>{derece(b.siseSicaklik, 0)}</Yazi>
        </g>
      )}
      {b.duzen === 'caydanlik' && (
        <g>
          <path d={{ 0: 'M0 150H340', 2000: 'M0 150Q70 96 140 134T340 112', 4000: 'M0 150L60 70L104 118L170 30L236 112L286 62L340 140' }[b.yukseklik]} fill="none" stroke="#94a3b8" strokeWidth="2.5" />
          <rect x="52" y="184" width="150" height="26" rx="5" fill="#334155" />
          <rect x="76" y="180" width="102" height="5" fill={b.guc ? '#f0431a' : '#64748b'} />
          <path d="M80 124H176Q190 152 164 178H92Q66 152 80 124Z" fill={su} />
          <Kabarcik x={82} y={128} en={92} boy={50} b={b} />
          <path d="M98 84H158Q208 140 164 178H92Q48 140 98 84M74 112L44 90M184 104Q222 96 214 134Q208 156 182 160" fill="none" stroke="#475569" strokeWidth="3.5" />
          {b.kayniyor && <path d="M40 80q-8-10 0-20t0-20M54 78q-8-10 0-20t0-20" fill="none" stroke="#94a3b8" strokeWidth="3" />}
          <Yazi x={232} y={176}>Ocak: {b.guc} W</Yazi>
          <Yazi x={232} y={196}>Su: {derece(b.sicaklik)}</Yazi>
          <Yazi x={232} y={216}>Dış: {kpa(b.disBasinc)}</Yazi>
          <Yazi x={8} y={230} boy={13}>{b.yukseklik} m, {yerAdi(b)}</Yazi>
        </g>
      )}
      {b.duzen === 'vakum' && (
        <g>
          <path d="M44 200V104Q44 24 120 24T196 104V200Z" fill="#f1f5f9" stroke="#475569" strokeWidth="3" />
          <rect x="30" y="200" width="180" height="14" rx="4" fill="#334155" />
          <rect x="88" y="142" width="64" height="54" fill={su} />
          <Kabarcik x={90} y={144} en={60} boy={50} b={b} />
          <path d="M86 112V198H154V112" fill="none" stroke="#475569" strokeWidth="3" />
          <path d="M210 207H250V170M238 170H262V110H238ZM250 110V84M236 84H264" fill="none" stroke="#b8322a" strokeWidth="4" />
          <Yazi x={222} y={36}>Su: {derece(b.vakumSu)}</Yazi>
          <Yazi x={222} y={58}>{kpa(b.basinc)}</Yazi>
        </g>
      )}
      {b.duzen === 'duduklu' && (
        <g>
          <rect x="44" y="196" width="160" height="24" rx="5" fill="#334155" />
          <rect x="64" y="96" width="120" height="98" rx="8" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
          <path d="M56 98H192M90 88H158M64 124H40M184 124H208" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
          <rect x="96" y="62" width="10" height="22" fill="#64748b" />
          {b.kayniyor && <path d="M101 56q-8-9 0-18t0-18" fill="none" stroke="#94a3b8" strokeWidth="3.5" />}
          <Yazi x={222} y={120}>İçerisi</Yazi>
          <Yazi x={222} y={142}>{derece(b.sicaklik)}</Yazi>
          <Yazi x={222} y={164}>{kpa(b.disBasinc)}</Yazi>
        </g>
      )}
      <Yazi x={332} y={230} yer="end" boy={13}>{b.duzen === 'sise' ? '' : b.kayniyor ? 'KAYNIYOR' : 'kaynama yok'}</Yazi>
    </svg>
  )
}
