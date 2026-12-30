import * as THREE from 'three'
import { rastgele } from '@/kutuphane/rastgele'
import { MODEL } from './modeller'
import { HAVA, yukseklik } from './orman'

const uT = { value: 0 }
/** Post renkleri: koyudan açığa beş durak */
const POST = {
  geyik: [[0, 0.03, 0.016, 0.009], [0.35, 0.16, 0.07, 0.028], [0.55, 0.285, 0.135, 0.056], [0.75, 0.45, 0.27, 0.145], [1, 0.8, 0.68, 0.5]],
  kurt: [[0, 0.018, 0.018, 0.018], [0.3, 0.085, 0.075, 0.065], [0.5, 0.215, 0.178, 0.14], [0.72, 0.45, 0.38, 0.29], [1, 0.79, 0.73, 0.63]],
} as const
/** Kalça yüksekliği (m), adımın yarı açısı, bir adım çiftinin süresi (s) */
const YURUYUS = { geyik: { kalca: 0.66, aci: 0.3, sure: 1.25 }, kurt: { kalca: 0.46, aci: 0.34, sure: 0.95 } }
type Tur = keyof typeof POST
/** Ayak kaymasın diye yürüme hızı adım boyundan bulunur */
const hiz = (t: Tur) => (YURUYUS[t].kalca * YURUYUS[t].aci * 2 * Math.PI) / YURUYUS[t].sure

function postMalzemesi(tur: Tur) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0 })
  const y = YURUYUS[tur]
  const renk = POST[tur].map((r, i, l) => (i ? `c=mix(c,vec3(${r[1]},${r[2]},${r[3]}),smoothstep(${l[i - 1][0].toFixed(2)},${r[0].toFixed(2)},t));` : `vec3 c=vec3(${r[1]},${r[2]},${r[3]});`)).join('\n')
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = uT
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float golge,ton; attribute vec3 aHayvan; uniform float uT; varying float vGolge,vTon,vGor; varying vec3 vYer;`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; vGolge=golge; vTon=ton; vYer=position; vGor=aHayvan.z;
        { float on=step(-.05,position.x), sol=step(0.,position.z);
          float f=6.2832*(uT/${y.sure.toFixed(2)}+aHayvan.x)+(on>.5?0.:1.5708)+(sol>.5?0.:3.1416);
          float k=max(0.,${y.kalca.toFixed(2)}-position.y);
          transformed.x+=aHayvan.y*k*${y.aci.toFixed(2)}*sin(f);
          transformed.y+=aHayvan.y*.085*max(0.,cos(f))*smoothstep(.34,.02,position.y);
          transformed.y+=aHayvan.y*.012*sin(2.*f)*step(${y.kalca.toFixed(2)},position.y);
          float bas=smoothstep(.42,.95,position.x); transformed.y+=bas*(.022*sin(uT*.9+aHayvan.x*20.)+.012*sin(uT*2.3+aHayvan.x*9.)); }`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vGolge,vTon,vGor; varying vec3 vYer;\n${HAVA}
        float tr(vec3 p){ p=fract(p*.3183099+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float tg(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(tr(i),tr(i+vec3(1,0,0)),f.x),mix(tr(i+vec3(0,1,0)),tr(i+vec3(1,1,0)),f.x),f.y),mix(mix(tr(i+vec3(0,0,1)),tr(i+vec3(1,0,1)),f.x),mix(tr(i+vec3(0,1,1)),tr(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if(vGor<.995 && fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>=vGor) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 p=vYer+vec3(vYer.y*.35,0.,0.); float tuy=tg(p*vec3(26.,95.,95.))*.6+tg(p*vec3(60.,210.,210.))*.4;
          float t=vTon+(tuy-.5)*.13; ${renk}
          diffuseColor.rgb=c*(.82+.36*tuy)*mix(.42,1.,vGolge); }`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=hava(gl_FragColor.rgb,vViewPosition.z);')
  }
  m.customProgramCacheKey = () => `b8-post-${tur}`
  return m
}

interface Hayvan { model: string; tur: Tur; x: number; z: number; yon: number; k: number; faz: number; yurur?: boolean; gor: number }

/** Yürüyenlerin geçtiği şeritler; duranlar buralarda durmaz */
const SERIT = [-6.6, -14.4]
const KURT_SERIDI = -10.6
const YAKIN = -9

function geyikYerleri(): Hayvan[] {
  const r = rastgele(23)
  // İlk altısı elle: karede dengeli dursun
  const l: Hayvan[] = [
    { model: 'geyik-erkek', x: -2.9, z: -2.2, yon: 0.22 }, { model: 'geyik-otlar', x: 2.5, z: -3.6, yon: 2.85 }, { model: 'geyik-yurur', x: 5, z: SERIT[1], yon: 0, yurur: true },
    { model: 'geyik-disi', x: 1.2, z: -8.4, yon: 3.5 }, { model: 'geyik-otlar', x: -5.2, z: -4.6, yon: -0.35 }, { model: 'geyik-otlar', x: 4.4, z: -12.6, yon: 0.3 },
  ].map((h, i) => ({ tur: 'geyik', k: h.model === 'geyik-erkek' ? 1 : 0.96, faz: i * 0.37, gor: 0, ...h }) as Hayvan)
  for (let d = 0; l.length < 44 && d < 6000; d++) {
    const i = l.length
    const yurur = i % 6 === 2
    const z = yurur ? SERIT[(i / 6) & 1] : 1.2 - 20 * r() ** 0.85
    const x = (r() - 0.5) * 2 * (5.2 + (1 - z) * 0.27)
    if (!yurur && (SERIT.some((s) => Math.abs(z - s) < 1) || Math.abs(z - KURT_SERIDI) < 1.3 || (z > -1 && Math.abs(x) < 1.4))) continue
    if (l.some((h) => Math.abs(h.z - z) < 1.15 && Math.abs(h.x - x) < 2.5)) continue
    const model = yurur ? 'geyik-yurur' : i % 7 === 0 ? 'geyik-erkek' : r() < 0.62 ? 'geyik-otlar' : 'geyik-disi'
    l.push({ model, tur: 'geyik', x, z, yon: (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 1.1, k: 0.86 + r() * 0.16, faz: r(), yurur, gor: 0 })
  }
  return l.map((h) => ({ ...h, yon: h.yurur ? 0 : h.yon, model: (h.yurur ? 'geyik-disi' : h.model) + (h.z < YAKIN ? '-uzak' : '') }))
}
const KURTLAR: Hayvan[] = [
  { model: 'kurt-durur', x: -4.2, z: KURT_SERIDI, yurur: true }, { model: 'kurt-yatar', x: 6.4, z: -9.4, yon: 2.7 }, { model: 'kurt-iz', x: -6.6, z: KURT_SERIDI - 0.5, yurur: true },
  { model: 'kurt-durur', x: 3.2, z: -16.2, yon: 0.4 }, { model: 'kurt-durur', x: -9, z: KURT_SERIDI + 0.4, yurur: true }, { model: 'kurt-durur', x: 8.6, z: -12.4, yon: 3.4 },
].map((h, i) => ({ tur: 'kurt', yon: 0, k: 1.06, faz: i * 0.31, gor: 0, ...h }) as Hayvan)

export function hayvanlar() {
  const grup = new THREE.Group()
  const geyik = geyikYerleri()
  const mal = { geyik: postMalzemesi('geyik'), kurt: postMalzemesi('kurt') }
  const oruntu = new Map<string, { o: THREE.InstancedMesh; a: THREE.InstancedBufferAttribute; l: Hayvan[] }>()
  for (const h of [...geyik, ...KURTLAR.map((x) => ({ ...x }))]) {
    const e = oruntu.get(h.model)
    if (e) e.l.push(h)
    else oruntu.set(h.model, { l: [h] } as never)
  }
  for (const [ad, e] of oruntu) {
    const g = MODEL[ad][0].geo.clone()
    e.a = new THREE.InstancedBufferAttribute(new Float32Array(e.l.length * 3), 3)
    g.setAttribute('aHayvan', e.a)
    e.o = new THREE.InstancedMesh(g, mal[e.l[0].tur], e.l.length)
    e.o.castShadow = e.o.receiveShadow = true
    e.o.frustumCulled = false
    grup.add(e.o)
  }
  const kurt = [...oruntu.values()].flatMap((e) => e.l.filter((h) => h.tur === 'kurt')).sort((a, b) => KURTLAR.findIndex((k) => k.x === a.x) - KURTLAR.findIndex((k) => k.x === b.x))
  const yer = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const Y = new THREE.Vector3(0, 1, 0)
  const [p, s] = [new THREE.Vector3(), new THREE.Vector3()]
  const konum = (h: Hayvan) => {
    let x = h.x
    if (h.yurur) {
      const en = 12 - h.z * 0.4
      x = ((((h.x + uT.value * hiz(h.tur) * h.k + en) % (2 * en)) + 2 * en) % (2 * en)) - en
    }
    return p.set(x, yukseklik(x, h.z) - 0.02, h.z)
  }
  return {
    grup,
    guncelle(t: number, nGeyik: number, nKurt: number, hizi: number) {
      uT.value = t
      const yaklas = (h: Hayvan, hedef: number) => (h.gor = Math.abs(hedef - h.gor) <= hizi ? hedef : h.gor + Math.sign(hedef - h.gor) * hizi)
      geyik.forEach((h, i) => yaklas(h, i < nGeyik ? 1 : 0))
      kurt.forEach((h, i) => yaklas(h, i < nKurt ? 1 : 0))
      for (const { o, a, l } of oruntu.values()) {
        l.forEach((h, i) => {
          konum(h)
          yer.compose(p, q.setFromAxisAngle(Y, h.yon), s.setScalar(h.gor > 0 ? h.k : 0))
          o.setMatrixAt(i, yer)
          a.setXYZ(i, h.faz, h.yurur ? 1 : 0, h.gor)
        })
        o.instanceMatrix.needsUpdate = a.needsUpdate = true
        o.visible = l.some((h) => h.gor > 0)
      }
    },
    adlar(nKurt: number): Record<string, THREE.Vector3> {
      const l: Record<string, THREE.Vector3> = { Kızılgeyik: konum(geyik[1]).clone().setY(p.y + 1.35) }
      if (nKurt) l.Kurt = konum(kurt[1]).clone().setY(p.y + 1)
      return l
    },
  }
}
