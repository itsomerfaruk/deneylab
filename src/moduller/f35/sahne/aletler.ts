import * as THREE from 'three'
import { YAZI, golge, tuval } from '@/sahne3b/dokular'
import { canliEkran, golgeli, krom, kutu, mesh, onYuva, plastik, sayiYaz, silZ } from '@/sahne3b/parca'
import { GERILIM } from '../fizik'
import { ALET, UC } from './yerlesim'

const DERINLIK = 15
const PX = 90
/** Masa tipi aletlerin ortak kasası: sac gövde, koyu çerçeve, açık renk ön yüz. Tasarım bizimdir, marka taşımaz. */
function kasa(en: number, ciz: (c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number) => void) {
  const g = new THREE.Group()
  const boy = ALET.boy
  const [Y0, H] = [0.5, boy - 0.5]
  const orta = Y0 + H / 2
  const sac = new THREE.MeshPhysicalMaterial({ color: '#39414e', roughness: 0.58, metalness: 0.25, clearcoat: 0.12 })
  g.add(kutu(en - 0.2, H - 0.2, DERINLIK, 0.15, sac, 0, orta, -DERINLIK / 2 - 0.4), kutu(en, H, 1.2, 0.42, plastik('#262c36', 0.5), 0, orta, -0.58))
  const [w, h] = [en - 0.7, H - 0.7]
  const doku = tuval(Math.round(w * PX), Math.round(h * PX), (c, W, Hp) => {
    c.fillStyle = '#dfe2e6'
    c.fillRect(0, 0, W, Hp)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    ciz(c, (x) => W / 2 + x * PX, (y) => Hp / 2 - (y - orta) * PX)
  })
  g.add(mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: doku, roughness: 0.55, clearcoat: 0.12 }), 0, orta, 0.04))
  for (const [i, renk] of [[-1, '#121519'], [1, '#c4162a']] as const) g.add(onYuva(i * UC.x, UC.y, 0.02, renk))
  for (const x of [-en / 2 + 1.2, en / 2 - 1.2]) for (const z of [-1.6, -DERINLIK + 1.4]) g.add(mesh(new THREE.CylinderGeometry(0.6, 0.52, 0.55, 24), plastik('#0e1115', 0.85, 0), x, 0.27, z))
  const yer = golge(en * 1.45, DERINLIK * 1.5, 0.6, 0.42)
  yer.position.z = -DERINLIK / 2
  g.add(yer)
  return g
}
const baslik = (c: CanvasRenderingContext2D, ad: string, x: number, y: number, en: number) => {
  let p = 92
  do c.font = `800 ${p--}px ${YAZI}`
  while (c.measureText(ad).width > en * PX)
  c.fillStyle = '#141b26'
  c.fillText(ad, x, y)
}

/** Büyük rakamlı masa tipi ölçü aleti */
export function olcerYap(ad: string, birim: string, en: number, renk: string, sonuk: string, basamak: number, ondalik: number, isaretli: boolean) {
  const g = kasa(en, (c, X, Y) => {
    baslik(c, ad, X(0), Y(12.75), en - 1.5)
    c.fillStyle = '#c9ced5'
    c.beginPath()
    c.roundRect(X(-3.4), Y(3.9), 6.8 * PX, 2.9 * PX, 24)
    c.fill()
  })
  const [ew, eh] = [en - 1.2, 4.7]
  g.add(kutu(ew + 0.3, eh + 0.3, 0.3, 0.14, plastik('#0b0d11', 0.18, 1), 0, 9.5, 0.05))
  const [W, H] = [1000, Math.round((1000 * eh) / ew)]
  const { c, doku } = canliEkran(W, H)
  g.add(mesh(new THREE.PlaneGeometry(ew, eh), new THREE.MeshPhysicalMaterial({ color: '#08090c', emissiveMap: doku, emissive: '#ffffff', emissiveIntensity: 1.25, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.08 }), 0, 9.5, 0.21))
  ;['#4a5361', '#4a5361', '#1f7a46'].forEach((r, i) => g.add(kutu(1.5, 0.7, 0.4, 0.16, plastik(r, 0.45), -2.2 + i * 2.2, 5.6, 0.16)))
  golgeli(g)
  let son = ''
  return {
    grup: g,
    yaz(deger: number) {
      const s = Math.abs(deger).toFixed(ondalik)
      const im = `${deger < 0}${s}`
      if (im === son) return
      son = im
      c.fillStyle = '#050608'
      c.fillRect(0, 0, W, H)
      const [bw, bh] = [142, 300]
      const Y = (H - bh) / 2
      const bas = isaretli ? 175 : 60
      sayiYaz(c, s.padStart(basamak + 1), bas, Y, bw, bh, renk, sonuk)
      c.fillStyle = renk
      if (isaretli && deger !== 0) {
        c.fillRect(36, H / 2 - 13, 100, 26)
        if (deger > 0) c.fillRect(73, H / 2 - 50, 26, 100)
      }
      c.font = `800 150px ${YAZI}`
      c.textAlign = 'right'
      c.textBaseline = 'alphabetic'
      c.fillText(birim, W - 34, Y + bh)
      doku.needsUpdate = true
    },
  }
}

const ACI = (v: number) => ((-135 + ((v - GERILIM.enAz) / (GERILIM.enCok - GERILIM.enAz)) * 270) * Math.PI) / 180
/** Ayarlı gerilim kaynağı: −3 V ile +6 V arası, sıfırı işaretli büyük ayar düğmesi */
export function kaynakYap(en: number) {
  const DY = 9
  const g = kasa(en, (c, X, Y) => {
    baslik(c, 'GERİLİM KAYNAĞI', X(0), Y(12.75), en - 1.4)
    const yay = (a: number, b: number, renk: string) => {
      c.strokeStyle = renk
      c.lineWidth = 20
      c.beginPath()
      c.arc(X(0), Y(DY), 2.02 * PX, ACI(a) - Math.PI / 2, ACI(b) - Math.PI / 2)
      c.stroke()
    }
    yay(-3, 0, '#1f55c4')
    yay(0, 6, '#c4192b')
    for (let v = -3; v <= 6; v++) {
      const a = ACI(v)
      const buyuk = v % 3 === 0
      c.strokeStyle = '#141b26'
      c.lineWidth = v === 0 ? 14 : buyuk ? 9 : 5
      const [r1, r2] = [1.86, buyuk ? 2.36 : 2.2]
      c.beginPath()
      c.moveTo(X(Math.sin(a) * r1), Y(DY + Math.cos(a) * r1))
      c.lineTo(X(Math.sin(a) * r2), Y(DY + Math.cos(a) * r2))
      c.stroke()
      if (!buyuk) continue
      c.fillStyle = v < 0 ? '#1b4fc0' : v ? '#b8142a' : '#141b26'
      c.font = `800 76px ${YAZI}`
      c.fillText(v < 0 ? '−3' : v ? `+${v}` : '0', X(Math.sin(a) * 3.02), Y(DY + Math.cos(a) * 2.85))
    }
    c.fillStyle = '#141b26'
    c.font = `800 76px ${YAZI}`
    c.fillText('V', X(0), Y(DY + 2.75))
  })
  const dugme = new THREE.Group()
  dugme.add(silZ(1.62, 1.05, plastik('#1c212a', 0.5), 0, 0, 0.5, 1.5, 64))
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2
    dugme.add(silZ(0.08, 0.95, plastik('#11151b', 0.5), Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0.5, 0.08, 8))
  }
  dugme.add(silZ(1.28, 0.06, krom(0.34, '#c4c9d0'), 0, 0, 1.04, 1.28, 64), kutu(0.2, 0.95, 0.06, 0.03, plastik('#c4192b', 0.4), 0, 0.72, 1.09))
  dugme.position.set(0, DY, 0.05)
  g.add(dugme)
  golgeli(g)
  return { grup: g, yaz: (v: number) => void (dugme.rotation.z = -ACI(v)) }
}
