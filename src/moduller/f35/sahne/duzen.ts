import * as THREE from 'three'
import { FIS, yuva } from '@/sahne3b/baglanti'
import { YAZI, golge, tuval } from '@/sahne3b/dokular'
import { golgeli, kose, kutu } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import { Tel, type Uc } from '@/sahne3b/tel'
import type { Benzetim } from '../benzetim'
import { ISIKLAR, METALLER, morotesiMi, type IsikId, type MetalId } from '../fizik'
import { kaynakYap, olcerYap } from './aletler'
import { RENK, lambaYap } from './lamba'
import { tupYap } from './tup'
import { ALET, AMPER, DEMET_R, DONUK, EKSEN, HALKA, KAYNAK, MERCEK, METAL, SIPER, TABAN, TUP, TUP_UC, UC, VOLT } from './yerlesim'

const EGIM = 0.3
const COK = 160

/** Gözle görülen ışığın demeti: ortası parlak, kenarı sönen boru */
function demetYap() {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uRenk: { value: new THREE.Color() }, uGuc: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vB; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vB=normalize(p.xyz); vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*p; }',
    fragmentShader: `varying vec3 vN; varying vec3 vB; uniform vec3 uRenk; uniform float uGuc;
      void main(){ float c=abs(dot(normalize(vN),normalize(vB))); gl_FragColor=vec4(uRenk,uGuc*smoothstep(0.,1.,c));
        #include <colorspace_fragment>
      }`,
  })
  const boy = METAL.x - MERCEK
  const g = new THREE.CylinderGeometry(DEMET_R, DEMET_R, boy, 40, 1, true)
  g.rotateZ(Math.PI / 2)
  const o = new THREE.Mesh(g, m)
  o.position.set((METAL.x + MERCEK) / 2, EKSEN, 0)
  o.renderOrder = 3
  return { o, m }
}
/** Morötesi ışığın yolu: üstte ve altta kesikli çizgi */
function kesikliYap() {
  const boy = METAL.x - MERCEK - 0.3
  const n = 15
  const geo = new THREE.CapsuleGeometry(0.055, (boy / n) * 0.52, 4, 10).rotateZ(Math.PI / 2)
  const o = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), n * 2)
  const m = new THREE.Matrix4()
  for (let i = 0; i < n; i++)
    [1, -1].forEach((s, k) => o.setMatrixAt(i * 2 + k, m.makeTranslation(MERCEK + 0.3 + (i + 0.5) * (boy / n), EKSEN + s * DEMET_R, 0)))
  return o
}

/** Foton: ucunda ok olan kısa dalga paketi. Frekansı büyük ışığın dalgası daha sıktır. */
function fotonDokusu(isik: IsikId) {
  return tuval(384, 160, (c, _w, h) => {
    const adet = 1240 / ISIKLAR[isik].nm
    const ciz = () => {
      c.beginPath()
      for (let x = 16; x <= 300; x += 2) {
        const t = (x - 16) / 284
        const y = h / 2 + Math.sin(t * Math.PI * 2 * adet * 1.25) * 46 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.7
        if (x === 16) c.moveTo(x, y)
        else c.lineTo(x, y)
      }
      c.lineTo(330, h / 2)
      c.stroke()
      c.beginPath()
      c.moveTo(368, h / 2)
      c.lineTo(322, h / 2 - 30)
      c.lineTo(322, h / 2 + 30)
      c.closePath()
      c.stroke()
      c.fill()
    }
    c.lineJoin = c.lineCap = 'round'
    c.strokeStyle = c.fillStyle = 'rgba(6,9,16,.9)'
    c.lineWidth = 34
    ciz()
    c.strokeStyle = c.fillStyle = morotesiMi(isik) ? '#ffffff' : new THREE.Color(RENK[isik]).lerp(new THREE.Color('#ffffff'), 0.42).getStyle()
    c.lineWidth = 15
    ciz()
  })
}
/** Elektron: üstünde eksi işareti olan sarı küre */
const elektronDokusu = () =>
  tuval(160, 160, (c) => {
    const g = c.createRadialGradient(58, 52, 6, 80, 80, 74)
    g.addColorStop(0, '#fffbe0')
    g.addColorStop(0.45, '#ffd84a')
    g.addColorStop(1, '#d99a08')
    c.fillStyle = g
    c.strokeStyle = '#0a0d14'
    c.lineWidth = 9
    c.beginPath()
    c.arc(80, 80, 69, 0, 7)
    c.fill()
    c.stroke()
    c.fillStyle = '#141a22'
    c.fillRect(42, 70, 76, 20)
  })
const tanecik = (w: number, h: number, map: THREE.Texture | null) => {
  const o = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }), COK)
  o.frustumCulled = false
  o.renderOrder = 5
  return o
}

function tabanYap() {
  const g = new THREE.Group()
  const m = new THREE.MeshPhysicalMaterial({ color: '#c3c9d1', metalness: 0.6, roughness: 0.44 })
  const orta = (TABAN.x0 + TABAN.x1) / 2
  g.add(kutu(TABAN.x1 - TABAN.x0, TABAN.boy, TABAN.z * 2 + 0.9, 0.14, m, orta, TABAN.boy / 2 + 0.05, -0.3))
  // Mat siyah siper: ışığı ve tanecikleri görünür kılar
  g.add(kutu(SIPER.x1 - SIPER.x0, SIPER.boy, 0.35, 0.12, new THREE.MeshStandardMaterial({ color: '#0d1015', roughness: 0.95 }), (SIPER.x0 + SIPER.x1) / 2, SIPER.boy / 2 + 0.1, SIPER.z))
  for (const [z, renk, isaret] of [[TUP_UC.halka, '#c4162a', '+'], [TUP_UC.metal, '#121519', '−']] as const) {
    const y = yuva(TUP_UC.x, TABAN.boy + 0.3, renk)
    y.position.z = z
    g.add(y)
    const yazi = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(96, 96, (c) => {
      c.fillStyle = isaret === '+' ? '#b01226' : '#10151c'
      c.font = `900 96px ${YAZI}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(isaret, 48, 52)
    }) }))
    yazi.rotation.x = -Math.PI / 2
    yazi.position.set(TUP_UC.x, TABAN.boy + 0.13, z + 1.15)
    g.add(yazi)
  }
  golgeli(g)
  const yer = golge((TABAN.x1 - TABAN.x0) * 1.12, 12, 0.5, 0.5)
  yer.position.x = orta
  g.add(yer)
  return g
}

const v = new THREE.Vector3()
const M = new THREE.Matrix4()
const D = new THREE.Matrix4().makeRotationY(DONUK)
const yatay = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

export function fotoselDuzeni(_: string, keskin: THREE.CubeTexture): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const lamba = lambaYap()
  const kaynak = kaynakYap(KAYNAK.en)
  const amper = olcerYap('NANOAMPERMETRE', 'nA', AMPER.en, '#46ec86', 'rgba(70,236,134,.07)', 3, 1, false)
  const voltmetre = olcerYap('VOLTMETRE', 'V', VOLT.en, '#ff5a48', 'rgba(255,90,72,.07)', 3, 2, true)
  kaynak.grup.position.set(KAYNAK.x, 0, ALET.z)
  amper.grup.position.set(AMPER.x, 0, ALET.z)
  voltmetre.grup.position.set(VOLT.x, 0, ALET.z)
  grup.add(tabanYap(), lamba.grup, kaynak.grup, amper.grup, voltmetre.grup)

  // Kablolar: halka → voltmetre (+), metal → ampermetre (+); ampermetre, voltmetre ve kaynak arkada bağlanır
  const alet = (x: number, s: 1 | -1, kat = 0): Uc => ({ p: yatay(x + s * UC.x, UC.y, ALET.z + 0.3 + kat * (FIS.boy + 0.05)), n: yatay(0, 0, 1), e: yatay(s * 0.35, -1, 0).normalize() })
  const uc = (z: number): Uc => ({ p: yatay(TUP_UC.x, TABAN.boy + 0.36, z), n: yatay(0, 1, 0), e: yatay(0.45, 0, -1).normalize() })
  const kablo = (renk: 'kirmizi' | 'siyah', a: Uc, b: Uc, ara: [number, number][], yer?: number) => {
    const t = new Tel(renk)
    t.bagla(a, b, ara, yer)
    grup.add(t.grup)
  }
  kablo('kirmizi', uc(TUP_UC.halka), alet(VOLT.x, 1), [[13.2, -2.6], [12, -5.6]])
  kablo('siyah', uc(TUP_UC.metal), alet(AMPER.x, 1), [[12, -4.4], [5, -5.6], [0, -5.4]], 0.62)
  kablo('siyah', alet(AMPER.x, -1), alet(KAYNAK.x, -1), [[-9, -6.4]])
  kablo('siyah', alet(AMPER.x, -1, 1), alet(VOLT.x, -1), [[0, -4.6]], 0.62)
  kablo('kirmizi', alet(KAYNAK.x, 1), alet(VOLT.x, 1, 1), [[-6, -5], [4, -4.8]], 1)

  const demet = demetYap()
  const kesikli = kesikliYap()
  grup.add(demet.o, kesikli)
  const dokular = new Map<IsikId, THREE.Texture>()
  const foton = tanecik(1.5, 0.625, null)
  const elektron = tanecik(0.62, 0.62, elektronDokusu())
  elektron.renderOrder = 6
  grup.add(foton, elektron)

  // Tüpler ilk gerektiğinde kurulur, sonra saklanır; adı yazmayan tüp ayrıdır
  const tupler = new Map<string, ReturnType<typeof tupYap>>()
  const tup = (metal: MetalId, gizli: boolean) => {
    const ad = gizli ? '?' : METALLER[metal].ad.toLocaleUpperCase('tr')
    let t = tupler.get(ad)
    if (!t) {
      t = tupYap(metal, gizli ? 'METAL: ?' : ad, keskin)
      tupler.set(ad, t)
      grup.add(t.grup)
    }
    return t
  }
  let simdiki: ReturnType<typeof tupYap> | null = null
  let onceki: ReturnType<typeof tupYap> | null = null

  const genelN = [...kose(TABAN.x0 + 0.4, TABAN.x1 + 0.2, TABAN.boy, -3.6, TABAN.z + 0.4), ...kose(KAYNAK.x - KAYNAK.en / 2, VOLT.x + VOLT.en / 2, ALET.boy + 0.3, ALET.z, ALET.z, 8)]
  const yakinN = [...kose(MERCEK - 0.6, TUP.son + 1.2, EKSEN + TUP.r + 2, -1, 1, TABAN.boy)]

  const halkaYeri = yatay(0, 0, 0)
  const bas = yatay(0, 0, 0)
  const yerlestir = (o: THREE.InstancedMesh, l: { yaz: (p: THREE.Vector3) => void }[], q: THREE.Quaternion, olcek: number) => {
    o.count = Math.min(COK, l.length)
    const s = new THREE.Vector3(olcek, olcek, 1)
    for (let i = 0; i < o.count; i++) {
      l[i].yaz(v)
      o.setMatrixAt(i, M.compose(v, q, s))
    }
    o.instanceMatrix.needsUpdate = true
  }

  return {
    grup,
    guncelle(b, { pxCm, kamera }) {
      const yeni = tup(b.metal, b.gizli)
      if (yeni !== simdiki) {
        onceki = simdiki
        simdiki = yeni
      }
      // Eski tüp yukarı alınır, yenisi yerine iner
      const g = b.gecis
      const cik = Math.min(1, g / 0.5)
      const in_ = Math.max(0, (g - 0.5) / 0.5)
      for (const t of tupler.values()) {
        t.grup.visible = false
        t.yuzey.emissive.set('#000000')
      }
      if (g < 0.5 && onceki) {
        onceki.grup.visible = true
        onceki.grup.position.y = cik * cik * 17
      } else {
        simdiki.grup.visible = true
        simdiki.grup.position.y = g < 1 ? (1 - in_) ** 2 * 17 : 0
      }

      const uv = morotesiMi(b.isik)
      const isikVar = b.acik && g >= 1
      lamba.yaz(b.isik, b.parlaklik, b.acik)
      kaynak.yaz(b.gerilim)
      amper.yaz(b.akim)
      voltmetre.yaz(b.gerilim)
      demet.o.visible = isikVar && !uv
      demet.m.uniforms.uRenk.value.set(RENK[b.isik])
      demet.m.uniforms.uGuc.value = { 1: 0.2, 2: 0.34, 4: 0.55 }[b.parlaklik]
      kesikli.visible = isikVar && uv
      if (isikVar && !uv) simdiki.yuzey.emissive.set(RENK[b.isik]).multiplyScalar({ 1: 0.3, 2: 0.55, 4: 0.95 }[b.parlaklik])

      const fm = foton.material as THREE.MeshBasicMaterial
      if (!dokular.has(b.isik)) dokular.set(b.isik, fotonDokusu(b.isik))
      if (fm.map !== dokular.get(b.isik)) {
        fm.map = dokular.get(b.isik)!
        fm.needsUpdate = true
      }
      // Küçük ekranda tanecikler seçilebilecek kadar büyür
      const boy = pxCm ? Math.min(1.5, Math.max(1, 15 / pxCm)) : 1
      const q = kamera.quaternion
      yerlestir(foton, b.fotonlar.map((f) => ({ yaz: (p) => p.set(MERCEK + f.s, EKSEN + f.y * DEMET_R * 0.95, f.z * DEMET_R * 0.95) })), q, boy)
      yerlestir(elektron, b.elektronlar.map((e) => ({
        yaz: (p) => {
          const a = Math.atan2(e.y, e.z)
          halkaYeri.set(0, Math.sin(a) * HALKA.r, Math.cos(a) * HALKA.r).applyMatrix4(D)
          bas.set(0, e.y * METAL.r * 0.85, e.z * METAL.r * 0.85).applyMatrix4(D)
          const t = Math.max(0, e.d / (METAL.x - HALKA.x))
          p.lerpVectors(bas, halkaYeri, t * t * (3 - 2 * t))
          p.x += METAL.x - e.d - 0.15
          p.y += EKSEN
        },
      })), q, boy)
    },
    kadraj: (b) => ({ n: b.yakin ? yakinN : genelN, egim: EGIM }),
    adlar(b) {
      const l: Record<string, THREE.Vector3> = {}
      if (b.gecis < 1) return l
      if (b.yakin) {
        l[b.gizli ? 'Metal yüzey' : `Metal yüzey: ${METALLER[b.metal].ad.toLocaleLowerCase('tr')}`] = yatay(METAL.x + 0.3, EKSEN + 2.5, 0)
        l['Kuvars pencere'] = yatay(TUP.bas - 0.3, EKSEN + 2.5, 0)
        l['Toplayıcı uç'] = yatay(HALKA.x + 0.4, EKSEN - 3.05, 1)
        // Genel görünümde rengi ve dalga boyunu ışık kaynağının ekranı yazar
        if (b.acik) l[b.isikAdi] = yatay(-6.7, EKSEN - 1.85, 0)
      }
      if (b.acik && morotesiMi(b.isik)) l['gözle görülmez'] = yatay(-6.7, EKSEN - (b.yakin ? 2.95 : 3.2), 0)
      return l
    },
  }
}
