import { useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Check, Minus, Plus, Scale, Waves } from 'lucide-react'
import { Button } from '@/bilesenler/ui/button'
import { cn } from '@/kutuphane/cn'
import type { Bildirim, SahneProps } from '@/sablon/tipler'
import { EN_DERIN } from './benzetim'
import { CISIMLER, SIVILAR, boyu, yuzKuvvetleri, type CisimId, type SiviId } from './fizik'
import { GOREVLER, TASARIM, n2 } from './icerik'
import { enAz, useLab } from './lab'
import { DEGISKENLER, DORT, ILK_OLCUM, farklar, hesapla, type Degisken, type F5Veri, type Olcum } from './veri'

const sayi = (x: number) => String(x).replace('.', ',')

function Tablo({ baslik, basliklar, children }: { baslik: string; basliklar: ReactNode[]; children: ReactNode }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-lg border" tabIndex={0} role="region" aria-label={baslik}>
      <table className="w-full text-left text-sm tabular-nums sm:text-[0.95rem]">
        <caption className="sr-only">{baslik}</caption>
        <thead className="bg-muted text-xs sm:text-sm">
          <tr>
            {basliklar.map((b, i) => (
              <th key={i} scope="col" className="px-1.5 py-2 align-bottom font-semibold first:pl-2.5 sm:px-2.5">{b}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y [&_td]:px-1.5 [&_td]:py-2 [&_td]:whitespace-nowrap sm:[&_td]:px-2.5 [&_th]:py-2 [&_th]:pr-1 [&_th]:pl-2.5 [&_th]:font-semibold">{children}</tbody>
      </table>
    </div>
  )
}
const Bos = () => <span className="text-slate-500" aria-label="henüz ölçülmedi">?</span>

const SONUC = {
  yuzer: { ad: 'Yüzdü', Simge: ArrowUp, renk: 'text-blue-800' },
  batar: { ad: 'Battı', Simge: ArrowDown, renk: 'text-orange-900' },
  askida: { ad: 'Askıda', Simge: Minus, renk: 'text-emerald-800' },
} as const
const Sonuc = ({ s }: { s: keyof typeof SONUC }) => {
  const { ad, Simge, renk } = SONUC[s]
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold whitespace-nowrap', renk)}>
      <Simge className="size-4" aria-hidden /> {ad}
    </span>
  )
}

function Secim<T extends string>({ ad, secenekler, deger, sec }: { ad: string; secenekler: { id: T; ad: ReactNode; alt?: string }[]; deger: T | null; sec: (id: T) => void }) {
  return (
    <fieldset className="mt-3">
      <legend className="mb-1.5 font-semibold">{ad}</legend>
      <div className="flex flex-wrap gap-2">
        {secenekler.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === deger}
            onClick={() => sec(s.id)}
            className="min-h-11 cursor-pointer rounded-lg border border-input bg-white px-3.5 py-1.5 text-left font-semibold transition-colors hover:border-primary hover:bg-primary-soft aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
          >
            {s.ad}
            {s.alt && <span className="block text-sm font-normal">{s.alt}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Uyari({ b, iyi }: { b: Bildirim; iyi?: boolean }) {
  return (
    <p className={cn('mt-3 rounded-lg border-2 px-3.5 py-2.5', iyi ? 'border-emerald-600 bg-emerald-50 text-emerald-950' : 'border-amber-500 bg-amber-50 text-amber-950')}>
      <strong>{b.baslik}</strong> {b.metin}
    </p>
  )
}

/** Görev 1: tart, sonra suya bırak */
export function Panel1({ veri }: SahneProps) {
  const lab = useLab()
  const g = (veri as F5Veri).g1 ?? {}
  const c = DORT.find((x) => x === lab.b.cisim) ?? 'tahta'
  return (
    <>
      <Secim ad="Cisim" deger={c} sec={lab.sec} secenekler={DORT.map((id) => ({ id, ad: CISIMLER[id].ad }))} />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant={g[c]?.tarti ? 'outline' : 'default'} onClick={() => lab.tart(c)}>
          <Scale aria-hidden /> Teraziye koy
        </Button>
        <Button variant={g[c]?.tarti ? 'default' : 'outline'} disabled={!g[c]?.tarti} onClick={() => lab.suyaBirak(c)}>
          <Waves aria-hidden /> Suya bırak
        </Button>
      </div>
      <p className="mt-2 text-sm text-slate-700">Cisimleri sahnede sürükleyerek de taşıyabilirsin.</p>
      <Tablo baslik="Görev 1 ölçümleri" basliklar={['Cisim', 'Kütle', 'Suda', 'Su düzeyi']}>
        {DORT.map((id) => (
          <tr key={id}>
            <th scope="row">{CISIMLER[id].ad}</th>
            <td>{g[id]?.tarti ? `${CISIMLER[id].kutle} g` : <Bos />}</td>
            <td>{g[id]?.sonuc ? <Sonuc s={g[id]!.sonuc!} /> : <Bos />}</td>
            <td>{g[id]?.duzey ? `${sayi(g[id]!.duzey!)} mL` : <Bos />}</td>
          </tr>
        ))}
      </Tablo>
      <p className="mt-2 text-sm text-slate-700">Cisim yokken su düzeyi 700 mL.</p>
    </>
  )
}

/** Görev 2: kutuyu askıda bırak */
const DERIN = [
  { id: 'yukari', ad: 'Yukarıda', d: 6 },
  { id: 'orta', ad: 'Ortada', d: 8.4 },
  { id: 'derin', ad: 'Derinde', d: 11 },
] as const
export function Panel2({ veri }: SahneProps) {
  const lab = useLab()
  const { b } = lab
  const [yer, setYer] = useState<(typeof DERIN)[number]['id']>('orta')
  const l = (veri as F5Veri).g2 ?? []
  const kutleler = [...new Set(l.map((x) => x.kutle))].sort((p, q) => p - q)
  const askida = l.filter((x) => x.sonuc === 'askida')
  const kutle = b.cisim === 'saydam-kutu' ? b.kutle : 60
  return (
    <>
      <div className="mt-3">
        <label htmlFor="kutle" className="font-semibold">Kutunun kütlesi: {kutle} g</label>
        <div className="mt-1 flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Bir bilye çıkar" disabled={kutle <= 40} onClick={() => lab.kutle(kutle - 10)}><Minus aria-hidden /></Button>
          <input id="kutle" type="range" min={40} max={160} step={10} value={kutle} onChange={(e) => lab.kutle(+e.target.value)} className="h-11 min-w-0 grow cursor-pointer accent-primary" />
          <Button variant="outline" size="icon" aria-label="Bir bilye ekle" disabled={kutle >= 160} onClick={() => lab.kutle(kutle + 10)}><Plus aria-hidden /></Button>
        </div>
      </div>
      <Secim ad="Suyun neresine?" deger={yer} sec={setYer} secenekler={DERIN.map(({ id, ad }) => ({ id, ad }))} />
      <Button className="mt-3" onClick={() => lab.suyaBirak('saydam-kutu', DERIN.find((x) => x.id === yer)!.d)}>
        <Waves aria-hidden /> Suda bırak
      </Button>
      <p className="mt-2 text-sm text-slate-700">Kutuyu sahnede sürükleyip suyun istediğin yerinde de bırakabilirsin.</p>
      {kutleler.length > 0 && (
        <Tablo baslik="Görev 2 denemeleri" basliklar={['Kütle', 'Suda']}>
          {kutleler.map((k) => (
            <tr key={k}>
              <th scope="row">{k} g</th>
              <td><Sonuc s={l.find((x) => x.kutle === k)!.sonuc} /></td>
            </tr>
          ))}
        </Tablo>
      )}
      {askida.length > 0 && (
        <>
          <Uyari iyi b={{ baslik: 'Suyun neresine bırakırsan orada kalıyor.', metin: askida.length > 1 ? 'İki ayrı derinlikte denedin.' : 'Emin olmak için bir de başka derinlikte bırak.' }} />
          <Button variant="outline" className="mt-3" onClick={lab.suTart}><Scale aria-hidden /> Karşılaştır: 100 cm³ suyu tart</Button>
        </>
      )}
    </>
  )
}

function DerinlikCubugu({ enKucuk }: { enKucuk?: number }) {
  const { b, derinlik, kaydir, indir } = useLab()
  const alt = enKucuk ?? enAz(b)
  const d = Math.max(alt, derinlik)
  const h = boyu(b.bicim)
  const durum = d <= -h ? 'havada' : d < 0 ? (Math.abs(d + h / 2) < 0.01 ? 'yarısı sıvıda' : 'bir bölümü sıvıda') : `üst yüzü ${sayi(d)} cm derinde`
  const bitir = (e: { currentTarget: HTMLInputElement }) => indir(+e.currentTarget.value)
  return (
    <div className="mt-3">
      <label htmlFor="derinlik" className="font-semibold">Cismi indir: {durum}</label>
      <input id="derinlik" type="range" min={alt} max={EN_DERIN} step={0.5} value={d} onChange={(e) => kaydir(+e.target.value)} onPointerUp={bitir} onKeyUp={bitir} className="mt-1 h-11 w-full cursor-pointer accent-primary" aria-valuetext={durum} />
    </div>
  )
}

/** Görev 3: hipotezden sonra üç ölçüm */
export function Panel3({ veri, secimler }: SahneProps) {
  const lab = useLab()
  const g = (veri as F5Veri).g3 ?? {}
  if (!secimler.g3) return null
  const satir = [
    { k: 0, ad: 'Havada' },
    { k: 50, ad: 'Yarısı suda' },
    { k: 100, ad: 'Tamamı suda' },
  ] as const
  return (
    <>
      <p className="mt-4">{GOREVLER.g3.metin2}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => lab.indir(enAz(lab.b))}>Havaya kaldır</Button>
        <Button variant="outline" onClick={() => lab.indir(-2.5)}>Yarısını batır</Button>
        <Button variant="outline" onClick={() => lab.indir(1)}>Tamamını batır</Button>
      </div>
      <DerinlikCubugu />
      <Tablo baslik="Görev 3 ölçümleri" basliklar={['Konum', 'Dinamo\u00ADmetre', 'Azalma', 'Taşan su', 'Taşan suyun ağırlığı']}>
        {satir.map(({ k, ad }) => (
          <tr key={k}>
            <th scope="row">{ad}</th>
            {g[k] ? (
              <>
                <td>{n2(2.7 - k / 100)} N</td>
                <td>{k ? `${n2(k / 100)} N` : '0'}</td>
                <td>{k} g</td>
                <td>{k ? `${n2(k / 100)} N` : '0'}</td>
              </>
            ) : (
              <>
                <td><Bos /></td><td><Bos /></td><td><Bos /></td><td><Bos /></td>
              </>
            )}
          </tr>
        ))}
      </Tablo>
      <p className="mt-2 text-sm text-slate-700">100 g = 0,100 kg → 1,00 N</p>
    </>
  )
}

const DEGISKEN_ADI: Record<Degisken, string> = { hacim: 'hacim', madde: 'madde', sivi: 'sıvı' }
const buyuk = (s: string) => s[0].toLocaleUpperCase('tr') + s.slice(1)
const anahtar = (o: Olcum) => `${o.cisim}/${o.sivi}`
const olcumAdi = (o: Olcum) => `${CISIMLER[o.cisim].ad}, ${SIVILAR[o.sivi].ad.toLocaleLowerCase('tr')}`

/** Görev 4: öğrenci deneyi kendi tasarlar, sonra iki satırı karşılaştırır */
export function Panel4({ veri, veriYaz }: SahneProps) {
  const lab = useLab()
  const { b } = lab
  const v = veri as F5Veri
  const olcumler = v.g4 ?? [ILK_OLCUM]
  const kars = v.kars ?? {}
  const [secili, setSecili] = useState<string[]>([])
  const [madde, h] = b.cisim.split('-') as ['aluminyum' | 'demir', '50' | '100']
  const kur = (o: Partial<{ madde: string; h: string; sivi: SiviId }>) =>
    lab.deney({ cisim: `${o.madde ?? madde}-${o.h ?? h}` as CisimId, sivi: o.sivi ?? b.sivi })
  const olculdu = olcumler.some((o) => anahtar(o) === `${b.cisim}/${b.sivi}`)
  const cift = secili.map((k) => olcumler.find((o) => anahtar(o) === k)).filter((o): o is Olcum => !!o)
  const fark = cift.length === 2 ? farklar(cift[0], cift[1]) : null
  const isaretle = (o: Olcum) => {
    const k = anahtar(o)
    const yeni = secili.includes(k) ? secili.filter((x) => x !== k) : [...secili.slice(-1), k]
    setSecili(yeni)
    const [p, q] = yeni.map((x) => olcumler.find((y) => anahtar(y) === x))
    if (!p || !q) return
    const f = farklar(p, q)
    if (f.length === 1) veriYaz((e) => ({ ...e, kars: { ...(e as F5Veri).kars, [f[0]]: [p, q] } }))
  }
  return (
    <>
      <Secim ad="Hacim" deger={h} sec={(x) => kur({ h: x })} secenekler={[{ id: '50', ad: '50 cm³' }, { id: '100', ad: '100 cm³' }]} />
      <Secim ad="Madde" deger={madde} sec={(x) => kur({ madde: x })} secenekler={[{ id: 'aluminyum', ad: 'Alüminyum' }, { id: 'demir', ad: 'Demir' }]} />
      <Secim ad="Sıvı" deger={b.sivi} sec={(x) => kur({ sivi: x })} secenekler={(Object.keys(SIVILAR) as SiviId[]).map((id) => ({ id, ad: SIVILAR[id].ad, alt: `${n2(SIVILAR[id].yogunluk)} g/cm³` }))} />
      <p className="mt-2 text-sm text-slate-700">Tuzlu su doymuşa yakındır. Deniz suyu çok daha az tuzludur, yaklaşık 1,03 g/cm³.</p>
      <Button className="mt-3" onClick={() => lab.indir(1)}><ArrowDown aria-hidden /> Tamamen batır ve ölç</Button>
      {olculdu && b.derinlik < 0 && <p className="mt-2 text-sm text-slate-700">Bu deneyi zaten ölçtün; tabloda duruyor.</p>}

      <h5 className="mt-5 font-semibold">Ölçümlerin</h5>
      <p className="text-slate-700">Karşılaştırmak istediğin iki satırı işaretle.</p>
      <Tablo baslik="Görev 4 ölçümleri" basliklar={['Deney', 'Havada', 'Sıvıda', 'Kaldırma', 'Taşan sıvı']}>
        {olcumler.map((o) => {
          const x = hesapla(o)
          const k = anahtar(o)
          return (
            <tr key={k} className={cn(secili.includes(k) && 'bg-primary-soft')}>
              <th scope="row">
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
                  <input type="checkbox" checked={secili.includes(k)} onChange={() => isaretle(o)} className="size-5 shrink-0 accent-primary" />
                  <span>{olcumAdi(o)}</span>
                </label>
              </th>
              <td className="whitespace-nowrap">{n2(x.hava)} N</td>
              <td className="whitespace-nowrap">{n2(x.sivida)} N</td>
              <td className="font-semibold whitespace-nowrap">{n2(x.kaldirma)} N</td>
              <td className="whitespace-nowrap">{Math.round(x.tasan)} g</td>
            </tr>
          )
        })}
      </Tablo>
      <div aria-live="polite">
        {fark?.length === 1 && (
          <Uyari iyi b={{ baslik: `Adil karşılaştırma: yalnızca ${DEGISKEN_ADI[fark[0]]} farklı.`, metin: `Kaldırma kuvveti ${n2(hesapla(cift[0]).kaldirma)} N ve ${n2(hesapla(cift[1]).kaldirma)} N.` }} />
        )}
        {fark && fark.length > 1 && <Uyari b={TASARIM.cok(fark.map((f) => DEGISKEN_ADI[f]))} />}
      </div>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Sınanan değişkenler">
        {DEGISKENLER.map((d) => (
          <li key={d} className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold', kars[d] ? 'border-emerald-700 text-emerald-800' : 'border-dashed border-slate-400 text-slate-700')}>
            {kars[d] && <Check className="size-4" aria-hidden />}
            {buyuk(DEGISKEN_ADI[d])}: {kars[d] ? 'sınandı' : 'sınanmadı'}
          </li>
        ))}
      </ul>
    </>
  )
}

/** Görev 5: derinlik ve yüzlere etki eden kuvvetler */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const lab = useLab()
  const v = veri as F5Veri
  const g = v.g5 ?? {}
  const D = [1, 4, 8] as const
  const uc = D.every((d) => g[d])
  return (
    <>
      <p className="mt-3 mb-1.5 font-semibold" id="derine">Üst yüzü şu derinliğe indir</p>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="derine">
        {D.map((d) => (
          <Button key={d} variant="outline" className="px-4" aria-label={`${d} cm derine indir`} onClick={() => lab.indir(d)}>
            {g[d] && <Check aria-hidden className="text-emerald-700" />} {d} cm
          </Button>
        ))}
      </div>
      <DerinlikCubugu />
      <Tablo baslik="Görev 5 ölçümleri" basliklar={['Derinlik', 'Dinamo\u00ADmetre', 'Taşan su', ...(v.oklar ? ['Üst ↓', 'Alt ↑', 'Fark'] : [])]}>
        {D.map((d) => {
          const f = yuzKuvvetleri(d, 5, 20, 1)
          return (
            <tr key={d}>
              <th scope="row">{d} cm</th>
              <td>{g[d] ? '1,70 N' : <Bos />}</td>
              <td>{g[d] ? '100 g' : <Bos />}</td>
              {v.oklar && (
                <>
                  <td>{n2(f.ust)} N</td>
                  <td>{n2(f.alt)} N</td>
                  <td className="font-semibold">{n2(f.alt - f.ust)} N</td>
                </>
              )}
            </tr>
          )
        })}
      </Tablo>
      {!v.oklar ? (
        <Button className="mt-3" disabled={!uc} onClick={() => veriYaz((e) => ({ ...e, oklar: true }))}>Suyun kuvvetlerini göster</Button>
      ) : (
        <p className="mt-3 rounded-lg bg-primary-soft px-3.5 py-2.5 text-blue-950">
          Turuncu ok suyun üst yüzü aşağı, camgöbeği ok alt yüzü yukarı itmesidir. Cismi indirip kaldırarak okları izle. Bu bir modeldir; renkler ve boyutlar temsilîdir.
        </p>
      )}
      {!uc && <p className="mt-2 text-sm text-slate-700">Düğme, üç derinliği de ölçünce açılır.</p>}
    </>
  )
}
