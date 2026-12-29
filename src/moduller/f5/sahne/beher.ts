import * as THREE from 'three'

/**
 * Cam beher ve içindeki sıvı. Işın camın dış yüzünden girer; dış cam, iç cam ve sıvı yüzeyinde Snell yasasına göre
 * kırılır, Fresnel oranında yansır. Kabın içindeki cisim çözümlü olarak kesilir, rengi "uCisimler" görüntüsünden alınır.
 * Bütün uzunluklar cm'dir; koordinatlar beherin alt merkezine göredir.
 */
export interface BeherOlcu {
  Ro: number
  Ri: number
  H: number
  tb: number
}

export const SIVI_GORUNUM = {
  // emme: 1 cm'de her renkten soğurulan pay
  su: { n: 1.333, emme: [0.034, 0.011, 0.006] },
  'tuzlu-su': { n: 1.378, emme: [0.034, 0.013, 0.011] },
  zeytinyagi: { n: 1.468, emme: [0.014, 0.034, 0.3] },
} as const

const dortgen = /* glsl */ `
  varying vec3 vP; varying vec3 vN; varying float vDudak;
  attribute float dudak;
  void main(){
    vDudak = dudak; vP = position; vN = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }`

/** Arka planı ve çevreyi okuyan ortak parçalar */
export const ORTAK = /* glsl */ `
  uniform sampler2D uArka; uniform sampler2D uGenis; uniform samplerCube uCevre;
  uniform mat4 uVP; uniform mat4 uGenisVP; uniform vec3 uMerkez; uniform vec3 uKam; uniform float uDuvarZ; uniform float uCevreGuc;
  float fresnel(float c, float n1, float n2){
    float r0=(n1-n2)/(n1+n2); r0*=r0; return r0+(1.-r0)*pow(clamp(1.-c,0.,1.),5.);
  }
  vec3 cevre(vec3 d){ return min(textureCube(uCevre, d).rgb, vec3(7.))*uCevreGuc; }
  vec2 ekrana(mat4 m, vec3 p){ vec4 c=m*vec4(p+uMerkez,1.); return c.w>0. ? c.xy/c.w*.5+.5 : vec2(-9.); }
  float icinde(vec2 u, float k){ vec2 a=smoothstep(vec2(0.),vec2(k),u)*smoothstep(vec2(0.),vec2(k),1.-u); return a.x*a.y; }
  /* Kaptan çıkan ışının masaya veya duvara çarptığı yerin rengi */
  vec3 arkaplan(vec3 p, vec3 d){
    float t=1e5;
    if(d.y<-1e-3) t=min(t,(-uMerkez.y-p.y)/d.y);
    if(d.z<-1e-3) t=min(t,(uDuvarZ-uMerkez.z-p.z)/d.z);
    if(t>9e4) return cevre(d);
    vec3 q=p+d*max(t,0.);
    vec2 g=ekrana(uGenisVP,q); vec2 u=ekrana(uVP,q);
    float ig=icinde(g,.06), iu=icinde(u,.02);
    vec3 c=mix(cevre(d)*.6, texture2D(uGenis,clamp(g,.002,.998)).rgb, ig);
    return mix(c, texture2D(uArka,clamp(u,.001,.999)).rgb, iu);
  }`

const parca = /* glsl */ `
  precision highp float;
  varying vec3 vP; varying vec3 vN; varying float vDudak;
  ${ORTAK}
  uniform sampler2D uCisimler;
  uniform float uRo,uRi,uH,uTb,uL,uN,uDalga,uZaman; uniform vec3 uEmme;
  uniform int uTur; uniform vec3 uCMerkez; uniform vec3 uCYari; uniform vec2 uDonme; uniform float uIp; uniform vec2 uGovde;
  const float NCAM=1.473; const vec3 ECAM=vec3(.055,.030,.036);

  /* 0 hava, 1 cam, 2 sıvı */
  int ortam(vec3 p){
    float r=length(p.xz);
    if(p.y>uTb && r<uRi) return p.y<uL ? 2 : 0;
    if(r<uRo && p.y>0. && p.y<uH) return 1;
    return 0;
  }
  float indis(int m){ return m==1 ? NCAM : m==2 ? uN : 1.; }
  vec2 silindir(vec3 p, vec3 d, float R){
    float a=dot(d.xz,d.xz), b=dot(p.xz,d.xz), c=dot(p.xz,p.xz)-R*R, k=b*b-a*c;
    if(a<1e-8||k<0.) return vec2(1e5); k=sqrt(k); return vec2(-b-k,-b+k)/a;
  }
  /* Dalga ve camın kenarında tırmanan sıvı (menisküs) */
  vec3 yuzeyNormali(vec3 p){
    float r=length(p.xz)+1e-4; vec2 e=p.xz/r;
    float k=3.2, h=uDalga*(cos(r*k-uZaman*13.)*k+.45*cos(dot(p.xz,vec2(1.9,2.6))-uZaman*9.)*3.2);
    float m=.62*exp(-(uRi-r)/.16);
    return normalize(vec3(-e.x*(h+m),1.,-e.y*(h+m)));
  }
  /* Cismin (veya ipinin) yarı yolda kesildiği uzaklık */
  float cisimKes(vec3 p, vec3 d, float son){
    if(uTur==0) return 1e5;
    vec3 q=p-uCMerkez; float t=1e5;
    if(uTur==1){
      vec3 o=vec3(uDonme.x*q.x-uDonme.y*q.z,q.y,uDonme.y*q.x+uDonme.x*q.z), v=vec3(uDonme.x*d.x-uDonme.y*d.z,d.y,uDonme.y*d.x+uDonme.x*d.z);
      vec3 iv=1./(v+vec3(1e-6)), a=(-uCYari-o)*iv, b=(uCYari-o)*iv, mn=min(a,b), mx=max(a,b);
      float t0=max(mn.x,max(mn.y,mn.z)), t1=min(mx.x,min(mx.y,mx.z)); if(t0<t1&&t1>0.) t=max(t0,0.);
    } else if(uTur==2){
      /* dar gövde ve ondan taşan kapak: iki silindir */
      float iy=1./(d.y+1e-6), a=(-uCYari.y-q.y)*iy, k=(uGovde.y-q.y)*iy, b=(uCYari.y-q.y)*iy;
      vec2 s=silindir(q,d,uGovde.x); float t0=max(s.x,min(a,k)), t1=min(s.y,max(a,k)); if(s.x<9e4&&t0<t1&&t1>0.) t=max(t0,0.);
      s=silindir(q,d,uCYari.x); t0=max(s.x,min(k,b)); t1=min(s.y,max(k,b)); if(s.x<9e4&&t0<t1&&t1>0.) t=min(t,max(t0,0.));
    } else {
      float b=dot(q,d), k=b*b-dot(q,q)+uCYari.x*uCYari.x; if(k>0.){ k=sqrt(k); if(-b+k>0.) t=max(-b-k,0.); }
    }
    if(uIp>.5){ /* ip ve kanca: eksenden geçen, bakışa dik düzlem */
      vec2 n=normalize(uKam.xz-uMerkez.xz-uCMerkez.xz); float pay=dot(d.xz,n);
      float ti=-dot(q.xz,n)/pay; vec3 s=q+d*ti;
      if(ti>0.&&abs(dot(s.xz,vec2(-n.y,n.x)))<.42&&s.y>uCYari.y-.02) t=min(t,ti);
    }
    return t<son ? t : 1e5;
  }
  vec4 cisimRengi(vec3 q){
    /* Işığın yan yüzde değdiği nokta kameradan kenar çizgisinde görünür; örnek biraz içeriden alınır */
    vec3 e=q-uCMerkez; bool govde=abs(e.y)<uCYari.y+.01; if(uTur>0&&govde) q=uCMerkez+e*vec3(.955,.985,.955);
    vec2 u=ekrana(uVP,q); vec4 c=texture2D(uCisimler,u);
    if(c.a<.5&&uTur>0){ vec2 m=ekrana(uVP,uCMerkez); if(length(q.xz-uCMerkez.xz)>.5||q.y<uCMerkez.y+uCYari.y) c=texture2D(uCisimler,mix(u,m,.02)); }
    if(c.a<.35) c=vec4(0.);
    return c;
  }
  /* Ağız kenarı ve dökme ağzı: ince cam, kalın ve parlak kenar */
  vec3 dudakRengi(vec3 d, vec3 n){
    float c=abs(dot(d,n)); vec3 k=refract(d,n,1./NCAM);
    vec3 a=arkaplan(vP,normalize(mix(d,k,.55)));
    a*=mix(vec3(.62,.74,.76),vec3(.97),smoothstep(.05,.75,c));
    return a*(1.-fresnel(c,1.,NCAM))+cevre(reflect(d,n))*fresnel(c,1.,NCAM)*1.35;
  }
  void main(){
    vec3 d=normalize(vP-(uKam-uMerkez)), p=vP, n=normalize(vN);
    if(dot(d,n)>0.) n=-n;
    vec3 L=vec3(0.), T=vec3(1.); int m=0; bool bitti=false;
    if(vDudak>.75){ gl_FragColor=vec4(dudakRengi(d,n),1.); bitti=true; }
    else if(vDudak>=0.){ /* dış cam yüzü */
      float f=fresnel(-dot(d,n),1.,NCAM); L+=f*cevre(reflect(d,n)); T*=1.-f;
      d=refract(d,n,1./NCAM); m=1; p+=d*.004;
    }
    if(!bitti){
      for(int i=0;i<ADIM_SAYISI;i++){
        /* sıradaki sınır */
        vec2 a=silindir(p,d,uRo), b=silindir(p,d,uRi); float iy=1./(abs(d.y)<1e-5?1e-5:d.y), t=1e5; int kim=0;
        const float E=.0015;
        if(a.x>E&&a.x<t){t=a.x;kim=1;} if(a.y>E&&a.y<t){t=a.y;kim=1;}
        if(b.x>E&&b.x<t){t=b.x;kim=2;} if(b.y>E&&b.y<t){t=b.y;kim=2;}
        float y; y=(0.-p.y)*iy; if(y>E&&y<t){t=y;kim=3;} y=(uTb-p.y)*iy; if(y>E&&y<t){t=y;kim=4;}
        y=(uL-p.y)*iy; if(y>E&&y<t){t=y;kim=5;} y=(uH-p.y)*iy; if(y>E&&y<t){t=y;kim=6;}
        if(t>9e4) break;
        if(m!=1){
          float c=cisimKes(p,d,t);
          if(c<9e4){ vec3 q=p+d*c; vec4 r=cisimRengi(q); if(m==2) T*=exp(-uEmme*c); L+=T*r.rgb; T*=1.-r.a;
            if(r.a>.98){ T=vec3(0.); break; }
            /* saydam bölümden devam: aynı kesit bir daha sayılmaz */
            if(m==2) T*=exp(uEmme*c); }
        }
        vec3 h=p+d*t; int s=ortam(h+d*.0012);
        T*=exp(-(m==2?uEmme:m==1?ECAM:vec3(0.))*t);
        p=h; if(s==m) continue;
        vec3 nn= kim==1||kim==2 ? vec3(normalize(h.xz),0.).xzy : kim==5 ? yuzeyNormali(h) : vec3(0.,1.,0.);
        if(dot(nn,d)>0.) nn=-nn;
        float n1=indis(m), n2=indis(s), c=-dot(d,nn); vec3 k=refract(d,nn,n1/n2);
        if(dot(k,k)<.1){ d=reflect(d,nn); T*=.985; p+=d*.002; continue; } /* tam yansıma */
        float f=fresnel(n1>n2 ? -dot(k,nn) : c,n1,n2);
        vec3 ya=reflect(d,nn); if(f*max(T.r,T.g)>.004) L+=T*f*(kim==5&&m==0? mix(cevre(ya),arkaplan(h,ya),.35):cevre(ya))*(m==0?1.:.55);
        T*=1.-f; d=normalize(k); m=s;
        if(m==0&&(length(h.xz)>uRo-.01||h.y<.01||h.y>uH-.01)) break;
      }
      if(max(T.r,max(T.g,T.b))>.002) L+=T*arkaplan(p,d);
      gl_FragColor=vec4(L,1.);
    }
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

/** Beherin görünen dış yüzü: yuvarlak dip köşesi, dışa kıvrılan ağız, dökme ağzı ve ağzı kapatan görünmez kapak. */
export function beherGeometrisi({ Ro, Ri, H }: BeherOlcu, gaga: number): THREE.BufferGeometry {
  const k = Ro * 0.17
  const o = Ro / 4.75
  const nokta: [number, number, number][] = [[0.001, 0, 0]]
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    nokta.push([Ro - k + k * Math.sin(a), k - k * Math.cos(a), 0])
  }
  const boyunY = H - 0.95 * o
  for (let i = 1; i <= 6; i++) nokta.push([Ro, k + ((boyunY - k) * i) / 6, 0])
  for (let i = 1; i <= 6; i++) {
    const x = i / 6
    nokta.push([Ro + 0.36 * o * x * x, boyunY + 0.8 * o * x, x])
  }
  // Ağız kenarının yuvarlağı
  const yr = 0.15 * o
  const mx = Ro + 0.36 * o - yr
  const my = H - yr
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI
    nokta.push([mx + yr * Math.cos(a), my + yr * Math.sin(a), 1])
  }
  nokta.push([Ri, H - 0.62 * o, 1])
  const N = 128
  const P: number[] = []
  const D: number[] = []
  const I: number[] = []
  const M = nokta.length
  for (let j = 0; j <= N; j++) {
    const aci = (j / N) * Math.PI * 2
    let fark = Math.atan2(Math.sin(aci - gaga), Math.cos(aci - gaga))
    fark = Math.exp(-((fark / 0.2) ** 2))
    for (const [r, y, u] of nokta) {
      const it = fark * Math.max(0, u) ** 1.5 * 0.85 * o
      P.push(Math.cos(aci) * (r + it), y - fark * u * 0.12 * o, Math.sin(aci) * (r + it))
      D.push(u > 0.99 ? 1 : u)
    }
  }
  for (let j = 0; j < N; j++)
    for (let i = 0; i < M - 1; i++) {
      const a = j * M + i
      const b = a + M
      I.push(a, a + 1, b, b, a + 1, b + 1)
    }
  // Ağızdan içeri bakan ışınların başladığı düz kapak
  const merkez = P.length / 3
  P.push(0, H - 0.62 * o, 0)
  D.push(-1)
  for (let j = 0; j <= N; j++) {
    const a = (j / N) * Math.PI * 2
    P.push(Math.cos(a) * Ri, H - 0.62 * o, Math.sin(a) * Ri)
    D.push(-1)
  }
  for (let j = 0; j < N; j++) I.push(merkez, merkez + j + 2, merkez + j + 1)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
  g.setAttribute('dudak', new THREE.Float32BufferAttribute(D, 1))
  g.setIndex(I)
  g.computeVertexNormals()
  return g
}

export type Ortak = Record<string, THREE.IUniform>
/** Bütün cam parçaların paylaştığı, her karede bir kez güncellenen değerler */
export const ortakDegerler = (): Ortak => ({
  uArka: { value: null },
  uGenis: { value: null },
  uCevre: { value: null },
  uVP: { value: new THREE.Matrix4() },
  uGenisVP: { value: new THREE.Matrix4() },
  uKam: { value: new THREE.Vector3() },
  uDuvarZ: { value: -20 },
  uCevreGuc: { value: 1 },
  uCisimler: { value: null },
})

export function beherMalzemesi(o: BeherOlcu, ortak: Ortak, merkez: THREE.Vector3, adim: number) {
  return new THREE.ShaderMaterial({
    vertexShader: dortgen,
    fragmentShader: parca,
    defines: { ADIM_SAYISI: adim },
    side: THREE.DoubleSide,
    uniforms: {
      ...ortak,
      uMerkez: { value: merkez },
      uRo: { value: o.Ro },
      uRi: { value: o.Ri },
      uH: { value: o.H },
      uTb: { value: o.tb },
      uL: { value: 0 },
      uN: { value: 1.333 },
      uEmme: { value: new THREE.Vector3() },
      uDalga: { value: 0 },
      uZaman: { value: 0 },
      uTur: { value: 0 },
      uCMerkez: { value: new THREE.Vector3() },
      uCYari: { value: new THREE.Vector3() },
      uDonme: { value: new THREE.Vector2(1, 0) },
      uIp: { value: 0 },
      uGovde: { value: new THREE.Vector2() },
    },
  })
}

/** İnce cam veya sıvı parçalar (boru, akan su): arkasını hafifçe kırar, kenarı koyulaşır, çevreyi yansıtır. */
export function inceCam(ortak: Ortak, ayar: { renk: string; kirilma: number; yansima?: number; kenar?: number }) {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec3 vW; varying vec3 vN;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `precision highp float; varying vec3 vW; varying vec3 vN; ${ORTAK}
      uniform vec3 uRenk; uniform float uKirilma,uYansima,uKenar;
      void main(){
        vec3 d=normalize(vW-uKam), n=normalize(vN); if(dot(d,n)>0.) n=-n;
        float c=-dot(d,n), f=fresnel(c,1.,1.47);
        vec3 k=normalize(mix(d,refract(d,n,1./1.47),uKirilma));
        vec3 a=arkaplan(vW,k)*uRenk*mix(uKenar,1.,smoothstep(0.,.65,c));
        gl_FragColor=vec4(a*(1.-f)+cevre(reflect(d,n))*f*uYansima,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    uniforms: {
      ...ortak,
      uMerkez: { value: new THREE.Vector3() },
      uRenk: { value: new THREE.Color(ayar.renk) },
      uKirilma: { value: ayar.kirilma },
      uYansima: { value: ayar.yansima ?? 1.2 },
      uKenar: { value: ayar.kenar ?? 0.55 },
    },
  })
}
