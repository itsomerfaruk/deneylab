import * as THREE from 'three'
import { rastgele, tuval } from '@/sahne3b/dokular'
import { saydamYuzey } from '@/sahne3b/organ'
import { kose } from '@/sahne3b/parca'
import type { Duzen, Ortam } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'

/** Işık mikroskobunun aydınlık alanı */
export function mikroskopOrtami(renk = '#efeadb'): Ortam {
  const kok = new THREE.Group()
  const l = new THREE.DirectionalLight('#ffffff', 2)
  l.position.set(-30, 40, 60)
  kok.add(l)
  return { kok, arka: new THREE.Color(renk), cevreGucu: 0.5 }
}

/** Birim yön → alyuvarın yüzeyi. Kesit eğrisi Evans ve Fung (1972); boyutlar µm. */
const R = 3.91
function disk(d: THREE.Vector3, sis: number, dalga: (d: THREE.Vector3) => number, k: number) {
  const ro = Math.hypot(d.x, d.y)
  const ic = 0.5 * Math.sqrt(Math.max(0, 1 - ro * ro)) * (0.81 + 7.83 * ro * ro - 4.39 * ro ** 4)
  const kure = Math.sqrt(Math.max(0, 1 - ro * ro)) * R * 0.92
  const z = Math.sign(d.z) * (ic + (kure - ic) * sis)
  return new THREE.Vector3(d.x * R, d.y * R, z).multiplyScalar(k * (1 + dalga(d)))
}
/** Dört hâl: olağan, büzüşmüş, şişkin, patlamadan önce küre */
function geometriler() {
  const temel = new THREE.IcosahedronGeometry(1, 22)
  const yon = Array.from({ length: temel.attributes.position.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(temel.attributes.position, i))
  const uc = Array.from({ length: 34 }, (_, i) => {
    const y = 1 - ((i + 0.5) / 34) * 2
    const a = i * 2.39996
    return new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y))
  })
  const diken = (d: THREE.Vector3) => uc.reduce((n, u) => n + 0.2 * Math.exp(-(1 - d.dot(u)) * 62), -0.03)
  const hal = (sis: number, k: number, dalga: (d: THREE.Vector3) => number = () => 0) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(yon.flatMap((d) => disk(d, sis, dalga, k).toArray()), 3))
    g.computeVertexNormals()
    // Ortak köşelerin yönü birleştirilir; yüzey pürüzsüz görünür
    const p = g.attributes.position
    const n = g.attributes.normal
    const m = new Map<string, THREE.Vector3>()
    const im = (i: number) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`
    for (let i = 0; i < p.count; i++) {
      const v = m.get(im(i)) ?? new THREE.Vector3()
      m.set(im(i), v.add(new THREE.Vector3().fromBufferAttribute(n, i)))
    }
    for (let i = 0; i < p.count; i++) {
      const v = m.get(im(i))!.clone().normalize()
      n.setXYZ(i, v.x, v.y, v.z)
    }
    return g
  }
  const g = hal(0, 1)
  const oteki = [hal(0.42, 0.79, diken), hal(0.55, 0.985), hal(0.98, 0.9)]
  g.morphAttributes.position = oteki.map((x) => x.attributes.position as THREE.BufferAttribute)
  g.morphAttributes.normal = oteki.map((x) => x.attributes.normal as THREE.BufferAttribute)
  return g
}

/** Görev 3: mikroskopta alyuvarlar. Biçimleri hesaplanan hacimle birlikte değişir. */
export function alyuvarDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const r = rastgele(9)
  const geo = geometriler()
  const YER: [number, number, number, number, number][] = [
    [0, 0, 0.42, 0.25, 1], [-9.4, 4.6, 0.15, -0.5, 0.96], [9.6, 5.2, 1.15, 0.3, 1], [-8.4, -6, 0.9, 0.7, 1.02], [8.8, -5.4, 0.2, 0.1, 0.97], [0.8, 9.6, 0.6, -0.9, 0.98],
    [-0.6, -9.8, 1.3, 0.5, 1], [-17.6, -1.6, 0.3, 0.3, 1], [17.8, 0.4, 0.5, -0.4, 0.98], [-16.4, 9.8, 1, 0.1, 1], [16.8, 11, 0.1, 0.8, 1], [-15.8, -11, 0.4, -0.7, 0.97], [16.6, -11.4, 1.2, 0.2, 1],
  ]
  const hucre = YER.map(([x, y, e1, e2, k], i) => {
    const m = saydamAlyuvar()
    const o = new THREE.Mesh(geo, m)
    o.position.set(x, y, 0)
    o.rotation.set(e1, e2, r() * 6)
    o.scale.setScalar(k)
    o.morphTargetInfluences = [0, 0, 0]
    o.renderOrder = 3
    grup.add(o)
    // Yırtılan hücreden dağılan soluk renk
    const sis = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, map: tuval(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 64)
      g.addColorStop(0, 'rgba(214,128,100,.75)')
      g.addColorStop(1, 'rgba(214,128,100,0)')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }) }))
    sis.position.set(x, y, -2)
    grup.add(sis)
    return { o, m, sis, k, gec: i === 0 ? 0 : (r() - 0.5) * 0.1, a: r() * 6 }
  })
  const aralik = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)))
  return {
    grup,
    ortam: mikroskopOrtami(),
    guncelle(b) {
      for (const h of hucre) {
        const v = b.hacim
        const [bur, sis, kure] = [aralik(v, 100, 70), v > 130 ? 1 - aralik(v, 130, 160) : aralik(v, 100, 130), aralik(v, 130, 160)]
        // Yırtılma her hücrede biraz farklı anda olur
        const y = b.patlar ? aralik(b.gecis, 0.66 + h.gec * 0.5, 0.9 + h.gec) : 0
        h.o.morphTargetInfluences = [bur, sis * (1 - y), kure * (1 - y * 0.8)]
        h.m.userData.u.uKat.value = 1 - 0.7 * y
        h.o.scale.setScalar(h.k * (1 - 0.06 * y))
        ;(h.sis.material as THREE.MeshBasicMaterial).opacity = y > 0 ? 0.55 * Math.min(1, y * 3) * (1 - 0.72 * y) : 0
        h.sis.scale.setScalar(8 + 14 * y)
        h.o.position.z = Math.sin(b.zaman * 0.5 + h.a) * 0.15
      }
    },
    kadraj: () => ({ n: kose(-9.6, 9.6, 9.6, 0, 0, -9.6), egim: 0 }),
    adlar: () => ({}),
  }
}
function saydamAlyuvar() {
  const m = saydamYuzey({ renk: '#e0785c', kenar: '#a8412c', ic: 0.6, dis: 0.98, us: 1.25 })
  // Aydınlık alanda ışık arkadan gelir: ince orta açık, kalın kenar koyu görünür; şekil değiştirme eklenir
  m.vertexShader = `#include <common>
    #include <morphtarget_pars_vertex>
    varying vec3 vN,vG,vYer;
    void main(){ vec3 transformed=position; vec3 objectNormal=normal;
      #include <morphinstance_vertex>
      #include <morphnormal_vertex>
      #include <morphtarget_vertex>
      vYer=transformed; vec4 g=modelViewMatrix*vec4(transformed,1.); vG=-g.xyz; vN=normalize(normalMatrix*objectNormal); gl_Position=projectionMatrix*g; }`
  return m
}
