import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { useTezgah, type Tezgah } from '@/kutuphane/tezgah'
import type { SahneProps } from '@/sablon/tipler'
import type { G1Madde, G2Madde, Sicaklik } from './baslangic'
import { Benzetim } from './benzetim'
import { cift, ekle, olculduMu, type K14Veri } from './veri'

const Baglam = createContext<(Tezgah<Benzetim> & { aktif: string; v: K14Veri; ciftOk: boolean }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, secimler, children }: PropsWithChildren<SahneProps>) {
  const v = veri as K14Veri
  const tezgah = useTezgah(() => new Benzetim())
  const { b, yap } = tezgah

  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(aktif)), [aktif, yap])

  // Ölçüm, dipteki katının (veya sudaki gazın) miktarı değişmez olunca yazılır
  const son = useRef('')
  useEffect(() => {
    const im = `${b.gorev}/${b.madde}/${b.sicaklik}/${b.atm}/${b.gazSicaklik}/${b.dengede}`
    const yerlesti = b.gorev === aktif && b.dengede && son.current === im
    son.current = im
    const yaz = (f: (e: K14Veri) => K14Veri) => veriYaz((e) => f(e as K14Veri))
    if (b.gorev !== aktif) return
    if (aktif === 'g1' && b.suzuldu) yaz((e) => ekle(e, 'g1', b.madde as G1Madde))
    if (aktif === 'g4') {
      if (b.sicaklik === 20 && b.tohum === null) yaz((e) => ekle(e, 'g4', 'soguk'))
      if (b.tohum !== null) yaz((e) => ekle(e, 'g4', 'kristal'))
      if (b.tepeGoruldu) yaz((e) => ekle(e, 'g4', 'tepe'))
      if (b.tohum !== null && b.dengede) yaz((e) => ekle(e, 'g4', 'son'))
    }
    if (!yerlesti) return
    if (aktif === 'g2' && secimler.g2) yaz((e) => ekle(e, 'g2', cift(b.madde as G2Madde, b.sicaklik)))
    if (aktif === 'g3') yaz((e) => ekle(e, 'g3', b.sicaklik as Sicaklik))
    if (aktif === 'g5' && !b.acik) yaz((e) => ekle(e, 'g5', cift(b.gazSicaklik, b.atm)))
  })
  // Yerleşen ölçüm ikinci çizimde yazılır
  const [, ciz] = useState(0)
  const anahtar = `${b.gorev}/${b.madde}/${b.dengede}/${b.sicaklik}/${b.gazSicaklik}/${b.atm}/${aktif}/${secimler.g2 ?? ''}`
  useEffect(() => {
    const t = setTimeout(() => ciz((n) => n + 1), 120)
    return () => clearTimeout(t)
  }, [anahtar])

  // Çift yönlü okun açıklaması bir kez görününce kalır
  const [ciftOk, setCiftOk] = useState(false)
  useEffect(() => {
    if (b.olay === 'doymus') setCiftOk(true)
  })

  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])

  return <Baglam.Provider value={{ ...tezgah, aktif, v, ciftOk }}>{children}</Baglam.Provider>
}
