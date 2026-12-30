import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim } from './benzetim'
import { DIRENCLI_BAKTERI, GUNDE_NESIL, GUNLER, NESILLER } from './fizik'
import { YENIDEN_NESIL, ekle, olculduMu, type B26Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: B26Veri }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
  const v = veri as B26Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah
  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(aktif)), [aktif, yap])

  // Kendiliğinden yazılan kayıtlar
  useEffect(() => {
    if (b.gorev !== aktif) return
    const yaz = (f: (e: B26Veri) => B26Veri) => veriYaz((e) => f(e as B26Veri))
    if (aktif === 'g1') {
      if (b.verildi && !b.mesgul && !v.verildi) yaz((e) => ({ ...e, verildi: true }))
      if (b.secili && !b.verildi && !v.once?.includes(b.secili)) yaz((e) => ekle(e, 'once', b.secili!))
      if (b.verildi && b.secili === DIRENCLI_BAKTERI && !v.sonra) yaz((e) => ({ ...e, sonra: true }))
    }
    if (aktif === 'g2') {
      if (b.kopya > (v.kopya ?? 0)) yaz((e) => ({ ...e, kopya: b.kopya }))
      if (b.koloni && !v.koloni?.includes(b.koloni)) yaz((e) => ekle(e, 'koloni', b.koloni!))
    }
    if (aktif === 'g3' && b.antibiyotik) {
      const l = NESILLER.filter((n) => n <= b.nesil && !v.g3?.includes(n))
      if (l.length) yaz((e) => ekle(e, 'g3', ...l))
    }
    if (aktif === 'g4') {
      if (b.asama === 'bekle' && b.nesil >= 20 && !v.bekledi) yaz((e) => ({ ...e, bekledi: true }))
      if (b.asama === 'yeniden' && b.nesil >= YENIDEN_NESIL && !v.yeniden) yaz((e) => ({ ...e, yeniden: true }))
    }
    if (aktif === 'g5' && b.antibiyotik) {
      const l = GUNLER.filter((g) => g * GUNDE_NESIL <= b.nesil && !v.g5?.includes(g))
      if (l.length) yaz((e) => ekle(e, 'g5', ...l))
    }
  })
  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])
  return <Baglam.Provider value={{ ...tezgah, aktif, v }}>{children}</Baglam.Provider>
}
