import { modelYukle, type Model } from '@/sahne3b/modelYukle'
import kol from './b13-kol.glb?url'

export let MODEL: Model = {}
/** Kemik, kas ve deri: BodyParts3D (CC BY-SA 2.1 JP); küçültme araclar/modeller/b13.py. Birim santimetredir. */
export async function yukle() {
  MODEL = await modelYukle(kol, 1)
}
