import * as THREE from 'three'
import { rastgele } from '@/kutuphane/rastgele'
import type { Kalite } from '@/sahne3b/cihaz'
import type { Duzen, Ortam } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { gorunen } from '../Sema'
import { hayvanlar } from './hayvanlar'
import { dokuYap, type BitkiAdi } from './modeller'

/** Uzunluklar metredir. +z kameraya doğrudur. */
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const yum = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Çayır düzdür, arkada yamaç yükselir */
export const yukseklik = (x: number, z: number) =>
  0.16 * Math.sin(x * 0.21 + 1) * Math.cos(z * 0.19) + 0.07 * Math.sin(x * 0.63 + z * 0.4) + yum(-20, -105, z) * (21 + 5 * Math.sin(x * 0.045 + 0.6)) + yum(9, 26, Math.abs(x)) * 1.3

/** Ortak hava: uzaktaki her şey gök rengine döner */
export const HAVA = `vec3 hava(vec3 r, float d){ return mix(r, vec3(.60,.71,.82), 1.-exp(-max(0.,d-46.)*.0062)); }`
const PAY = {
  uB: { value: 0.7 }, uKuru: { value: 0 }, uT: { value: 0 },
}

function gokyuzu() {
  const t = document.createElement('canvas')
  t.width = 1024
  t.height = 512
  const c = t.getContext('2d')!
  const g = c.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0, '#6f9fd0')
  g.addColorStop(0.45, '#b4cfe6')
  g.addColorStop(1, '#dde8ee')
  c.fillStyle = g
  c.fillRect(0, 0, 1024, 512)
  const r = rastgele(5)
  c.filter = 'blur(13px)'
  for (let k = 0; k < 9; k++) {
    const [x, y, w] = [r() * 1024, 12 + r() * 110, 70 + r() * 120]
    for (let i = 0; i < 16; i++) {
      c.fillStyle = `rgba(255,255,255,${0.16 + r() * 0.2})`
      c.beginPath()
      c.ellipse(x + (r() - 0.5) * w * 2, y + (r() - 0.5) * 16, 22 + r() * w * 0.4, 7 + r() * 12, 0, 0, 7)
      c.fill()
    }
  }
  const d = new THREE.CanvasTexture(t)
  d.colorSpace = THREE.SRGBColorSpace
  return d
}
export function ormanOrtami(kalite: Kalite): Ortam {
  const gunes = new THREE.DirectionalLight('#fff0d8', 3.1)
  gunes.position.set(-26, 44, 26)
  gunes.target.position.set(0, 0, -8)
  gunes.castShadow = true
  gunes.shadow.mapSize.setScalar([1024, 2048, 2048][kalite])
  Object.assign(gunes.shadow.camera, { left: -19, right: 19, top: 17, bottom: -15, near: 5, far: 110 })
  gunes.shadow.radius = 2.4
  gunes.shadow.blurSamples = 8
  gunes.shadow.bias = -0.0004
  const gok = new THREE.HemisphereLight('#bcd6f2', '#5a5f33', 1.15)
  return { kok: new THREE.Group().add(gunes, gunes.target, gok), arka: gokyuzu(), cevreGucu: 0.25 }
}

function zemin() {
  const [NX, NZ] = [90, 100]
  const g = new THREE.PlaneGeometry(1, 1, NX, NZ)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = 0.5 - p.getY(i)
    const z = 12 - 122 * v ** 1.5
    const x = -p.getX(i) * (52 + 130 * v ** 1.5)
    p.setXYZ(i, x, yukseklik(x, z), z)
  }
  g.computeVertexNormals()
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, PAY)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vYer; uniform float uB,uKuru;\n${HAVA}
        float zr(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
        float zg(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(zr(i),zr(i+vec2(1,0)),f.x),mix(zr(i+vec2(0,1)),zr(i+vec2(1,1)),f.x),f.y); }
        float zk(vec2 p){ return zg(p)*.5+zg(p*2.13+7.)*.27+zg(p*4.7+3.)*.15+zg(p*11.+1.)*.08; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q=vYer.xz; float a=zk(q*.55), i=zk(q*vec2(7.,5.)), u=zk(q*vec2(26.,17.));
        vec3 toprak=mix(vec3(.100,.066,.036),vec3(.205,.150,.088),i)*(.72+.56*u);
        vec3 yaprak=mix(vec3(.155,.082,.032),vec3(.30,.18,.07),u); toprak=mix(toprak,yaprak,smoothstep(.56,.66,zk(q*3.1+9.))*.6);
        vec3 cim=mix(vec3(.060,.110,.020),vec3(.175,.245,.050),i*.6+u*.4); cim=mix(cim,mix(vec3(.20,.16,.06),vec3(.36,.30,.13),i),uKuru*.55);
        float ort=smoothstep(.62-uB*.62,.86-uB*.62,a+.16*(i-.5));
        ort=mix(ort,.55,smoothstep(-22.,-30.,vYer.z));
        diffuseColor.rgb=mix(toprak,cim,ort)*(1.-.45*smoothstep(-19.,-27.,vYer.z));`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=hava(gl_FragColor.rgb,vViewPosition.z);')
  }
  const o = new THREE.Mesh(g, m)
  o.receiveShadow = true
  return o
}

interface Yer { x: number; z: number; k: number; r: number; t: number }
/** Kameraya dönük bitki resimleri. boy: gerçek yükseklik; sira 1'e yaklaştıkça bitki azalınca önce o yok olur */
function levhalar(ad: BitkiAdi, boy: number, l: Yer[], { otlar, kuru, golge }: { otlar?: boolean; kuru?: boolean; golge?: boolean } = {}) {
  const d = dokuYap(ad)
  const r = d.image as HTMLImageElement
  const g = new THREE.PlaneGeometry((boy * r.width) / r.height, boy).translate(0, boy / 2 - boy * 0.025, 0)
  const m = new THREE.MeshBasicMaterial({ map: d, alphaTest: otlar ? 0.42 : 0.5, side: THREE.DoubleSide })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, PAY)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aBitki; uniform float uB,uKuru,uT; varying float vUzak;`)
      .replace('#include <begin_vertex>', `vec3 transformed=position;
        ${otlar ? `float pay=uB*${kuru ? 'uKuru*.55' : '(1.-uKuru*.38)'};
        float boy_=clamp((pay*1.22-aBitki.x)*9.,0.,1.); transformed*=boy_*(.42+.72*uB);` : ''}
        float ruz=uv.y*uv.y; transformed.x+=ruz*${otlar ? '.045' : '.10'}*sin(uT*1.1+aBitki.y*6.283+instanceMatrix[3].x*.35);`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvUzak=-mvPosition.z;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vUzak;\n${HAVA}`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=hava(gl_FragColor.rgb,vUzak);')
  }
  m.customProgramCacheKey = () => `b8-levha-${otlar}-${kuru}`
  const o = new THREE.InstancedMesh(g, m, l.length)
  const a = new Float32Array(l.length * 2)
  const y = new THREE.Matrix4()
  const c = new THREE.Color()
  l.forEach((p, i) => {
    y.makeScale(p.r > 0.5 ? p.k : -p.k, p.k, 1).setPosition(p.x, yukseklik(p.x, p.z), p.z)
    o.setMatrixAt(i, y)
    a.set([p.t, p.r], i * 2)
    const t = 1.0 + 0.34 * ((p.r * 7.3) % 1)
    o.setColorAt(i, c.setRGB(t * 1.04, t, t * 0.94))
  })
  g.setAttribute('aBitki', new THREE.InstancedBufferAttribute(a, 2))
  o.frustumCulled = false
  o.castShadow = !!golge
  return o
}

/** Ağaçların yerleri: çayırın iki yanı, arkada orman kenarı ve yamaç boyunca sıralar */
function agaclar() {
  const r = rastgele(17)
  const l: Yer[] = [{ x: -9.6, z: -5.5, k: 0.98, r: 0.8, t: 0 }, { x: 10.4, z: -8.5, k: 0.92, r: 0.2, t: 1 }, { x: -13.4, z: -13, k: 1, r: 0.3, t: 2 }, { x: 14.6, z: -15.5, k: 1.04, r: 0.7, t: 3 }]
  for (let s = 0; s < 13; s++) {
    const z = -23.5 - s * 3.2 - s * s * 0.28
    const en = 17 + -z * 0.42
    const n = Math.round((2 * en) / (3.3 + s * 0.18))
    for (let i = 0; i < n; i++) l.push({ x: -en + ((i + 0.5 + (r() - 0.5) * 0.7) * 2 * en) / n, z: z + (r() - 0.5) * 2.4, k: 0.72 + r() * 0.42, r: r(), t: Math.floor(r() * 4) })
  }
  return l.sort((a, b) => b.z - a.z)
}
function serp(n: number, tohum: number, en: number, k: [number, number], on = 6.5, arka = -24): Yer[] {
  const r = rastgele(tohum)
  return Array.from({ length: n }, () => {
    const u = r() ** 0.8
    const z = on - (on - arka) * u
    return { x: (r() - 0.5) * 2 * (en + (on - z) * 0.32), z, k: k[0] + r() * (k[1] - k[0]), r: r(), t: r() }
  }).sort((a, b) => b.z - a.z)
}

export function ormanDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const TUR: [BitkiAdi, number][] = [['mese1', 12.5], ['cam1', 15.5], ['mese2', 13.5], ['cam2', 14.5]]
  const ag = agaclar()
  grup.add(zemin(), ...TUR.map(([ad, boy], i) => levhalar(ad, boy, ag.filter((a) => a.t === i), { golge: true })))
  // Orman kenarındaki çalılar kalıcıdır; çayırdaki fidanlar bitki miktarıyla azalır
  grup.add(levhalar('fidan', 1.9, serp(70, 31, 14, [0.8, 1.7], -20.5, -30)))
  grup.add(levhalar('fidan', 1.25, serp(46, 9, 8, [0.55, 1.1], -3, -20), { otlar: true }))
  grup.add(levhalar('ot1', 0.72, serp(1500, 3, 7.4, [0.55, 1.15]), { otlar: true }), levhalar('ot2', 0.72, serp(280, 4, 7.4, [0.6, 1.15]), { otlar: true }))
  grup.add(levhalar('otKuru', 0.72, serp(1500, 6, 7.4, [0.5, 1.05]), { otlar: true, kuru: true }))
  const h = hayvanlar()
  grup.add(h.grup)

  const gor = { b: 0.7, kuru: 0 }
  // Kareye sığacak alan: önde 12 metrelik çayır, üstte ağaçların gövdesi
  const kose = [V(-6.1, 0, 0), V(6.1, 0, 0), V(-6.1, 6.9, 0), V(6.1, 6.9, 0)]
  return {
    grup,
    guncelle(b) {
      const [hb, hk] = [b.o.b / 100, b.yagis === 'az' ? 1 : 0]
      const k = b.hareketli ? 0.14 : 1
      gor.b += (hb - gor.b) * k
      gor.kuru += (hk - gor.kuru) * k * 0.6
      if (!b.hareketli) gor.kuru = hk
      PAY.uB.value = gor.b
      PAY.uKuru.value = gor.kuru
      PAY.uT.value = b.zaman
      const s = gorunen(b)
      h.guncelle(b.zaman, s.geyik, s.kurt, b.hareketli ? 0.12 : 1)
    },
    kadraj: () => ({ n: kose, egim: 0.105 }),
    adlar: (b) => h.adlar(gorunen(b).kurt),
  }
}
