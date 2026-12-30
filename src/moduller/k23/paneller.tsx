import { useState, type ReactNode } from 'react'
import { ArrowDownToLine, ArrowLeftRight, Cable, CircleCheck, FastForward, FlaskConical, Repeat, Waypoints } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { KartSiralama } from '@/bilesenler/KartSiralama'
import { Button } from '@/bilesenler/ui/button'
import type { Bildirim, SahneProps } from '@/sablon/tipler'
import { DENEMELER, DERISIMLER, KOPRULER, PILLER, type KopruId } from './baslangic'
import { gram, mA, molar, potansiyel, sayi, volt } from './bicim'
import { DURAKLAR, DURAK_SAAT, METAL, METALLER, anot, katot, pilDurumu, standartGerilim, tepkimeOlur, toplamTepkime, znCuGerilimi, type Metal } from './fizik'
import { ETIKET_YANLIS, GOREVLER, NOT, SIRALA_YANLIS } from './icerik'
import { useLab } from './lab'
import { ekle, g4Bulundu, pilId, type K23Veri } from './veri'

const Durum = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>
const Dugmeler = ({ children }: { children: ReactNode }) => <div className="mt-4 flex flex-wrap gap-2">{children}</div>
const Bilgi = ({ children }: { children: string }) => <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{children}</Kalin></p>

/** Uzun yazılı satırlarda telefon kartı: ad üstte, yazı altında */
const uzunKart = (adlar: string[]) =>
  function UzunKart({ hucreler }: { hucreler: ReactNode[] }) {
    return (
      <dl className="mt-1 space-y-1 text-[0.95rem]">
        {adlar.map((x, i) => <div key={x}><dt className="text-sm text-slate-700">{x}</dt><dd className="font-semibold">{hucreler[i]}</dd></div>)}
      </dl>
    )
  }
const KART1 = uzunKart(['Kapta görünen', 'Tepkime', 'Elektron veren'])
const KART3 = uzunKart(['Akım', 'Telden geçen', 'Köprüden geçen'])

/** Görev 1: dört levha, dört çözelti */
export function Panel1({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K23Veri
  const var_ = (id: string) => !!v.g1?.some((x) => x === id)
  const suda = b.dalma[b.deneme] !== undefined
  return (
    <>
      <Secim ad="Levha ve çözelti" deger={b.deneme} sec={(id) => yap((x) => x.denemeSec(id))} secenekler={DENEMELER.map((d) => ({ id: d.id, ad: `${METAL[d.levha].ad}, ${METAL[d.iyon].cozelti}`, alt: var_(d.id) ? '✓ denendi' : undefined }))} />
      <Dugmeler>
        <Button disabled={suda} onClick={() => yap((x) => x.daldir())}><ArrowDownToLine aria-hidden /> Levhayı daldır</Button>
      </Dugmeler>
      <Durum>{!suda ? '' : b.bitti(b.deneme) ? `${b.denemeBilgi.gorunen}.` : 'Bekle ve izle.'}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Görev 1 gözlemleri"
        basliklar={['Levha ve çözelti', 'Kapta görünen', 'Tepkime', 'Elektron veren']}
        satirlar={DENEMELER.map((d): Satir => {
          const ad = `${METAL[d.levha].ad}, ${METAL[d.iyon].cozelti}`
          const olur = tepkimeOlur(d.levha, d.iyon)
          return { id: ad, ad, hucreler: var_(d.id) ? [d.gorunen, olur ? toplamTepkime(d.levha, d.iyon) : 'Yok', olur ? METAL[d.levha].simge : 'Yok'] : [<Bos key="a" />, <Bos key="b" />, <Bos key="c" />] }
        })}
        KartIci={KART1}
      />
      {DENEMELER.every((d) => var_(d.id)) && <Bilgi>{NOT.istemli}</Bilgi>}
    </>
  )
}

const YERLER = [
  ['Çinko levha', 'Anot'],
  ['Bakır levha', 'Katot'],
  ['Çinko levha ile ZnSO₄ kabı', 'Yarı hücre'],
  ['Bakır levha ile CuSO₄ kabı', 'Yarı hücre'],
  ['KNO₃ dolu U boru', 'Tuz köprüsü'],
] as const
const ETIKETLER = ['Anot', 'Katot', 'Tuz köprüsü', 'Yarı hücre']
/** Etiketleri yerine koyma; sürüklemek gerekmez */
function Etiketleme({ tamam, bitti }: { tamam: boolean; bitti: () => void }) {
  const [secim, setSecim] = useState<Record<string, string>>({})
  const [hatali, setHatali] = useState<string[]>([])
  return (
    <fieldset className={`mt-4 rounded-lg border-2 px-4 pt-1 pb-4 ${tamam ? 'border-emerald-600 bg-emerald-50' : 'border-primary/40'}`} disabled={tamam}>
      <legend className="px-1.5 font-semibold">Etiketleri yerine koy</legend>
      <p className="text-sm text-slate-700">"Anot", "Katot", "Yarı hücre" (iki kez) ve "Tuz köprüsü" etiketlerini yerine koy.</p>
      <div className="mt-2 space-y-2">
        {YERLER.map(([yer, dogru]) => (
          <label key={yer} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[0.95rem] font-semibold">
            <span>{yer}{hatali.includes(yer) && <span className="ml-1 text-amber-800">(yeniden bak)</span>}</span>
            <select
              value={tamam ? dogru : (secim[yer] ?? '')}
              onChange={(e) => {
                setHatali((h) => h.filter((x) => x !== yer))
                setSecim((s) => ({ ...s, [yer]: e.target.value }))
              }}
              className={`h-11 w-40 rounded-lg border bg-white px-2 ${hatali.includes(yer) ? 'border-2 border-amber-500' : 'border-input'}`}
            >
              <option value="">Seç…</option>
              {ETIKETLER.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
        ))}
      </div>
      {!tamam && (
        <Button
          className="mt-3"
          disabled={YERLER.some(([y]) => !secim[y])}
          onClick={() => {
            const h = YERLER.filter(([y, d]) => secim[y] !== d).map(([y]) => y)
            setHatali(h)
            if (!h.length) bitti()
          }}
        >
          <CircleCheck aria-hidden /> Etiketleri denetle
        </Button>
      )}
      <div aria-live="polite">{hatali.length > 0 && <Uyari b={ETIKET_YANLIS} />}</div>
    </fieldset>
  )
}

const YAN = { sol: 'Sol kap', sag: 'Sağ kap' } as const
const CIFT: readonly Metal[] = ['zn', 'cu']
/** Görev 2: pili kurma, gerilimi okuma ve etiketleme */
export function Panel2({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K23Veri
  const metin = !b.sol.iyon || !b.sag.iyon ? 'Kaplara çözeltileri koy.' : !b.sol.metal || !b.sag.metal ? 'Levhaları koy.' : !b.tel ? 'Levhalar henüz bağlı değil.' : b.kapali ? (b.voltmetre < 0 ? 'Voltmetre eksi değer gösteriyor: uçları ters bağlı.' : `Pil gerilimi (voltaj): ${volt(b.voltmetre)}`) : b.kopru === 'yok' ? 'Voltmetre 0 gösteriyor.' : ''
  return (
    <>
      {(['sol', 'sag'] as const).map((yan) => {
        const oteki = b[yan === 'sol' ? 'sag' : 'sol']
        return (
          <div key={yan} className="mt-4 rounded-lg border px-3 pb-3" role="group" aria-label={YAN[yan]}>
            <p className="pt-2 font-semibold">{YAN[yan]}</p>
            <div className="-mt-3 flex flex-wrap gap-x-6">
              <Secim ad={`${YAN[yan]}, çözelti`} deger={b[yan].iyon} sec={(m) => yap((x) => x.cozeltiKoy(yan, m))} secenekler={CIFT.map((m) => ({ id: m, ad: METAL[m].cozelti, kapali: oteki.iyon === m }))} />
              <Secim ad={`${YAN[yan]}, levha`} deger={b[yan].metal} sec={(m) => yap((x) => x.levhaKoy(yan, m))} secenekler={CIFT.map((m) => ({ id: m, ad: METAL[m].ad, kapali: !b[yan].iyon || oteki.metal === m }))} />
            </div>
          </div>
        )
      })}
      <div aria-live="polite">{b.oturmadi && <p className="mt-2 font-semibold text-amber-900">{NOT.oturmaz}.</p>}</div>
      <Dugmeler>
        <Button disabled={b.tel || !b.sol.metal || !b.sag.metal} onClick={() => yap((x) => x.telBagla())}><Cable aria-hidden /> Telleri voltmetreye bağla</Button>
        <Button disabled={b.kopru !== 'yok' || !b.sol.iyon || !b.sag.iyon} onClick={() => yap((x) => x.kopruTak('kno3'))}><Waypoints aria-hidden /> Köprüyü tak</Button>
        {b.voltmetre < 0 && <Button onClick={() => yap((x) => x.uclariDegistir())}><Repeat aria-hidden /> Uçları değiştir</Button>}
      </Dugmeler>
      <Durum>{metin}</Durum>
      {v.okundu && <Etiketleme tamam={!!v.etiket} bitti={() => veriYaz((e) => ({ ...e, etiket: true }))} />}
      <Olcumler
        kart={false}
        sikisik
        baslik="Çinko-bakır pili"
        basliklar={['Parça', 'Çinko tarafı', 'Bakır tarafı']}
        satirlar={([['Olay', 'Yükseltgenme', 'İndirgenme', v.etiket], ['Elektrotun adı', 'Anot', 'Katot', v.etiket], ['Pilin ucu', 'Eksi (−)', 'Artı (+)', v.okundu], ['Pil gerilimi', volt(standartGerilim('zn', 'cu')), '', v.okundu]] as const).map(([ad, x, y, var_]): Satir => ({ id: ad, ad, hucreler: var_ ? [x, y] : [<Bos key="a" />, y === '' ? '' : <Bos key="b" />] }))}
      />
    </>
  )
}

const KOPRU_AD: Record<KopruId, string> = { kno3: 'KNO₃ çözeltisi', yok: 'Köprü yok', seker: 'Şekerli su' }
/** Görev 3: köprü çıkınca ve değişince */
export function Panel3({ veri, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K23Veri
  if (!secimler.g3) return null
  const satir: Record<KopruId, string[]> = {
    kno3: [mA(5), 'Elektron', 'K⁺ bakır kabına, NO₃⁻ çinko kabına; elektron 0'],
    yok: [mA(0), 'Yok', 'Yok'],
    seker: [mA(0), 'Yok', 'Yok'],
  }
  const oku = (k: KopruId) => !!v.g3?.includes(k)
  return (
    <>
      <p className="mt-4">{GOREVLER.g3.metin2}</p>
      <Dugmeler>
        <Button disabled={b.kopru === 'yok'} onClick={() => yap((x) => x.kopruTak('yok'))}><Waypoints aria-hidden /> Köprüyü çıkar</Button>
        <Button disabled={b.kopru === 'seker'} onClick={() => yap((x) => x.kopruTak('seker'))}><FlaskConical aria-hidden /> Şekerli su köprüsünü tak</Button>
        <Button disabled={b.kopru === 'kno3'} onClick={() => yap((x) => x.kopruTak('kno3'))}><FlaskConical aria-hidden /> KNO₃ köprüsünü tak</Button>
      </Dugmeler>
      <Durum>{b.sayildi ? (b.kopru === 'kno3' ? 'Akım var; sayaçlar artıyor.' : 'Akım yok; sayaçlar 0.') : 'Tanecikler sayılıyor.'}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Görev 3 ölçümleri"
        basliklar={['Köprü', 'Akım', 'Telden geçen', 'Köprüden geçen']}
        KartIci={KART3}
        satirlar={KOPRULER.map((k): Satir => ({ id: KOPRU_AD[k], ad: KOPRU_AD[k], hucreler: satir[k].map((x) => (oku(k) ? x : <Bos />)) }))}
      />
    </>
  )
}

const ANOT_YANLIS: Bildirim = { baslik: 'Voltmetreye yeniden bak.', metin: GOREVLER.g4.ipucu }
/** Görev 4: altı pil, anot, sıralama */
export function Panel4({ veri, veriYaz }: SahneProps) {
  const { b, yap, adi } = useLab()
  const v = veri as K23Veri
  const [yanlis, setYanlis] = useState('')
  const [s, g] = [b.sol.metal, b.sag.metal]
  const pil = s && g ? pilId(s, g) : null
  const ucu = s && g ? METAL[b.ters ? g : s].ad : ''
  return (
    <>
      <section className="mt-4 rounded-lg border bg-muted px-3 py-2" aria-label="Standart indirgenme potansiyelleri">
        <p className="font-semibold">Standart indirgenme potansiyelleri</p>
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[0.95rem] tabular-nums">
          {[...METALLER.slice(0, 2).map((m) => [`${METAL[m].iyon}/${METAL[m].simge}`, METAL[m].e0] as const), ['H⁺/H₂', 0] as const, ...METALLER.slice(2).map((m) => [`${METAL[m].iyon}/${METAL[m].simge}`, METAL[m].e0] as const)].map(([ad, e]) => <li key={ad}>{ad} <strong>{potansiyel(e)}</strong></li>)}
        </ul>
      </section>
      {(['sol', 'sag'] as const).map((yan) => (
        <Secim key={yan} ad={yan === 'sol' ? 'Sol yarı hücre' : 'Sağ yarı hücre'} deger={b[yan].metal} sec={(m) => { setYanlis(''); yap((x) => x.yariHucreSec(yan, m)) }} secenekler={METALLER.map((m) => ({ id: m, ad: METAL[m].ad, kapali: b[yan === 'sol' ? 'sag' : 'sol'].metal === m }))} />
      ))}
      <Dugmeler>
        <Button variant="outline" disabled={!pil} onClick={() => yap((x) => x.yerDegistir())}><ArrowLeftRight aria-hidden /> Kapların yerini değiştir</Button>
        {b.voltmetre < 0 && <Button onClick={() => yap((x) => x.uclariDegistir())}><Repeat aria-hidden /> Uçları değiştir</Button>}
      </Dugmeler>
      <Durum>{!pil ? 'İki farklı yarı hücre seç.' : b.voltmetre < 0 ? `Voltmetre: ${volt(b.voltmetre)}. Uçları ters bağlı.` : `Voltmetre: ${volt(b.voltmetre)}. "−" ucuna bağlı olan: ${ucu}`}</Durum>
      {pil && !adi && b.voltmetre > 0 && (
        <Secim
          ad="Bu pilde anot hangisi?"
          deger={null as Metal | null}
          sec={(m) => {
            const dogru = m === anot(s!, g!)
            setYanlis(dogru ? '' : pil)
            if (dogru) veriYaz((e) => ekle(e as K23Veri, 'g4', pil))
          }}
          secenekler={[s!, g!].map((m) => ({ id: m, ad: METAL[m].ad }))}
        />
      )}
      <div aria-live="polite">{yanlis && yanlis === pil && !adi && <Uyari b={ANOT_YANLIS} />}{pil && adi && <p className="mt-2 font-semibold text-emerald-900">Bu pil tabloda. Anot: {METAL[anot(s!, g!)].ad}</p>}</div>
      <Olcumler
        kart={false}
        baslik="Görev 4 ölçümleri"
        basliklar={['Pil', 'Anot', 'Katot', 'Gerilim']}
        satirlar={PILLER.map((p): Satir => {
          const [x, y] = p.split('-') as [Metal, Metal]
          const ad = `${METAL[x].ad} - ${METAL[y].ad.toLocaleLowerCase('tr')}`
          return { id: ad, ad, hucreler: g4Bulundu(v, p) ? [METAL[anot(x, y)].simge, METAL[katot(x, y)].simge, <strong key="v">{volt(standartGerilim(x, y))}</strong>] : [<Bos key="a" />, <Bos key="b" />, <Bos key="c" />] }
        })}
      />
      <details className="mt-3 rounded-lg border px-4 py-2">
        <summary className="min-h-9 cursor-pointer py-1 font-semibold text-primary">Standart hidrojen yarı hücresi</summary>
        <p className="mt-1 mb-2"><Kalin>{NOT.hidrojen}</Kalin></p>
      </details>
      {PILLER.every((p) => g4Bulundu(v, p)) && (
        <KartSiralama baslik="Elektron verme eğilimi: en büyükten en küçüğe" kartlar={METALLER.map((m) => `${METAL[m].ad} (${METAL[m].simge})`)} ilk={[2, 0, 3, 1]} yanlis={SIRALA_YANLIS} tamam={!!v.sira} bitti={() => veriYaz((e) => ({ ...e, sira: true }))} />
      )}
    </>
  )
}

const SURE = ['0 saat', '536 saat (yaklaşık 22 gün)', '965 saat (yaklaşık 40 gün)', '1072 saat (yaklaşık 45 gün)']
/** Görev 5: pilin ömrü */
export function Panel5({ veri }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K23Veri
  const son = b.durak === DURAKLAR.length - 1
  const calisiyor = b.saat < b.hedefSaat
  return (
    <>
      {!b.derisim && (
        <Dugmeler>
          <Button disabled={calisiyor || son} onClick={() => yap((x) => x.ilerlet())}><FastForward aria-hidden /> {b.durak === 0 && !calisiyor ? 'Dirence bağla ve zamanı hızlandır' : 'Zamanı ilerlet'}</Button>
          {son && !calisiyor && <Button variant="outline" onClick={() => yap((x) => x.derisimSec(null))}><Repeat aria-hidden /> Yeni pil</Button>}
        </Dugmeler>
      )}
      <Durum>{b.derisim ? `Yeni pil: gerilim ${volt(b.gerilim)}` : calisiyor ? 'Pil çalışıyor.' : son ? 'Pil bitti. Akım yok.' : b.durak === 0 ? 'Devre açık; akım yok.' : 'Durduruldu; gerilim okundu.'}</Durum>
      <Olcumler
        dar
        sikisik
        baslik="Görev 5 ölçümleri"
        basliklar={['Süre (5,0 mA)', 'Zn²⁺', 'Cu²⁺', 'Çinko levha', 'Bakır levha', 'Gerilim']}
        satirlar={DURAKLAR.map((d, i): Satir => {
          const p = pilDurumu(DURAK_SAAT[i])
          const l = i === 0 ? [molar(1), molar(1), 'Başlangıç kütlesi', 'Başlangıç kütlesi', volt(p.gerilim)] : [molar(p.zn), molar(p.cu), `${gram(p.znAzalan)} azaldı`, `${gram(p.cuArtan)} arttı`, i === 3 ? 'Hızla sıfıra iner' : volt(p.gerilim)]
          return { id: `${d} saat`, ad: SURE[i], hucreler: l.map((x) => (v.g5?.includes(d) ? x : <Bos />)) }
        })}
      />
      <details className="mt-3 rounded-lg border px-4 py-2" onToggle={(e) => { if (!(e.target as HTMLDetailsElement).open && b.derisim) yap((x) => x.derisimSec(null)) }}>
        <summary className="min-h-9 cursor-pointer py-1 font-semibold text-primary">Derişimi değiştir (isteğe bağlı)</summary>
        <p className="mt-1 text-sm text-slate-700">Her seçim yeni bir pil kurar. Bu bölümü kapatınca ömür deneyi baştan başlar; tablodaki ölçümler silinmez.</p>
        <Secim ad="Yeni pilin derişimleri" deger={b.derisim} sec={(d) => yap((x) => x.derisimSec(d))} secenekler={DERISIMLER.map((d) => ({ id: d.id, ad: `Zn²⁺ ${molar(d.zn)}, Cu²⁺ ${molar(d.cu)}`, kapali: calisiyor }))} />
        <Olcumler
          kart={false}
          baslik="Derişim ve gerilim"
          basliklar={['Zn²⁺', 'Cu²⁺', 'Gerilim']}
          satirlar={DERISIMLER.map((d): Satir => ({ id: `${sayi(d.zn, 3)}/${sayi(d.cu, 3)}`, ad: molar(d.zn), hucreler: [molar(d.cu), v.derisim?.includes(d.id) ? <strong>{volt(znCuGerilimi(d.zn, d.cu))}</strong> : <Bos />] }))}
        />
      </details>
    </>
  )
}
