import * as THREE from 'three'
import { YAZI, golge, rastgele, tuval } from '@/sahne3b/dokular'
import { DIRENCLER, type DirencId } from '../fizik'
import { golgeli, krom, kutu, mesh, plastik } from './aletler'
import { ALTLIK, PILLIK } from './yerlesim'

const silX = (r: number, h: number, m: THREE.Material, x: number, y: number, z = 0, parca = 32) => {
  const o = mesh(new THREE.CylinderGeometry(r, r, h, parca), m, x, y, z)
  o.rotation.z = Math.PI / 2
  return o
}
/** Altlıktaki 4 mm'lik kablo yuvası */
function yuva(x: number, y: number, renk = '#11151b') {
  const g = new THREE.Group()
  g.add(mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.34, 32), plastik(renk, 0.42, 0.5), x, y - 0.15, 0))
  g.add(mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.36, 24), new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.9 }), x, y - 0.145, 0))
  const t = mesh(new THREE.TorusGeometry(0.27, 0.05, 8, 26), krom(0.28, '#d8b566'), x, y + 0.03, 0)
  t.rotation.x = Math.PI / 2
  g.add(t)
  return g
}

/** Beyaz taş direnç (5 W, 22 × 10 × 9 mm), iki ucunda kablo yuvası olan 6 × 4 cm'lik altlığında */
export function direncYap(id: DirencId) {
  const g = new THREE.Group()
  const { en, derinlik, boy, uc, ucY } = ALTLIK
  const { ohm } = DIRENCLER[id]
  g.add(kutu(en, boy - 0.2, derinlik, 0.28, plastik('#24406e', 0.5, 0.25), 0, (boy - 0.2) / 2 + 0.2, 0))
  for (const X of [-2.3, 2.3]) for (const Z of [-1.35, 1.35]) g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.24, 16), plastik('#0c0f13', 0.9, 0), X, 0.12, Z))
  // Üst yüzdeki baskı: bağlantı yolu ve değer
  const PX = 130
  g.add(mesh(new THREE.PlaneGeometry(en - 0.5, derinlik - 0.5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.6, map: tuval((en - 0.5) * PX, (derinlik - 0.5) * PX, (c, w, h) => {
    c.fillStyle = 'rgba(255,255,255,.9)'
    c.fillRect(w / 2 - uc * PX, h / 2 - 4, uc * 2 * PX, 8)
    c.fillStyle = '#ffffff'
    c.font = `800 112px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(`${ohm} Ω`, w / 2, h - 66)
  }) }), 0, boy + 0.012, 0))
  // Direncin gövdesi: pürüzlü beyaz seramik; bir ucunda çimento dolgu görünür
  const r = rastgele(ohm * 7 + (id === 'r10b' ? 3 : 0))
  const seramik = (yazi: string[] | null, w: number, h: number) => tuval(Math.round(w * 260), Math.round(h * 260), (c, W, H) => {
    c.fillStyle = '#f0eee8'
    c.fillRect(0, 0, W, H)
    for (let i = 0; i < W * H * 0.012; i++) {
      const k = 205 + Math.floor(r() * 45)
      c.fillStyle = `rgba(${k},${k - 3},${k - 9},.5)`
      c.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2)
    }
    if (!yazi) return
    c.fillStyle = '#23262b'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    yazi.forEach((s, i) => {
      c.font = `800 ${yazi.length > 1 ? 92 : 104}px ${YAZI}`
      c.fillText(s, W / 2, (H * (i + 0.5)) / yazi.length + 4)
    })
  })
  const mal = (m: THREE.Texture) => new THREE.MeshStandardMaterial({ map: m, bumpMap: m, bumpScale: 0.6, roughness: 0.82 })
  const [dw, dh, dd] = [2.2, 0.9, 1]
  const dY = boy + 0.32 + dh / 2
  g.add(kutu(dw, dh, dd, 0.06, mal(seramik(null, dw, dh)), 0, dY, 0))
  g.add(mesh(new THREE.PlaneGeometry(dw - 0.12, dd - 0.12).rotateX(-Math.PI / 2), mal(seramik(['5W', `${ohm}ΩJ`], dw - 0.12, dd - 0.12)), 0, dY + dh / 2 + 0.003, 0))
  g.add(mesh(new THREE.PlaneGeometry(dw - 0.12, dh - 0.12), mal(seramik([`5W${ohm}ΩJ`], dw - 0.12, dh - 0.12)), 0, dY, dd / 2 + 0.003))
  g.add(silX(0.3, 0.02, new THREE.MeshStandardMaterial({ color: '#cfcabd', roughness: 1 }), dw / 2 + 0.01, dY), silX(0.3, 0.02, new THREE.MeshStandardMaterial({ color: '#cfcabd', roughness: 1 }), -dw / 2 - 0.01, dY))
  // Kalaylı bacaklar yuvaların dibindeki vidaya iner
  const kalay = krom(0.32, '#c9cdd2')
  for (const s of [-1, 1]) {
    const yol = new THREE.CatmullRomCurve3([[1.08, dY], [1.4, dY], [1.6, dY - 0.12], [1.68, dY - 0.45], [1.7, boy + 0.05]].map(([x, y]) => new THREE.Vector3(x * s, y, 0)))
    g.add(mesh(new THREE.TubeGeometry(yol, 20, 0.045, 8), kalay))
    g.add(mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 20), kalay, 1.7 * s, boy + 0.05, 0))
  }
  g.add(yuva(-uc, ucY), yuva(uc, ucY))
  const gl = golge(en * 1.5, derinlik * 1.6, 0.6, 0.45)
  g.add(gl)
  return golgeli(g)
}

/** AA kalem pil (LR6): çap 14,5 mm, boy 50,5 mm. Artı ucu -x yönündedir. */
function pilYap() {
  const g = new THREE.Group()
  const R = 0.725
  const L = 4.86
  const kilif = tuval(1024, 1024, (c, w, h) => {
    // u: çevre, v: boy (üstte artı uç)
    c.fillStyle = '#1c2f8f'
    c.fillRect(0, 0, w, h)
    const z = c.createLinearGradient(0, 0, 0, h)
    z.addColorStop(0, '#f0a21c')
    z.addColorStop(1, '#e2850e')
    c.fillStyle = z
    c.fillRect(0, 0, w, h * 0.27)
    c.fillStyle = '#dfe4ee'
    c.fillRect(0, h * 0.27, w, h * 0.018)
    c.fillStyle = '#ffffff'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    // Yazı iki kez basılır: pil düz de ters de takılsa öğrenciye bakan yüzde okunur
    for (const u of [0.367, 0.633]) {
      c.save()
      c.translate(u * w, 0)
      c.scale(1, L / (2 * Math.PI * R))
      const H = h / (L / (2 * Math.PI * R))
      c.fillStyle = '#1b2140'
      c.font = `900 170px ${YAZI}`
      c.fillText('+', 0, H * 0.135)
      c.fillStyle = '#ffffff'
      c.fillText('−', 0, H * 0.92)
      c.rotate(Math.PI / 2)
      c.font = `800 150px ${YAZI}`
      c.fillText('1,5 V', H * 0.54, -34)
      c.font = `700 66px ${YAZI}`
      c.fillText('AA  LR6  ALKALİN', H * 0.55, 74)
      c.restore()
    }
  })
  kilif.wrapS = THREE.RepeatWrapping
  const folyo = new THREE.MeshPhysicalMaterial({ map: kilif, metalness: 0.45, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.15 })
  const govde = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 64, 1, true), folyo)
  govde.rotation.set(0, 0, Math.PI / 2)
  govde.rotateY(-Math.PI / 2)
  const metal = krom(0.24, '#d3d7dc')
  g.add(govde, silX(R - 0.02, L + 0.04, metal, 0, 0, 0, 48), silX(0.46, 0.14, metal, -L / 2 - 0.05, 0), silX(0.275, 0.24, metal, -L / 2 - 0.12, 0), silX(0.5, 0.1, metal, L / 2 + 0.03, 0))
  for (const x of [-L / 2, L / 2]) {
    const t = mesh(new THREE.TorusGeometry(R - 0.035, 0.05, 10, 48), folyo, x, 0, 0)
    t.rotation.y = Math.PI / 2
    g.add(t)
  }
  return g
}

/** Açık pil yuvası: iki ucunda kablo yuvası, içinde yay ve temas levhası. Artı uç solda işaretlidir. */
export function pillikYap() {
  const g = new THREE.Group()
  const { en, derinlik, uc, ucY } = PILLIK
  const siyah = plastik('#1d222b', 0.58, 0.12)
  g.add(kutu(en, 0.5, derinlik, 0.18, siyah, 0, 0.32, 0))
  for (const s of [-1, 1]) {
    g.add(kutu(1.55, 1.1, derinlik, 0.2, siyah, s * (en / 2 - 0.78), 0.72, 0))
    g.add(kutu(0.22, 1.75, 1.9, 0.08, siyah, s * 2.98, 1.0, 0))
    g.add(kutu(5.6, 0.85, 0.2, 0.08, siyah, 0, 0.75, s * 0.98))
  }
  const metal = krom(0.28, '#cfd4da')
  g.add(mesh(new THREE.BoxGeometry(0.05, 0.95, 0.95), metal, -2.83, 1.28, 0))
  class Yay extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, h = new THREE.Vector3()) {
      const a = t * Math.PI * 2 * 4
      const r = 0.5 - t * 0.2
      return h.set(2.86 - t * 0.32, 1.28 + Math.cos(a) * r, Math.sin(a) * r)
    }
  }
  g.add(mesh(new THREE.TubeGeometry(new Yay(), 120, 0.045, 7), metal))
  g.add(yuva(-uc, ucY, '#b3152a'), yuva(uc, ucY))
  for (const [s, ad, renk] of [[-1, '+', '#ff8d7e'], [1, '−', '#ffffff']] as const)
    g.add(mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(128, 100, (c, w, h) => {
      c.fillStyle = renk
      c.font = `900 100px ${YAZI}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(ad, w / 2, h / 2 + 4)
    }) }), s * uc, 0.72, derinlik / 2 + 0.012))
  const pil = pilYap()
  pil.position.set(-0.08, 1.28, 0)
  g.add(pil)
  g.add(golge(en * 1.35, derinlik * 1.9, 0.6, 0.45))
  golgeli(g)
  return { grup: g, pil }
}
