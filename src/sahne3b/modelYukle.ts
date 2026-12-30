import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

/** Parçanın malzeme adına göre ayrılmış ağları */
export type Parca = { malzeme: string; geo: THREE.BufferGeometry }[]
export type Model = Record<string, Parca>

const onbellek = new Map<string, Promise<Model>>()
const v = new THREE.Vector3()

/** Sıkıştırılmış köşeleri gerçek yerine çevirir; ölçek: dosyadaki birimin kaç cm olduğu */
function ac(m: THREE.Mesh, olcek: number) {
  const g = new THREE.BufferGeometry()
  const { position: p, normal: n, color: r } = m.geometry.attributes
  const yer = new Float32Array(p.count * 3)
  const yon = new Float32Array(p.count * 3)
  const donus = new THREE.Matrix3().getNormalMatrix(m.matrixWorld)
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).multiplyScalar(olcek).toArray(yer, i * 3)
    v.fromBufferAttribute(n, i).applyMatrix3(donus).normalize().toArray(yon, i * 3)
  }
  g.setAttribute('position', new THREE.BufferAttribute(yer, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(yon, 3))
  if (r) {
    const t = new Float32Array(p.count)
    for (let i = 0; i < p.count; i++) t[i] = r.getX(i)
    g.setAttribute('golge', new THREE.BufferAttribute(t, 1))
    // Yeşil kanal başka bir bilgi taşıyorsa (B8: post tonu) ayrıca verilir
    const y = new Float32Array(p.count)
    let ayri = false
    for (let i = 0; i < p.count; i++) if (Math.abs((y[i] = r.getY(i)) - t[i]) > 0.02) ayri = true
    if (ayri) g.setAttribute('ton', new THREE.BufferAttribute(y, 1))
  }
  g.setIndex(m.geometry.index)
  return g
}

/** Küçültülmüş GLB dosyasını bir kez indirir. Parçalar, araclar/modeller betiklerinde verilen adlarla gelir. */
export function modelYukle(adres: string, olcek = 100): Promise<Model> {
  let p = onbellek.get(adres)
  if (!p) {
    p = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(adres).then((d) => {
      const l: Model = {}
      d.scene.updateMatrixWorld(true)
      d.scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        let ad: THREE.Object3D = m
        while (ad.parent && ad.parent !== d.scene) ad = ad.parent
        ;(l[ad.name] ??= []).push({ malzeme: (m.material as THREE.Material).name, geo: ac(m, olcek) })
      })
      return l
    })
    // Bağlantı koptuysa sonraki açılışta yeniden denenir
    p.catch(() => onbellek.delete(adres))
    onbellek.set(adres, p)
  }
  return p
}
