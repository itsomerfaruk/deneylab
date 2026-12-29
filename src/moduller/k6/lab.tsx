import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim } from './benzetim'
import { G2_SICAKLIK, ekle, olculduMu, type K6Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: K6Veri; tamamlananlar: string[] }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, tamamlananlar, children }: PropsWithChildren<SahneProps>) {
  const v = veri as K6Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah

  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(aktif)), [aktif, yap])

  // Termometre sabit kalınca kaynama sıcaklığı kendiliğinden yazılır; ısınırken geçilen değerler de tabloya girer
  useEffect(() => {
    const yaz = (f: (e: K6Veri) => K6Veri) => veriYaz((e) => f(e as K6Veri))
    if (aktif === 'g2' && b.guc) {
      for (const t of G2_SICAKLIK) if (b.sicaklik >= t - 0.05) yaz((e) => ekle(e, 'g2t', t))
      if (b.kayniyor) {
        yaz((e) => ekle(e, 'g2g', b.guc))
        if (b.tekGuc === b.guc) yaz((e) => ekle(e, 'g2s', b.guc))
      }
    }
    if (aktif === 'g3' && b.kayniyor) {
      yaz((e) => ekle(e, 'g3', b.yukseklik))
      if (b.demleme === 1) yaz((e) => ekle(e, 'cay', b.yukseklik))
    }
    if (aktif === 'g4' && b.kayniyor) yaz((e) => ekle(e, 'g4', b.duzen === 'duduklu' ? 'duduklu' : `v${b.vakumSu}`))
  })
  // Demlenmiş çaylar bardakta kalır
  useEffect(() => {
    if (aktif === 'g3' && b.duzen === 'caydanlik') for (const h of v.cay ?? []) if (!b.caylar.includes(h)) yap((x) => (x.caylar = [...x.caylar, h]))
  }, [aktif, b, v.cay, yap])

  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])

  return <Baglam.Provider value={{ ...tezgah, aktif, v, tamamlananlar }}>{children}</Baglam.Provider>
}
