import { createContext, useContext, useEffect, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import { Benzetim } from './benzetim'
import { ekle, olculduMu, type B13Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: B13Veri }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
  const v = veri as B13Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah
  // Görev açılınca kol başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(aktif)), [aktif, yap])

  // Kendiliğinden yazılan kayıtlar: denenen sinyaller, denemeler, açılan düzeyler
  useEffect(() => {
    if (b.gorev !== aktif) return
    const yaz = (f: (e: B13Veri) => B13Veri) => veriYaz((e) => f(e as B13Veri))
    if (aktif === 'g1' && !b.ikisiBirden)
      for (const k of ['pazi', 'uc'] as const) if (b.sinyal[k] && !b.mesgul && !v.sinyal?.includes(k)) yaz((e) => ekle(e, 'sinyal', k))
    if (aktif === 'g2' && b.deneme !== null && !b.mesgul) {
      const d = b.deneme
      if (!v.g2?.includes(d)) yaz((e) => ekle(e, 'g2', d))
      if (b.itildi && !v.itme) yaz((e) => ({ ...e, itme: true }))
    }
    if (aktif === 'g3' && b.denendi && !b.mesgul && !v.parca?.includes(b.parca)) yaz((e) => ekle(e, 'parca', b.parca))
    if (aktif === 'g4' && b.iniyor && !b.mesgul && !v.indi) yaz((e) => ({ ...e, indi: true }))
    if (aktif === 'g5' && !v.duzey?.includes(b.duzey)) yaz((e) => ekle(e, 'duzey', b.duzey))
  })
  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])
  return <Baglam.Provider value={{ ...tezgah, aktif, v }}>{children}</Baglam.Provider>
}
