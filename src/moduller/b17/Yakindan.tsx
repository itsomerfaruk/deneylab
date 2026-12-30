import { useMemo } from 'react'
import { CizimTuvali, YAZI, resim } from '@/bilesenler/CizimTuvali'
import { rastgele } from '@/kutuphane/rastgele'
import alyuvarResmi from '@/gorseller/alyuvar.webp'
import type { Benzetim } from './benzetim'
import { sayi } from './bicim'
import { DAMARLAR, NOKTALAR, OLCULER, OZMOTIK, ZENGIN, net } from './fizik'
import type { B17Veri } from './veri'

const alyuvar = resim(alyuvarResmi)
const BOY = 144
const renkli = new Map<string, HTMLCanvasElement>()
/** Şema renklerinde alyuvarların boyanmış hâli */
function boya(renk: string) {
  const r = alyuvar()
  if (!r) return null
  let t = renkli.get(renk)
  if (!t) {
    t = document.createElement('canvas')
    t.width = r.naturalWidth
    t.height = BOY
    const c = t.getContext('2d')!
    c.drawImage(r, 0, 0)
    c.globalCompositeOperation = 'source-atop'
    c.globalAlpha = 0.82
    c.fillStyle = renk
    c.fillRect(0, 0, t.width, BOY)
    renkli.set(renk, t)
  }
  return t
}
function alyuvarCiz(c: CanvasRenderingContext2D, x: number, y: number, cap: number, kare: number, koyu: boolean, saydam = 1, sema?: string) {
  const r = sema ? boya(sema) : alyuvar()
  c.globalAlpha = saydam
  if (r) c.drawImage(r, (kare % 12) * BOY, !sema && koyu ? BOY : 0, BOY, BOY, x - cap / 2, y - cap / 2, cap, cap)
  else {
    c.fillStyle = koyu ? '#7a0f1c' : '#d3221f'
    c.beginPath()
    c.ellipse(x, y, cap / 2, cap / 2.6, kare, 0, 7)
    c.fill()
  }
  c.globalAlpha = 1
}
function ok(c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, kalin: number, renk: string) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const u = kalin * 2.6
  const boy = Math.hypot(x2 - x1, y2 - y1)
  if (boy < 1) return
  const k = Math.max(0, boy - u)
  for (const [r, w] of [['#ffffff', kalin * 0.7], [renk, 0]] as const) {
    c.save()
    c.translate(x1, y1)
    c.rotate(a)
    c.fillStyle = c.strokeStyle = r
    c.lineWidth = w
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(0, -kalin / 2)
    c.lineTo(k, -kalin / 2)
    c.lineTo(k, -u * 0.62)
    c.lineTo(boy, 0)
    c.lineTo(k, u * 0.62)
    c.lineTo(k, kalin / 2)
    c.lineTo(0, kalin / 2)
    c.closePath()
    if (w) c.stroke()
    c.fill()
    c.restore()
  }
}
function yazi(c: CanvasRenderingContext2D, s: string, x: number, y: number, p: number, renk = '#0f172a', yer: CanvasTextAlign = 'center', kalinlik = 700) {
  c.font = `${kalinlik} ${p}px ${YAZI}`
  c.textAlign = yer
  c.textBaseline = 'middle'
  c.lineWidth = p * 0.28
  c.strokeStyle = 'rgba(255,255,255,.92)'
  c.lineJoin = 'round'
  c.strokeText(s, x, y)
  c.fillStyle = renk
  c.fillText(s, x, y)
}

type DuvarTuru = 'buyuk-atar' | 'atarcik' | 'kilcal' | 'toplarcik' | 'buyuk-toplar'
/** Duvarın kalınlığı (karenin yüksekliğine göre) ve damarın içi */
const DUVAR: Record<DuvarTuru, { kalin: number; ic: number }> = {
  'buyuk-atar': { kalin: 0.17, ic: 0.44 }, atarcik: { kalin: 0.13, ic: 0.3 }, kilcal: { kalin: 0.028, ic: 0.3 }, toplarcik: { kalin: 0.04, ic: 0.46 }, 'buyuk-toplar': { kalin: 0.06, ic: 0.66 },
}
/** Damar duvarının kesiti: atardamarda kas ve esnek lifler kalın, kılcalda tek sıra yassı hücre */
function duvarCiz(c: CanvasRenderingContext2D, tur: DuvarTuru, w: number, y: number, kalin: number, yonu: 1 | -1, px: number) {
  const ust = yonu < 0 ? y - kalin : y
  if (tur === 'kilcal') {
    const n = 5
    const en = w / n
    for (let i = -1; i <= n; i++) {
      const x = (i + (yonu < 0 ? 0.5 : 0.1)) * en
      c.fillStyle = '#efb3a4'
      c.strokeStyle = '#a5483e'
      c.lineWidth = 1.4 * px
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + en * 0.5, y + yonu * kalin * 2.9, x + en - 2 * px, y)
      c.quadraticCurveTo(x + en * 0.5, y + yonu * kalin * 0.25, x, y)
      c.fill()
      c.stroke()
      c.fillStyle = '#84508f'
      c.beginPath()
      c.ellipse(x + en * 0.5, y + yonu * kalin * 0.95, en * 0.13, kalin * 0.52, 0, 0, 7)
      c.fill()
    }
    return
  }
  const g = c.createLinearGradient(0, ust, 0, ust + kalin)
  for (const [k, r] of [[0, '#c98275'], [0.5, '#dc9d8f'], [1, '#c98275']] as const) g.addColorStop(k, r)
  c.fillStyle = g
  c.fillRect(0, ust, w, kalin)
  const atar = tur === 'buyuk-atar' || tur === 'atarcik'
  if (atar) {
    // Kas hücreleri ve esnek lifler
    const sira = tur === 'buyuk-atar' ? 6 : 3
    for (let s = 0; s < sira; s++) {
      const yy = ust + ((s + 0.5) / sira) * kalin
      c.strokeStyle = s % 2 ? 'rgba(250,225,190,.85)' : 'rgba(132,44,38,.55)'
      c.lineWidth = (kalin / sira) * (s % 2 ? 0.22 : 0.4)
      c.beginPath()
      for (let x = 0; x <= w; x += 6 * px) c.lineTo(x, yy + Math.sin(x / (15 * px) + s * 2) * kalin * 0.035)
      c.stroke()
    }
  }
  // İç yüzeydeki tek sıra hücre
  c.fillStyle = '#f2c3b4'
  c.fillRect(0, yonu < 0 ? y - 3.2 * px : y, w, 3.2 * px)
  c.fillStyle = '#84508f'
  for (let x = 14 * px; x < w; x += 46 * px) {
    c.beginPath()
    c.ellipse(x, y + yonu * 1.7 * px, 7 * px, 1.9 * px, 0, 0, 7)
    c.fill()
  }
}

/** Damarın boyuna kesiti ve içinden geçen kan. Hücrelerin yerleri zamandan hesaplanır. */
export function damarCiz(c: CanvasRenderingContext2D, w: number, h: number, px: number, o: { tur: DuvarTuru; koyu: boolean; hiz: number; zaman: number; sag: boolean; sema?: boolean; durgun: boolean; hucreler: { u: number; y: number; k: number; h: number }[] }) {
  const d = DUVAR[o.tur]
  const [ic, kalin, orta] = [d.ic * h, d.kalin * h, h / 2]
  c.fillStyle = '#f7e3d8'
  c.fillRect(0, 0, w, h)
  // Damarın dışındaki gevşek doku
  c.strokeStyle = 'rgba(190,140,120,.35)'
  c.lineWidth = 1.5 * px
  for (let i = 0; i < 16; i++) {
    const y0 = (i / 16) * h
    if (Math.abs(y0 - orta) < ic / 2 + kalin) continue
    c.beginPath()
    for (let x = 0; x <= w; x += 12 * px) c.lineTo(x, y0 + Math.sin(x / (34 * px) + i * 1.7) * 5 * px)
    c.stroke()
  }
  const g = c.createLinearGradient(0, orta - ic / 2, 0, orta + ic / 2)
  const p = o.sema ? (o.koyu ? ['#a9bdf0', '#dbe5fb'] : ['#f3b0b0', '#fbdcdc']) : o.koyu ? ['#a8505a', '#cf8d8c'] : ['#e2665c', '#f3a89b']
  g.addColorStop(0, p[0])
  g.addColorStop(0.5, p[1])
  g.addColorStop(1, p[0])
  c.fillStyle = g
  c.fillRect(0, orta - ic / 2, w, ic)
  const cap = o.tur === 'kilcal' ? ic * 0.92 : Math.min(ic * 0.34, 44 * px)
  const l = o.tur === 'kilcal' ? o.hucreler.filter((_, i) => i % 6 === 0) : o.hucreler
  l.forEach((k, i) => {
    const u = o.tur === 'kilcal' ? (i / l.length + o.zaman * o.hiz * 0.05) % 1 : (k.u + o.zaman * o.hiz * k.h * (1 - 0.55 * (2 * k.y - 1) ** 2) * 0.12) % 1
    const x = (o.sag ? u : 1 - u) * (w + cap * 2) - cap
    const y = o.tur === 'kilcal' ? orta : orta + (k.y - 0.5) * (ic - cap * 0.9)
    alyuvarCiz(c, x, y, cap, k.k, o.koyu, 1, o.sema ? (o.koyu ? '#2450c8' : '#d92626') : undefined)
  })
  duvarCiz(c, o.tur, w, orta - ic / 2, kalin, -1, px)
  duvarCiz(c, o.tur, w, orta + ic / 2, kalin, 1, px)
  if (o.durgun) {
    const b = 62 * px
    ok(c, w / 2 - (o.sag ? b : -b), orta, w / 2 + (o.sag ? b : -b), orta, 9 * px, '#1d4ed8')
  }
}

const hucreYap = (n: number, tohum: number) => {
  const r = rastgele(tohum)
  return Array.from({ length: n }, () => ({ u: r(), y: r(), k: Math.floor(r() * 12), h: 0.8 + r() * 0.4 }))
}
const G3_TUR: DuvarTuru[] = ['buyuk-atar', 'atarcik', 'kilcal', 'toplarcik', 'buyuk-toplar']
/** Çizimde hızlar gerçeğinden az ayrışır; sayılar göstergededir */
const G3_HIZ = [3, 1.3, 0.35, 0.7, 2]

export function Yakindan({ b, v, className }: { b: Benzetim; v: B17Veri; className: string }) {
  const hucreler = useMemo(() => hucreYap(46, 5), [])
  const g = b.gorev
  if (g === 'g4') return <KilcalKesit b={b} v={v} className={className} />
  const o = OLCULER.find((x) => x.id === b.olcu)
  const g3 = g === 'g3'
  const surum = `${g}/${b.olcu}/${b.damar}/${b.oturdu}/${b.duvar}/${b.sema}/${b.durak}/${b.yer === b.durak}/${b.secildi}`
  const etiket = g === 'g2'
    ? !o ? 'Algılayıcı henüz takılmadı.' : `${o.ad}: kan ${o.uzaklasir ? o.kalpUcu : o.otekiUc} yönünden ${o.uzaklasir ? o.otekiUc : o.kalpUcu} yönüne akıyor.${b.oturdu ? ` Oksijen doygunluğu yüzde ${o.doygunluk}.` : ''}`
    : g3 ? `${DAMARLAR[b.damar].ad}: damarın içi ve duvarı.` : 'Bir damarın içi ve akan alyuvarlar.'
  return (
    <CizimTuvali
      className={className}
      oynuyor={b.oynuyor}
      surum={surum}
      etiket={etiket}
      ciz={(c, w, h, px) => {
        const tur: DuvarTuru = g3 ? G3_TUR[b.damar] : o ? (o.id === 'kol' ? 'atarcik' : o.uzaklasir ? 'buyuk-atar' : 'buyuk-toplar') : 'buyuk-atar'
        const koyu = g3 ? b.damar > 2 : o ? o.doygunluk < 90 : false
        const sag = o && g === 'g2' ? o.uzaklasir : true
        const yakin = g3 && b.duvar
        if (yakin) {
          // Duvara yaklaşma: üst duvar büyütülür
          c.save()
          const k = 2.1
          const d = DUVAR[tur]
          c.translate(w * (0.5 - k / 2), h * 0.56 - (0.5 - d.ic / 2) * h * k)
          c.scale(k, k)
        }
        damarCiz(c, w, h, px, { tur, koyu, hiz: g3 ? G3_HIZ[b.damar] : 1.6, zaman: b.zaman, sag, sema: b.sema && g === 'g2', durgun: !b.oynuyor && !yakin && (g !== 'g2' || !!o), hucreler })
        if (yakin) {
          c.restore()
          yazi(c, `Duvarı: ${DAMARLAR[b.damar].duvar.toLocaleLowerCase('tr')}`, w / 2, h * 0.13, 15 * px)
        }
        const p = 13.5 * px
        if (g === 'g2' && o) {
          yazi(c, `◀ ${o.kalpUcu}`, 9 * px, h - 16 * px, p, '#0f172a', 'left')
          yazi(c, `${o.otekiUc} ▶`, w - 9 * px, h - 16 * px, p, '#0f172a', 'right')
          if (b.oturdu) yazi(c, o.doygunluk === ZENGIN ? 'O₂ dolu' : 'O₂ az', w / 2, 16 * px, 15 * px, o.doygunluk === ZENGIN ? '#a01212' : '#5c0a16')
        }
        if (g3 && !yakin) yazi(c, DAMARLAR[b.damar].ad, w / 2, 16 * px, 15 * px)
      }}
    />
  )
}

/** Görev 4: kılcal damarın boyuna kesiti; seçilen noktada iki basınç ve sıvının yönü */
function KilcalKesit({ b, v, className }: { b: Benzetim; v: B17Veri; className: string }) {
  const r = useMemo(() => hucreYap(60, 11), [])
  const n = b.nokta === null ? null : NOKTALAR[b.nokta]
  const bulundu = b.nokta !== null && !!v.g4?.includes(b.nokta)
  const surum = `${b.nokta}/${v.g4?.join()}/${b.lenfKapali}/${b.saat.toFixed(1)}`
  return (
    <CizimTuvali
      className={className}
      oynuyor={b.oynuyor}
      surum={surum}
      etiket={`Kılcal damarın kesiti. ${n ? `${n.ad}: kan basıncı ${n.kan}, ozmotik basınç ${OZMOTIK} mmHg.` : 'Nokta seçilmedi.'} Lenf damarı ${b.lenfKapali ? 'kapalı' : 'açık'}.`}
      ciz={(c, w, h, px) => {
        const [y0, y1] = [h * 0.27, h * 0.5]
        const ic = y1 - y0
        const kalin = 6 * px
        const birikim = b.lenfKapali ? b.saat / 24 : 0
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#f8e7dc')
        g.addColorStop(1, birikim ? `rgb(${Math.round(225 - 60 * birikim)},${Math.round(232 - 14 * birikim)},${Math.round(238 + 10 * birikim)})` : '#f3e6e0')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        const k = c.createLinearGradient(0, 0, w, 0)
        k.addColorStop(0, '#ef8f80')
        k.addColorStop(1, '#c67a7c')
        c.fillStyle = k
        c.fillRect(0, y0, w, ic)
        for (let i = 0; i < 6; i++) {
          const u = (i / 6 + b.zaman * 0.035) % 1
          const [x, y, cap] = [u * (w + ic * 2) - ic, (y0 + y1) / 2, ic * 0.86]
          alyuvarCiz(c, x, y, cap, r[i].k, false, 1)
          alyuvarCiz(c, x, y, cap, r[i].k, true, Math.max(0, Math.min(1, (u - 0.25) * 2)))
        }
        // Damardan çıkamayan proteinler
        c.fillStyle = '#7c3aed'
        for (let i = 0; i < 14; i++) {
          const u = (r[i + 20].u + b.zaman * 0.03) % 1
          c.beginPath()
          c.arc(u * w, y0 + ic * (0.14 + 0.72 * r[i + 20].y), 3.2 * px, 0, 7)
          c.fill()
        }
        duvarCiz(c, 'kilcal', w, y0, kalin, -1, px)
        duvarCiz(c, 'kilcal', w, y1, kalin, 1, px)
        // Lenf damarı
        const ly = h * 0.86
        c.fillStyle = '#efe9a8'
        c.strokeStyle = '#8a8420'
        c.lineWidth = 2 * px
        c.beginPath()
        c.moveTo(w, ly - 13 * px)
        c.lineTo(w * 0.6, ly - 13 * px)
        c.arc(w * 0.6, ly, 13 * px, -Math.PI / 2, Math.PI / 2, true)
        c.lineTo(w, ly + 13 * px)
        c.fill()
        c.stroke()
        if (b.lenfKapali) {
          c.fillStyle = '#475569'
          c.fillRect(w * 0.6 - 3 * px, ly - 20 * px, 7 * px, 40 * px)
        }
        // Sıvı damlacıkları: atardamar ucunda dışarı, toplardamar ucunda içeri, kalanı lenfe
        const damla = (x: number, y: number, s = 1) => {
          c.globalAlpha = s
          c.fillStyle = '#2f8fd8'
          c.strokeStyle = '#fff'
          c.lineWidth = px
          c.beginPath()
          c.arc(x, y, 3.6 * px, 0, 7)
          c.fill()
          c.stroke()
          c.globalAlpha = 1
        }
        for (let i = 0; i < 26; i++) {
          const q = r[i]
          const u = (q.u + b.zaman * 0.09) % 1
          const lenf = i % 6 === 0
          const x0 = (0.05 + 0.27 * q.y) * w
          if (lenf) {
            const x = x0 + (w * 0.62 - x0) * Math.min(1, u * 1.5)
            const y = y1 + (ly - y1) * Math.min(1, u * 1.5)
            if (u < 0.62) damla(x, y)
            else if (!b.lenfKapali) damla(w * 0.62 + (u - 0.62) * w, ly)
          } else {
            const x = x0 + u * w * 0.62
            const der = Math.sin(Math.PI * Math.min(1, u)) * h * (0.08 + 0.14 * q.h)
            damla(x, y1 + kalin + der, Math.min(1, Math.min(u, 1 - u) * 8))
          }
        }
        for (let i = 0; i < 34 * birikim; i++) damla((0.04 + 0.92 * r[i + 20].u) * w, h * (0.6 + 0.36 * r[i + 20].y))
        const p = 13 * px
        if (n && b.nokta !== null) {
          const x = [0.17, 0.5, 0.83][b.nokta] * w
          const olcek = (h * 0.24) / 35
          // Uzunluklar basınçla orantılıdır
          ok(c, x - 13 * px, y0 + ic * 0.4, x - 13 * px, y0 + ic * 0.4 - n.kan * olcek, 8 * px, '#c2410c')
          ok(c, x + 13 * px, y0 + ic * 0.4 - OZMOTIK * olcek, x + 13 * px, y0 + ic * 0.4, 8 * px, '#6d28d9')
          const [tx, yer] = [[x - 26 * px, 'left'], [x, 'center'], [x + 26 * px, 'right']][b.nokta] as [number, CanvasTextAlign]
          yazi(c, `Kan basıncı ${n.kan}`, tx, 13 * px, p, '#9a3412', yer)
          yazi(c, `Ozmotik basınç ${OZMOTIK}`, tx, 30 * px, p, '#5b21b6', yer)
          if (bulundu && net(n.kan)) {
            const d = net(n.kan) > 0 ? 1 : -1
            const boy = Math.abs(net(n.kan)) * olcek * 1.6
            ok(c, x, y1 + kalin * 2 + (d > 0 ? 0 : boy), x, y1 + kalin * 2 + (d > 0 ? boy : 0), 11 * px, '#0369a1')
          }
        }
        yazi(c, 'Doku sıvısı', 8 * px, h * 0.68, p, '#0f4c75', 'left')
        yazi(c, b.lenfKapali ? 'Lenf damarı (kapalı)' : 'Lenf damarı', w - 8 * px, h - 11 * px, p, '#5f5a10', 'right')
        if (b.lenfKapali && b.saat > 0) yazi(c, `Biriken: ${sayi(b.birikenSivi, 1)} L`, 8 * px, h - 14 * px, 14 * px, '#0f4c75', 'left')
      }}
    />
  )
}
