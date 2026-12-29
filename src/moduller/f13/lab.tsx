import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren, type RefObject } from 'react'
import type { Bildirim, SahneProps } from '@/sablon/tipler'
import { Benzetim } from './benzetim'
import { YUVA_SAYISI, doluMu, type Duzen, type Kurulum, type PilBag } from './devre'
import type { DirencId } from './fizik'
import { BAGLANTI, PARALEL_TERS, hedefDisi, sayi } from './icerik'
import { BASLA, DEVRELER, baglanti, devreAnahtari, ekle, olculduMu, type F13Veri } from './veri'

export interface Uyari {
  b: Bildirim
  iyi?: boolean
}
export interface Lab {
  b: Benzetim
  /** Kurulan devreye göre çıkan uyarı veya onay */
  uyari: Uyari | null
  uyandir: RefObject<() => void>
  /** 3B çizim yoksa hareketi laboratuvar kendisi ilerletir; tablolar yine çalışır */
  cizimYok: RefObject<boolean>
  /** Değiştir ve sahneyi uyandır */
  yap: (is: (b: Benzetim) => void) => void
  kur: (k: Partial<Kurulum>) => void
  /** Güç kaynağının çıkışı (Görev 1) */
  cikis: () => void
  /** 20 Ω'un Görev 3'teki yeri */
  ikinci: (yer: 'yok' | 'seri' | 'paralel') => void
  /** Aletleri bir dirence veya ana kola taşır */
  olc: (yuva: number | null) => void
  duzen: (d: Duzen) => void
  /** Direnci yuvaya koyar; yuva verilmezse seçili veya ilk boş yuvaya */
  yerlestir: (r: DirencId, yuva?: number) => void
  cikar: (r: DirencId) => void
  hedefYuva: number | null
  yuvaSec: (i: number) => void
  pil: (bag: PilBag) => void
  calistir: () => void
}

const Baglam = createContext<Lab | null>(null)
export const useLab = () => useContext(Baglam)!

const ANA = { amper: 'ana', volt: 'uretec' } as const

export function Laboratuvar({ aktif, veri, veriYaz, gorevTamamla, secimler, children }: PropsWithChildren<SahneProps>) {
  const v = veri as F13Veri
  const [b] = useState(() => new Benzetim(BASLA[aktif].k, BASLA[aktif].takim))
  const [, ciz] = useState(0)
  /** Kurulmasına izin verilmeyen bağlantının uyarısı */
  const [engel, setEngel] = useState<Bildirim | null>(null)
  const [secili, setSecili] = useState<number | null>(null)
  const uyandir = useRef(() => {})
  const cizimYok = useRef(false)
  const son = useRef({ aktif, hipotez: false })
  son.current = { aktif, hipotez: !!secimler.g4 }

  const yap = useCallback((is: (b: Benzetim) => void) => {
    is(b)
    ciz((n) => n + 1)
    uyandir.current()
  }, [b])
  const kur = useCallback((k: Partial<Kurulum>) => {
    setEngel(null)
    yap((x) => x.kur({ ...x.kurulum, ...k }))
  }, [yap])

  // Görev açılınca düzenek başlangıç durumuna döner
  useEffect(() => {
    setEngel(null)
    setSecili(null)
    yap((x) => {
      x.elde = null
      x.kur(BASLA[aktif].k, BASLA[aktif].takim)
    })
  }, [aktif, yap])

  // Ölçüm kaydı: bağlantı bitince değerler tabloya geçer
  const kaydet = useCallback(() => {
    const { aktif: g, hipotez } = son.current
    const k = b.kurulum
    if (b.tasiniyor || b.elde || !doluMu(k)) return
    const yaz = (...a: [Parameters<typeof ekle>[1], string][]) => veriYaz((e) => a.reduce((t, [ad, x]) => ekle(t, ad, x), e as F13Veri))
    const r = k.yuvalar[0]!
    if (g === 'g1' && b.gucAcik && baglanti(k) === 'dogru') yaz(['g1', r])
    if (g === 'g2' && b.gucAcik && k.uretec.tur === 'guc' && k.uretec.volt < 6) yaz(['g2', `${r}-${k.uretec.volt}`])
    if (g === 'g3' && b.gucAcik && k.duzen !== 'tek') {
      const d = k.duzen === 'seri2' ? 'seri' : 'paralel'
      yaz(['g3', d], ...(typeof k.amper === 'number' ? [['g3', `${d}-${k.yuvalar[k.amper]}`] as ['g3', string]] : []))
    }
    if (g === 'g4' && hipotez && b.gucAcik) yaz(['g4', devreAnahtari(k)!])
    if (g === 'g5' && k.uretec.tur === 'pil') yaz(['g5', k.uretec.bag], ...(b.bitti ? [['bitenler', k.uretec.bag] as ['bitenler', string]] : []))
  }, [b, veriYaz])

  useEffect(() => {
    let eski = false
    const t = setInterval(() => {
      if (cizimYok.current && b.hareketli) for (let i = 0; i < 6; i++) b.ilerle(1 / 60)
      const h = b.hareketli
      if (h || eski) ciz((n) => n + 1)
      eski = h
      kaydet()
    }, 100)
    return () => clearInterval(t)
  }, [b, kaydet])

  useEffect(() => {
    if (olculduMu(aktif, v)) gorevTamamla(aktif)
  }, [aktif, v, gorevTamamla])

  const k = b.kurulum
  const bosYuva = k.yuvalar.findIndex((x) => !x)
  const hedefYuva = secili !== null && !k.yuvalar[secili] ? secili : bosYuva < 0 ? null : bosYuva

  let uyari: Uyari | null = engel && { b: engel }
  if (!uyari && !b.tasiniyor && !b.elde) {
    if (aktif === 'g1' && k.uretec.tur === 'guc' && k.uretec.acik) {
      const d = baglanti(k)
      uyari = { b: BAGLANTI[d], iyi: d === 'dogru' }
    }
    const devre = aktif === 'g4' ? devreAnahtari(k) : null
    if (devre && ['onceTek', 'yolIki'].includes(k.duzen) && !DEVRELER[devre].hedef) uyari = { b: hedefDisi(sayi(b.durum.anaKol, 2)) }
  }

  const lab: Lab = {
    b, uyari, uyandir, cizimYok, yap, kur, hedefYuva, yuvaSec: setSecili,
    cikis: () => {
      const u = k.uretec
      if (u.tur !== 'guc') return
      // Aşırı akımda kesilen çıkış yeniden açılmak istenirse aynı devre bir daha denenir
      kur({ uretec: { ...u, acik: b.durum.asiriAkim || !u.acik } })
    },
    ikinci: (yer) => kur({ ...ANA, ...(yer === 'yok' ? { duzen: 'tek', yuvalar: ['r10a'] } : { duzen: `${yer}2` as Duzen, yuvalar: ['r10a', 'r20'] }) }),
    olc: (i) => kur(i === null ? ANA : { amper: i, volt: i }),
    duzen: (d) => {
      setSecili(null)
      kur({ ...ANA, duzen: d, yuvalar: Array(YUVA_SAYISI[d]).fill(null) })
    },
    yerlestir: (r, yuva) => {
      const i = yuva ?? hedefYuva
      if (i === null) return
      const y = k.yuvalar.map((x) => (x === r ? null : x))
      y[i] = r
      setSecili(null)
      kur({ ...ANA, yuvalar: y })
    },
    cikar: (r) => kur({ ...ANA, yuvalar: k.yuvalar.map((x) => (x === r ? null : x)) }),
    pil: (bag) => {
      if (bag === 'paralel-ters') {
        kur({})
        setEngel(PARALEL_TERS)
      } else kur({ uretec: { tur: 'pil', bag } })
    },
    calistir: () => yap((x) => x.calistir()),
  }
  // Ölçüm değerleri her çizimde değişir; bağlam da birlikte yenilenir
  return <Baglam.Provider value={lab}>{children}</Baglam.Provider>
}
