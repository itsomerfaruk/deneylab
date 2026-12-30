import * as THREE from 'three'
import { rastgele } from '@/sahne3b/dokular'
import type { MaddeId } from '../fizik'

const mal = (renk: string, r = 0.22) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: r, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.5, emissive: renk, emissiveIntensity: 0.06 })
/** Uçları yontulmuş altıgen çubuk; ekseni y, boyu 1 */
function cubuk(uc = 0.3) {
  const g = new THREE.CylinderGeometry(0.5, 0.5, 1 - uc, 6, 1)
  const [a, b] = [new THREE.ConeGeometry(0.5, uc / 2, 6).translate(0, 0.5 - uc / 4, 0), new THREE.ConeGeometry(0.5, uc / 2, 6).rotateX(Math.PI).translate(0, -0.5 + uc / 4, 0)]
  const p: number[] = []
  for (const x of [g, a, b]) p.push(...(x.toNonIndexed().attributes.position.array as Float32Array))
  const s = new THREE.BufferGeometry()
  s.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  s.computeVertexNormals()
  return s
}
/** Her maddenin gerçek kristal biçimi: KNO₃ çubuk, NaCl küp, şeker yatık prizma, seryum sülfat ince iğne */
const BICIM: Record<MaddeId, { geo: () => THREE.BufferGeometry; renk: string; olcu: [number, number, number]; yayil: number; gram: number }> = {
  kno3: { geo: cubuk, renk: '#f7fafc', olcu: [0.13, 0.42, 0.13], yayil: 0.5, gram: 0.17 },
  nacl: { geo: () => new THREE.BoxGeometry(1, 1, 1), renk: '#fbfcfd', olcu: [0.19, 0.19, 0.19], yayil: 0.35, gram: 0.09 },
  seker: { geo: () => new THREE.BoxGeometry(1, 1, 1).applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0.35, 0, 0, 0)), renk: '#fdfdfb', olcu: [0.24, 0.32, 0.2], yayil: 0.4, gram: 0.3 },
  seryum: { geo: () => cubuk(0.2), renk: '#fbf8e6', olcu: [0.07, 0.36, 0.07], yayil: 0.6, gram: 0.025 },
  asetat: { geo: cubuk, renk: '#ffffff', olcu: [0.1, 0.4, 0.1], yayil: 0.5, gram: 0.1 },
}
const M = new THREE.Matrix4()
const Q = new THREE.Quaternion()
const E = new THREE.Euler()
const P = new THREE.Vector3()
const S = new THREE.Vector3()

/** Dipte biriken veya kapta duran taneler. Tane sayısı kütleyle orantılıdır; yığın kabın dibine yayılır. */
export class Yigin {
  mesh: THREE.InstancedMesh
  private l: { r: number; a: number; e: THREE.Euler; k: number }[]
  private son = ''
  constructor(private madde: MaddeId, private R: number, private enCok = 900) {
    const b = BICIM[madde]
    this.mesh = new THREE.InstancedMesh(b.geo(), mal(b.renk), enCok)
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
    const r = rastgele(madde.length * 131 + 7)
    // Kabın dibini önce kaplayan, sonra ortada yükselen yığın
    this.l = Array.from({ length: enCok }, () => ({ r: Math.sqrt(r()), a: r() * 6.283, e: new THREE.Euler(r() * 6.3, r() * 6.3, (r() - 0.5) * 2.6), k: 0.7 + r() * 0.6 }))
  }
  /** olcek: ezilmiş katıda taneler küçüktür */
  yaz(gram: number, taban = 0, olcek = 1) {
    const im = `${gram.toFixed(1)}/${taban}/${olcek}`
    if (im === this.son) return
    this.son = im
    const b = BICIM[this.madde]
    const n = Math.min(this.enCok, Math.ceil(gram / b.gram / (olcek < 1 ? 0.6 : 1)))
    // 1 g dökme katı yaklaşık 0,9 mL yer tutar
    const boy = Math.max(0.12, (gram * 0.9) / (Math.PI * this.R * this.R))
    const dolu = Math.min(1, Math.sqrt(gram / 5))
    for (let i = 0; i < n; i++) {
      const t = this.l[i]
      const r = t.r * this.R * 0.94 * dolu
      const kubbe = 1.35 - 0.7 * t.r * t.r
      P.set(Math.cos(t.a) * r, taban + 0.1 + ((i % 97) / 97) * boy * kubbe, Math.sin(t.a) * r)
      const k = t.k * olcek
      // En üstteki taneler yatar
      E.set(t.e.x, t.e.y, t.e.z)
      this.mesh.setMatrixAt(i, M.compose(P, Q.setFromEuler(E), S.set(b.olcu[0] * k, b.olcu[1] * k, b.olcu[2] * k)))
    }
    this.mesh.count = n
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

/** Soğuyan çözeltide dipten büyüyen KNO₃ çubukları */
export class CubukBahcesi {
  mesh: THREE.InstancedMesh
  private l: { p: THREE.Vector3; q: THREE.Quaternion; boy: number; en: number; bas: number }[]
  constructor(private R: number, adet = 150) {
    this.mesh = new THREE.InstancedMesh(cubuk(0.16), mal('#f8fbfd', 0.12), adet)
    this.mesh.frustumCulled = false
    const r = rastgele(77)
    this.l = Array.from({ length: adet }, (_, i) => {
      const a = r() * 6.283
      const rr = Math.sqrt(r()) * R * 0.86
      // Çoğu yatık, bir bölümü dik büyür
      const egim = i % 3 ? 1.15 + r() * 0.4 : 0.25 + r() * 0.6
      const yon = r() * 6.283
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(egim) * Math.cos(yon), Math.cos(egim), Math.sin(egim) * Math.sin(yon)))
      return { p: new THREE.Vector3(Math.cos(a) * rr, 0.08 + r() * 0.35, Math.sin(a) * rr), q, boy: 1.2 + r() * 2.6, en: 0.09 + r() * 0.13, bas: r() * 0.55 }
    })
  }
  /** oran: 0-1, kristalin son büyüklüğüne göre */
  yaz(oran: number, taban: number) {
    let n = 0
    for (const t of this.l) {
      const b = Math.max(0, Math.min(1, (oran - t.bas) / (1 - t.bas)))
      if (b <= 0.01) continue
      let boy = t.boy * b ** 0.8
      P.set(0, 1, 0).applyQuaternion(t.q)
      // Cam duvara gelince büyüme durur
      for (let k = 0; k < 14 && Math.hypot(P.x * boy + t.p.x, P.z * boy + t.p.z) > this.R - 0.12; k++) boy *= 0.88
      P.multiplyScalar(boy / 2).add(t.p)
      P.y += taban
      const e = t.en * (0.5 + 0.5 * b)
      this.mesh.setMatrixAt(n++, M.compose(P, t.q, S.set(e, boy, e)))
    }
    this.mesh.count = n
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

/** Atılan kristalden her yöne yayılan sodyum asetat iğneleri */
export class IgneDemeti {
  mesh: THREE.InstancedMesh
  private l: { o: THREE.Vector3; q: THREE.Quaternion; yon: THREE.Vector3; boy: number; bas: number; en: number }[]
  constructor(R: number, private boyu: number, adet = 1500) {
    this.mesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.5, 1, 4).translate(0, 0.5, 0), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.35, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color('#dfeeff'), emissive: '#dbe8f5', emissiveIntensity: 0.1 }), adet)
    this.mesh.frustumCulled = false
    const r = rastgele(19)
    const yukari = new THREE.Vector3(0, 1, 0)
    // Önce atılan kristalden, sonra ilk iğnelerin uçlarından yeni demetler açılır
    const merkez = [{ o: new THREE.Vector3(0.3, boyu * 0.42, 0.4), bas: 0 }]
    for (let i = 0; i < 16; i++) {
      const a = r() * 6.283
      const rr = Math.sqrt(r()) * R * 0.75
      const o = new THREE.Vector3(Math.cos(a) * rr, r() * boyu, Math.sin(a) * rr)
      merkez.push({ o, bas: Math.min(0.7, o.distanceTo(merkez[0].o) * 0.13) })
    }
    this.l = Array.from({ length: adet }, (_, i) => {
      const m = merkez[i < adet * 0.2 ? 0 : 1 + (i % 16)]
      const yon = new THREE.Vector3(r() - 0.5, (r() - 0.5) * 1.1, r() - 0.5).normalize()
      // İğnenin camdan, dipten ve yüzeyden taşmadan uzayabileceği yol
      let boy = 0.8 + r() * 3.6
      for (let k = 0; k < 12; k++) {
        const u = yon.clone().multiplyScalar(boy).add(m.o)
        if (Math.hypot(u.x, u.z) < R - 0.04 && u.y > 0.03 && u.y < boyu - 0.03) break
        boy *= 0.82
      }
      return { o: m.o, yon, q: new THREE.Quaternion().setFromUnitVectors(yukari, yon), boy, bas: m.bas + r() * 0.08, en: 0.04 + r() * 0.06 }
    })
  }
  yaz(oran: number, taban: number, duzey: number) {
    let n = 0
    const k = duzey / this.boyu
    for (const t of this.l) {
      const b = Math.max(0, Math.min(1, ((oran - t.bas) / (1 - t.bas)) * 1.15))
      if (b <= 0.01) continue
      this.mesh.setMatrixAt(n++, M.compose(P.set(t.o.x, taban + t.o.y * k, t.o.z), t.q, S.set(t.en, t.boy * b * Math.min(1, k * 1.02), t.en)))
    }
    this.mesh.count = n
    this.mesh.instanceMatrix.needsUpdate = true
  }
}
