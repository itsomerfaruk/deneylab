import { createContext, useCallback, useContext, useEffect, useRef, type PropsWithChildren } from 'react'
import type { SahneProps } from '@/sablon/tipler'
import { baslangic } from './baslangic'
import { useTezgah, type Tezgah } from './tezgah'
import { ekle, olculduMu, type F16Veri } from './veri'

const Baglam = createContext<(Tezgah & { aktif: string }) | null>(null)
export const useLab = () => useContext(Baglam)!

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, children }: PropsWithChildren<SahneProps>) {
  const v = veri as F16Veri
  const son = useRef(v)
  son.current = v
  const tezgah = useTezgah((b) => b.hazirla(baslangic(aktif, v)))
  const { b, yap } = tezgah

  // Görev açılınca düzenek başlangıç durumuna döner; tamamlanan ölçümler silinmez
  useEffect(() => yap((x) => x.hazirla(baslangic(aktif, son.current))), [aktif, yap])

  // Ölçüm, hareket yerleşince veya sayaç durunca kendiliğinden tabloya geçer
  const oku = useCallback(() => {
    if (b.duzen !== 'tabla') return
    const yaz = (f: (e: F16Veri) => F16Veri) => veriYaz((e) => f(e as F16Veri))
    if (b.sayac?.bitti) yaz((e) => ekle(e, 'sayilan', b.sayac!.model))
    if (!b.yerlesti) return
    if (aktif === 'g2') yaz((e) => ekle(e, 'g2', b.frekans))
    if (aktif === 'g3') yaz((e) => ekle(e, 'g3', `${b.modeller[0]}/${b.frekans}`))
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
