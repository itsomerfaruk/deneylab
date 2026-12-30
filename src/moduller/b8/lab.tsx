import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim } from './benzetim'
import { G1_YILLAR, G3_YILLAR } from './fizik'
import { denemeAdi, ekle, olculduMu, type B8Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: B8Veri }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
  const v = veri as B8Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah
  // Görev açılınca orman başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(aktif)), [aktif, yap])

  // Yıllar geçtikçe tablodaki satırlar kendiliğinden yazılır
  useEffect(() => {
    if (b.gorev !== aktif) return
    const yaz = (f: (e: B8Veri) => B8Veri) => veriYaz((e) => f(e as B8Veri))
    const gecen = (l: readonly number[], eski: number[] | undefined) => l.filter((y) => y <= b.yil && !eski?.includes(y))
    if (aktif === 'g1' && b.yagis === 'az') {
      const l = gecen(G1_YILLAR, v.g1)
      if (l.length) yaz((e) => ekle(e, 'g1', ...l))
    }
    if (aktif === 'g3' && !b.kurt) {
      const l = gecen(G3_YILLAR, v.g3)
      if (l.length) yaz((e) => ekle(e, 'g3', ...l))
    }
    if (aktif === 'g4' && b.bas && b.yil >= 100 && !v.g4?.includes(denemeAdi(b.bas, b.yagis))) yaz((e) => ekle(e, 'g4', denemeAdi(b.bas!, b.yagis)))
    if (aktif === 'g5' && b.kayit !== null && !v.kayit?.includes(b.kayit)) yaz((e) => ekle(e, 'kayit', b.kayit!))
  })
  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])
  return <Baglam.Provider value={{ ...tezgah, aktif, v }}>{children}</Baglam.Provider>
}
