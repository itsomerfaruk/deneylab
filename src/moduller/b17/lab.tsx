import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim } from './benzetim'
import { DURAK_SAYISI, ekle, olculduMu, type B17Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: B17Veri }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
  const v = veri as B17Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah
  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(aktif)), [aktif, yap])

  // Kendiliğinden yazılan kayıtlar: izlenen yol, algılayıcı oturunca okunan değerler, geçen saatler, yerleşen durum
  useEffect(() => {
    if (b.gorev !== aktif) return
    const yaz = (f: (e: B17Veri) => B17Veri) => veriYaz((e) => f(e as B17Veri))
    if (aktif === 'g1') {
      if (b.yer === b.durak && b.durak > (v.izlendi ?? 0)) yaz((e) => ({ ...e, izlendi: Math.min(DURAK_SAYISI, b.durak) }))
      if (b.geri !== null && b.geri >= 1 && !v.kapak) yaz((e) => ({ ...e, kapak: true }))
    }
    if (aktif === 'g3' && b.secildi && b.oturdu) yaz((e) => (b.duvar ? ekle(ekle(e, 'g3', b.damar), 'duvar', b.damar) : ekle(e, 'g3', b.damar)))
    if (aktif === 'g4' && b.lenfKapali) for (const s of [4, 12, 24]) if (b.saat >= s) yaz((e) => ekle(e, 'saat', s))
    if (aktif === 'g5' && b.secildi && b.yerlesti) yaz((e) => (b.tutuldu ? (e.tutuldu ? e : { ...e, tutuldu: true }) : ekle(e, 'g5', b.durum)))
  })
  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])
  return <Baglam.Provider value={{ ...tezgah, aktif, v }}>{children}</Baglam.Provider>
}
