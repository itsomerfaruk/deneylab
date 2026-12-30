import * as THREE from 'three'
import { modelYukle, type Model } from '@/sahne3b/modelYukle'
import hayvan from './b8-hayvan.glb?url'
import cam1 from './cam1.webp'
import cam2 from './cam2.webp'
import fidan from './fidan.webp'
import mese1 from './mese1.webp'
import mese2 from './mese2.webp'
import otKuru from './ot-kuru.webp'
import ot1 from './ot1.webp'
import ot2 from './ot2.webp'

const BITKI = { mese1, mese2, cam1, cam2, fidan, ot1, ot2, otKuru }
export type BitkiAdi = keyof typeof BITKI
export let MODEL: Model = {}
export let RESIM = {} as Record<BitkiAdi, HTMLImageElement>

const resim = async (adres: string) => {
  const r = new Image()
  r.src = adres
  await r.decode()
  return r
}
let is: Promise<void> | null = null
/** Hayvan modelleri ve bitki resimleri: araclar/modeller/b8_hayvan.py ve b8_bitki.py. Birim metredir. */
export function yukle() {
  is ??= Promise.all([modelYukle(hayvan, 1), ...Object.values(BITKI).map(resim)]).then(([m, ...r]) => {
    MODEL = m as Model
    RESIM = Object.fromEntries(Object.keys(BITKI).map((k, i) => [k, r[i]])) as Record<BitkiAdi, HTMLImageElement>
  })
  is.catch(() => (is = null))
  return is
}
export function dokuYap(ad: BitkiAdi) {
  const t = new THREE.Texture(RESIM[ad])
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}
