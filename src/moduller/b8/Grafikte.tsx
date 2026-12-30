import { ZamanGrafigi, type ZamanSerisi } from '@/bilesenler/ZamanGrafigi'
import { geyikYaz, sayi } from './bicim'
import { G1_YILLAR, G3_YILLAR, kurtsuz, yillar, type Orman } from './fizik'
import { useLab } from './lab'
import { denemeAdi, DENEMELER } from './veri'

const RENK = { b: '#15803d', g: '#9a3412', w: '#1e293b' }
export const BICIM = { b: undefined, g: '11 5', w: '3 4' } as const
const AD = { b: ['Bitki', '%'], g: ['Kızılgeyik', 'sayı'], w: ['Kurt', 'sayı'] } as const
const isaretler = (l: number[]) => l.map((t) => ({ t, ad: String(t) }))

/** Yıllara göre üç nicelik, ayrı ölçeklerle ve aynı zaman ekseninde */
export function Grafikte() {
  const { b, aktif, v } = useLab()
  // Yıl ortasındaki son nokta da çizilir
  const l: [number, Orman][] = [...b.gecmis.map((o, i): [number, Orman] => [i, o]), ...(b.yil % 1 ? [[b.yil, b.o] as [number, Orman]] : [])]
  const seri = (k: 'b' | 'g' | 'w', enCok: number, ek: Partial<ZamanSerisi> = {}): ZamanSerisi => ({
    ad: AD[k][0], birim: AD[k][1], renk: RENK[k], kesik: BICIM[k], enAz: 0, enCok, yaz: sayi, noktalar: l.map(([t, o]) => [t, o[k]]), ...ek,
  })
  const olcum = (k: 'b' | 'g' | 'w', yil: readonly number[]): [number, number][] => b.gecmis.flatMap((o, i) => (yil.includes(i) ? [[i, o[k]] as [number, number]] : []))
  const son = b.o
  const anlatim = `${Math.floor(b.yil)}. yılda bitki yüzde ${sayi(son.b)}, kızılgeyik ${geyikYaz(son.g)}, kurt ${sayi(son.w)}.`
  if (aktif === 'g3') {
    const duz = (y: number) => [{ im: 'kurtlu', ad: 'kurtlu orman', kesik: '2 4', noktalar: [[0, y], [40, y]] as [number, number][] }]
    return (
      <ZamanGrafigi
        baslik="Kurtlu ve kurtsuz ormanda yıllara göre değişim"
        anlatim={`${anlatim} Kurtlu ormanda geyik 1000, bitki yüzde 70 kalır.`}
        x={{ ad: 'Yıl', enAz: 0, enCok: 40, isaretler: isaretler([0, 5, 11, 20, 30, 40]) }}
        seriler={[seri('g', 4000, { esler: duz(1000), olcum: b.kurt ? [] : olcum('g', G3_YILLAR) }), seri('b', 100, { esler: duz(70), olcum: b.kurt ? [] : olcum('b', G3_YILLAR) }), seri('w', 25)]}
      />
    )
  }
  if (aktif === 'g4') {
    const eski = DENEMELER.filter(([g, y]) => y === b.yagis && g !== b.bas && v.g4?.includes(denemeAdi(g, y)))
    return (
      <ZamanGrafigi
        baslik={`Kurtsuz ormanda geyik sayısı, ${b.yagis === 'az' ? 'az yağış' : 'olağan yağış'}`}
        anlatim={`${anlatim} Aynı yağışta biten öteki denemeler: ${eski.map(([g]) => `${g} geyikle başlayan`).join(', ') || 'yok'}.`}
        x={{ ad: 'Yıl', enAz: 0, enCok: 100, isaretler: isaretler([0, 20, 40, 60, 80, 100]) }}
        seriler={[
          seri('g', 5000, { noktalar: b.bas ? l.map(([t, o]) => [t, o.g]) : [], esler: eski.map(([g, y]) => ({ im: String(g), kesik: '5 4', noktalar: yillar(100, y, kurtsuz(g, y)).map((o, i): [number, number] => [i, o.g]) })) }),
          seri('b', 100, { noktalar: b.bas ? l.map(([t, o]) => [t, o.b]) : [] }),
        ]}
      />
    )
  }
  return (
    <ZamanGrafigi
      baslik="Yıllara göre bitki, kızılgeyik ve kurt"
      anlatim={anlatim}
      x={{ ad: 'Yıl', enAz: 0, enCok: 10, isaretler: isaretler([...G1_YILLAR]) }}
      seriler={[seri('b', 100, { olcum: olcum('b', G1_YILLAR) }), seri('g', 1500, { olcum: olcum('g', G1_YILLAR) }), seri('w', 30, { olcum: olcum('w', G1_YILLAR) })]}
    />
  )
}
