import * as THREE from 'three'
import { mesh, kose } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { mm, modelAdi } from '../bicim'
import { ALTLIK_PAYI, MODELLER, seritEgrisi, type ModelId } from '../fizik'
import { algilayiciYap } from './algilayici'
import { duvarDevami } from './duvar'
import { dipYukseklik, modelYap, seritYap } from './model'
import { tablaYap } from './tabla'
import { CAPRAZ, DIREK_Z, GOVDE, MODEL_X, MODEL_Z, PLAKA, TABLA } from './yerlesim'

/** Durağan görünümde tepenin gidip geldiği aralık: iki ucu çentikli çizgi ve şeridin en uçtaki iki duruşu */
function aralikYap(id: ModelId) {
  const g = new THREE.Group()
  const kap = (renk: string, sira: number) => {
    const m = new THREE.MeshBasicMaterial({ color: renk, toneMapped: false, depthTest: false, transparent: true })
    const l = [0, 1, 2].map(() => {
      const o = mesh(new THREE.BoxGeometry(1, 1, 0.02), m)
      o.renderOrder = sira
      return o
    })
    g.add(...l)
    return l
  }
  const kenar = kap('#0b1220', 8)
  const cizgi = kap('#ffe34d', 9)
  const golgeM = new THREE.MeshBasicMaterial({ color: '#ffe34d', transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false })
  const uclar = [-1, 1].map((s) => ({ s, ...seritYap(MODELLER[id].boy, golgeM) }))
  g.add(...uclar.map((u) => u.o))
  const y0 = tepeY(id)
  return {
    g,
    yaz(a: number, pxCm: number) {
      // Çizgiler küçük ekranda da seçilsin
      const k = pxCm ? Math.max(0.16, 2.6 / pxCm) : 0.2
      const y = y0 + PLAKA.kalin + 1.7
      ;[[kenar, k * 2], [cizgi, k]].forEach(([l, w]) => {
        const [yol, sol, sag] = l as THREE.Mesh[]
        const e = w as number
        yol.scale.set(2 * a + e, e, 1)
        yol.position.set(0, y, PLAKA.en / 2)
        for (const [o, s] of [[sol, -1], [sag, 1]] as const) {
          o.scale.set(e, 2.6 + (e - k), 1)
          o.position.set(s * a, y, PLAKA.en / 2)
        }
      })
      const alt = id === 'izolatorlu' ? a * ALTLIK_PAYI : 0
      for (const { s, o, eg } of uclar) {
        o.visible = a > 0.12
        o.position.set(s * alt, y0 - MODELLER[id].boy, 0)
        eg(seritEgrisi(MODELLER[id].boy, s * (a - alt)))
      }
    },
  }
}

const tepeY = (id: ModelId) => TABLA.ust + dipYukseklik(id) + MODELLER[id].boy
const DIK = new THREE.Vector3(0, 1, 0)
/** Hareketsiz tepe noktası (dünya koordinatı) */
export const tepe = (id: ModelId, ek = 0) => new THREE.Vector3(MODEL_X[id], tepeY(id) + ek, MODEL_Z).applyAxisAngle(DIK, CAPRAZ)

/** Görev 1-3: sarsma tablası, bina modelleri ve konum algılayıcılar */
export function tablaDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const hat = new THREE.Group()
  hat.rotation.y = CAPRAZ
  grup.add(hat, duvarDevami())
  const tabla = tablaYap()
  hat.add(tabla.sabit, tabla.hareketli)
  const kurulan = new Map<ModelId, { m: ReturnType<typeof modelYap>; a: THREE.Group; ar: ReturnType<typeof aralikYap> }>()
  const model = (id: ModelId) => {
    let k = kurulan.get(id)
    if (!k) {
      const m = modelYap(id)
      m.g.position.set(MODEL_X[id], TABLA.ust, MODEL_Z)
      tabla.hareketli.add(m.g)
      const a = algilayiciYap(tepeY(id) + PLAKA.kalin / 2)
      a.position.x = MODEL_X[id]
      const ar = aralikYap(id)
      ar.g.position.set(MODEL_X[id], 0, MODEL_Z)
      hat.add(a, ar.g)
      kurulan.set(id, (k = { m, a, ar }))
    }
    return k
  }
  /** mm → çizimdeki cm */
  const cm = (b: Benzetim, x: number) => (x / 10) * b.buyutme

  return {
    grup,
    guncelle(b, { pxCm }) {
      tabla.yaz(b.frekans, b.acik)
      const durgun = !b.oynuyor
      const t = durgun ? 0 : cm(b, b.tabla)
      tabla.hareketli.position.x = t
      for (const id of b.modeller) model(id)
      for (const [id, k] of kurulan) {
        const var_ = b.modeller.includes(id)
        k.m.g.visible = k.a.visible = var_
        k.ar.g.visible = false
        if (!var_) continue
        // Elle çekilen model, hareket durdurulmuşken de eğilir
        const cekili = b.cekilen?.model === id
        k.m.guncelle(durgun && !cekili ? 0 : cm(b, b.tepe[id]!.x) - t)
        const a = durgun && !cekili ? b.aralik(id) : null
        if (a !== null) {
          k.ar.g.visible = true
          k.ar.yaz(cm(b, a), pxCm)
        }
      }
    },
    kadraj(b, oran) {
      hat.updateWorldMatrix(true, false)
      const dunya = (n: THREE.Vector3[]) => n.map((p) => p.applyMatrix4(hat.matrixWorld))
      // Üstteki ad, dar ve basık sahnede de kareye sığar
      const enYuksek = Math.max(...b.modeller.map(tepeY)) + (oran > 2 ? 8 : oran < 1.45 ? 6.6 : 5.2)
      const tek = b.modeller.length === 1
      // Tek modelde yakın görünüm izolatörü ve sönümleyiciyi, üç modelde şeritleri gösterir
      if (b.yakin && tek) return { n: dunya(kose(-9.5, 9.5, TABLA.ust + 14, -3, 8, TABLA.ust - 1)), egim: 0.3 }
      if (b.yakin) {
        const x = b.modeller.map((m) => MODEL_X[m])
        return { n: dunya(kose(Math.min(...x) - 8, Math.max(...x) + 8, enYuksek, -2, 4, TABLA.ust)), egim: 0.16 }
      }
      const dar = oran < 1.45
      const w = tek ? 21 : dar ? TABLA.en / 2 - 2 : TABLA.en / 2 + 1
      return { n: dunya([...kose(-w, w, TABLA.ust, -8, TABLA.derin / 2, dar ? 2.5 : GOVDE.alt), ...b.modeller.flatMap((m) => kose(MODEL_X[m] - 4, MODEL_X[m] + 4, m === 'yuksek' || tek ? enYuksek : tepeY(m), DIREK_Z, MODEL_Z))]), egim: 0.23 }
    },
    adlar(b) {
      const l: Record<string, THREE.Vector3> = {}
      for (const id of b.modeller) {
        const a = b.olcum(id)
        const ad = modelAdi(id, b.modeller.length === 1)
        l[a === null ? ad : `${ad}: ${mm(a)}`] = tepe(id, b.oynuyor ? 3.2 : 4.3)
      }
      return l
    },
  }
}
