import * as THREE from 'three'

/** Biyoloji sahnelerinin ortak yüzeyleri: ıslak doku, yarı saydam deri, damar. Uzunluklar cm'dir. */

const GURULTU = `
float okr(vec3 p){ p=fract(p*.3183099+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ogur(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(okr(i),okr(i+vec3(1,0,0)),f.x),mix(okr(i+vec3(0,1,0)),okr(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(okr(i+vec3(0,0,1)),okr(i+vec3(1,0,1)),f.x),mix(okr(i+vec3(0,1,1)),okr(i+vec3(1,1,1)),f.x),f.y),f.z); }
float okat(vec3 p){ return ogur(p)*.55+ogur(p*2.1+3.7)*.28+ogur(p*4.3+9.1)*.17; }`

/** Köşe gölgelendiricisine eklenen hareket. yer değişkenini (cm) değiştirir; her parçada aynıysa dikişler açılmaz. */
export interface Hareket {
  /** GLSL: vec3 oynat(vec3 yer, vec3 yon) */
  kod: string
  /** kod ayrıca vec3 oynatYon(vec3 yer, vec3 yon) tanımlıyorsa yüzey yönü de döner */
  yonlu?: boolean
  uniforms: Record<string, THREE.IUniform>
}
export interface DokuAyari {
  renk: string
  /** Lekeler halinde karışan ikinci renk ve payı */
  leke?: string
  lekePay?: number
  /** Lekenin sıklığı (1/cm) */
  siklik?: number
  /** Lif yönü: çizgili kas görünümü */
  lif?: THREE.Vector3
  lifSiklik?: number
  lifGuc?: number
  puruz?: number
  /** Yüzeydeki küçük girinti çıkıntı */
  kabarti?: number
  cila?: number
  saydam?: number
  hareket?: Hareket
  /** Işığın dokunun içinden geçmesi: kenarlar ve gölgeler bu renge döner */
  ic?: string
  ikiYuz?: boolean
  /** "ton" özniteliğinin 1 olduğu yerin rengi: kasın kiriş bölümü (B13) */
  tonRenk?: string
}

/** Islak canlı doku. Rengi ve kabartısı yüzeyin yerinden hesaplanır; doku dosyası gerekmez. */
export function doku(a: DokuAyari) {
  const m = new THREE.MeshPhysicalMaterial({
    color: a.renk, roughness: a.puruz ?? 0.42, clearcoat: a.cila ?? 0.55, clearcoatRoughness: 0.28, envMapIntensity: 0.75,
    transparent: a.saydam !== undefined, opacity: a.saydam ?? 1, side: a.ikiYuz ? THREE.DoubleSide : THREE.FrontSide,
  })
  const u = {
    uLeke: { value: new THREE.Color(a.leke ?? a.renk) }, uIc: { value: new THREE.Color(a.ic ?? '#5a0f0c') },
    uTon: { value: new THREE.Color(a.tonRenk ?? a.renk) },
    uLif: { value: (a.lif ?? new THREE.Vector3(0, 1, 0)).clone().normalize() },
  }
  m.userData.u = u
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, a.hareket?.uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float golge; varying float vGolge; varying vec3 vYer;\n${a.tonRenk ? 'attribute float ton; varying float vTon;' : ''}\n${a.hareket?.kod ?? ''}`)
      .replace('#include <beginnormal_vertex>', a.hareket?.yonlu ? 'vec3 objectNormal=oynatYon(position,normal);' : '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', `vec3 transformed=position; vYer=position; vGolge=golge;\n${a.tonRenk ? 'vTon=ton;' : ''}\n${a.hareket ? 'transformed=oynat(position,normal);' : ''}`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vGolge; varying vec3 vYer; uniform vec3 uLeke,uIc,uLif,uTon;\n${a.tonRenk ? 'varying float vTon;' : ''}\n${GURULTU}
        float oyuz(vec3 p){ vec3 q=p-uLif*dot(p,uLif); float t=dot(p,uLif);
          float l=${a.lif ? `ogur(vec3(q*${(a.lifSiklik ?? 9).toFixed(2)}+t*.35))` : '.5'};
          return okat(p*${((a.siklik ?? 1.2) * 3).toFixed(2)})*${a.lif ? '.45' : '1.'}+l*${(a.lif ? (a.lifGuc ?? 1) : 0).toFixed(2)}; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ol=okat(vYer*${(a.siklik ?? 1.2).toFixed(2)});
        diffuseColor.rgb=mix(diffuseColor.rgb,uLeke,smoothstep(${(1 - (a.lekePay ?? 0.45)).toFixed(2)}-.18,${(1 - (a.lekePay ?? 0.45)).toFixed(2)}+.18,ol));
        ${a.tonRenk ? 'diffuseColor.rgb=mix(diffuseColor.rgb,uTon*(.8+.3*ol),smoothstep(.15,.85,vTon+(ol-.5)*.5));' : ''}
        diffuseColor.rgb*=.86+.28*oyuz(vYer);
        diffuseColor.rgb=mix(diffuseColor.rgb*uIc*1.6,diffuseColor.rgb,smoothstep(.0,.95,vGolge));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e=.035; float h0=oyuz(vYer);
          vec3 g=vec3(oyuz(vYer+vec3(e,0,0))-h0,oyuz(vYer+vec3(0,e,0))-h0,oyuz(vYer+vec3(0,0,e))-h0)/e;
          vec3 gv=(viewMatrix*vec4(g,0.)).xyz; normal=normalize(normal-(gv-normal*dot(gv,normal))*${(a.kabarti ?? 0.03).toFixed(4)}); }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=mix(.45,1.,vGolge); reflectedLight.indirectSpecular*=mix(.2,1.,vGolge);')
      .replace('#include <opaque_fragment>', `float kn=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); outgoingLight+=uIc*kn*.55;\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => JSON.stringify([a.siklik, a.lif, a.lifSiklik, a.lifGuc, a.kabarti, a.lekePay, a.hareket?.kod.length, a.hareket?.yonlu, !!a.tonRenk])
  return m
}

/**
 * Yarı saydam yüzey (deri, akciğer, hücre zarı): karşıdan bakınca içi görünür, kenarları belirginleşir.
 * alt: bu yüksekliğin altında söner (cm)
 */
export function saydamYuzey({ renk, kenar = renk, ic = 0.05, dis = 0.75, us = 2.4, alt, arka, hareket, solma }: { renk: string; kenar?: string; ic?: number; dis?: number; us?: number; alt?: [number, number]; arka?: boolean; hareket?: Hareket; /** GLSL: saydamlığın çarpanı; vYer (cm) kullanılabilir */ solma?: string }) {
  const u = {
    uRenk: { value: new THREE.Color(renk) }, uKenar: { value: new THREE.Color(kenar) }, uIc: { value: ic }, uDis: { value: dis }, uKat: { value: 1 },
    uIsik: { value: new THREE.Vector3(-0.5, 0.75, 0.45).normalize() }, ...hareket?.uniforms,
  }
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: arka ? THREE.BackSide : THREE.FrontSide,
    vertexShader: `varying vec3 vN,vG,vYer; ${hareket?.kod ?? ''}
      void main(){ vec3 p=${hareket ? 'oynat(position,normal)' : 'position'}; vYer=position; vec4 g=modelViewMatrix*vec4(p,1.); vG=-g.xyz; vN=normalize(normalMatrix*${hareket?.yonlu ? 'oynatYon(position,normal)' : 'normal'}); gl_Position=projectionMatrix*g; }`,
    fragmentShader: `uniform vec3 uRenk,uKenar,uIsik; uniform float uIc,uDis,uKat; varying vec3 vN,vG,vYer;
      void main(){ vec3 n=normalize(vN)*${arka ? '-1.' : '1.'}; vec3 g=normalize(vG); float k=pow(1.-clamp(dot(n,g),0.,1.),${us.toFixed(2)});
        float i=max(0.,dot(n,uIsik)); float p=pow(max(0.,dot(reflect(-uIsik,n),g)),38.);
        vec3 r=mix(uRenk,uKenar,k)*(.62+.5*i)+p*.55; float a=mix(uIc,uDis,k)+p*.35;
        ${alt ? `a*=smoothstep(${alt[0].toFixed(2)},${alt[1].toFixed(2)},vYer.y+max(0.,abs(vYer.x)-24.)*9.);` : ''}
        ${solma ? `a*=${solma};` : ''}
        gl_FragColor=vec4(r,clamp(a*uKat,0.,1.)); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include'),
  })
  m.userData.u = u
  return m
}

/** Koyu, yumuşak geçişli stüdyo: anatomi modeli önünde durur */
export function studyo(ust = '#22365f', alt = '#0b1428') {
  const kok = new THREE.Group()
  const ana = new THREE.DirectionalLight('#fff3e6', 2.7)
  ana.position.set(-40, 70, 60)
  const dolgu = new THREE.DirectionalLight('#cfe0ff', 0.9)
  dolgu.position.set(60, 10, 50)
  const arkadan = new THREE.DirectionalLight('#9fc4ff', 1.6)
  arkadan.position.set(20, 50, -70)
  kok.add(ana, dolgu, arkadan)
  const t = document.createElement('canvas')
  t.width = 512
  t.height = 512
  const c = t.getContext('2d')!
  const g = c.createRadialGradient(256, 210, 20, 256, 256, 380)
  g.addColorStop(0, ust)
  g.addColorStop(1, alt)
  c.fillStyle = g
  c.fillRect(0, 0, 512, 512)
  const arka = new THREE.CanvasTexture(t)
  arka.colorSpace = THREE.SRGBColorSpace
  return { kok, arka, cevreGucu: 0.55 }
}

/** Alyuvar: ortası çukur disk (Evans ve Fung, 1972). boy: çap */
export function alyuvarGeo(cap: number, parca = 20) {
  const R = cap / 2
  const n: THREE.Vector2[] = []
  const z = (x: number) => (R / 3.91) * 0.5 * Math.sqrt(Math.max(0, 1 - x * x)) * (0.81 + 7.83 * x * x - 4.39 * x ** 4)
  for (let i = 0; i <= 9; i++) n.push(new THREE.Vector2(R * Math.sin((i / 9) * (Math.PI / 2)), -z(Math.sin((i / 9) * (Math.PI / 2)))))
  for (let i = 8; i >= 0; i--) n.push(new THREE.Vector2(R * Math.sin((i / 9) * (Math.PI / 2)), z(Math.sin((i / 9) * (Math.PI / 2)))))
  const g = new THREE.LatheGeometry(n, parca)
  g.computeVertexNormals()
  return g
}
