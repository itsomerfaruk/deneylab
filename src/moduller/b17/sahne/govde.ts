import * as THREE from 'three'
import { studyo as stud, alyuvarGeo, doku, saydamYuzey, type DokuAyari, type Hareket } from '@/sahne3b/organ'
import { kose } from '@/sahne3b/parca'
import { rastgele } from '@/kutuphane/rastgele'
import type { Duzen } from '@/sahne3b/SahneTuvali'
import type { Benzetim, Kapak } from '../benzetim'
import { DURAKLAR } from '../icerik'
import type { OlcuId } from '../fizik'
import { MODEL } from './modeller'
import { DURAK_YERI, G3_YERI, OLCU_YERI, YOL, yaricap, yolT } from './yol'

export const studyo = () => stud()
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

/** Damar duvarının kendi rengi; içindeki kan ölçülünce kanın rengini alır */
export const DUVAR = '#c98a7c'
export const KAN = { zengin: '#c81414', fakir: '#5c0a16' }
const SEMA = { zengin: '#d92626', fakir: '#2450c8' }

/** Atışın hareketi: karıncıklar uçtan yukarı daralır, kulakçıklar ayrıca. Kesit ve dış görünüş aynı kodu kullanır. */
const atis: Hareket = {
  uniforms: { uV: { value: 0 }, uA: { value: 0 } },
  kod: `uniform float uV,uA;
  vec3 oynat(vec3 p, vec3 n){
    vec3 c=vec3(3.2,46.2,4.6), d=normalize(vec3(.62,-.42,.66)); float t=dot(p-c,d); vec3 r=p-c-d*t;
    float w=smoothstep(-2.8,1.4,t)*(1.-smoothstep(9.,14.,length(p-c)));
    vec3 q=p-r*uV*.17*w-d*uV*.5*w*smoothstep(-1.,5.,t);
    vec3 sa=vec3(-2.1,47.7,3.4), la=vec3(1.,49.5,.4);
    q-=(p-sa)*uA*.1*exp(-dot(p-sa,p-sa)/10.); q-=(p-la)*uA*.1*exp(-dot(p-la,p-la)/9.);
    return q; }`,
}
/** Kapakçık: halkası durur, serbest ucu ortaya toplanır */
const KAPAKLAR: Record<Kapak, { ad: string; parca: string; c: THREE.Vector3; d: THREE.Vector3; boy: number; ters?: boolean }> = {
  uclu: { ad: 'Sağ kulakçık-karıncık kapakçığı', parca: 'kapak-uclu', c: V(-0.7, 45.9, 4.3), d: V(0.75, -0.05, 0.6).normalize(), boy: 2.6 },
  akciger: { ad: 'Akciğer atardamarı kapakçığı', parca: 'kapak-akciger', c: V(1.75, 50.3, 4.8), d: V(0, 0.75, -0.65).normalize(), boy: 1.6 },
  ikili: { ad: 'Sol kulakçık-karıncık kapakçığı', parca: 'kapak-ikili', c: V(1.9, 48.2, 0.9), d: V(0.5, -0.4, 0.75).normalize(), boy: 2.4 },
  aort: { ad: 'Aort kapakçığı', parca: 'kapak-aort', c: V(1.15, 49.5, 3.1), d: V(-0.65, 0.75, -0.1).normalize(), boy: 1.7 },
}
export const KAPAK_ADI = Object.fromEntries(Object.entries(KAPAKLAR).map(([k, v]) => [k, v.ad])) as Record<Kapak, string>
const kapakHareketi = (k: (typeof KAPAKLAR)[Kapak]): Hareket => ({
  uniforms: { ...atis.uniforms, uKap: { value: 0 }, uC: { value: k.c }, uD: { value: k.d } },
  kod: `${atis.kod.replace('oynat', 'atis')} uniform float uKap; uniform vec3 uC,uD;
  vec3 oynat(vec3 p, vec3 n){ float t=dot(p-uC,uD); vec3 r=p-uC-uD*t; return atis(p-r*uKap*.72*smoothstep(0.,${k.boy.toFixed(1)},t),n); }`,
})

const KALP_KASI: DokuAyari = { renk: '#8e2b22', leke: '#a8483a', lekePay: 0.42, siklik: 0.7, lif: V(0.75, 0.5, -0.45), lifSiklik: 7, lifGuc: 0.75, kabarti: 0.02, puruz: 0.36, cila: 0.75, ic: '#4a0d0a', hareket: atis }

export function govdeDuzeni(): Duzen<Benzetim> {
  const grup = new THREE.Group()
  const don = new THREE.Group()
  grup.add(don)
  const kur = (ad: string, m: THREE.Material, sira = 0) => {
    const g = new THREE.Group()
    for (const p of MODEL[ad] ?? []) {
      if (!p.geo.attributes.golge) p.geo.setAttribute('golge', new THREE.BufferAttribute(new Float32Array(p.geo.attributes.position.count).fill(1), 1))
      const o = new THREE.Mesh(p.geo, m)
      o.renderOrder = sira
      o.frustumCulled = false
      g.add(o)
    }
    don.add(g)
    return g
  }

  // Deri iki kat çizilir: önce arka yüz, sonra ön yüz
  const deriArka = saydamYuzey({ renk: '#5b83c9', kenar: '#a9c9ff', ic: 0.03, dis: 0.42, us: 2.6, alt: [7, 24], arka: true })
  const deriOn = saydamYuzey({ renk: '#e6b79f', kenar: '#dcebff', ic: 0.075, dis: 0.72, us: 2.3, alt: [7, 24] })
  kur('deri', deriArka, 1)
  kur('deri', deriOn, 9)
  const akcMal = saydamYuzey({ renk: '#f08c80', kenar: '#ffc4b6', ic: 0.26, dis: 0.85, us: 1.5 })
  const akc = [kur('akciger-sag', akcMal, 6), kur('akciger-sol', akcMal, 6)]
  const solukMal = doku({ renk: '#dfd3c0', leke: '#c9b59c', siklik: 0.9, puruz: 0.5, kabarti: 0.01, ic: '#6b4a38' })
  const bronsMal = doku({ renk: '#d9b9a6', leke: '#c79a88', siklik: 0.9, puruz: 0.5, kabarti: 0.01, ic: '#6b3a30' })
  const soluk = [kur('soluk-borusu', solukMal), kur('bronslar', bronsMal)]

  const disKalp = [
    kur('d-sol-karincik', doku(KALP_KASI)), kur('d-sag-karincik', doku({ ...KALP_KASI, renk: '#96342a', leke: '#c08a5c', lekePay: 0.33 })),
    kur('d-sag-kulakcik', doku({ ...KALP_KASI, renk: '#a34a40', leke: '#b8695c' })), kur('d-sol-kulakcik', doku({ ...KALP_KASI, renk: '#a34a40', leke: '#b8695c' })),
  ]
  const yag = kur('tac-damarlari', doku({ renk: '#a5241c', leke: '#c4564a', siklik: 2, puruz: 0.35, hareket: atis }))

  type DamarAdi = 'atardamar' | 'toplardamar' | 'akciger-atardamari' | 'akciger-toplardamari'
  const DAMAR: Record<DamarAdi, { zengin: boolean; olcu: OlcuId[] }> = {
    atardamar: { zengin: true, olcu: ['aort', 'kol'] }, toplardamar: { zengin: false, olcu: ['ana-toplar'] },
    'akciger-atardamari': { zengin: false, olcu: ['akciger-atar'] }, 'akciger-toplardamari': { zengin: true, olcu: ['akciger-toplar'] },
  }
  const damarlar = (Object.keys(DAMAR) as DamarAdi[]).map((ad) => {
    const dolu = doku({ renk: DUVAR, leke: '#b97366', lekePay: 0.35, siklik: 0.9, puruz: 0.36, cila: 0.7, kabarti: 0.008, ic: '#5a1a18', hareket: atis })
    const cam = saydamYuzey({ renk: '#d8a196', kenar: '#ffd9cd', ic: 0.16, dis: 0.85, us: 1.8, hareket: atis })
    return { ad, ...DAMAR[ad], dolu, cam, g: kur(ad, dolu), gc: kur(ad, cam, 5) }
  })

  // Kalbin kesiti
  const KESIT: Record<string, DokuAyari> = {
    'sol-karincik': { ...KALP_KASI, renk: '#8c2a22' }, 'sag-karincik': { ...KALP_KASI, renk: '#9c3a30' }, bolme: { ...KALP_KASI, renk: '#8a2c24' },
    'sag-kulakcik': { ...KALP_KASI, renk: '#a9524a', lifGuc: 0.4 }, 'sol-kulakcik': { ...KALP_KASI, renk: '#a9524a', lifGuc: 0.4 }, kaslar: { ...KALP_KASI, renk: '#a03a30' },
  }
  const kesit = new THREE.Group()
  don.add(kesit)
  const parcaEkle = (ad: string, m: THREE.Material, k: THREE.Material) => {
    for (const p of MODEL[ad] ?? []) {
      const o = new THREE.Mesh(p.geo, p.malzeme === 'kesit' ? k : m)
      o.frustumCulled = false
      kesit.add(o)
    }
  }
  const kesitYuzu = doku({ renk: '#c4655a', leke: '#d98a7a', lekePay: 0.4, siklik: 1.3, lif: V(0.5, 0.75, -0.2), lifSiklik: 11, lifGuc: 0.8, kabarti: 0.014, puruz: 0.5, cila: 0.35, ic: '#6b1c17', hareket: atis })
  for (const [ad, a] of Object.entries(KESIT)) parcaEkle(ad, doku({ ...a, ikiYuz: true, cila: 0.25, puruz: 0.55 }), kesitYuzu)
  const kapakU = {} as Record<Kapak, Hareket['uniforms']>
  const kapakM = {} as Record<Kapak, THREE.MeshPhysicalMaterial>
  for (const [id, k] of Object.entries(KAPAKLAR) as [Kapak, (typeof KAPAKLAR)[Kapak]][]) {
    const h = kapakHareketi(k)
    kapakU[id] = h.uniforms
    kapakM[id] = doku({ renk: '#efe0c4', leke: '#dcc29c', siklik: 1.6, puruz: 0.38, cila: 0.8, kabarti: 0.006, ic: '#8a5a40', ikiYuz: true, hareket: h })
    parcaEkle(k.parca, kapakM[id], kapakM[id])
  }

  // Alyuvarlar: kalbin ve büyük damarların içinde akar
  const r = rastgele(17)
  const N = 210
  const kan = new THREE.InstancedMesh(alyuvarGeo(0.42, 14), new THREE.MeshPhysicalMaterial({ roughness: 0.36, clearcoat: 0.5, envMapIntensity: 0.8 }), N)
  kan.frustumCulled = false
  // Kalpten geçen iki yol: 8. durak → 1,6 ve 2,5 → 6,4
  const hucre = Array.from({ length: N }, (_, i) => ({ sag: i % 2 === 0, u: r(), a: r() * 6.28, b: Math.sqrt(r()) * 0.8, e: new THREE.Euler(r() * 6, r() * 6, r() * 6), k: 0.8 + r() * 0.4 }))
  don.add(kan)
  const yolcu = new THREE.Mesh(alyuvarGeo(1.05, 36), new THREE.MeshPhysicalMaterial({ color: '#e0201c', emissive: '#7a0a08', emissiveIntensity: 0.55, roughness: 0.32, clearcoat: 0.6 }))
  const hale = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 10, 44), new THREE.MeshBasicMaterial({ color: '#ffe066', depthTest: false, transparent: true }))
  hale.renderOrder = 20
  yolcu.renderOrder = 19
  ;(yolcu.material as THREE.Material).depthTest = false
  ;(yolcu.material as THREE.Material).transparent = true
  don.add(yolcu, hale)

  // Yön okları: hareket durduğunda ve ölçülen damarda
  const okMal = new THREE.MeshBasicMaterial({ color: '#ffe066', depthTest: false, transparent: true })
  const ok = () => {
    const g = new THREE.Group()
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 14), okMal)
    s.position.y = 0.5
    const u = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.7, 20), okMal)
    u.position.y = 1.3
    g.add(s, u)
    g.traverse((o) => (o.renderOrder = 21))
    don.add(g)
    return g
  }
  const okYol = [ok(), ok(), ok(), ok()]
  const okGeri = ok()
  const okOlcu = ok()

  // Algılayıcı: damarı dışarıdan saran ışıklı kelepçe
  const kelepce = new THREE.Group()
  const beyaz = new THREE.MeshPhysicalMaterial({ color: '#f1f4f8', roughness: 0.35, clearcoat: 0.6 })
  const halka = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.17, 18, 60, 5.3), beyaz)
  halka.rotation.x = Math.PI / 2
  halka.scale.z = 2.4
  const govdesi = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.62), beyaz)
  govdesi.position.set(0, 0, 1.38)
  const isik = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshBasicMaterial({ color: '#ff5a3c' }))
  isik.position.set(0, 0.18, 1.72)
  kelepce.add(halka, govdesi, isik)
  don.add(kelepce)

  const mavi = new THREE.Color()
  const [q, m4, p, t3, yan, yan2, s3] = [new THREE.Quaternion(), new THREE.Matrix4(), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(1, 1, 1)]
  const yukari = V(0, 1, 0)
  const renk = { zengin: new THREE.Color(KAN.zengin), fakir: new THREE.Color(KAN.fakir), ayni: new THREE.Color('#a01214') }
  /** Yakınlık 0-1: deri ve akciğer söner */
  let yakin = 0
  const okKoy = (g: THREE.Group, yer: THREE.Vector3, d: THREE.Vector3, boy: number) => {
    g.position.copy(yer)
    g.quaternion.setFromUnitVectors(yukari, p.copy(d).normalize())
    g.scale.setScalar(boy)
  }

  const kalpte = (b: Benzetim) => b.gorunum === 'kalp'
  const olcuYeri = (b: Benzetim) => (b.gorev === 'g2' && b.olcu ? OLCU_YERI[b.olcu] : b.gorev === 'g3' ? G3_YERI[b.damar] : undefined)
  const cevre = (c: THREE.Vector3, x: number, y: number) => kose(c.x - x, c.x + x, c.y + y, c.z, c.z, c.y - y)

  /** Kameranın baktığı kutu */
  const bakis = (b: Benzetim): { n: THREE.Vector3[]; egim: number; yakin: number } => {
    if (kalpte(b)) {
      const bolge = b.gorev === 'g1' && !b.kapak ? b.bolge : 'kalp'
      if (bolge === 'akciger') return { n: kose(-10, 12, 62, 0, 0, 40), egim: 0.05, yakin: 0.55 }
      if (bolge === 'kol') return { n: kose(-7, 48, 65, 0, 0, 3), egim: 0.02, yakin: 0.2 }
      if (b.kapak && b.gorev === 'g1') return { n: cevre(KAPAKLAR[b.kapak].c, 4.2, 3.6), egim: 0.42, yakin: 1 }
      return { n: kose(-4.6, 8.2, 57.5, 3, 3, 41.6), egim: 0.42, yakin: 1 }
    }
    if (b.gorev === 'g2' && b.olcu) return b.olcu === 'kol' ? { n: cevre(OLCU_YERI.kol.p, 13, 11), egim: 0.03, yakin: 0.3 } : { n: kose(-7, 9.5, 60, 2, 2, 43.5), egim: 0.1, yakin: 0.85 }
    if (b.gorev === 'g3' && b.secildi) return { n: kose(-8, 9, 61, 2, 2, 44), egim: 0.1, yakin: 0.8 }
    return { n: kose(-31, 31, 92.5, 0, 0, 24), egim: 0.03, yakin: 0 }
  }

  return {
    grup,
    guncelle(b, g) {
      const h = bakis(b)
      yakin += (h.yakin - yakin) * (b.hareketli || Math.abs(h.yakin - yakin) > 0.02 ? 0.14 : 1)
      const kesitte = kalpte(b)
      // Gövde kendi düşey ekseninde döner
      const merkez = kesitte || yakin > 0.5 ? V(1.5, 0, 2.5) : V(0, 0, 0)
      don.position.copy(merkez)
      don.rotation.y = (b.aci * Math.PI) / 180
      don.position.sub(p.copy(merkez).applyEuler(don.rotation))
      atis.uniforms.uV.value = b.karincik
      atis.uniforms.uA.value = b.kulakcik
      deriOn.userData.u.uKat.value = 1 - 0.93 * Math.min(1, yakin * 1.15)
      deriArka.userData.u.uKat.value = 1 - 0.95 * Math.min(1, yakin * 1.15)
      akcMal.userData.u.uKat.value = kesitte && h.yakin === 1 ? 0.1 : 1 - 0.55 * yakin
      for (const x of soluk) x.visible = !kesitte || h.yakin < 1
      // Algılayıcı takılırken bronşlar damarların önünü kapatmaz
      if ((b.gorev === 'g2' && b.olcu) || (b.gorev === 'g3' && b.secildi)) soluk[1].visible = false
      for (const x of akc) x.visible = true
      for (const x of [...disKalp, yag]) x.visible = !kesitte
      kesit.visible = kesitte

      const olculen = (o: OlcuId[]) => b.gorev === 'g2' ? o.some((x) => b.renkli.has(x)) : b.gorev !== 'g1'
      for (const d of damarlar) {
        d.g.visible = !kesitte
        d.gc.visible = kesitte
        d.dolu.color.set(!olculen(d.olcu) ? DUVAR : b.sema ? SEMA[d.zengin ? 'zengin' : 'fakir'] : KAN[d.zengin ? 'zengin' : 'fakir'])
        d.dolu.userData.u.uLeke.value.copy(d.dolu.color).lerp(mavi.set('#ffffff'), 0.14)
      }
      for (const k of Object.keys(KAPAKLAR) as Kapak[]) {
        kapakU[k].uKap.value = b.kapali(k)
        kapakM[k].emissive.set(b.kapak === k ? '#7a5a00' : '#000000')
      }

      // Kalbin içinden akan alyuvarlar
      kan.visible = kesitte
      if (kesitte) {
        const it = b.karincik * 0.5 + 0.5
        for (let i = 0; i < N; i++) {
          const c = hucre[i]
          const u = (c.u + b.zaman * 0.045 * c.k * (0.7 + 0.3 * it)) % 1
          const yer = c.sag ? 8.35 + u * 3.05 : 2.55 + u * 3.9
          const t = yolT(yer % 10)
          YOL.getPoint(t, p)
          YOL.getTangent(t, t3)
          yan.crossVectors(t3, yukari).normalize()
          yan2.crossVectors(t3, yan)
          const R = yaricap(t) * c.b
          p.addScaledVector(yan, Math.cos(c.a) * R).addScaledVector(yan2, Math.sin(c.a) * R)
          q.setFromEuler(c.e)
          kan.setMatrixAt(i, m4.compose(p, q, s3.setScalar(1)))
          kan.setColorAt(i, b.gorev === 'g1' ? renk.ayni : renk[c.sag ? 'fakir' : 'zengin'])
        }
        kan.instanceMatrix.needsUpdate = true
        if (kan.instanceColor) kan.instanceColor.needsUpdate = true
      }
      const izliyor = b.gorev === 'g1' && kesitte && !b.kapak
      yolcu.visible = hale.visible = izliyor
      if (izliyor) {
        YOL.getPoint(yolT(b.yer), yolcu.position)
        const olcek = h.yakin === 1 ? 1 : h.yakin > 0.5 ? 1.7 : 3.4
        yolcu.scale.setScalar(olcek)
        yolcu.rotation.set(0.9 + b.yer * 1.7, b.yer * 2.1, 0)
        hale.position.copy(yolcu.position)
        hale.scale.setScalar(olcek)
        hale.quaternion.copy(don.quaternion).invert().multiply(g.kamera.quaternion)
      }
      okYol.forEach((o, i) => {
        o.visible = kesitte && !b.kapak && !b.oynuyor && h.yakin === 1
        if (!o.visible) return
        const t = yolT([9.35, 0.55, 4.45, 5.6][i])
        okKoy(o, YOL.getPoint(t, yan), YOL.getTangent(t, t3), 1)
      })
      okGeri.visible = !!b.kapak && b.geri !== null
      if (okGeri.visible) {
        const k = KAPAKLAR[b.kapak!]
        // Geri itilen kan kapakçığa kadar gelir, kapakçık kapanınca durur
        const uzak = 3.4 - 1.5 * Math.min(1, b.geri! * 2.2)
        okKoy(okGeri, yan.copy(k.c).addScaledVector(k.d, k.boy * 0.6 + uzak), t3.copy(k.d).negate(), 1.15)
      }
      const o = kesitte ? undefined : olcuYeri(b)
      const takili = !!o && (b.gorev === 'g2' || b.secildi)
      kelepce.visible = takili
      okOlcu.visible = takili && b.oturdu
      if (o && takili) {
        kelepce.position.copy(o.p)
        kelepce.quaternion.setFromUnitVectors(yukari, p.copy(o.d).normalize())
        const bosluk = 1 + (1 - b.otur) * 1.3
        kelepce.scale.setScalar(o.r * bosluk)
        ;(isik.material as THREE.MeshBasicMaterial).color.set(b.oturdu ? '#ff3b20' : '#7c8698')
        // Kanın yönü: atardamarda ve akciğer atardamarında çizilen doğrultu, toplardamarlarda kalbe doğru
        const ters = b.olcu === 'ana-toplar' || b.olcu === 'akciger-toplar' || (b.gorev === 'g3' && b.damar === 4)
        t3.copy(o.d).normalize().multiplyScalar(ters ? -1 : 1)
        okKoy(okOlcu, yan.copy(o.p).addScaledVector(t3, o.r * 1.3).add(yan2.set(0, 0, o.r)), t3, Math.max(0.9, o.r * 1.2))
      }
    },
    kadraj: (b) => bakis(b),
    adlar(b) {
      const l: Record<string, THREE.Vector3> = {}
      const y = (v: THREE.Vector3) => don.localToWorld(v.clone())
      if (kalpte(b)) {
        if (b.kapak && b.gorev === 'g1') return { [KAPAK_ADI[b.kapak]]: y(KAPAKLAR[b.kapak].c.clone().add(V(0, 2.4, 0))) }
        if (b.gorev !== 'g1' || b.bolge === 'kalp') {
          l['Sağ kulakçık'] = y(V(-3.4, 48.3, 4))
          l['Sağ karıncık'] = y(V(0.6, 43.4, 6.5))
          l['Sol kulakçık'] = y(V(3.6, 50.1, 1))
          l['Sol karıncık'] = y(V(6.4, 45.4, 4.5))
        } else {
          const d = DURAKLAR[Math.round(b.yer) % 10]
          l[d.ad] = y(DURAK_YERI[Math.round(b.yer)].clone().add(V(0, b.bolge === 'kol' ? 3.4 : 2, 0)))
        }
        return l
      }
      const o = olcuYeri(b)
      if (o && (b.gorev === 'g2' || b.secildi)) l[b.gorev === 'g3' ? (b.damar ? 'Ana toplardamarlar' : 'Aort') : { aort: 'Aort', kol: 'Kol atardamarı', 'ana-toplar': 'Ana toplardamarlar', 'akciger-atar': 'Akciğer atardamarı', 'akciger-toplar': 'Akciğer toplardamarı' }[b.olcu!]] = y(o.p.clone().add(V(0, o.r * 2.6 + 0.4, 0)))
      else {
        l['Kalp'] = y(V(3.4, 43, 6))
        l['Akciğer'] = y(V(-8, 57, 5))
      }
      return l
    },
  }
}
