import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim, SURE } from './benzetim'
import { SAYIM_DAKIKALARI } from './fizik'
import { ekle, olculduMu, type B4Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: B4Veri }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
  const v = veri as B4Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah
  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(aktif)), [aktif, yap])

  // Kendiliğinden yazılan kayıtlar: sayılan dakikalar, izlenen tanecik ve maddeler, tartımlar
  useEffect(() => {
    if (b.gorev !== aktif) return
    const yaz = (f: (e: B4Veri) => B4Veri) => veriYaz((e) => f(e as B4Veri))
    if (aktif === 'g1') {
      const d = b.sayilan
      if (d !== null && (SAYIM_DAKIKALARI as readonly number[]).includes(d)) yaz((e) => ekle(e, 'g1', d))
      if (b.isaretli && b.izleme >= SURE.izle && !v.izlendi) yaz((e) => ({ ...e, izlendi: true }))
    }
    if (aktif === 'g2' && b.gozlendi) yaz((e) => ekle(e, b.enerji ? 'acik' : 'kesik', b.madde!))
    if (aktif === 'g5') {
      const t = b.asama === 'son' ? 2 : ['tartildi', 'cozeltide', 'bitti'].includes(b.asama) ? 1 : 0
      if (t > (v.tarti ?? 0)) yaz((e) => ({ ...e, tarti: t }))
    }
  })
  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])
  return <Baglam.Provider value={{ ...tezgah, aktif, v }}>{children}</Baglam.Provider>
}
