import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { CISIMLER, boyu, type CisimId } from '../fizik'
import { ahsap, firca, rastgele, tuval, YAZI } from '@/sahne3b/dokular'

const celik = () => new THREE.MeshStandardMaterial({ color: '#dfe3e8', metalness: 1, roughness: 0.09 })
const golgeli = <T extends THREE.Object3D>(o: T) => {
  o.traverse((x) => {
    if ((x as THREE.Mesh).isMesh) x.castShadow = x.receiveShadow = true
  })
  return o
}

function kapakGeometrisi(r: number, h: number) {
  // Kenarı tırtıklı, üstü yuvarlak vidalı kapak
  const s = new THREE.Shape()
  const n = 60
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2
    const rr = r - (i % 2 ? 0.055 : 0)
    if (i) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
    else s.moveTo(rr, 0)
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 0.16, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelOffset: -0.06, bevelSegments: 3, curveSegments: 1 })
  g.rotateX(-Math.PI / 2)
  g.translate(0, 0.08, 0)
  return g
}

export const KUTU_ORAN = { govde: 0.98, kapak: 1.03 }
export const kapakBoyu = (boy: number) => Math.min(1.25, boy * 0.24)

/** Kapaklı kap: toplam hacim ve boy fizik.ts ile aynıdır; kapak bu boyun içindedir. */
function kutu(id: 'kucuk-kutu' | 'buyuk-kutu' | 'saydam-kutu', kapakRengi: string) {
  const b = CISIMLER[id].bicim
  if (b.tur !== 'silindir') throw new Error(id)
  const { yaricap: r, boy } = b
  const kh = kapakBoyu(boy)
  const g = new THREE.Group()
  const gr = r * KUTU_ORAN.govde
  const p: THREE.Vector2[] = [new THREE.Vector2(0, 0.06)]
  p.push(new THREE.Vector2(gr - 0.42, 0.06), new THREE.Vector2(gr - 0.34, 0))
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2)
    p.push(new THREE.Vector2(gr - 0.26 + 0.26 * Math.sin(a), 0.26 - 0.26 * Math.cos(a)))
  }
  p.push(new THREE.Vector2(gr, boy - kh))
  const govde = new THREE.LatheGeometry(p, 72)
  const saydam = id === 'saydam-kutu'
  if (saydam) {
    const ic = new THREE.MeshPhysicalMaterial({ color: '#b9d6e2', transparent: true, opacity: 0.12, roughness: 0.04, depthWrite: false, side: THREE.BackSide, envMapIntensity: 1.3 })
    const on = new THREE.MeshPhysicalMaterial({ color: '#c6dfe9', transparent: true, opacity: 0.13, roughness: 0.04, depthWrite: false, envMapIntensity: 1.6 })
    // Kenara doğru camlaşan saydam plastik
    for (const m of [ic, on])
      m.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float kn=1.-abs(dot(normalize(vViewPosition),normal)); diffuseColor.a=mix(diffuseColor.a,.85,pow(kn,2.4))+.5*smoothstep(1.1,2.4,outgoingLight.g);\n#include <opaque_fragment>`)
      }
    const a = new THREE.Mesh(govde, ic)
    a.renderOrder = 1
    const c = new THREE.Mesh(govde, on)
    c.renderOrder = 3
    g.add(a, c)
  } else {
    g.add(new THREE.Mesh(govde, new THREE.MeshPhysicalMaterial({ color: '#eef0ec', roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 })))
    const et = tuval(1024, 256, (c, w, h) => {
      c.fillStyle = '#fbfbf8'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#17233f'
      c.font = `700 150px ${YAZI}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(`${CISIMLER[id].kutle} g`, w / 2, h / 2 + 8)
    })
    const aci = 1.7
    const eh = (gr * aci) / 4
    const etiket = new THREE.Mesh(new THREE.CylinderGeometry(gr + 0.012, gr + 0.012, eh, 40, 1, true, -aci / 2, aci), new THREE.MeshStandardMaterial({ map: et, roughness: 0.6 }))
    etiket.position.y = (boy - kh) * 0.5
    g.add(etiket)
  }
  const kapak = new THREE.Mesh(kapakGeometrisi(r * KUTU_ORAN.kapak, kh), new THREE.MeshPhysicalMaterial({ color: kapakRengi, roughness: 0.38, clearcoat: 0.3, clearcoatRoughness: 0.35 }))
  kapak.position.y = boy - kh
  g.add(kapak)
  if (saydam) g.userData.bilyeler = bilyeler(g, gr - 0.12)
  return g
}

/** Saydam kutunun içindeki 10 g'lık çelik bilyeler: boş kutu 40 g, her bilye 10 g */
function bilyeler(g: THREE.Group, r: number) {
  const R = Math.cbrt((3 * 10) / 7.8 / (4 * Math.PI))
  const rnd = rastgele(11)
  const geo = new THREE.SphereGeometry(R, 32, 20)
  const mal = celik()
  const liste: THREE.Mesh[] = []
  const kat = [7, 5]
  let no = 0
  kat.forEach((n, k) => {
    for (let i = 0; i < n; i++, no++) {
      const m = new THREE.Mesh(geo, mal)
      const merkezde = k === 0 && i === 0
      const say = k === 0 ? n - 1 : n
      const a = ((k === 0 ? i - 1 : i) / say) * Math.PI * 2 + k * 0.5 + 0.35
      const rr = merkezde ? 0 : k === 0 ? Math.min(r - R, 2.06 * R) : 1.22 * R + 0.12
      m.position.set(Math.cos(a) * rr, 0.13 + R + k * R * 1.68 + rnd() * 0.02, Math.sin(a) * rr)
      m.renderOrder = 2
      liste.push(m)
      g.add(m)
    }
  })
  // Önce dıştakiler görünsün ki az bilye de yayılsın
  return liste
}

function metalBlok(id: CisimId, renk: string, yazi: string, puruz: number, acikYazi = false) {
  const b = CISIMLER[id].bicim
  if (b.tur !== 'prizma') throw new Error(id)
  const g = new THREE.Group()
  const m = firca(renk, puruz, id.length * 91)
  m.envMapIntensity = 1.5
  const geo = new RoundedBoxGeometry(b.en, b.boy, b.derinlik, 3, 0.09)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i) * 1.6)
  const kup = new THREE.Mesh(geo, m)
  kup.position.y = b.boy / 2
  g.add(kup)
  // Metale kazınmış yazı
  const t = tuval(512, 192, (c, w, h) => {
    c.font = `600 104px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = acikYazi ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.4)'
    c.fillText(yazi, w / 2, h / 2 + 3)
    c.fillStyle = acikYazi ? 'rgba(244,241,236,.95)' : 'rgba(18,24,38,.86)'
    c.fillText(yazi, w / 2, h / 2)
  })
  const y = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.39), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }))
  y.position.set(0, b.boy / 2, b.derinlik / 2 + 0.006)
  g.add(y)
  const kanca = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.055, 10, 28), celik())
  kanca.position.y = b.boy + 0.27
  const vida = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20), celik())
  vida.position.y = b.boy + 0.03
  g.add(kanca, vida)
  return g
}

/** Her cismin modeli: en alt noktası y = 0, ekseni düşey */
export function cisimYap(id: CisimId): THREE.Group {
  const b = CISIMLER[id].bicim
  let g: THREE.Group
  if (id === 'tahta') {
    g = new THREE.Group()
    const k = new THREE.Mesh(new RoundedBoxGeometry(3, 3, 3, 3, 0.09), ahsap())
    k.position.y = 1.5
    g.add(k)
  } else if (id === 'bilye') {
    g = new THREE.Group()
    const k = new THREE.Mesh(new THREE.SphereGeometry(boyu(b) / 2, 48, 32), celik())
    k.position.y = boyu(b) / 2
    g.add(k)
  } else if (id === 'kucuk-kutu') g = kutu(id, '#e4572e')
  else if (id === 'buyuk-kutu') g = kutu(id, '#e4572e')
  else if (id === 'saydam-kutu') g = kutu(id, '#1f9d8b')
  else if (id.startsWith('aluminyum')) g = metalBlok(id, '#e6e7e8', id.endsWith('100') ? 'Al 100 cm³' : 'Al 50 cm³', 0.5)
  else g = metalBlok(id, '#9c958f', id.endsWith('100') ? 'Fe 100 cm³' : 'Fe 50 cm³', 0.58, true)
  return golgeli(g)
}

export function kutuKutlesi(g: THREE.Group, kutle: number) {
  const l = g.userData.bilyeler as THREE.Mesh[] | undefined
  l?.forEach((m, i) => (m.visible = i < Math.round((kutle - 40) / 10)))
}
