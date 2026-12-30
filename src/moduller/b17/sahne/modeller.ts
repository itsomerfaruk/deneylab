import { modelYukle, type Model } from '@/sahne3b/modelYukle'
import damar from './b17-damar.glb?url'
import govde from './b17-govde.glb?url'
import kesit from './b17-kesit.glb?url'

export let MODEL: Model = {}
/** Gövde, damar ve kalp kesiti modelleri: HuBMAP CCF 3D Reference Object Library (CC BY 4.0); küçültme araclar/modeller/b17.py */
export async function yukle() {
  MODEL = Object.assign({}, ...(await Promise.all([modelYukle(govde), modelYukle(damar), modelYukle(kesit)])))
}
