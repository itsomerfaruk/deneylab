import * as THREE from 'three'
import { YAZI, tuval } from '@/sahne3b/dokular'
import { doku, saydamYuzey, type Hareket } from '@/sahne3b/organ'
import { golgeli, kutu, mesh, plastik, silY } from '@/sahne3b/parca'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import { PARCA, type Benzetim } from '../benzetim'
import { EKSEN, ILK_ACI, NOKTA, dondur, kasEgrisi, type BasId, type Egri } from '../egri'
import type { Yuk } from '../fizik'
import { MODEL } from './modeller'

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const RAD = Math.PI / 180

/** Önkolun eğrilmesi: kemik sert değilse kiriş yalnızca tutunduğu yeri çeker, uç sarkar (Görev 3) */
const EGRIL = 'uniform float uEg; vec3 egril(vec3 p){ float d=max(0.,-p.y); p.x+=uEg*(3.6*exp(-pow((d-6.5)/5.5,2.))-6.*smoothstep(12.,44.,d)); return p; }'

/** Kas başının eksen eğrisiyle bükülmesi: noktanın eksene göre yeri korunur, eksenle birlikte döner ve kalınlaşır */
function kasHareketi(bas: BasId) {
  const E = EKSEN[bas].eksen
  const u = {
    uE: { value: E.map((p) => V(p[0], p[1], p[2])) },
    uY: { value: E.map((p) => new THREE.Vector4(p[0], p[1], p[2], 0)) },
    uK: { value: E.map(() => 1) },
  }
  const [ust, alt] = [E[0][1], E[NOKTA - 1][1]]
  const h: Hareket = {
    uniforms: u,
    yonlu: true,
    kod: `uniform vec3 uE[${NOKTA}]; uniform vec4 uY[${NOKTA}]; uniform float uK[${NOKTA}];
      vec3 oynat(vec3 p, vec3 n){
        float t=clamp((${ust.toFixed(3)}-p.y)/${(ust - alt).toFixed(3)},0.,1.)*${NOKTA - 1}.; int i=int(min(t,${NOKTA - 2}.)); float f=t-float(i);
        vec3 r=p-mix(uE[i],uE[i+1],f); vec4 y=mix(uY[i],uY[i+1],f); float k=mix(uK[i],uK[i+1],f); r*=vec3(k,1.,k);
        float c=cos(y.w), s=sin(y.w); return y.xyz+vec3(r.x*c-r.y*s,r.x*s+r.y*c,r.z); }
      vec3 oynatYon(vec3 p, vec3 n){
        float t=clamp((${ust.toFixed(3)}-p.y)/${(ust - alt).toFixed(3)},0.,1.)*${NOKTA - 1}.; int i=int(min(t,${NOKTA - 2}.));
        float a=mix(uY[i].w,uY[i+1].w,t-float(i)); return vec3(n.x*cos(a)-n.y*sin(a),n.x*sin(a)+n.y*cos(a),n.z); }`,
  }
  return {
    h,
    yaz(e: Egri) {
      e.yer.forEach((p, i) => u.uY.value[i].set(p[0], p[1], p[2], e.donus[i]))
      u.uK.value = e.kalin
    },
  }
}
const ok = () => {
  const g = new THREE.Group()
  const m = new THREE.MeshBasicMaterial({ color: '#facc15', depthTest: false, transparent: true, toneMapped: false })
  const k = new THREE.MeshBasicMaterial({ color: '#422006', depthTest: false, transparent: true, toneMapped: false })
  for (const [mal, d, s] of [[k, 0.16, 20], [m, 0, 21]] as const) {
    const a = silY(0.32 + d, 3.4 + d, mal, 0, 1.7, 0)
    const b = mesh(new THREE.ConeGeometry(0.95 + d * 1.6, 1.9 + d * 2, 24), mal, 0, 4.3, 0)
    a.renderOrder = b.renderOrder = s
    g.add(a, b)
  }
  return g
}
/** Avuçtaki demir ağırlık: 1 kg yaklaşık 127 cm³ */
function agirlik(kg: number) {
  const g = new THREE.Group()
  const r = 2.5 * Math.cbrt(kg)
  const h = (kg * 127) / (Math.PI * r * r)
  const demir = new THREE.MeshPhysicalMaterial({ color: '#3b4252', metalness: 0.75, roughness: 0.42, clearcoat: 0.3 })
  const yaz = tuval(256, 256, (c, w) => {
    c.fillStyle = '#e2e8f0'
    c.fillRect(0, 0, w, w)
    c.fillStyle = '#0f172a'
    c.font = `800 110px ${YAZI}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(`${kg} kg`, w / 2, w / 2)
  })
  // Silindirin ekseni avuca diktir (+x); yazı kameraya bakan yandadır
  const s = silY(r, h, demir, 0, 0, 0, r, 64)
  g.add(s, silY(r * 0.72, h + 0.25, demir, 0, 0, 0, r * 0.72, 64))
  const e = mesh(new THREE.PlaneGeometry(Math.min(3.4, r * 1.25), Math.min(2, h * 0.5)), new THREE.MeshStandardMaterial({ map: yaz, roughness: 0.7 }), 0, 0, r + 0.02)
  yaz.repeat.set(1, 0.6)
  yaz.offset.set(0, 0.2)
  g.add(e)
  golgeli(g)
  return { g, h }
}

/** Yarı saydam deri altında kemikler, pazı kası, üç başlı kol kası ve sinirleri. Başlangıç noktası dirsektir. */
function kolYap(omuzVar: boolean) {
  const grup = new THREE.Group()
  const onkol = new THREE.Group()
  grup.add(onkol)
  const uEg = { value: 0 }
  const kur = (ad: string, m: THREE.Material, kok: THREE.Object3D, sira = 0) => (MODEL[ad] ?? []).map((p) => {
    const o = new THREE.Mesh(p.geo, m)
    o.frustumCulled = false
    o.renderOrder = sira
    kok.add(o)
    return o
  })
  const KEMIK = { renk: '#e9dcc0', leke: '#d3bf97', lekePay: 0.42, siklik: 0.55, puruz: 0.55, cila: 0.25, kabarti: 0.012, ic: '#8d6b43' }
  const kemik = doku(KEMIK)
  const egrilen = doku({ ...KEMIK, hareket: { uniforms: { uEg }, kod: `${EGRIL} vec3 oynat(vec3 p, vec3 n){ return egril(p); }` } })
  kur('pazu-kemigi', kemik, grup)
  kur('onkol-kemikleri', egrilen, onkol)
  kur('el-kemikleri', egrilen, onkol)
  if (omuzVar) kur('omuz-kemikleri', kemik, grup)

  const kasMal = (bas: BasId, renk: string) => {
    const h = kasHareketi(bas)
    const m = doku({ renk, leke: '#c05a48', lekePay: 0.35, siklik: 0.6, lif: V(0.04, 1, 0), lifSiklik: 6.5, lifGuc: 0.8, kabarti: 0.02, puruz: 0.4, cila: 0.6, ic: '#4a0d0a', tonRenk: '#efe6d2', hareket: h.h })
    for (const o of kur(bas, m, grup)) o.castShadow = true
    return { bas, m, ...h }
  }
  const pazi = [kasMal('pazi-kisa', '#9c2f26'), kasMal('pazi-uzun', '#9c2f26')]
  const uc = [kasMal('uc-basli-ic', '#8e2b2b'), kasMal('uc-basli-dis', '#8e2b2b'), kasMal('uc-basli-uzun', '#8e2b2b')]
  const [GEVSEK, KASILI] = [{ pazi: new THREE.Color('#a5483c'), uc: new THREE.Color('#9b4640') }, new THREE.Color('#8a1410')]

  // Deri dirsekte önkolla birlikte bükülür; omuza doğru söner
  const uD = { value: 0 }
  const bukme: Hareket = {
    uniforms: { uD, uEg },
    yonlu: true,
    kod: `uniform float uD; ${EGRIL}
      vec3 oynat(vec3 p, vec3 n){ float w=1.-smoothstep(-6.5,6.5,p.y); vec3 q=mix(p,egril(p),w); float a=uD*w,c=cos(a),s=sin(a); return vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z); }
      vec3 oynatYon(vec3 p, vec3 n){ float a=uD*(1.-smoothstep(-6.5,6.5,p.y)); return vec3(n.x*cos(a)-n.y*sin(a),n.x*sin(a)+n.y*cos(a),n.z); }`,
  }
  const solma = '(1.-smoothstep(12.,22.,vYer.y+max(0.,-vYer.z-2.)*3.))'
  kur('deri', saydamYuzey({ renk: '#c78f78', kenar: '#f0cdb8', ic: 0.12, dis: 0.6, us: 1.9, arka: true, hareket: bukme, solma }), grup, 1)
  kur('deri', saydamYuzey({ renk: '#e8b89f', kenar: '#ffe6d6', ic: 0.2, dis: 0.95, us: 1.7, hareket: bukme, solma }), grup, 9)

  // Sinir ve üzerinde ilerleyen sinyal
  const sinirler = {
    pazi: new THREE.CatmullRomCurve3([V(-1.4, 30, -3.4), V(-0.4, 25, -2.8), V(0.4, 20.5, -1.4), V(1.4, 16.5, 0.6), V(1.9, 14.5, 1.6)]),
    uc: new THREE.CatmullRomCurve3([V(-1.8, 30, -3.2), V(-2.2, 25, -2.2), V(-2.9, 21, 0.4), V(-3, 17, 1.8), V(-3, 14.5, 2.3)]),
  }
  const sinirMal = new THREE.MeshPhysicalMaterial({ color: '#f2d24a', roughness: 0.45, clearcoat: 0.4 })
  const isik = new THREE.MeshBasicMaterial({ color: '#fff7b0', toneMapped: false })
  const sinyal = (['pazi', 'uc'] as const).map((k) => {
    const t = mesh(new THREE.TubeGeometry(sinirler[k], 40, 0.2, 10), sinirMal)
    const n = Array.from({ length: 4 }, () => mesh(new THREE.SphereGeometry(0.42, 16, 12), isik))
    for (const x of [t, ...n]) x.renderOrder = 10
    grup.add(t, ...n)
    return { k, t, n }
  })
  // Sinyal kapatılınca sinirin üstünde kesik işareti
  const kapali = new THREE.Group()
  const carpi = new THREE.MeshBasicMaterial({ color: '#f8fafc', depthTest: false, toneMapped: false, transparent: true })
  for (const a of [0.78, -0.78]) { const k = kutu(3, 0.5, 0.5, 0.1, carpi); k.rotation.z = a; k.renderOrder = 22; kapali.add(k) }
  kapali.position.copy(sinirler.pazi.getPoint(0.3))
  grup.add(kapali)
  // Eklem kilitliyken dirseğin çevresindeki halka
  const kilit = new THREE.Group()
  const halka = mesh(new THREE.TorusGeometry(4.6, 0.38, 12, 60), new THREE.MeshPhysicalMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.3 }), 0, 0, 2)
  kilit.add(halka)
  for (const a of [ILK_ACI, 0]) { const c = kutu(1, 9, 0.7, 0.3, new THREE.MeshPhysicalMaterial({ color: '#94a3b8', metalness: 0.9, roughness: 0.35 }), 0, 0, 3.4); c.userData.a = a; kilit.add(c) }
  kilit.visible = false
  grup.add(kilit)

  const oklar = { pazi: ok(), uc: ok() }
  grup.add(oklar.pazi, oklar.uc)
  const yer = V(0, 0, 0)

  return {
    grup,
    onkol,
    ayarla(b: Benzetim) {
      const gevsek = 1 - b.kasili.pazi
      const eg = b.egrilme
      uEg.value = eg
      const aci = b.aci
      const d = (aci - ILK_ACI) * RAD
      onkol.rotation.z = d
      uD.value = d
      // Kısalmayan kasılma: eklem kilitliyken veya yük sabitken yalnızca sertleşir
      const kopuk = b.geriCekilme
      for (const x of pazi) {
        x.yaz(kasEgrisi(x.bas, aci - (eg ? 9 * eg : 0), { kasili: b.kasili.pazi, kopuk, gevsek: b.gorev === 'g2' || b.gorev === 'g1' ? gevsek * (b.sinyal.uc || b.kasili.uc > 0 ? 0.35 : 1) * Math.min(1, aci / 60) : 0 }))
        x.m.color.lerpColors(GEVSEK.pazi, KASILI, b.kasili.pazi * 0.85)
      }
      for (const x of uc) {
        x.yaz(kasEgrisi(x.bas, aci, { kasili: b.kasili.uc }))
        x.m.color.lerpColors(GEVSEK.uc, KASILI, b.kasili.uc * 0.85)
      }
      for (const { k, n } of sinyal) {
        const v = b.sinyal[k] && !(b.gorev === 'g3' && b.parca === PARCA.sinyal)
        n.forEach((o, i) => {
          o.visible = v
          if (v) o.position.copy(sinirler[k].getPoint((b.zaman * 0.7 + i / n.length) % 1))
        })
      }
      kapali.visible = b.gorev === 'g3' && b.parca === PARCA.sinyal
      kilit.visible = b.gorev === 'g3' && b.parca === PARCA.eklem
      kilit.children.forEach((c, i) => {
        if (!i) return
        const a = i === 1 ? aci * RAD : 0
        c.rotation.z = a
        c.position.set((i === 1 ? 1 : 0) * Math.sin(a) * 4.5, i === 1 ? -Math.cos(a) * 4.5 : 4.5, 3.4)
      })
      // Çekme oku: tutunma yerinden kasa doğru
      for (const [k, l, i0] of [['pazi', pazi[1].h.uniforms.uY.value, 21], ['uc', uc[1].h.uniforms.uY.value, 21]] as const) {
        const y = l as THREE.Vector4[]
        const o = oklar[k]
        o.visible = b.kasili[k] > 0.05
        yer.set(y[i0].x, y[i0].y, y[i0].z)
        o.position.copy(yer).add(V(k === 'pazi' ? 1.3 : -1.3, 0, 2.4))
        o.quaternion.setFromUnitVectors(V(0, 1, 0), V(y[i0 - 6].x - y[i0].x, y[i0 - 6].y - y[i0].y, y[i0 - 6].z - y[i0].z).normalize())
        o.scale.setScalar(Math.max(0.01, b.kasili[k]) * 1.15)
      }
    },
    /** Kasların etli bölümünün ortası; adlar için */
    ad(k: 'pazi' | 'uc') {
      const y = (k === 'pazi' ? pazi[1] : uc[1]).h.uniforms.uY.value as THREE.Vector4[]
      return V(y[12].x + (k === 'pazi' ? 6 : -6), y[12].y + (k === 'pazi' ? 3 : -2), 2)
    },
  }
}

/** Açıölçer: dirseğin çevresinde 0-130° */
const aciolcer = () => tuval(1024, 1024, (c, w) => {
  const o = w / 2
  const k = w / 72
  c.clearRect(0, 0, w, w)
  c.translate(o, o)
  // Kolun uzandığı yön +x; bükülme yukarı doğru
  c.fillStyle = 'rgba(255,255,255,.86)'
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, 34 * k, 0.06, -2.34, true)
  c.closePath()
  c.fill()
  c.strokeStyle = c.fillStyle = '#334155'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (let a = 0; a <= 130; a += 5) {
    const r = -a * RAD
    c.lineWidth = a % 30 ? 2 : 5
    c.beginPath()
    c.moveTo(Math.cos(r) * 34 * k, Math.sin(r) * 34 * k)
    c.lineTo(Math.cos(r) * (a % 30 ? 32.4 : 30.6) * k, Math.sin(r) * (a % 30 ? 32.4 : 30.6) * k)
    c.stroke()
    if (a % 30 === 0) {
      c.font = `700 ${2.6 * k}px ${YAZI}`
      c.fillText(`${a}°`, Math.cos(r) * 27.6 * k, Math.sin(r) * 27.6 * k)
    }
  }
})

const adlarYap = (kol: ReturnType<typeof kolYap>, b: Benzetim, cevir: (p: THREE.Vector3) => THREE.Vector3) => {
  const yaz = (k: 'pazi' | 'uc') => `${k === 'pazi' ? 'Pazı kası' : 'Üç başlı kol kası'}${b.ceken(k) ? ': çekiyor' : ''}`
  return { [yaz('pazi')]: cevir(kol.ad('pazi')), [yaz('uc')]: cevir(kol.ad('uc')) }
}

/** Görev 1 ve 2: kol masada yan yatar; önkol kaygan tablada yatay döner */
export function masaDuzeni(): Duzen<Benzetim> {
  // Laboratuvar masasına sığsın diye yarı ölçekli bir anatomi modelidir
  const OLCEK = 0.5
  const grup = new THREE.Group()
  grup.scale.setScalar(OLCEK)
  const Y = 6.4
  const kol = kolYap(false)
  // Kolun önü ekranda yukarı (−z), omuz solda (−x), dış yanı kameraya (+y) bakar
  const m = new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)).setPosition(0, Y, 0)
  const tut = new THREE.Group()
  tut.matrixAutoUpdate = false
  tut.matrix.copy(m)
  tut.add(kol.grup)
  // Deri adalarının dış yanı pozitif z'dir; gölge ve ışık döndürülmüş kolda da doğrudur
  const tabla = mesh(new THREE.CylinderGeometry(36, 36, 0.8, 96, 1, false, -0.2, Math.PI + 0.9), plastik('#e8edf2', 0.12, 0.9), 0, 0.42, 0)
  tabla.receiveShadow = true
  const olcek = mesh(new THREE.PlaneGeometry(72, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: aciolcer(), transparent: true, alphaTest: 0.02, roughness: 0.4 }), 0, 0.85, 0)
  olcek.receiveShadow = true
  // Üst kolu yerinde tutan yastık
  const yastik = kutu(20, 2.6, 9, 1.2, plastik('#475569', 0.85, 0.05), -19, 1.3, 0)
  golgeli(yastik)
  // Önkolu taşıyan küçük kızak
  const kizak = new THREE.Group()
  kizak.add(kutu(9, 1.1, 5.4, 0.5, plastik('#334155', 0.6, 0.2), 20, 1.75, 0))
  golgeli(kizak)
  grup.add(tabla, olcek, yastik, kizak, tut)
  const cevir = (p: THREE.Vector3) => p.applyMatrix4(m).multiplyScalar(OLCEK)
  return {
    grup,
    guncelle(b) {
      kol.ayarla(b)
      kizak.rotation.y = b.aci * RAD
    },
    kadraj: () => ({ n: [V(-30, 2, 6), V(45, 2, 6), V(-30, 6, -42), V(40, 6, -38), V(0, 6, 9)].map((p) => p.multiplyScalar(OLCEK)), egim: 1.36 }),
    adlar: (b) => adlarYap(kol, b, cevir),
  }
}

/** Görev 3 ve 4: kol dik durur */
export function dikDuzeni(gorev: string): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const kol = kolYap(true)
  grup.add(kol.grup)
  // Önkolun dayandığı destek (Görev 3)
  const destek = new THREE.Group()
  const metal = new THREE.MeshPhysicalMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.35 })
  const [bx, by] = [Math.sin(45 * RAD) * 21, -Math.cos(45 * RAD) * 21]
  const yastik = kutu(8, 1.6, 9, 0.7, plastik('#334155', 0.8, 0.1))
  yastik.position.set(bx + 3.3, by - 3.3, 0)
  yastik.rotation.z = -45 * RAD
  destek.add(yastik, silY(0.6, 30, metal, bx + 4.4, by - 19.6, -2), silY(7, 1, metal, bx + 4.4, by - 34, -2))
  destek.visible = gorev === 'g3'
  grup.add(destek)
  // Ağırlıklar önkolla birlikte döner: avucun ortası dirsekten 33 cm uzakta
  const yuk = new Map(([1, 2, 4] as const).map((k) => [k as Yuk, agirlik(k)]))
  const avuc = dondur([0, -33, 0], ILK_ACI * RAD)
  for (const a of yuk.values()) {
    const t = new THREE.Group()
    t.position.set(avuc[0], avuc[1], 0.6)
    t.rotation.z = ILK_ACI * RAD - Math.PI / 2
    a.g.position.y = a.h / 2 + 2.6
    t.add(a.g)
    // El sırtından geçen bant
    const bant = mesh(new THREE.TorusGeometry(4.6, 0.32, 8, 48), plastik('#1e293b', 0.9, 0.05), 0, 0.4, 0)
    bant.scale.set(1, 0.42, 1)
    bant.rotation.y = Math.PI / 2
    t.add(bant)
    a.g = t
    kol.onkol.add(t)
  }
  return {
    grup,
    guncelle(b) {
      kol.ayarla(b)
      for (const [k, a] of yuk) a.g.visible = b.gorev === 'g4' && b.yuk === k
    },
    kadraj: (b) => ({ n: gorev === 'g3' ? [V(-19, 30, 0), V(36, 30, 0), V(-19, -30, 0), V(36, -30, 0)] : [V(-19, 30, 0), V(45, 30, 0), V(-19, b.iniyor ? -29 : -14, 0), V(45, b.iniyor ? -29 : -14, 0)], egim: 0.04 }),
    adlar: (b) => ({
      ...adlarYap(kol, b, (p) => p.add(V(p.x > 0 ? 7 : -9, 0, 0))),
      ...(gorev === 'g3' && b.parca === PARCA.yok ? { Kiriş: V(5.6, 0.5, 2), Dirsek: V(-5, -1.5, 2) } : {}),
      ...(b.parca === PARCA.kiris && gorev === 'g3' ? { 'Kiriş bağlı değil': V(9, 0, 2) } : {}),
      ...(b.parca === PARCA.eklem && gorev === 'g3' ? { 'Eklem kilitli': V(-6, -3, 2) } : {}),
      ...(b.parca === PARCA.kemik && gorev === 'g3' ? { 'Kemik sert değil': V(20, -14, 2) } : {}),
      ...(b.parca === PARCA.sinyal && gorev === 'g3' ? { 'Sinyal kapalı': V(-5, 26.5, 0) } : {}),
    }),
  }
}
