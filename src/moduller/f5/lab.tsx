import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren, type RefObject } from 'react'
import type { Bildirim, SahneProps } from '@/sablon/tipler'
import { Benzetim, HAVADA } from './benzetim'
import { batanHacim, boyu, hacim, type CisimId, type SiviId } from './fizik'
import { DISARIDA, TASARIM } from './icerik'
import { DORT, ILK_OLCUM, olculduMu, type Dort, type F5Veri, type Olcum } from './veri'

interface Lab {
  b: Benzetim
  /** Asılı cismin istenen derinliği (üst yüz, cm). Havadaysa en küçük değerdir. */
  derinlik: number
  mesaj: Bildirim | null
  soyle: (m: Bildirim | null) => void
  /** Değiştir ve sahneyi uyandır */
  yap: (is: (b: Benzetim) => void) => void
  uyandir: RefObject<() => void>
  /** 3B çizim yoksa hareketi laboratuvar kendisi ilerletir; tablolar yine çalışır */
  cizimYok: RefObject<boolean>
  kaydir: (d: number) => void
  indir: (d: number) => void
  sec: (id: CisimId) => void
  tart: (id: CisimId) => void
  suyaBirak: (id: CisimId, altDerinlik?: number) => void
  suTart: () => void
  kutle: (g: number) => void
  deney: (o: Olcum) => void
}

const Baglam = createContext<Lab | null>(null)
export const useLab = () => useContext(Baglam)!

const bildir = (baslik: string, metin = ''): Bildirim => ({ baslik, metin })
const YENI = bildir('Yeni deneme: terazi sıfırlandı', 'Kap taşma borusuna kadar dolduruldu.')
/** Asılı cisim havadayken çubuğun gösterdiği değer */
export const enAz = (b: Benzetim) => -boyu(b.bicim) - 0.5

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, secimler, children }: PropsWithChildren<SahneProps>) {
  const v = veri as F5Veri
  const [b] = useState(() => new Benzetim('birak', 'tahta'))
  const [, ciz] = useState(0)
  const [mesaj, soyle] = useState<Bildirim | null>(null)
  const [derinlik, setDerinlik] = useState(-99)
  const uyandir = useRef(() => {})
  const cizimYok = useRef(false)
  /** Cisim çıkarılıp kap yeniden dolduktan sonra gidilecek derinlik */
  const bekleyen = useRef<number | null>(null)
  const son = useRef({ aktif, v, hipotez: false })
  son.current = { aktif, v, hipotez: !!secimler.g3 }

  const yap = useCallback((is: (b: Benzetim) => void) => {
    is(b)
    ciz((n) => n + 1)
    uyandir.current()
  }, [b])

  // Görev değişince düzenek kurulur
  useEffect(() => {
    bekleyen.current = null
    yap((x) => {
      if (aktif === 'g1') x.yeniDeneme({ duzenek: 'birak', cisim: 'tahta', sivi: 'su' })
      else if (aktif === 'g2') x.yeniDeneme({ duzenek: 'birak', cisim: 'saydam-kutu', sivi: 'su', kutle: 60 })
      else x.yeniDeneme({ duzenek: 'olc', cisim: 'aluminyum-100', sivi: 'su' })
      setDerinlik(enAz(x))
    })
    soyle(aktif === 'g3' ? bildir('Kap taşma borusuna kadar dolduruldu', 'Dinamometre takıldı, terazi sıfırlandı.') : null)
  }, [aktif, yap])

  // Kısa bilgi notları kendiliğinden kalkar
  useEffect(() => {
    if (!mesaj) return
    const t = setTimeout(() => soyle(null), 6500)
    return () => clearTimeout(t)
  }, [mesaj])

  const kaydir = useCallback((d: number) => {
    setDerinlik(d)
    bekleyen.current = null
    yap((x) => x.derinligeIndir(d <= enAz(x) ? -99 : d))
  }, [yap])

  /** Son derinliğe geçiş. Daha önce daha çok sıvı taşmışsa ölçüm bozulur: cisim çıkarılır, kap yeniden dolar. */
  const indir = useCallback((d: number) => {
    const h = boyu(b.bicim)
    const batacak = batanHacim(b.bicim, d + h)
    if (batacak < b.toplananMl + b.havadaMl - 0.6) {
      setDerinlik(d)
      yap((x) => x.derinligeIndir(-99))
      bekleyen.current = batacak > 0 ? d : null
    } else kaydir(d)
  }, [b, kaydir, yap])

  // Ölçüm kaydı: düzenek durunca değerler tabloya geçer
  const kaydet = useCallback(() => {
    const { aktif: g, v: eski } = son.current
    if (b.hareketli) return
    if (b.duzenek === 'olc' && b.yer === 'asili' && b.hedef === HAVADA && b.toplananMl > 0) {
      yap((x) => x.yeniDeneme({}))
      soyle(YENI)
      if (bekleyen.current !== null) kaydir(bekleyen.current)
      return
    }
    const yaz = (f: (e: F5Veri) => F5Veri) => veriYaz((e) => f(e as F5Veri))
    const V = hacim(b.bicim)
    if (b.yer === 'serbest') {
      const s = b.batan < V - 0.01 ? 'yuzer' : b.y <= 0 ? 'batar' : 'askida'
      if (g === 'g1' && DORT.includes(b.cisim as Dort) && s !== 'askida') {
        const id = b.cisim as Dort
        const duzey = Math.round(b.duzeyMl * 10) / 10
        if (!eski.g1?.[id]?.sonuc) yaz((e) => ({ ...e, g1: { ...e.g1, [id]: { ...e.g1?.[id], sonuc: s, duzey } } }))
      }
      if (g === 'g2' && b.cisim === 'saydam-kutu') {
        const yer = s === 'askida' ? Math.round(b.derinlik * 10) / 10 : undefined
        const varMi = eski.g2?.some((x) => x.kutle === b.kutle && (x.yer === yer || Math.abs((x.yer ?? 0) - (yer ?? 0)) < 1))
        if (!varMi) yaz((e) => ({ ...e, g2: [...(e.g2 ?? []), { kutle: b.kutle, sonuc: s, yer }] }))
      }
    }
    if (b.yer === 'asili') {
      const tutarli = Math.abs(b.toplananMl - b.batan) < 0.6
      if (g === 'g3' && tutarli && son.current.hipotez) {
        const k = ([0, 50, 100] as const).find((x) => Math.abs(b.batan - x) < 0.6)
        if (k !== undefined && !eski.g3?.[k]) yaz((e) => ({ ...e, g3: { ...e.g3, [k]: true } }))
      }
      if (g === 'g4' && tutarli) {
        const o: Olcum = { cisim: b.cisim, sivi: b.sivi }
        const varMi = (eski.g4 ?? [ILK_OLCUM]).some((x) => x.cisim === o.cisim && x.sivi === o.sivi)
        if (b.batan > V - 0.01 && !varMi) yaz((e) => ({ ...e, g4: [...(e.g4 ?? [ILK_OLCUM]), o] }))
      }
      if (g === 'g5') {
        const k = ([1, 4, 8] as const).find((x) => Math.abs(b.derinlik - x) < 0.06)
        if (k && !eski.g5?.[k]) yaz((e) => ({ ...e, g5: { ...e.g5, [k]: true } }))
      }
    }
  }, [b, kaydir, veriYaz, yap])

  useEffect(() => {
    let eskiHareket = false
    const t = setInterval(() => {
      if (cizimYok.current && b.hareketli) for (let i = 0; i < 6; i++) b.ilerle(1 / 60)
      const h = b.hareketli
      if (h || eskiHareket) ciz((n) => n + 1)
      eskiHareket = h
      if (!h) kaydet()
    }, 100)
    return () => clearInterval(t)
  }, [b, kaydet])

  // Kuvvet okları veriye bağlıdır; sayfa yenilense de açık kalır
  useEffect(() => {
    yap((x) => (x.oklar = aktif === 'g5' && !!v.oklar))
  }, [aktif, v.oklar, yap])

  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])

  const lab = useMemo<Lab>(() => {
    const sec = (id: CisimId) => {
      if (b.cisim !== id) yap((x) => { x.yeniDeneme({ cisim: id }) })
    }
    return {
      b, derinlik, mesaj, soyle, yap, uyandir, cizimYok, kaydir, sec,
      indir: (d) => {
        const h = boyu(b.bicim)
        if (son.current.aktif === 'g4' && d > -h && d < 0) soyle(TASARIM.batmadi)
        if (son.current.aktif === 'g5' && d > -h && d < 0) soyle(DISARIDA)
        indir(d)
      },
      tart: (id) => {
        sec(id)
        yap((x) => x.tart())
        if (son.current.aktif === 'g1' && DORT.includes(id as Dort)) veriYaz((e) => ({ ...e, g1: { ...(e as F5Veri).g1, [id]: { ...(e as F5Veri).g1?.[id as Dort], tarti: true } } }))
      },
      suyaBirak: (id, d = 0) => {
        if (son.current.aktif === 'g1' && !son.current.v.g1?.[id as Dort]?.tarti) {
          sec(id)
          yap((x) => x.masayaKoy())
          soyle(bildir('Önce teraziye koy', 'Kütlesini görmeden suya bırakma; sonra tabloda karşılaştıracaksın.'))
          return
        }
        sec(id)
        yap((x) => x.birak(d))
      },
      suTart: () => yap((x) => x.suTart()),
      kutle: (g) => yap((x) => x.yeniDeneme({ kutle: g })),
      deney: ({ cisim, sivi }: { cisim: CisimId; sivi: SiviId }) => {
        const taze = b.toplananMl === 0
        yap((x) => x.yeniDeneme({ cisim, sivi }))
        setDerinlik(enAz(b))
        bekleyen.current = null
        soyle(taze ? null : YENI)
      },
    }
  }, [b, derinlik, mesaj, yap, kaydir, indir, veriYaz])

  // Ölçüm değerleri her çizimde değişir; bağlam da birlikte yenilenir
  return <Baglam.Provider value={{ ...lab }}>{children}</Baglam.Provider>
}
