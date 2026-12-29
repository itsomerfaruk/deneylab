import * as THREE from 'three'
import { golge, tuval } from './dokular'

export const DUVAR_Z = -21

/** Işıkların ve yansımaların geldiği oda: solda büyük pencere, üstte ışık paneli, arkada mavi duvar. */
export function cevreYap(gl: THREE.WebGLRenderer) {
  const oda = new THREE.Scene()
  const duz = (renk: string, guc: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(renk).multiplyScalar(guc), side: THREE.DoubleSide })
  const kutu = new THREE.Mesh(new THREE.BoxGeometry(200, 120, 200), [
    duz('#c9d2e2', 0.42), duz('#c9d2e2', 0.42), duz('#eef1f6', 0.62), duz('#e4e6ee', 0.62), duz('#dde2ea', 1.05), duz('#7f93bf', 0.42),
  ])
  oda.add(kutu)
  const pano = (w: number, h: number, x: number, y: number, z: number, guc: number, renk = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), duz(renk, guc))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    oda.add(m)
    return m
  }
  // Pencere: sol önde, kayıtlarla altı göze bölünmüş
  const pencere = new THREE.Group()
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 3; j++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(19, 19), duz('#f3f8ff', 9))
      m.position.set(-10.5 + i * 21, -21 + j * 21, 0)
      pencere.add(m)
    }
  pencere.position.set(-68, 26, 42)
  pencere.lookAt(0, 6, 0)
  oda.add(pencere)
  pano(70, 14, 10, 56, 10, 5, '#fffaf0')
  pano(9, 62, 74, 14, 30, 3.4, '#fff4e2')
  pano(60, 44, 34, 26, 88, 2.1, '#f4f6fb')
  pano(30, 50, -14, 10, 96, 0.28, '#7d8798')

  const hedef = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
  new THREE.CubeCamera(1, 400, hedef).update(gl, oda)
  const pmrem = new THREE.PMREMGenerator(gl)
  const yumusak = pmrem.fromScene(oda, 0, 1, 400).texture
  pmrem.dispose()
  return { keskin: hedef.texture, yumusak }
}

/** masa verilmezse açık renk laboratuvar masası kullanılır */
export function odaYap(duvarZ = DUVAR_Z, masaMal?: THREE.Material) {
  const g = new THREE.Group()
  // 1 cm ve 5 cm aralıklı kareli pano
  const kare = tuval(1000, 1000, (c) => {
    c.fillStyle = '#2f5fce'
    c.fillRect(0, 0, 1000, 1000)
    for (let i = 0; i <= 10; i++) {
      const p = i * 100
      const kalin = i % 5 === 0
      c.fillStyle = kalin ? 'rgba(178,205,255,.72)' : 'rgba(160,192,255,.30)'
      const k = kalin ? 9 : 5
      c.fillRect(p - k / 2, 0, k, 1000)
      c.fillRect(0, p - k / 2, 1000, k)
    }
  })
  kare.wrapS = kare.wrapT = THREE.RepeatWrapping
  kare.repeat.set(20, 12)
  const duvar = new THREE.Mesh(new THREE.PlaneGeometry(400, 240), new THREE.MeshStandardMaterial({ map: kare, roughness: 0.85, envMapIntensity: 0.55 }))
  duvar.position.set(0, 60, duvarZ)
  duvar.receiveShadow = true
  const masa = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), masaMal ?? new THREE.MeshPhysicalMaterial({ color: '#dfe1e7', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.18, envMapIntensity: 0.8 }))
  masa.rotation.x = -Math.PI / 2
  masa.position.set(0, 0, duvarZ + 80)
  masa.receiveShadow = true
  // Işığın duvarda eşit yayılmaması: sol üst aydınlık, kenarlar loş
  const isik = new THREE.Mesh(
    new THREE.PlaneGeometry(190, 120),
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(256, 256, (c) => {
      const y = c.createRadialGradient(104, 128, 12, 124, 138, 150)
      y.addColorStop(0, 'rgba(8,16,60,0)')
      y.addColorStop(0.3, 'rgba(8,16,60,.12)')
      y.addColorStop(1, 'rgba(6,12,46,.66)')
      c.fillStyle = y
      c.fillRect(0, 0, 256, 256)
    }) }),
  )
  isik.position.set(0, 30, duvarZ + 0.05)
  g.add(isik)
  // Masa ile duvarın birleştiği yerde yumuşak karanlık
  const dip = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 9),
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(4, 128, (c) => {
      const y = c.createLinearGradient(0, 0, 0, 128)
      y.addColorStop(0, 'rgba(8,18,60,.42)')
      y.addColorStop(1, 'rgba(8,18,60,0)')
      c.fillStyle = y
      c.fillRect(0, 0, 4, 128)
    }) }),
  )
  dip.rotation.x = -Math.PI / 2
  dip.position.set(0, 0.015, duvarZ + 4.5)
  g.add(duvar, masa, dip)
  return g
}

/** Işığı su dolu camdan geçince masada oluşan yumuşak gölge ve ortasındaki parlak iz */
export function camGolgesi(R: number) {
  const g = new THREE.Group()
  const yakin = golge(R * 2.7, R * 2.5, 0.5, 0.62)
  const uzun = new THREE.Mesh(
    new THREE.PlaneGeometry(R * 5.8, R * 2.9),
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(512, 256, (c) => {
      c.save()
      c.scale(1, 0.5)
      const a = c.createRadialGradient(190, 256, 20, 250, 256, 246)
      a.addColorStop(0, 'rgba(14,28,70,.40)')
      a.addColorStop(0.5, 'rgba(14,28,70,.17)')
      a.addColorStop(1, 'rgba(14,28,70,0)')
      c.fillStyle = a
      c.fillRect(0, 0, 512, 512)
      c.restore()
      c.globalCompositeOperation = 'lighter'
      c.filter = 'blur(9px)'
      const b = c.createLinearGradient(190, 0, 430, 0)
      b.addColorStop(0, 'rgba(255,255,255,.62)')
      b.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = b
      c.beginPath()
      c.moveTo(185, 96)
      c.quadraticCurveTo(300, 124, 450, 128)
      c.quadraticCurveTo(300, 132, 185, 160)
      c.quadraticCurveTo(235, 128, 185, 96)
      c.fill()
    }) }),
  )
  uzun.rotation.set(-Math.PI / 2, 0, 0.42)
  uzun.position.set(R * 1.35, 0.025, -R * 0.62)
  g.add(uzun, yakin)
  return g
}
