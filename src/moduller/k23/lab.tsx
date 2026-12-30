import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim } from './benzetim'
import { DENEMELER } from './baslangic'
import { DURAKLAR } from './fizik'
import { ekle, g4Bulundu, olculduMu, pilId, type K23Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: K23Veri; adi: boolean }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
  const v = veri as K23Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah

  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(aktif)), [aktif, yap])

  // Anot ile katodun adı ve elektronların yönü, öğrenci anodu bulana kadar yazılmaz
  const adi = aktif === 'g3' || aktif === 'g5' || (aktif === 'g2' && !!v.etiket) || (aktif === 'g4' && !!b.sol.metal && !!b.sag.metal && g4Bulundu(v, pilId(b.sol.metal, b.sag.metal)))
  b.adiGorunur = adi
  // Adlar değişince sahne yeniden çizilir
  useEffect(() => yap(() => {}), [adi, yap])

  useEffect(() => {
    if (b.gorev !== aktif) return
    const yaz = (f: (e: K23Veri) => K23Veri) => veriYaz((e) => f(e as K23Veri))
    if (aktif === 'g1') for (const { id } of DENEMELER) if (b.bitti(id) && !v.g1?.includes(id)) yaz((e) => ekle(e, 'g1', id))
    if (aktif === 'g2' && b.voltmetre > 1 && !v.okundu) yaz((e) => ({ ...e, okundu: true }))
    if (aktif === 'g3' && b.sayildi && !v.g3?.includes(b.kopru)) yaz((e) => ekle(e, 'g3', b.kopru))
    if (aktif === 'g5') {
      const d = DURAKLAR[b.durak]
      if (b.derisim) {
        const x = b.derisim
        if (!v.derisim?.includes(x)) yaz((e) => ekle(e, 'derisim', x))
      } else if (b.saat === b.hedefSaat && !v.g5?.includes(d)) yaz((e) => ekle(e, 'g5', d))
    }
  })
  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])

  return <Baglam.Provider value={{ ...tezgah, aktif, v, adi }}>{children}</Baglam.Provider>
}
