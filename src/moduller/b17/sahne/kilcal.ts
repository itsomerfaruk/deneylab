import * as THREE from 'three'
import { alyuvarGeo, doku, saydamYuzey } from '@/sahne3b/organ'
import { kose } from '@/sahne3b/parca'
import { rastgele, tuval } from '@/sahne3b/dokular'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { KAN } from './govde'

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

/** Yarıçapı boyunca değişen boru */
export function degisenBoru(egri: THREE.Curve<THREE.Vector3>, r: (t: number) => number, parca = 120, cevre = 28) {
  const g = new THREE.TubeGeometry(egri, parca, 1, cevre, false)
  const p = g.attributes.position as THREE.BufferAttribute
  const c = V(0, 0, 0)
  const v = V(0, 0, 0)
  for (let i = 0; i <= parca; i++) {
    egri.getPointAt(i / parca, c)
    for (let k = 0; k <= cevre; k++) {
      const n = i * (cevre + 1) + k
      v.fromBufferAttribute(p, n).sub(c).setLength(r(i / parca)).add(c)
      p.setXYZ(n, v.x, v.y, v.z)
    }
  }
  g.computeVertexNormals()
  g.setAttribute('golge', new THREE.BufferAttribute(new Float32Array(p.count).fill(1), 1))
  return g
}
const adim = (x: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Kılcal damar yatağı: atardamarcık solda, toplardamarcık sağda, lenf damarı altta. Boylar temsilîdir. */
export function kilcalDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const r = rastgele(23)
  const ana = new THREE.CatmullRomCurve3([V(-24, 5.4, -1), V(-17.5, 3.4, 0), V(-12, 1.2, 0.8), V(-6, 0.2, 1.2), V(0, 0.5, 1), V(6, 0, 1.2), V(12, 1, 0.6), V(17.5, 3.6, 0), V(24, 6.2, -1.4)])
  const R = (t: number) => 1.32 + 1.5 * (1 - adim(t, 0.1, 0.27)) + 2.1 * adim(t, 0.74, 0.92)
  // Arkadaki doku: odak dışı, sıcak renkli
  const arka = new THREE.Mesh(new THREE.PlaneGeometry(150, 110), new THREE.MeshBasicMaterial({ map: tuval(1024, 750, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h * 0.47, 40, w / 2, h / 2, w * 0.52)
    g.addColorStop(0, '#c98a7e')
    g.addColorStop(0.45, '#8c4a49')
    g.addColorStop(1, '#3a1a22')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.filter = 'blur(13px)'
    for (let i = 0; i < 230; i++) {
      const [x, y, k] = [r() * w, r() * h, 16 + r() * 22]
      c.fillStyle = `rgba(${r() > 0.5 ? '255,190,170' : '90,30,40'},.2)`
      c.beginPath()
      c.ellipse(x, y, k * 1.5, k, r() * 3, 0, 7)
      c.fill()
    }
  }) }))
  arka.position.z = -22
  arka.renderOrder = -1
  grup.add(arka)
  const cam = saydamYuzey({ renk: '#ff9d90', kenar: '#ffd2c8', ic: 0.14, dis: 0.85, us: 1.7 })
  const boru = new THREE.Mesh(degisenBoru(ana, R, 150, 36), cam)
  boru.renderOrder = 5
  grup.add(boru)

  // Arkadaki öteki kılcal damarlar ağın parçasıdır
  const arkaMal = doku({ renk: '#b8473f', leke: '#8f2a26', siklik: 0.7, puruz: 0.4, saydam: 0.62, kabarti: 0.01 })
  const uclar: [THREE.Vector3[], number][] = [
    [[V(-17, 3.6, -1), V(-12, 6.2, -5), V(-4, 7.4, -7), V(4, 6.6, -6.4), V(11, 6.4, -4.6), V(17, 4, -1)], 0.95],
    [[V(-15.5, 2.8, -1), V(-10, -1.4, -6.5), V(-3, -2.8, -8), V(5, -2.2, -7.6), V(11, 0.4, -5), V(16, 3, -1)], 0.9],
    [[V(-12, 6.2, -5), V(-9, 10, -9), V(0, 11, -10), V(9, 9.6, -8), V(13, 6, -4)], 0.8],
    [[V(-3, 7.4, -7), V(0, 3.4, -8.6), V(3, -2.4, -8)], 0.75],
  ]
  for (const [n, y] of uclar) {
    const m = new THREE.Mesh(degisenBoru(new THREE.CatmullRomCurve3(n), () => y, 70, 16), arkaMal)
    m.renderOrder = 1
    grup.add(m)
  }

  // Kılcalın duvarı tek sıra yassı hücredir: çekirdekleri boru boyunca görünür
  const cekirdek = new THREE.MeshPhysicalMaterial({ color: '#8d4f86', roughness: 0.5, transparent: true, opacity: 0.85 })
  const p = V(0, 0, 0)
  const t3 = V(0, 0, 0)
  for (let i = 0; i < 9; i++) {
    const t = 0.29 + i * 0.052
    ana.getPointAt(t, p)
    ana.getTangentAt(t, t3)
    const a = [1.1, 3.7, 5.4, 2.4, 0.4, 4.4, 1.7, 3.2, 5.9][i]
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), cekirdek)
    m.scale.set(0.85, 0.2, 0.46)
    m.position.set(p.x, p.y + Math.sin(a) * R(t) * 1.03, p.z + Math.cos(a) * R(t) * 1.03)
    m.rotation.x = -a + Math.PI / 2
    m.renderOrder = 6
    grup.add(m)
  }
  // Atardamarcığın kas halkaları
  const kas = doku({ renk: '#b5574c', leke: '#8e3a34', lif: V(0, 1, 0), lifSiklik: 5, puruz: 0.45, kabarti: 0.02, saydam: 0.9 })
  for (let i = 0; i < 9; i++) {
    const t = 0.02 + i * 0.022
    ana.getPointAt(t, p)
    ana.getTangentAt(t, t3)
    const g = new THREE.TorusGeometry(R(t) * 1.07, 0.27, 12, 40, 4.6)
    g.setAttribute('golge', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1))
    const m = new THREE.Mesh(g, kas)
    m.position.copy(p)
    m.quaternion.setFromUnitVectors(V(0, 0, 1), t3)
    m.rotateZ(2.4 + i * 0.25)
    grup.add(m)
  }

  // Doku hücreleri: yarı saydam, içinde çekirdek
  const hucreMal = saydamYuzey({ renk: '#ffc4ae', kenar: '#fff0e6', ic: 0.3, dis: 0.85, us: 1.5 })
  const hucreCek = new THREE.MeshPhysicalMaterial({ color: '#7b4a8c', roughness: 0.55 })
  const YER: [number, number, number, number][] = [
    [-9.5, 5.4, -1.5, 2.5], [-3.6, 4.7, -1.2, 2.6], [2.8, 5, -1.6, 2.5], [9, 5.2, -1.4, 2.4], [-13.5, -3.6, -1.8, 2.7], [-7.4, -4.2, -0.6, 2.6], [-1.4, -4, -1.2, 2.4], [3.6, -4.2, -2.4, 2.4],
    [-17, -0.6, -3, 2.3], [15.4, -1.4, -3, 2.4], [-11, 9.6, -3, 2.4], [-4.6, 9.4, -3.4, 2.4], [2, 9.6, -3.2, 2.4], [8.6, 9.8, -3.6, 2.3], [-10.4, -8.6, -2.4, 2.6], [-4, -8.8, -2, 2.6],
    [-8, 14, -5, 2.5], [-1.4, 14.2, -5, 2.6], [5.4, 14, -5, 2.5], [-7.4, -13.2, -3, 2.6], [-0.6, -13.4, -3, 2.6], [6, -14.4, -3.4, 2.5], [12, 13, -5.4, 2.5], [-13.6, -13, -4, 2.6],
  ]
  const hucreler = YER.map(([x, y, z, k], i) => {
    const g = new THREE.IcosahedronGeometry(1, 4)
    const q = g.attributes.position as THREE.BufferAttribute
    const [a, b2, c] = [r() * 6, r() * 6, r() * 6]
    for (let j = 0; j < q.count; j++) {
      p.fromBufferAttribute(q, j)
      p.multiplyScalar(1 + 0.1 * Math.sin(p.x * 2.3 + a) + 0.09 * Math.sin(p.y * 2.7 + b2) + 0.08 * Math.sin(p.z * 3.1 + c))
      q.setXYZ(j, p.x, p.y, p.z)
    }
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, hucreMal)
    m.scale.set(k * 1.14, k * 0.82, k * 0.8)
    m.renderOrder = 3 + (i % 2)
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 16), hucreCek)
    n.position.set(0.12, -0.06, 0)
    m.add(n)
    grup.add(m)
    return { m, x, y, z }
  })

  // Lenf damarı: dokuda kapalı uçla başlar
  const lenfE = new THREE.CatmullRomCurve3([V(2.4, -6.6, 1.6), V(6, -6.8, 1.8), V(10.5, -6.2, 1.4), V(16, -7.4, 0.6), V(24, -9.4, -0.6)])
  const lenfE2 = new THREE.CatmullRomCurve3([V(6.2, -10.8, 1), V(8.6, -8.8, 1.4), V(11.6, -6.6, 1.3)])
  const lenfR = (t: number) => 1.75 * Math.sqrt(Math.min(1, t * 9 + 0.0004)) + 0.35 * adim(t, 0.4, 1)
  const lenfMal = saydamYuzey({ renk: '#d8d27a', kenar: '#fbf6bd', ic: 0.24, dis: 0.9, us: 1.5 })
  for (const [e, k] of [[lenfE, 1], [lenfE2, 0.72]] as const) {
    const m = new THREE.Mesh(degisenBoru(e, (t) => lenfR(t) * k, 90, 28), lenfMal)
    m.renderOrder = 6
    grup.add(m)
  }
  // Kapatılınca damarı sıkan kıskaç
  const kiskac = new THREE.Group()
  const metal = new THREE.MeshPhysicalMaterial({ color: '#cbd5e1', metalness: 0.7, roughness: 0.3 })
  for (const y of [1, -1]) {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 4.2, 6, 16), metal)
    m.rotation.x = Math.PI / 2
    m.position.set(0, y * 1.1, 0)
    kiskac.add(m)
  }
  kiskac.position.set(6.2, -6.8, 1.8)
  kiskac.renderOrder = 8
  grup.add(kiskac)

  // Alyuvarlar tek sıra geçer
  const N = 34
  const kan = new THREE.InstancedMesh(alyuvarGeo(2.05, 26), new THREE.MeshPhysicalMaterial({ roughness: 0.36, clearcoat: 0.55, envMapIntensity: 0.8 }), N)
  kan.frustumCulled = false
  grup.add(kan)
  const kanlar = Array.from({ length: N }, (_, i) => ({ u: i / N, e: new THREE.Euler(r() * 0.7 - 0.35, 1.35 + r() * 0.5 - 0.25, r() * 6), y: r() - 0.5, z: r() - 0.5 }))
  // Sıvı damlacıkları
  const M = 190
  const su = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshPhysicalMaterial({ color: '#5db4f0', emissive: '#123f6b', emissiveIntensity: 0.5, roughness: 0.15, clearcoat: 1 }), M)
  su.frustumCulled = false
  grup.add(su)
  const damla = Array.from({ length: M }, (_, i) => ({ u: r(), a: r() * Math.PI * 2, x: -12.5 + r() * 8, uzak: 2.2 + r() * 2.6, dx: 13 + r() * 6, z: r() * 2 - 1, lenf: i % 7 === 0, son: V(-14 + r() * 27, (r() > 0.4 ? -1 : 1) * (2.6 + r() * 5.6), 1.4 + r() * 1.6) }))
  const [q, m4, s3, zengin, fakir, rk] = [new THREE.Quaternion(), new THREE.Matrix4(), V(1, 1, 1), new THREE.Color(KAN.zengin), new THREE.Color(KAN.fakir), new THREE.Color()]
  const NOKTA_T = [0.29, 0.5, 0.7]
  const halka = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 12, 60), new THREE.MeshBasicMaterial({ color: '#ffe066', depthTest: false, transparent: true }))
  halka.renderOrder = 20
  grup.add(halka)
  /** Görev 3: atardamarcık, kılcal, toplardamarcık */
  const G3_T: Record<number, number> = { 1: 0.1, 2: 0.5, 3: 0.9 }
  const secili = (b: Benzetim) => (b.gorev === 'g4' ? (b.nokta === null ? undefined : NOKTA_T[b.nokta]) : b.gorev === 'g3' ? G3_T[b.damar] : undefined)

  return {
    grup,
    guncelle(b) {
      for (let i = 0; i < N; i++) {
        const c = kanlar[i]
        const u = (c.u + b.zaman * 0.028) % 1
        ana.getPointAt(u, p)
        const bos = Math.max(0, R(u) - 1.25)
        p.y += c.y * bos * 1.7
        p.z += c.z * bos * 1.7
        q.setFromEuler(c.e)
        kan.setMatrixAt(i, m4.compose(p, q, s3.setScalar(1)))
        kan.setColorAt(i, rk.copy(zengin).lerp(fakir, adim(u, 0.3, 0.75)))
      }
      kan.instanceMatrix.needsUpdate = true
      if (kan.instanceColor) kan.instanceColor.needsUpdate = true

      const biriken = b.lenfKapali ? b.saat / 24 : 0
      const g4 = b.gorev === 'g4'
      su.visible = b.gorev !== 'g3'
      for (let i = 0; i < M; i++) {
        const d = damla[i]
        let k = 1
        if (i >= 105) {
          // Lenf kapalıyken dokuda biriken sıvı
          p.copy(d.son)
          k = g4 && (i - 105) / (M - 105) < biriken ? 1.25 : 0
        } else {
          const u = (d.u + b.zaman * 0.06) % 1
          const cik = adim(u, 0, 0.3)
          const x = d.x + d.dx * adim(u, 0.12, 0.85)
          if (d.lenf) {
            // Geri dönmeyen sıvı lenf damarına girer; kapalıysa girişte durur
            const s = V(d.x, -1.4, 1.4).lerp(V(d.x + 3, -4.6, 2.6), cik)
            p.copy(s).lerp(V(3.4, -6.6, 2), adim(u, 0.25, 0.62))
            if (u > 0.62) lenfE.getPointAt(Math.min(1, 0.06 + (u - 0.62) * 2.4), p)
            if (b.lenfKapali && u > 0.55) k = 0
          } else {
            const e = d.uzak * cik * (1 - adim(u, 0.62, 0.95))
            ana.getPointAt(Math.max(0.02, Math.min(0.98, (x + 24) / 48)), t3)
            const taban = 1.45
            p.set(x, t3.y + Math.sin(d.a) * (taban + e), t3.z + Math.cos(d.a) * (taban * 0.9 + e * 0.5))
            k = u > 0.95 ? (1 - u) * 20 : Math.min(1, u * 12)
          }
        }
        su.setMatrixAt(i, m4.compose(p, q.identity(), s3.setScalar(k)))
      }
      su.instanceMatrix.needsUpdate = true
      for (const h of hucreler) h.m.position.set(h.x * (1 + 0.05 * biriken), h.y * (1 + 0.16 * biriken), h.z)
      kiskac.visible = b.lenfKapali
      const t = secili(b)
      halka.visible = t !== undefined
      if (t !== undefined) {
        ana.getPointAt(t, halka.position)
        ana.getTangentAt(t, t3)
        halka.quaternion.setFromUnitVectors(V(0, 0, 1), t3)
        halka.scale.setScalar(R(t) * 1.22)
      }
    },
    kadraj(b, oran) {
      if (b.gorev === 'g3' && b.damar === 1) return { n: kose(-22, -9, 11.5, 0, 0, -2.5), egim: 0.08 }
      if (b.gorev === 'g3' && b.damar === 3) return { n: kose(9, 22, 13, 0, 0, -2.5), egim: 0.08 }
      // Dik karede iki uç yine görünür, boşluk kalmaz
      const x = oran < 1 ? 13.6 : 16.5
      return { n: kose(-x, x, 8.4, 0, 0, -10), egim: 0.08 }
    },
    adlar(b) {
      const l: Record<string, THREE.Vector3> = {}
      if (b.gorev === 'g3') {
        l[['', 'Atardamarcık', 'Kılcal damar', 'Toplardamarcık'][b.damar]] = ana.getPointAt(G3_T[b.damar] ?? 0.5).add(V(0, R(G3_T[b.damar] ?? 0.5) + 1, 0))
        return l
      }
      l['Atardamar ucu'] = V(-13, 4.8, 1)
      l['Toplardamar ucu'] = V(12.6, 5, 1)
      l['Doku hücresi'] = V(-7.4, -6.6, 0)
      l['Lenf damarı'] = V(12.4, -9.2, 1)
      return l
    },
  }
}
