import * as THREE from 'three'
import { kose } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim } from '../benzetim'
import { mikroskopOrtami } from './alyuvarlar'

const KOD = /* glsl */ `
precision highp float;
varying vec2 vP; uniform float uHacim, uZaman;
float kr(vec2 p){ p=fract(p*vec2(127.1,311.7)); p+=dot(p,p+34.23); return fract(p.x*p.y); }
float gur(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(kr(i),kr(i+vec2(1,0)),f.x),mix(kr(i+vec2(0,1)),kr(i+vec2(1,1)),f.x),f.y); }
float kat(vec2 p){ return gur(p)*.55+gur(p*2.3+7.)*.3+gur(p*4.9+3.)*.15; }
/* Soğan zarı: uzun, uçları eğik hücreler; satırlar kaymış dizilir */
const float EN=9.4, BOY=3.1;
void main(){
  vec2 p=vP+vec2(gur(vP*.35)-.5,gur(vP*.35+9.)-.5)*.75;
  p.y+=sin(p.x*.16)*.35;
  float s=floor(p.y/BOY); float kay=(kr(vec2(s,3.7))*.7+mod(s,2.)*.5)*EN;
  float yy=(p.y/BOY-s-.5)*BOY;
  float egik=(kr(vec2(s,1.3))-.5)*1.5;
  float x=(p.x+kay+yy*egik)/EN; float h=floor(x);
  float e0=(kr(vec2(h,s))-.5)*.34, e1=(kr(vec2(h+1.,s))-.5)*.34;
  float xx=(x-h-e0)/(1.+e1-e0);
  if(xx<0.){ h-=1.; float a=(kr(vec2(h,s))-.5)*.34; xx=(x-h-a)/(1.+e0-a); e0=a; e1=(kr(vec2(h+1.,s))-.5)*.34; }
  else if(xx>1.){ h+=1.; float a=(kr(vec2(h+1.,s))-.5)*.34; xx=(x-h-e1)/(1.+a-e1); e0=e1; e1=a; }
  float w=EN*(1.+e1-e0);
  vec2 q=vec2((xx-.5)*w,yy); vec2 yari=vec2(w,BOY)*.5;
  float im=kr(vec2(h,s)+5.);
  /* Duvara uzaklık */
  float d=min(yari.x-abs(q.x),yari.y-abs(q.y));
  float gergin=clamp((uHacim-1.)/.07,0.,1.);
  float kalin=.17+.02*gur(p*3.);
  /* Zarın içindeki bölüm: hacmi azalınca duvardan ayrılır, köşeleri yuvarlaklaşır */
  float v=min(1.,uHacim); float ceki=1.-v;
  vec2 ic=yari-kalin-.02;
  float kes=sqrt(v); /* alan payı iki doğrultuya bölünür; uzun doğrultuda daha çok çekilir */
  vec2 b=ic*vec2(mix(1.,v/ (1.-.36*ceki)+.02,1.),1.-.36*ceki);
  b.x=ic.x*v/(1.-.36*ceki);
  float yr=mix(.12,min(b.y,b.x)*.96,clamp(ceki*2.6,0.,1.));
  vec2 kayma=vec2((im-.5)*(ic.x-b.x)*1.1,(kr(vec2(h,s)+8.)-.5)*(ic.y-b.y)*1.1);
  float dal=(gur(q*1.1+im*40.)-.5)*.5*clamp(ceki*3.,0.,1.);
  vec2 k=abs(q-kayma)-b+yr; float dz=-(length(max(k,0.))+min(max(k.x,k.y),0.)-yr+dal);
  /* Renkler: aydınlık alan */
  vec3 zemin=vec3(.945,.925,.875)*(.97+.05*kat(vP*.5));
  vec3 r=zemin;
  float icer=smoothstep(-.05,.07,dz);
  float yogun=(.62+.5*im)/mix(uHacim,1.,.15);
  /* Sitoplazma kenarda ince, renksiz bir bant; koful pembe-mor */
  float koful=smoothstep(.06,.3,dz);
  vec3 mor=mix(vec3(.93,.60,.78),vec3(.66,.16,.46),clamp(yogun*.62+.18*kat(q*.8+im*9.)-.1,0.,1.));
  r=mix(r,vec3(.955,.90,.86),icer*.75);
  r=mix(r,r*mor*1.12,koful);
  r*=1.-.30*icer*exp(-pow((dz-.05)/.075,2.));
  /* Çekirdek: kofulun kenarına itilmiş */
  vec2 cy=kayma+vec2(b.x*(im>.5?.45:-.38),(kr(vec2(s,h)+2.)>.5?1.:-1.)*(b.y-.42));
  float cd=length((q-cy)*vec2(.86,1.08));
  float cek=smoothstep(.5,.40,cd)*icer;
  r=mix(r,vec3(.86,.72,.66)*(.93+.1*kat(q*5.)),cek*.86);
  r*=1.-.35*icer*exp(-pow((cd-.47)/.045,2.));
  r*=1.-.28*smoothstep(.1,.03,length(q-cy-vec2(.08,.04)));
  /* İnce tanecikler */
  r*=1.-.10*icer*(1.-koful)*step(.72,gur(q*17.));
  /* Hücre duvarı: iki yanında açık kırılma çizgisi olan bant */
  float dv=smoothstep(kalin+.03,kalin-.04,d);
  vec3 duvar=mix(vec3(.80,.74,.62),vec3(.93,.89,.80),smoothstep(.0,.13,d));
  r=mix(r,duvar*(1.-.10*gergin),dv);
  r*=1.-.42*exp(-pow((d-kalin)/.028,2.));
  r+=.16*exp(-pow((d-kalin-.075)/.04,2.))*(1.-dv*.5);
  r*=1.-.38*exp(-pow(d/.03,2.));
  gl_FragColor=vec4(pow(r,vec3(2.2)),1.);
  #include <colorspace_fragment>
}`

/** Görev 4: mikroskopta kırmızı soğan zarı. Hücre içi, hesaplanan hacimle daralır; duvar yerinde kalır. */
export function soganDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const u = { uHacim: { value: 1 }, uZaman: { value: 0 } }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vP; void main(){ vP=position.xy+vec2(137.3,61.7); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: KOD }))
  grup.add(m)
  return {
    grup,
    ortam: mikroskopOrtami('#f1ecdf'),
    guncelle(b) {
      u.uHacim.value = b.hacim / 100
      u.uZaman.value = b.zaman
    },
    kadraj: () => ({ n: kose(-8.4, 8.4, 8.4, 0, 0, -8.4), egim: 0 }),
    adlar: () => ({}),
  }
}
