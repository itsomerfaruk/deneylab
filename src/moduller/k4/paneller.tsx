import { useState, type ReactNode } from 'react'
import { CircleCheck, Eye, EyeOff, Link2, RotateCw, Ruler, Save, Sigma, Zap } from 'lucide-react'
import { Bos, Kalin, Olcumler, Secim, Uyari, type Satir } from '@/bilesenler/deney'
import { KutulaAyirma } from '@/bilesenler/KutulaAyirma'
import { TanimKarti } from '@/bilesenler/TanimKarti'
import { Button } from '@/bilesenler/ui/button'
import type { SahneProps } from '@/sablon/tipler'
import type { HibritId } from './benzetim'
import { aciYaz, artis, debye, pf, sayi } from './bicim'
import { polarMi, siga, type GazId } from './fizik'
import { GOREVLER, GRUP_YANLIS, KUTU_YANLIS, NOT, OLCUT, VSEPR_YANLIS } from './icerik'
import { useLab } from './lab'
import type { LewisId } from './lewis'
import { LewisTezgahi } from './LewisTezgahi'
import { HIBRIT, MOLEKULLER, bagAcisi, bagYaz, baglayici, degerlikToplami, elektronGrubu, enYaz, merkezBaglari, merkezCifti, pi, sigma, vsepr, type MolekulId } from './molekuller'
import { G1_SIRA, G2_SIRA, G3_SIRA, G4_GAZ, G5_SIRA, HIBRIT_SIRA, ekle, type K4Veri } from './veri'

const Durum = ({ children }: { children: ReactNode }) => <p className="mt-2 min-h-6 font-semibold text-slate-800" aria-live="polite">{children}</p>
const Dugmeler = ({ children }: { children: ReactNode }) => <div className="mt-4 flex flex-wrap gap-2">{children}</div>
const f = (id: MolekulId) => MOLEKULLER[id].formul
const satir = (id: MolekulId, goster: boolean, h: ReactNode[]): Satir => ({ id: f(id), ad: f(id), hucreler: goster ? h : h.map(() => <Bos />) })

const LEWIS_BASLIK = ['Molekül', 'Değerlik elektronu', 'Bağlayıcı çift', 'Ortaklanmamış çift', 'Merkez atomda ortaklanmamış']
function LewisTablosu({ baslik, l, v }: { baslik: string; l: readonly LewisId[]; v: K4Veri }) {
  return (
    <Olcumler
      dar
      sikisik
      baslik={baslik}
      basliklar={LEWIS_BASLIK}
      satirlar={l.map((id) => {
        const m = MOLEKULLER[id]
        return satir(id, !!v.lewis?.includes(id), [degerlikToplami(m), baglayici(m), m.ciftler.length, m.merkez === null ? 'Merkez atom yok' : merkezCifti(m)])
      })}
    />
  )
}

/** Görev 1: dört Lewis yapısı */
export function Panel1({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K4Veri
  const id = b.molekul as LewisId
  const var_ = (x: LewisId) => !!v.lewis?.includes(x)
  return (
    <>
      <Secim ad="Kurulacak molekül" deger={id} sec={(x) => yap((n) => n.molekulSec(x, var_(x)))} secenekler={G1_SIRA.map((x) => ({ id: x, ad: f(x), alt: var_(x) ? '✓ kuruldu' : undefined }))} />
      <LewisTezgahi key={id} id={id} tamam={var_(id)} dogrulandi={() => veriYaz((e) => ekle(e as K4Veri, 'lewis', id))} />
      <LewisTablosu baslik="Görev 1 tablosu" l={G1_SIRA} v={v} />
    </>
  )
}

function ModelDugmeleri({ veriYaz, aci }: { veriYaz: SahneProps['veriYaz']; aci: 'aci' | 'aci5' }) {
  const { b, yap } = useLab()
  return (
    <Dugmeler>
      <Button disabled={b.aci} onClick={() => { yap((x) => (x.aci = true)); veriYaz((e) => ekle(e as K4Veri, aci, b.molekul)) }}><Ruler aria-hidden /> Açıölçerle ölç</Button>
      <Button variant="outline" aria-pressed={b.cift} onClick={() => { yap((x) => (x.cift = !x.cift)); if (aci === 'aci') veriYaz((e) => ekle(e as K4Veri, 'cift', b.molekul)) }}>
        {b.cift ? <EyeOff aria-hidden /> : <Eye aria-hidden />} Ortaklanmamış çiftleri {b.cift ? 'gizle' : 'göster'}
      </Button>
    </Dugmeler>
  )
}
/** Merkez atomda ortaklanmamış çift yoksa bunu da söyler; boş kalan modelin nedeni anlaşılsın */
const CiftDurumu = () => {
  const { b } = useLab()
  return <Durum>{b.cift ? (merkezCifti(MOLEKULLER[b.molekul]) ? `Merkez atomda ${merkezCifti(MOLEKULLER[b.molekul])} ortaklanmamış çift var.` : 'Merkez atomda ortaklanmamış çift yok.') : ''}</Durum>
}

/** Görev 2: şekil ve bağ açısı */
export function Panel2({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K4Veri
  if (!secimler.g2) return null
  const aci = (x: MolekulId) => !!v.aci?.includes(x)
  const cift = (x: MolekulId) => !!v.cift?.includes(x)
  return (
    <>
      <p className="mt-4">{GOREVLER.g2.metin2}</p>
      <Secim ad="Tezgâhtaki molekül" deger={b.molekul} sec={(x) => yap((n) => n.molekulSec(x))} secenekler={G2_SIRA.map((x) => ({ id: x as MolekulId, ad: f(x), alt: aci(x) && cift(x) ? '✓ incelendi' : aci(x) ? 'açı ölçüldü' : undefined }))} />
      <ModelDugmeleri veriYaz={veriYaz} aci="aci" />
      <CiftDurumu />
      <Olcumler
        dar
        sikisik
        baslik="Görev 2 ölçümleri"
        basliklar={['Molekül', 'Merkeze bağlı atom', 'Merkezde ortaklanmamış çift', 'Elektron grubu', 'Bağ açısı', 'Şekil']}
        satirlar={G2_SIRA.map((x): Satir => {
          const m = MOLEKULLER[x]
          return { id: m.formul, ad: m.formul, hucreler: [merkezBaglari(m).length, cift(x) ? merkezCifti(m) : <Bos />, cift(x) ? elektronGrubu(m) : <Bos />, aci(x) ? <strong>{aciYaz(bagAcisi(m))}</strong> : <Bos />, aci(x) ? m.sekil : <Bos />] }
        })}
      />
    </>
  )
}

const OLCUM_BASLIK = ['Gaz (120 °C, 1 atm)', 'Bağ', 'Elektronegatiflik farkı', 'Gösterge', 'Artış', 'Yöneldi mi?', 'Dipol momenti']
/** Hücre düğmeleri ve ölçüm tablosu: Görev 3 ile 9. sınıfın Görev 4'ü */
function Hucre({ gazlar, hazir, v, veriYaz, baslik }: { gazlar: readonly GazId[]; hazir: readonly GazId[]; v: K4Veri; veriYaz: SahneProps['veriYaz']; baslik: string }) {
  const { b, yap } = useLab()
  const olculdu = (x: GazId) => !!v.olcum?.includes(x)
  const ok = (x: GazId) => !!v.ok?.includes(x)
  const g = b.gaz
  return (
    <>
      <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950">{NOT.sigaolcer}</p>
      <Secim
        ad="Hücreye doldurulacak gaz"
        deger={b.sirada ?? g}
        sec={(x) => yap((n) => n.gazSec(x))}
        secenekler={gazlar.map((x) => ({ id: x, ad: f(x), alt: olculdu(x) && ok(x) ? '✓ tamam' : olculdu(x) ? 'okları topla' : undefined }))}
      />
      <Dugmeler>
        <Button disabled={!b.dolu} aria-pressed={b.alan} onClick={() => yap((x) => x.alanAc(!x.alan))}><Zap aria-hidden /> Elektrik alanını {b.alan ? 'kapat' : 'aç'}</Button>
        <Button disabled={!b.olculur || !g || olculdu(g)} onClick={() => veriYaz((e) => ekle(e as K4Veri, 'olcum', g!))}><Save aria-hidden /> Kaydet</Button>
        <Button variant="outline" disabled={!g || !olculdu(g) || b.oklar} onClick={() => { yap((x) => (x.oklar = true)); veriYaz((e) => ekle(e as K4Veri, 'ok', g!)) }}><Sigma aria-hidden /> Bağ oklarını topla</Button>
        <Button variant="outline" disabled={!b.dolu || !b.alan} onClick={() => yap((x) => x.kutupDegistir())}><RotateCw aria-hidden /> Levhaların kutuplarını değiştir</Button>
      </Dugmeler>
      <Durum>
        {b.sirada ? (b.gaz && b.gaz !== b.sirada ? 'Hücre boşaltılıyor.' : `${f(b.sirada)} dolduruluyor.`) : !g ? '' : !b.alan ? `${NOT.onceAlan}.` : !b.olculur ? '' : b.oklar ? '' : polarMi(g) ? `${f(g)} molekülleri alana göre yöneldi.` : `${f(g)} molekülleri yönelmedi.`}
      </Durum>
      <Olcumler
        dar
        baslik={baslik}
        basliklar={OLCUM_BASLIK}
        satirlar={[...hazir, ...gazlar].map((x) => {
          const m = MOLEKULLER[x]
          return satir(x, hazir.includes(x) || olculdu(x), [bagYaz(m), enYaz(m).map((y) => sayi(y, 2)).join(' ve '), <strong key="g">{pf(siga(x))}</strong>, artis(x), polarMi(x) ? 'Evet' : 'Hayır', debye(x)])
        })}
      />
    </>
  )
}

/** Görev 3: elektrik alanında dört gaz */
export function Panel3({ veri, veriYaz }: SahneProps) {
  const v = veri as K4Veri
  return (
    <>
      <Hucre gazlar={G3_SIRA} hazir={['n2']} v={v} veriYaz={veriYaz} baslik="Görev 3 ölçümleri" />
      {G3_SIRA.every((x) => v.olcum?.includes(x)) && <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950"><Kalin>{NOT.dipol}</Kalin></p>}
    </>
  )
}

const POLAR_SIRA: readonly GazId[] = ['n2', 'co2', 'ch4', 'nh3', 'h2o', 'ch3cl', 'hcl']
/** 9. sınıf Görev 4: iki yeni molekül, kutular ve ölçüt kartı */
export function Panel4Dokuz({ veri, veriYaz, secimler }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K4Veri
  if (!secimler.g4) return null
  const var_ = (x: LewisId) => !!v.lewis?.includes(x)
  const kurulu = G4_GAZ.every(var_)
  const olculdu = G4_GAZ.every((x) => v.olcum?.includes(x) && v.ok?.includes(x))
  const id = G4_GAZ.find((x) => x === b.molekul) ?? null
  return (
    <>
      <p className="mt-4">{GOREVLER.g4_9.metin2}</p>
      {b.duzen === 'model' && (
        <>
          <Secim ad="Kurulacak molekül" deger={id} sec={(x) => yap((n) => n.molekulSec(x, var_(x)))} secenekler={G4_GAZ.map((x) => ({ id: x, ad: f(x), alt: var_(x) ? '✓ kuruldu' : undefined }))} />
          {id && <LewisTezgahi key={id} id={id} tamam={var_(id)} dogrulandi={() => { yap((x) => x.bagla()); veriYaz((e) => ekle(e as K4Veri, 'lewis', id)) }} />}
        </>
      )}
      <LewisTablosu baslik="Görev 4, Lewis yapıları" l={G4_GAZ} v={v} />
      {kurulu && b.duzen === 'hucre' && <Hucre gazlar={G4_GAZ} hazir={['n2', ...G3_SIRA]} v={v} veriYaz={veriYaz} baslik="Görev 4 ölçümleri" />}
      {olculdu && (
        <KutulaAyirma
          baslik="Yedi molekülü ayır"
          kartlar={POLAR_SIRA.map((x) => ({ id: x, ad: f(x), kutu: polarMi(x) ? 'Polar' : 'Apolar' }))}
          kutular={['Polar', 'Apolar']}
          yanlis={KUTU_YANLIS}
          geriDoner
          tamam={!!v.kutu}
          bitti={() => veriYaz((e) => ({ ...e, kutu: true }))}
        />
      )}
      {v.kutu && <TanimKarti baslik="Ölçüt kartı" metin={OLCUT.metin} ekSecenekler={OLCUT.ek} yanlis={OLCUT.yanlis} dugme="Ölçütü denetle" tamam={!!v.olcut} bitti={() => veriYaz((e) => ({ ...e, olcut: true }))} />}
    </>
  )
}

const BAG_ADI = ['', 'Tek', 'Çift', 'Üçlü']
/** 12. sınıf Görev 4: hibrit orbitaller, σ ve π bağları */
export function Panel4Oniki({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K4Veri
  const [yanlis, setYanlis] = useState(false)
  const id = b.molekul as HibritId
  const uc = v.uc?.includes(id)
  const bitti = (x: HibritId) => !!v.orb?.includes(x) && (x === 'c2h2' || !!v.uc?.includes(x))
  return (
    <>
      <Secim ad="Tezgâhtaki molekül" deger={id} sec={(x) => { setYanlis(false); yap((n) => n.hibritMolekulu(x)) }} secenekler={HIBRIT_SIRA.map((x) => ({ id: x, ad: f(x), alt: bitti(x) ? '✓ tamam' : v.orb?.includes(x) ? 'bir ucu çevir' : `${BAG_ADI[MOLEKULLER[x].baglar[0][2]].toLocaleLowerCase('tr')} bağ` }))} />
      <Secim
        ad="Bir karbonda kaç hibrit orbital olmalı?"
        deger={b.hibrit}
        sec={(n) => yap((x) => setYanlis(!x.hibritlestir(n)))}
        secenekler={[2, 3, 4].map((n) => ({ id: n, ad: String(n), kapali: b.hibrit !== null && b.hibrit !== n }))}
      />
      <div aria-live="polite">{yanlis && <Uyari b={GRUP_YANLIS} />}</div>
      <Dugmeler>
        <Button disabled={!b.hibrit || b.sigmaAcik} onClick={() => yap((x) => x.ortustur('sigma'))}><Link2 aria-hidden /> Hibritleri uç uca örtüştür</Button>
        <Button disabled={b.sigma < 1 || !b.kalanP || b.piAcik} onClick={() => yap((x) => x.ortustur('pi'))}><Link2 aria-hidden /> p orbitallerini yan yana örtüştür</Button>
        <Button variant="outline" disabled={!b.orbitalBitti || b.cevirme !== b.cevirHedef} onClick={() => { yap((x) => x.ucuCevir()); veriYaz((e) => ekle(e as K4Veri, 'uc', id)) }}><RotateCw aria-hidden /> Bir ucu çevir</Button>
      </Dugmeler>
      <Durum>
        {!b.hibrit ? '' : b.sigma < 1 ? (b.sigmaAcik ? '' : `Her karbonda ${b.hibrit} tane ${b.hibritAdi} orbitali oluştu.`) : !b.orbitalBitti ? (b.piAcik ? '' : `σ bağları kuruldu. Her karbonda ${b.kalanP} p orbitali kaldı.`) : b.direndi ? `Uç dönmedi: ${NOT.piKal}.` : uc && !b.kalanP ? 'Uç kolayca döndü.' : b.kalanP ? 'σ ve π bağları kuruldu.' : 'σ bağları kuruldu; hibritleşmeyen p orbitali yok.'}
      </Durum>
      <Olcumler
        dar
        baslik="Görev 4 tablosu"
        basliklar={['Molekül', 'C ile C arası', 'Elektron grubu', 'Hibrit', 'Kalan p', 'σ bağı', 'π bağı', 'Açı (yaklaşık)']}
        satirlar={HIBRIT_SIRA.map((x) => {
          const m = MOLEKULLER[x]
          const n = elektronGrubu(m)
          return satir(x, !!v.orb?.includes(x), [BAG_ADI[m.baglar[0][2]], n, HIBRIT[n], 4 - n, sigma(m), pi(m), aciYaz(bagAcisi(m))])
        })}
      />
    </>
  )
}

const ALANLAR = [
  ['grup', 'Elektron grubu', ['2', '3', '4']],
  ['hibrit', 'Hibritleşme', ['sp', 'sp²', 'sp³']],
  ['vsepr', 'VSEPR gösterimi', ['AX₂', 'AX₃', 'AX₄', 'AX₃E', 'AX₂E₂']],
  ['sekil', 'Şekil', ['Doğrusal', 'Düzlem üçgen', 'Düzgün dörtyüzlü', 'Üçgen piramit', 'Açısal (kırık doğru)']],
] as const
type Alan = (typeof ALANLAR)[number][0]
const dogrusu = (x: MolekulId): Record<Alan, string> => {
  const m = MOLEKULLER[x]
  return { grup: String(elektronGrubu(m)), hibrit: HIBRIT[elektronGrubu(m)], vsepr: vsepr(m), sekil: m.sekil! }
}
function Siniflama({ id, tamam, bitti }: { id: MolekulId; tamam: boolean; bitti: () => void }) {
  const [secim, setSecim] = useState<Partial<Record<Alan, string>>>({})
  const [hatali, setHatali] = useState<Alan[]>([])
  const d = dogrusu(id)
  return (
    <fieldset className={`mt-4 rounded-lg border-2 px-4 pt-1 pb-4 ${tamam ? 'border-emerald-600 bg-emerald-50' : 'border-primary/40'}`} disabled={tamam}>
      <legend className="px-1.5 font-semibold">{f(id)} molekülünü sınıfla</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {ALANLAR.map(([a, ad, l]) => (
          <label key={a} className="block text-sm font-semibold">
            {ad}{hatali.includes(a) && <span className="ml-1 text-amber-800">(yeniden bak)</span>}
            <select
              value={tamam ? d[a] : (secim[a] ?? '')}
              onChange={(e) => {
                setHatali((h) => h.filter((y) => y !== a))
                setSecim((s) => ({ ...s, [a]: e.target.value }))
              }}
              className={`mt-1 h-11 w-full rounded-lg border bg-white px-2 text-base font-semibold ${hatali.includes(a) ? 'border-2 border-amber-500' : 'border-input'}`}
            >
              <option value="">Seç…</option>
              {l.map((y) => <option key={y}>{y}</option>)}
            </select>
          </label>
        ))}
      </div>
      {!tamam && (
        <Button
          className="mt-3"
          disabled={ALANLAR.some(([a]) => !secim[a])}
          onClick={() => {
            const h = ALANLAR.map(([a]) => a).filter((a) => secim[a] !== d[a])
            setHatali(h)
            if (!h.length) bitti()
          }}
        >
          <CircleCheck aria-hidden /> Sınıflamayı denetle
        </Button>
      )}
      <div aria-live="polite">{hatali.length > 0 && <Uyari b={VSEPR_YANLIS} />}</div>
    </fieldset>
  )
}
/** 12. sınıf Görev 5: hibritleşme, VSEPR ve şekil */
export function Panel5({ veri, veriYaz }: SahneProps) {
  const { b, yap } = useLab()
  const v = veri as K4Veri
  const id = b.molekul
  const tamam = (x: MolekulId) => !!v.vsepr?.includes(x)
  const aci = (x: MolekulId) => !!v.aci5?.includes(x)
  return (
    <>
      <Secim ad="Tezgâhtaki molekül" deger={id} sec={(x) => yap((n) => n.molekulSec(x))} secenekler={G5_SIRA.map((x) => ({ id: x as MolekulId, ad: f(x), alt: tamam(x) && aci(x) ? '✓ tamam' : tamam(x) ? 'açıyı ölç' : aci(x) ? 'sınıfla' : undefined }))} />
      {(id === 'beh2' || id === 'bh3') && <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-blue-950">{NOT.oktetDisi}</p>}
      <ModelDugmeleri veriYaz={veriYaz} aci="aci5" />
      <CiftDurumu />
      <Siniflama key={id} id={id} tamam={tamam(id)} bitti={() => veriYaz((e) => ekle(e as K4Veri, 'vsepr', id))} />
      <Olcumler
        dar
        baslik="Görev 5 tablosu"
        basliklar={['Molekül', 'Bağlı atom', 'Ortaklanmamış çift', 'Elektron grubu', 'Hibrit', 'VSEPR', 'Şekil', 'Bağ açısı']}
        satirlar={G5_SIRA.map((x): Satir => {
          const m = MOLEKULLER[x]
          const d = dogrusu(x)
          return { id: m.formul, ad: m.formul, hucreler: [...[merkezBaglari(m).length, merkezCifti(m), d.grup, d.hibrit, d.vsepr, d.sekil].map((y) => (tamam(x) ? y : <Bos />)), aci(x) ? <strong>{aciYaz(bagAcisi(m))}</strong> : <Bos />] }
        })}
      />
    </>
  )
}
