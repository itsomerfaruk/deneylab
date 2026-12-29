import * as THREE from 'three'

export function tuval(w: number, h: number, ciz: (c: CanvasRenderingContext2D, w: number, h: number) => void, renkMi = true) {
  const t = document.createElement('canvas')
  t.width = w
  t.height = h
  ciz(t.getContext('2d')!, w, h)
  const d = new THREE.CanvasTexture(t)
  if (renkMi) d.colorSpace = THREE.SRGBColorSpace
  d.anisotropy = 8
  return d
}

export const YAZI = '"Inter Variable", "Inter", Arial, sans-serif'

/** Tekrarlanabilir rastgele sayı: sahne her açılışta aynı görünür */
export function rastgele(tohum: number) {
  let s = tohum
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

/** Gerçek tahta gibi: halkalar cismin içinden geçer, her yüzde o yüzün kesitini gösterir. */
export function ahsap() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.68, color: '#ffffff' })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=position;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vYer;
        float kr(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
        float gur(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(mix(kr(i),kr(i+vec3(1,0,0)),f.x),mix(kr(i+vec3(0,1,0)),kr(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(kr(i+vec3(0,0,1)),kr(i+vec3(1,0,1)),f.x),mix(kr(i+vec3(0,1,1)),kr(i+vec3(1,1,1)),f.x),f.y),f.z); }`,
      )
      .replace(
        '#include <color_fragment>',
        `vec3 y=vYer; float b=gur(vec3(y.x*.35,y.y*1.3,y.z*1.3))*.5+gur(vec3(y.x*.9,y.yz*3.))*.12;
         float r=length(vec2(y.y+3.4,y.z-1.5)+b*.55); float h=fract(r*2.6);
         float yaz=smoothstep(.35,.92,h)*(1.-smoothstep(.94,1.,h));
         float lif=gur(vec3(y.x*2.2,y.y*46.,y.z*46.));
         vec3 acik=vec3(.80,.56,.33), koyu=vec3(.56,.31,.145);
         diffuseColor.rgb=mix(acik,koyu,yaz*.72)*(.87+.2*lif)*(.93+.14*gur(y*1.1));`,
      )
  }
  return m
}

/** Fırçalanmış metal: ince yatay çizgiler pürüzlülüğü ve yüzeyi değiştirir */
export function firca(renk: string, puruz: number, tohum: number) {
  const r = rastgele(tohum)
  const d = tuval(512, 512, (c, w, h) => {
    c.fillStyle = '#808080'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 5200; i++) {
      const g = Math.floor(96 + r() * 80)
      c.fillStyle = `rgba(${g},${g},${g},.35)`
      c.fillRect(r() * w - 80, r() * h, 60 + r() * 240, 1)
    }
  }, false)
  d.wrapS = d.wrapT = THREE.RepeatWrapping
  return new THREE.MeshStandardMaterial({ color: renk, metalness: 1, roughness: puruz, roughnessMap: d, bumpMap: d, bumpScale: 0.35 })
}

/** Yumuşak yer gölgesi */
export function golge(w: number, d: number, guc = 0.5, ic = 0.35) {
  const t = tuval(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 64 * ic, 64, 64, 64)
    g.addColorStop(0, `rgba(12,20,48,${guc})`)
    g.addColorStop(0.45, `rgba(12,20,48,${guc * 0.42})`)
    g.addColorStop(1, 'rgba(12,20,48,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.02
  return m
}

const YEDI = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg']
/** Yedi parçalı gösterge rakamı */
export function rakam(c: CanvasRenderingContext2D, n: number, x: number, y: number, w: number, h: number, renk: string) {
  const k = w * 0.17
  const y2 = h / 2
  const s: Record<string, [number, number, number, number]> = {
    a: [k, 0, w - 2 * k, k], g: [k, y2 - k / 2, w - 2 * k, k], d: [k, h - k, w - 2 * k, k],
    f: [0, k, k, y2 - 1.4 * k], b: [w - k, k, k, y2 - 1.4 * k], e: [0, y2 + 0.4 * k, k, y2 - 1.4 * k], c: [w - k, y2 + 0.4 * k, k, y2 - 1.4 * k],
  }
  c.save()
  c.translate(x, y)
  c.transform(1, 0, -0.09, 1, h * 0.09, 0)
  c.fillStyle = renk
  for (const p of YEDI[n]) c.fillRect(...s[p])
  c.restore()
}
