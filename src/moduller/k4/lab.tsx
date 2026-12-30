import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim } from './benzetim'
import { G1_SIRA, G4_GAZ, ekle, olculduMu, type K4Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: K4Veri; sinif: number }) | null>(null)
export const useLab = () => useContext(Baglam)!

/** Görevler sınıfa göre değişir; laboratuvar hangi sınıfta açıldığını bilir */
export const laboratuvarYap = (sinif: number) =>
  function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
    const v = veri as K4Veri
    const tezgah = useTezgah(() => new Benzetim())
    const { b, yap } = tezgah

    // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
    useEffect(() => yap((x) => x.hazirla(aktif, sinif)), [aktif, yap])

    // Doğrulanan yapının atomları bağlanır; 9. sınıfın 4. görevinde iki yapı da bitince hücreye geçilir
    const lewis = v.lewis
    const hucreHazir = aktif === 'g4' && sinif === 9 && G4_GAZ.every((x) => lewis?.includes(x))
    useEffect(() => {
      if (b.gorev !== aktif) return
      if (aktif === 'g1' && !b.bagli && G1_SIRA.some((x) => x === b.molekul && lewis?.includes(x))) yap((x) => x.bagla())
      if (hucreHazir && b.duzen === 'model' && !b.mesgul) yap((x) => x.hucreyeGec())
    })
    useEffect(() => {
      if (aktif === 'g4' && sinif === 12 && b.gorev === 'g4' && b.orbitalBitti && !v.orb?.includes(b.molekul as 'c2h6')) veriYaz((e) => ekle(e as K4Veri, 'orb', b.molekul as 'c2h6'))
    })

    useEffect(() => {
      if (olculduMu(sinif, aktif, v)) gorevTamamla(aktif)
    }, [aktif, v, gorevTamamla])

    return <Baglam.Provider value={{ ...tezgah, aktif, v, sinif }}>{children}</Baglam.Provider>
  }
