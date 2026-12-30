import { lazy, useMemo } from 'react'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { Gosterge } from '@/bilesenler/sahne'
import { TanecikSimgesi, TanecikTuvali } from '@/bilesenler/TanecikTuvali'
import { TanecikKutusu } from '@/kutuphane/tanecik'
import { mA, molar, sayi, volt } from './bicim'
import { METAL, anotTepkimesi, katotTepkimesi, tepkimeOlur, toplamTepkime } from './fizik'
import { useLab } from './lab'
import { Sema, tarif } from './Sema'
import { TURLER, esitle, g1Onu, gorunenler, levhaVar, pilOnu, pilZemini } from './tanecikler'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const KOPRU = { kno3: 'KNO₃', seker: 'şekerli su', yok: 'yok' } as const

function Denklem() {
  const { b, adi } = useLab()
  if (b.gorev === 'g1') {
    const { levha, iyon } = b.denemeBilgi
    const olur = tepkimeOlur(levha, iyon)
    const p = b.ilerleme[b.deneme] ?? 0
    return (
      <>
        <p className="font-semibold">{METAL[levha].ad} levha, {METAL[iyon].cozelti} çözeltisi</p>
        {p < 0.3 ? <p className="mt-1 text-slate-700">Levhayı daldırınca burada olan biten yazılır.</p> : olur ? <p className="mt-1 font-display text-lg leading-snug font-semibold">{toplamTepkime(levha, iyon)}</p> : <p className="mt-1 font-semibold">Tepkime yok.</p>}
      </>
    )
  }
  if (!b.anot || !b.katot || !b.kapali || (b.gorev === 'g4' && !adi))
    return <p className="text-slate-700">{b.gorev === 'g4' && b.kapali ? 'Anodu bulunca yarı tepkimeler burada görünür.' : b.kurulu && b.tel ? 'Devre kapanmadı; pil çalışmıyor.' : 'Pil kurulunca yarı tepkimeler burada görünür.'}</p>
  return (
    <dl className="space-y-2">
      {[['Anot (yükseltgenme)', anotTepkimesi(b.anot)], ['Katot (indirgenme)', katotTepkimesi(b.katot)], ['Toplam', toplamTepkime(b.anot, b.katot)]].map(([ad, d]) => (
        <div key={ad}>
          <dt className="text-sm text-slate-700">{ad}</dt>
          <dd className="font-display text-base leading-snug font-semibold sm:text-lg">{d}</dd>
        </div>
      ))}
    </dl>
  )
}

export function LabSahne() {
  const t = useLab()
  const { b, aktif, adi } = t
  const kutu = useMemo(() => new TanecikKutusu(TURLER, 19), [])
  const g1 = b.gorev === 'g1'
  // Görev 2'de elektronların yönü izlenir; Görev 4'te anot bulununca görünür
  const goster = aktif !== 'g4' || adi
  const p = Math.round((b.ilerleme[b.deneme] ?? 0) * 3 - 0.49)
  const surum = g1 ? `${b.deneme}/${levhaVar(b)}/${p}` : [b.sol.metal, b.sag.metal, b.sol.iyon, b.sag.iyon, b.tel, b.kopru, b.kalkan, b.kopruY.toFixed(1), b.voltmetre.toFixed(2), b.alet, b.miliamper, b.olay, b.akiyor, b.derisim, b.derisimler.cu.toFixed(1), goster].join('/')
  return (
    <KimyaSahnesi
      t={t}
      yatay
      Sahne3B={Sahne3B}
      Sema={Sema}
      etiket="Laboratuvar masası."
      tarif={tarif(b)}
      gostergeler={
        g1 ? (
          <>
            <Gosterge ad="Levha">{METAL[b.denemeBilgi.levha].ad}</Gosterge>
            <Gosterge ad="Çözelti (0,10 M)">{METAL[b.denemeBilgi.iyon].cozelti}</Gosterge>
          </>
        ) : aktif === 'g5' ? (
          <>
            {b.derisim ? null : <Gosterge ad="Süre">{sayi(b.saat, 0)} saat</Gosterge>}
            <Gosterge ad="Pil gerilimi">{volt(b.gerilim)}</Gosterge>
            <Gosterge ad="Akım">{mA(b.miliamper)}</Gosterge>
            <Gosterge ad="Zn²⁺">{molar(b.derisimler.zn)}</Gosterge>
            <Gosterge ad="Cu²⁺">{molar(b.derisimler.cu)}</Gosterge>
          </>
        ) : (
          <>
            {b.alet === 'volt' ? <Gosterge ad="Voltmetre">{volt(b.voltmetre)}</Gosterge> : <Gosterge ad="Ampermetre">{mA(b.miliamper)}</Gosterge>}
            <Gosterge ad="Tuz köprüsü">{KOPRU[b.kopru]}</Gosterge>
          </>
        )
      }
      tanecik={
        <TanecikTuvali
          key={g1 ? 'g1' : 'pil'}
          kutu={kutu}
          esitle={(k, hemen, dt) => esitle(k, b, hemen, dt)}
          oynuyor={b.oynuyor}
          surum={surum}
          etiket={g1 ? `${METAL[b.denemeBilgi.levha].ad} levhanın yüzeyi ve ${METAL[b.denemeBilgi.iyon].iyon} iyonları.` : `İki yarı hücrenin tanecik modeli. ${b.akiyor && goster ? `Elektronlar telde ${METAL[b.anot!].ad.toLocaleLowerCase('tr')} levhadan ${METAL[b.katot!].ad.toLocaleLowerCase('tr')} levhaya gidiyor; köprüden iyonlar geçiyor.` : 'Telde ve köprüde ilerleyen tanecik yok.'}`}
          className="aspect-[5/3] w-full"
          zemin={(c, w, h, px) => {
            if (!g1) return pilZemini(c, b, px, w, h, goster)
            const d = c.createLinearGradient(0, 0, 0, h)
            d.addColorStop(0, '#e6f2f9')
            d.addColorStop(1, '#c6e0ee')
            c.fillStyle = d
            c.fillRect(0, 0, w, h)
            if (!levhaVar(b)) return
            c.fillStyle = TURLER[`${b.denemeBilgi.levha}0`].renk
            c.globalAlpha = 0.3
            c.fillRect(0, 0, 17 * px, h)
            c.globalAlpha = 1
          }}
          onde={(c, w, _h, px) => (g1 ? g1Onu(c, b, kutu, px) : pilOnu(c, b, px, w, goster))}
        />
      }
      tanecikAlti={
        <>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 font-semibold">
            {gorunenler(b).map((x) => <li key={x} className="flex items-center gap-1.5"><TanecikSimgesi tur={TURLER[x]} ad={x} boy={25} /> <span className="sr-only">{TURLER[x].simge}</span></li>)}
            {!g1 && <li className="flex items-center gap-1.5"><span aria-hidden className="grid size-5 place-items-center rounded-full bg-slate-900 text-[0.625rem] text-yellow-300">e⁻</span> elektron</li>}
          </ul>
          {aktif === 'g3' && (
            <ul className="mt-2 grid grid-cols-2 gap-1.5 text-sm" aria-label="Geçen tanecikler">
              {([['Telden elektron', b.olay * 2], ['Köprüden elektron', 0], ['Köprüden K⁺, bakır kabına', b.olay * 2], ['Köprüden NO₃⁻, çinko kabına', b.olay * 2]] as const).map(([ad, n]) => (
                <li key={ad} className="flex items-baseline justify-between gap-2 rounded-lg bg-muted px-2 py-1"><span>{ad}</span> <strong className="text-base tabular-nums">{n}</strong></li>
              ))}
            </ul>
          )}
          <p className="mt-1 text-slate-700">Su molekülleri ve iyonların çoğu çizilmedi.</p>
        </>
      }
      denklem={<Denklem />}
    />
  )
}
