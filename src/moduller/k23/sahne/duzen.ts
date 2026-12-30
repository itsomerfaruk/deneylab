import * as THREE from 'three'
import { masaOlceri } from '@/sahne3b/labAletleri'
import { kose } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import { DENEMELER, type KopruId } from '../baslangic'
import type { Benzetim } from '../benzetim'
import { METAL, METALLER, tepkimeOlur, type Metal } from '../fizik'
import { FIS_ORTA, LEVHA, LEVHA_ALT, beherYap, birikinti, cozeltiBoya, direncYap, kabloYap, kopruYap, levhaYap, masaYap, siseYap, ucKutusu } from './parcalar'

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const yumusak = (t: number) => t * t * (3 - 2 * t)
/** Masada yatan levha kalkar, kabın üstüne gelir, içine iner. t: 0 masada, 1 kapta */
function tasi(o: THREE.Object3D, t: number, masa: THREE.Vector3, kap: THREE.Vector3) {
  const [a, c] = [yumusak(Math.min(1, t / 0.6)), yumusak(Math.max(0, (t - 0.6) / 0.4))]
  o.position.set(masa.x + (kap.x - masa.x) * a, masa.y + (kap.y + 9.6 - masa.y) * a - 9.6 * c, masa.z + (kap.z - masa.z) * a)
  o.rotation.set((-Math.PI / 2) * (1 - a), 0, 0)
}

/** Görev 1: dört beher, dört levha */
export function dortluDuzeni(keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const l = DENEMELER.map((d, i) => {
    const x = (i - 1.5) * 8.1
    const beher = beherYap(keskin)
    beher.grup.position.set(x, 0, 0)
    const levha = levhaYap(d.levha)
    const olur = tepkimeOlur(d.levha, d.iyon)
    const kat = olur ? birikinti(d.iyon as 'cu' | 'ag') : null
    if (kat) levha.grup.add(kat.mesh)
    grup.add(beher.grup, levha.grup)
    return { ...d, x, beher, govde: levha, kat }
  })
  // Ön sıradaki seçili beheri gösteren ince halka
  const halka = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.12, 10, 80).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false }))
  halka.position.y = 0.12
  grup.add(halka)
  const arka = kose(-16, 16, 12.6, -3.6, 3.6, 0)
  const n = [...arka, ...kose(-13.6, 13.6, 0.6, 4, 15.8)]
  return {
    grup,
    guncelle(b) {
      for (const d of l) {
        const p = b.ilerleme[d.id] ?? 0
        d.beher.yaz(d.iyon)
        tasi(d.govde.grup, b.dalma[d.id] ?? 0, V(d.x, 0.1, 15), V(d.x, LEVHA_ALT, 0))
        d.kat?.yaz(p)
        // 0,10 M: mavi, bakır iyonunun kaldığı kadardır
        if (d.id === 'zn-cu') cozeltiBoya(d.beher.sivi, 'cu', 0.34 * (1 - 0.82 * p))
        else if (d.id === 'cu-ag') cozeltiBoya(d.beher.sivi, p > 0.02 ? 'cu' : 'ag', p > 0.02 ? 0.2 * p : 1)
        else cozeltiBoya(d.beher.sivi, d.iyon, d.iyon === 'cu' ? 0.34 : 1)
      }
      halka.position.x = l.find((d) => d.id === b.deneme)!.x
    },
    // Bütün levhalar kaplara girince görüntü yaklaşır
    kadraj: (b, oran) => (l.every((d) => (b.dalma[d.id] ?? 0) > 0.5) ? { n: arka, egim: 0.24 } : { n, egim: oran < 1.5 ? 0.42 : 0.36 }),
    adlar(b) {
      // Bakır iki kabın önünde de yazar; anahtarlar görünmeyen bir harfle ayrılır
      return Object.fromEntries(l.map((d, i) => [`${METAL[d.levha].ad}${'\u200B'.repeat(i)}`, (b.dalma[d.id] ?? 0) > 0.6 ? V(d.x, LEVHA_ALT + LEVHA.boy + 0.5, 0) : V(d.x, 0.4, 15.6)]))
    },
  }
}

/** Görev 2-5: iki yarı hücre, tel, tuz köprüsü ve ölçü aleti */
export function pilDuzeni(keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const ARA = 5
  /** Köprünün kolları beherlerin iç yanındadır */
  const KOL = 2.75
  const LX = { sol: -ARA - 1.35, sag: ARA + 1.35 }
  const yarilar = (['sol', 'sag'] as const).map((yan) => {
    const beher = beherYap(keskin)
    beher.grup.position.set(yan === 'sol' ? -ARA : ARA, 0, 0)
    grup.add(beher.grup)
    const levhalar = Object.fromEntries(METALLER.map((m) => {
      const o = levhaYap(m)
      grup.add(o.grup)
      return [m, o]
    })) as Record<Metal, ReturnType<typeof levhaYap>>
    return { yan, beher, levhalar }
  })
  const kopruler: Record<Exclude<KopruId, 'yok'>, THREE.Group> = { kno3: kopruYap(KOL, 11.4, 'KNO₃ çözeltisi', '#dbe8ff'), seker: kopruYap(KOL, 11.4, 'şekerli su', '#f3e6c8') }
  grup.add(kopruler.kno3, kopruler.seker)
  const siseler = METALLER.map((m, i) => {
    const s = siseYap(m)
    s.position.set(-11 + i * 6.7, 0, -11)
    grup.add(s)
    return { m, s, i }
  })

  // Ölçü aletleri ve kablo uçları
  const X = 16.2
  const volt = masaOlceri('VOLTMETRE', 'V', { en: 10 })
  const amper = masaOlceri('AMPERMETRE', 'mA', { en: 10 })
  for (const o of [volt, amper]) {
    o.grup.position.set(X, 0, 3.4)
    o.grup.rotation.y = -0.22
    grup.add(o.grup)
  }
  const uc = ucKutusu()
  uc.grup.position.set(X - 0.9, 0, -3.4)
  grup.add(uc.grup)
  const direnc = direncYap()
  direnc.position.set(-14.6, 0, 1.5)
  direnc.rotation.y = 0.5
  grup.add(direnc)

  const ustY = LEVHA_ALT + LEVHA.boy
  const [SIYAH, KIRMIZI] = ['#1a1d22', '#cf1526']
  /** Maşalı uç: siyah kablo "−", kırmızı kablo "+" ucuna gider */
  const uclar = (['sol', 'sag'] as const).map((yan) => {
    const g = [SIYAH, KIRMIZI].map((r) => {
      const m = masaYap(r)
      m.position.set(LX[yan], ustY - 0.35, 0)
      grup.add(m)
      return m
    })
    return { yan, g }
  })
  const tepe = ustY + 2
  const [eksiX, artiX, fz] = [X - 2, X + 0.2, -3.6]
  type N = [number, number, number][]
  const solUst: N = [[LX.sol, tepe, 0], [LX.sol, tepe + 1.5, -0.3], [LX.sol + 1.6, tepe + 2.4, -2]]
  const sagUst: N = [[LX.sag, tepe, 0], [LX.sag, tepe + 1.2, -0.2], [LX.sag + 1.2, tepe + 1.6, -0.9]]
  const son = (x: number): N => [[x - 2.4, 4.6, fz - 0.8], [x - 1.1, FIS_ORTA + 0.1, fz], [x - 0.6, FIS_ORTA, fz]]
  const kablolar = {
    // Doğrudan voltmetreye
    solEksi: kabloYap(SIYAH, [...solUst, [0, tepe + 1.4, -5], [8, tepe - 1, -5.4], ...son(eksiX)]),
    sagArti: kabloYap(KIRMIZI, [...sagUst, [LX.sag + 4, tepe - 0.6, -2], ...son(artiX)]),
    // Uçlar değiştirilince
    solArti: kabloYap(KIRMIZI, [...solUst, [0, tepe + 1.4, -5], [8, tepe - 0.4, -6], ...son(artiX)]),
    sagEksi: kabloYap(SIYAH, [...sagUst, [LX.sag + 3, tepe - 1.4, -2], ...son(eksiX)]),
    // Dirençten geçen devre
    solDirenc: kabloYap(SIYAH, [[LX.sol, tepe, 0], [LX.sol - 0.6, tepe + 1.4, 0], [LX.sol - 3, tepe + 0.2, 0.2], [-10.8, 6, 0], [-11.6, 2.6, 0], [-11.8, 1.9, 0]]),
    direncAlet: kabloYap(SIYAH, [[-17.4, 1.9, 3], [-18, 3.6, 1], [-17, 2, -4], [-10, 0.25, -6.6], [2, 0.25, -7], [9, 0.3, -6.4], [eksiX - 2.6, 2, fz - 1], [eksiX - 1.1, FIS_ORTA, fz], [eksiX - 0.6, FIS_ORTA, fz]]),
  }
  grup.add(...Object.values(kablolar))
  const dar = [...kose(-9.2, 9.2, 15.4, -3, 3.6, 0), ...kose(9, 21.2, 7, -4, 6.6, 0)]
  const genis = [...dar, ...kose(-18.8, -9, 4, 0, 4, 0)]
  return {
    grup,
    guncelle(b) {
      const d = b.derisimler
      for (const y of yarilar) {
        const h = b[y.yan]
        y.beher.yaz(h.iyon)
        if (h.iyon) cozeltiBoya(y.beher.sivi, h.iyon, h.iyon === 'cu' ? Math.max(0.01, d.cu) : 1)
        // Görev 2'de konmayan levhalar masada durur
        const kapX = LX[y.yan]
        for (const m of METALLER) {
          const o = y.levhalar[m]
          const kapta = h.metal === m
          const masada = b.gorev === 'g2' && !kapta && ((m === 'zn' && y.yan === 'sol') || (m === 'cu' && y.yan === 'sag')) && b[y.yan === 'sol' ? 'sag' : 'sol'].metal !== m
          o.grup.visible = kapta || masada
          const masa = V((m === 'zn' ? -1 : 1) * 1.6, 0.1, 13.6)
          if (o.grup.visible) tasi(o.grup, kapta ? b.dalis[y.yan] : 0, masa, V(kapX, LEVHA_ALT, 0))
          o.isle(b.gorev !== 'g5' || b.derisim ? 0 : m === 'zn' ? -Math.min(1, d.zn - 1) : m === 'cu' ? Math.max(0, 1 - d.cu) : 0)
        }
      }
      const takili = b.kalkan ?? b.kopru
      for (const k of ['kno3', 'seker'] as const) {
        kopruler[k].visible = takili === k && b.kopruY > 0.01
        kopruler[k].position.y = 1.1 + (1 - yumusak(b.kopruY)) * 16
      }
      for (const { m, s } of siseler) s.visible = b.gorev === 'g4' || (b.gorev === 'g2' && (m === 'zn' || m === 'cu'))
      const amperMi = b.alet === 'amper'
      volt.grup.visible = !amperMi
      amper.grup.visible = amperMi
      volt.yaz(b.voltmetre.toFixed(2).replace('-0.00', '0.00'))
      amper.yaz(b.miliamper.toFixed(1))
      direnc.visible = b.gorev === 'g3' || b.gorev === 'g5'
      const bagli = b.tel && !!b.sol.metal && !!b.sag.metal
      const t = b.ters && !amperMi
      kablolar.solEksi.visible = bagli && !amperMi && !t
      kablolar.sagArti.visible = bagli && !t
      kablolar.solArti.visible = kablolar.sagEksi.visible = bagli && t
      kablolar.solDirenc.visible = kablolar.direncAlet.visible = bagli && amperMi
      for (const { yan, g } of uclar) {
        const kirmizi = (yan === 'sag') !== t
        g[0].visible = bagli && !kirmizi
        g[1].visible = bagli && kirmizi
      }
      uc.fis[0].visible = uc.fis[1].visible = bagli
    },
    kadraj: (b, oran) => ({ n: b.gorev === 'g3' || b.gorev === 'g5' ? genis : b.gorev === 'g2' && !(b.sol.metal && b.sag.metal) ? [...dar, ...kose(-3, 3, 0.4, 13.4, 14.4)] : dar, egim: oran < 1.5 ? 0.24 : 0.2 }),
    adlar(b) {
      const l: Record<string, THREE.Vector3> = {}
      for (const { yan } of yarilar) {
        const m = b[yan].metal
        if (!m) continue
        const kutup = b.adiGorunur ? (m === b.anot ? ' · A −' : ' · K +') : ''
        l[`${METAL[m].ad}${kutup}`] = V(LX[yan] + (yan === 'sol' ? -1.2 : 1.2), ustY + 2.4, 0)
      }
      return l
    },
  }
}
