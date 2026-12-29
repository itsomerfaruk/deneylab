import * as THREE from 'three'
import { YAZI } from '@/sahne3b/dokular'
import { yuva } from '@/sahne3b/baglanti'
import { kutu, plastik } from '@/sahne3b/parca'
import { LACIVERT, baski, bakirTel, halkaLevha, sarimGeo } from './ortak'

/** Bobin 12 × 9 × 7 cm: ekseni x yönünde 7 cm, sargı kesiti 9 × 9 cm, üstünde 3 cm'lik uç bloğu (y yönünde) */
export const BOBIN = { uzun: 7, en: 9, delik: 3.4, blok: 3, ucX: 2.1, ucY: 7.72 }
const SARGI: Record<number, { tel: number; kalin: number }> = {
  150: { tel: 0.22, kalin: 1.25 },
  300: { tel: 0.16, kalin: 1.6 },
  600: { tel: 0.115, kalin: 2.0 },
  1200: { tel: 0.08, kalin: 2.3 },
}
/** yazi: uç bloğunun önündeki sayının dönmesi (derece); bobin dik takılınca sayı düz okunsun diye */
export function bobinYap(sarim: number, yazi = 0) {
  const g = new THREE.Group()
  const { uzun, en, delik, blok } = BOBIN
  const p = plastik(LACIVERT, 0.5, 0.25)
  const flans = halkaLevha(en, en, 0.7, delik, delik, 0.2, 0.42).rotateY(Math.PI / 2)
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(flans, p)
    f.position.x = s * (uzun / 2 - 0.21)
    g.add(f)
  }
  g.add(new THREE.Mesh(halkaLevha(delik + 0.6, delik + 0.6, 0.3, delik, delik, 0.2, uzun - 0.1).rotateY(Math.PI / 2), p))
  const { tel, kalin } = SARGI[sarim]
  const w = delik + 0.6 + kalin
  g.add(new THREE.Mesh(sarimGeo(w, w, kalin / 2 + 0.35, uzun - 0.86, kalin).rotateY(Math.PI / 2), bakirTel(tel, sarim)))
  // Uç bloğu
  g.add(kutu(uzun, blok, 4.4, 0.3, p, 0, en / 2 + blok / 2 - 0.05, 0))
  for (const s of [-1, 1]) g.add(yuva(s * BOBIN.ucX, en / 2 + blok + 0.2, s < 0 ? '#14181e' : '#c4162a'))
  const dik = Math.abs(yazi) === 90
  const [bw, bh] = dik ? [blok - 0.3, uzun - 1] : [uzun - 0.6, blok - 0.4]
  const y = baski(bw, bh, (c, W, H) => {
    c.fillStyle = '#ffffff'
    const pr = dik ? W * (sarim > 999 ? 0.37 : 0.47) : H * 0.62
    c.font = `800 ${pr}px ${YAZI}`
    c.fillText(`${sarim}`, W / 2, dik ? H * 0.42 : H * 0.36)
    c.font = `600 ${pr * (dik ? 0.5 : 0.46)}px ${YAZI}`
    c.fillText('sarım', W / 2, dik ? H * 0.62 : H * 0.82)
  }, 110)
  y.rotation.z = (yazi * Math.PI) / 180
  y.position.set(0, en / 2 + blok / 2 - 0.05, 2.215)
  g.add(y)
  return g
}
