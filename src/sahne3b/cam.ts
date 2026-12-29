import * as THREE from 'three'

/**
 * İnce cidarlı boş cam (tüp, ampul). Arkasını kırmaz; yüzeye eğik bakıldıkça odayı daha çok yansıtır ve kenarı koyulaşır.
 * Aynı geometri iki kez çizilir: önce arka cidar, içindeki parçalardan sonra ön cidar. keskin: odanın yansıma görüntüsü.
 */
export function inceCidar(keskin: THREE.CubeTexture, yuz: 'on' | 'arka', ayar: { yansima?: number; kenar?: number; renk?: string } = {}) {
  return new THREE.ShaderMaterial({
    side: yuz === 'on' ? THREE.FrontSide : THREE.BackSide,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    vertexShader: /* glsl */ `varying vec3 vW; varying vec3 vN;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `precision highp float; varying vec3 vW; varying vec3 vN;
      uniform samplerCube uCevre; uniform float uYansima,uKenar; uniform vec3 uRenk;
      void main(){
        vec3 d=normalize(vW-cameraPosition), n=normalize(vN); if(dot(d,n)>0.) n=-n;
        float c=clamp(-dot(d,n),0.,1.);
        /* Cidarın iki yüzü birlikte: 2F/(1+F) */
        float f=.036+.964*pow(1.-c,5.); f=2.*f/(1.+f);
        vec3 y=min(textureCube(uCevre,reflect(d,n)).rgb,vec3(9.))*uYansima;
        float a=pow(1.-c,2.6)*uKenar;
        gl_FragColor=vec4(y*f+uRenk*a*.5,clamp(f*.55+a,0.,1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    uniforms: {
      uCevre: { value: keskin },
      uYansima: { value: ayar.yansima ?? 1 },
      uKenar: { value: ayar.kenar ?? 0.5 },
      uRenk: { value: new THREE.Color(ayar.renk ?? '#9fb8bd') },
    },
  })
}
