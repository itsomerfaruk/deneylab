import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { GOREV_ORNEGI } from './baslangic'
import { Benzetim } from './benzetim'
import { denemeEkle, okumaEkle, okunan, olculduMu, type K21Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: K21Veri; tamamlananlar: string[] }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, secimler, tamamlananlar, children }: PropsWithChildren<SahneProps>) {
  const v = veri as K21Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah

  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(GOREV_ORNEGI[aktif])), [aktif, yap])

  // Her adımın sonunda, musluk kapalıyken gösterge okunur; renk kalıcı döndüyse deneme deftere yazılır
  useEffect(() => {
    b.bildir = ({ ornek, v: hacim, donum }) => {
      if (ornek === 'g1' || ornek === 'g2') veriYaz((e) => okumaEkle(e as K21Veri, ornek, hacim))
      if (donum && ornek !== 'g2') veriYaz((e) => denemeEkle(e as K21Veri, ornek, { v: hacim, tur: donum }))
    }
  }, [b, veriYaz])
  // Baz eklenmeden önceki ilk okuma. Görev 2'de önce hipotez seçilir.
  const ilk = aktif === b.ornekId && (aktif === 'g1' || (aktif === 'g2' && !!secimler.g2)) && !okunan(v, aktif).includes(0)
  useEffect(() => {
    if (ilk) veriYaz((e) => okumaEkle(e as K21Veri, aktif as 'g1' | 'g2', 0))
  }, [ilk, aktif, veriYaz, v])

  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])

  return <Baglam.Provider value={{ ...tezgah, aktif, v, tamamlananlar }}>{children}</Baglam.Provider>
}
