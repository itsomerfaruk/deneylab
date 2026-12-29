import { createContext, useCallback, useContext, useEffect, useRef, type PropsWithChildren } from 'react'
import type { SahneProps } from '@/sablon/tipler'
import { BASLA } from './baslangic'
import { useTezgah, type Tezgah } from './tezgah'
import { G2_GERILIM, ekle, olculduMu, type F35Veri } from './veri'

const Baglam = createContext<(Tezgah & { aktif: string }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
  const v = veri as F35Veri
  const tezgah = useTezgah(BASLA[aktif])
  const { b, yap } = tezgah
  const son = useRef('')

  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(BASLA[aktif])), [aktif, yap])

  // Okuma kaydı: göstergeler yerleşince değer tabloya geçer. Durdurma gerilimini öğrenci kendisi kaydeder.
  const oku = useCallback(() => {
    const im = `${aktif}/${b.isik}/${b.parlaklik}/${b.gerilim}/${b.beklendi}`
    const yerlesti = son.current === im && b.hazir && !b.kosuyor
    son.current = im
    if (!yerlesti) return
    const yaz = (f: (e: F35Veri) => F35Veri) => veriYaz((e) => f(e as F35Veri))
    if (aktif === 'g1') {
      yaz((e) => ekle(e, 'g1', `${b.isik}/${b.parlaklik}`))
      if (b.beklendi && b.isik === 'kirmizi') yaz((e) => ekle(e, 'bekle', b.beklendi!))
    }
    if (aktif === 'g2' && G2_GERILIM.some((x) => x === b.gerilim)) yaz((e) => ekle(e, 'g2', `${b.gerilim}/${b.parlaklik}`))
  }, [aktif, b, veriYaz])
  useEffect(() => {
    const t = setInterval(oku, 100)
    return () => clearInterval(t)
  }, [oku])

  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])

  // Değerler her çizimde değişir; bağlam da birlikte yenilenir
  return <Baglam.Provider value={{ ...tezgah, aktif }}>{children}</Baglam.Provider>
}
