import { lazy, useMemo, useRef } from 'react'
import { KimyaSahnesi } from '@/bilesenler/KimyaSahnesi'
import { MikroskopCercevesi } from '@/bilesenler/Mikroskop'
import { Gosterge } from '@/bilesenler/sahne'
import { IkiYonSayaci, ZarSimgesi, ZarTuvali } from '@/bilesenler/ZarTuvali'
import { ZarKutusu, type ZarTanecigi } from '@/kutuphane/zarKutusu'
import { molarAdi, sayi, sekerliAdi, tuzluAdi, yuzde } from './bicim'
import { enerjiIster } from './fizik'
import { useLab } from './lab'
import { Sema, maddeAdi, tarif } from './Sema'
import { BOYA, TURLER, boyaEsitle, cozunen, suEsitle } from './tanecikler'
import { patatesSuyu } from './veri'

const Sahne3B = lazy(() => import('./sahne/Sahne3B'))
const TUVAL = 'h-52 w-full lg:h-auto lg:min-h-56 lg:grow lg:basis-0'
const Ad = ({ tur, children }: { tur: string; children: string }) => <li className="flex items-center gap-1"><ZarSimgesi tur={TURLER[tur]} /> {children}</li>

/** Görev 1: 640 boya taneciği */
function BoyaZari() {
  const { b } = useLab()
  const kutu = useMemo(() => new ZarKutusu(12, 4, BOYA.r), [])
  const durum = useRef({ saga: 0, sola: 0, dk: -1, t: 0 })
  const isaret = useRef<ZarTanecigi | null>(null)
  if (!b.isaretli) isaret.current = null
  else isaret.current ??= kutu.l.find((t) => t.x > 24 && t.x < 38 && t.gec === undefined) ?? kutu.l[0] ?? null
  return (
    <ZarTuvali
      kutu={kutu}
      turler={TURLER}
      oynuyor={b.oynuyor}
      surum={`${b.dk}/${b.sayilar.saga}/${b.sayilar.sola}/${b.isaretli}`}
      esitle={(k, hemen, dt) => boyaEsitle(k, b, durum.current, hemen, dt)}
      isaretli={isaret.current}
      solAd="Sol"
      sagAd="Sağ"
      etiket={`Zarın iki yanındaki boya tanecikleri. Solda ${b.sayilar.sol}, sağda ${b.sayilar.sag}. ${b.isaretli ? 'İşaretli tanecik hareket etmeyi sürdürüyor.' : ''}`}
      className={TUVAL}
      zemin={['#fbf7f4', '#fbf7f4']}
    />
  )
}
/** Görev 3-5: su ve çözünmüş madde */
function SuZari({ gecis }: { gecis: [number, number] }) {
  const { b } = useLab()
  const kutu = useMemo(() => new ZarKutusu(21, 7, 2.1), [])
  const durum = useRef({ ic: 0, dis: 0, im: '', t: 0 })
  return (
    <ZarTuvali
      kutu={kutu}
      turler={TURLER}
      oynuyor={b.oynuyor}
      surum={`${b.gorev}/${b.tuzlu}/${b.sekerli}/${b.beher}/${gecis}`}
      esitle={(k, hemen, dt) => suEsitle(k, b, durum.current, gecis, hemen, dt)}
      solAd="Hücrenin dışı"
      sagAd="Hücrenin içi"
      etiket={`Hücre zarının yakın görünüşü. Zardan ${gecis[0]} su molekülü içeri, ${gecis[1]} su molekülü dışarı geçti; çözünmüş madde geçmedi.`}
      className={TUVAL}
    />
  )
}

export function LabSahne() {
  const t = useLab()
  const { b, aktif, v } = t
  const s = b.sayilar
  const g3 = aktif === 'g3'
  const mikroskop = g3 || aktif === 'g4'
  const su = aktif === 'g5' ? patatesSuyu(b.beher, b.emilim) : b.suSayaci
  const madde = cozunen(b).tur === 'tuz' ? 'tuz' : 'şeker'
  const [gi, gd] = b.gecenler
  const zarda = aktif === 'g2'
  return (
    <KimyaSahnesi
      t={t}
      yatay={!mikroskop}
      Sahne3B={Sahne3B}
      Sema={Sema}
      zemin={zarda ? 'bg-[#2a5b80]' : mikroskop ? 'bg-[#efeadb]' : undefined}
      buyukAd={zarda ? 'Taneciklerde' : 'Deneyde'}
      ortaAd={zarda ? 'Deneyde' : 'Taneciklerde'}
      etiket={mikroskop ? 'Mikroskop görüntüsü.' : zarda ? '' : 'Laboratuvar masası.'}
      tarif={tarif(b)}
      ustunde={mikroskop && <MikroskopCercevesi olcek={g3 ? '10 µm' : '100 µm'} pay={g3 ? 50 : 20} />}
      gostergeler={
        aktif === 'g1' ? (
          <>
            <Gosterge ad="Süre">{b.dk}. dakika</Gosterge>
            <Gosterge ad="Solda">{s.sol}</Gosterge>
            <Gosterge ad="Sağda">{s.sag}</Gosterge>
          </>
        ) : zarda ? (
          <>
            <Gosterge ad="Madde">{maddeAdi(b) || '-'}</Gosterge>
            <Gosterge ad="Enerji (ATP)">{b.enerji ? 'açık' : 'kesik'}</Gosterge>
          </>
        ) : g3 ? (
          <>
            <Gosterge ad="Çözelti">{tuzluAdi(b.tuzlu)}</Gosterge>
            <Gosterge ad="Hacim">{v.g3?.includes(b.tuzlu) && b.yerlesti ? (b.patlar ? 'ölçülemez' : yuzde(b.hacim)) : '-'}</Gosterge>
          </>
        ) : aktif === 'g4' ? (
          <>
            <Gosterge ad="Çözelti">{sekerliAdi(b.sekerli)}</Gosterge>
            <Gosterge ad="Zarın içindeki bölüm">{v.g4?.includes(b.sekerli) && b.yerlesti ? yuzde(b.hacim) : '-'}</Gosterge>
          </>
        ) : (
          <>
            <Gosterge ad="Terazi">{sayi(b.terazi, 1)} g</Gosterge>
            <Gosterge ad="Çözeltide geçen süre">{Math.round(b.sureDk)} dakika</Gosterge>
          </>
        )
      }
      tanecik={
        aktif === 'g1' ? <BoyaZari key="g1" /> : zarda ? (
          <div className="grow bg-[#f8fafc] px-3 py-3">
            <IkiYonSayaci saga="İçeri" sola="Dışarı" satirlar={[{ ad: maddeAdi(b) || 'Madde seç', saga: b.madde ? String(gi) : '-', sola: b.madde ? String(gd) : '-' }]} />
            <p className="mt-3 rounded-lg border bg-white px-3 py-2" aria-live="polite">
              {!b.madde ? 'Listeden bir madde seç ve zardan geçişini izle.' : !b.gozlendi ? 'İzleniyor…' : enerjiIster(b.madde) && !b.enerji ? 'Enerji kesik: geçiş durdu.' : b.enerji ? 'Enerji açık: geçiş sürüyor.' : 'Enerji kesik: geçiş yine sürüyor.'}
            </p>
          </div>
        ) : <SuZari key={aktif} gecis={su} />
      }
      tanecikAlti={
        aktif === 'g1' ? (
          <IkiYonSayaci saga="Sağa" sola="Sola" satirlar={[{ ad: 'Bu dakikada', saga: String(s.saga), sola: String(s.sola) }]} />
        ) : zarda ? <p className="text-slate-700">Sayaçtaki sayılar temsilîdir; yön ve sıra gerçeğe uygundur.</p> : (
          <>
            <IkiYonSayaci saga="İçeri" sola="Dışarı" satirlar={[...(!g3 || b.sayac === 'su' ? [{ ad: 'Su', saga: String(su[0]), sola: String(su[1]) }] : []), ...(!g3 || b.sayac === 'tuz' ? [{ ad: g3 ? 'Tuz' : aktif === 'g5' ? 'Sorbitol' : 'Şeker', saga: '0', sola: '0' }] : [])]} />
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-semibold"><Ad tur="su">su</Ad><Ad tur={cozunen(b).tur}>{aktif === 'g5' ? 'sorbitol' : madde}</Ad><Ad tur="ic">hücrenin maddeleri</Ad></ul>
            {aktif === 'g5' && <p className="mt-1">Görünen beher: {molarAdi(b.beher / 10)}</p>}
          </>
        )
      }
    />
  )
}
