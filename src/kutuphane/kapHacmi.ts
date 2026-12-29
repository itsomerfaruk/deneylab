/** Dönel bir kabın iç yüzü: alttan üste [yükseklik, yarıçap] noktaları (cm) */
export type Profil = [y: number, r: number][]

/** Kabın iç yüzünden hacim ile yükseklik arasındaki bağ. Ölçü çizgileri ve sıvı düzeyleri buradan çıkar. */
export function kapHacmi(ic: Profil) {
  // Kesik koni dilimlerinin toplamı (1 cm³ = 1 mL)
  const birikmis = [0]
  for (let i = 1; i < ic.length; i++) {
    const [y0, r0] = ic[i - 1]
    const [y1, r1] = ic[i]
    birikmis.push(birikmis[i - 1] + (Math.PI * (y1 - y0) * (r0 * r0 + r0 * r1 + r1 * r1)) / 3)
  }
  const yaricap = (y: number) => {
    if (y <= ic[0][0]) return ic[0][1]
    for (let i = 1; i < ic.length; i++) {
      const [y0, r0] = ic[i - 1]
      const [y1, r1] = ic[i]
      if (y <= y1 && y1 > y0) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
    }
    return ic[ic.length - 1][1]
  }
  const hacim = (y: number) => {
    let v = 0
    for (let i = 1; i < ic.length; i++) {
      const [y0, r0] = ic[i - 1]
      if (y <= y0) break
      if (y >= ic[i][0]) {
        v = birikmis[i]
        continue
      }
      const r = yaricap(y)
      v = birikmis[i - 1] + (Math.PI * (y - y0) * (r0 * r0 + r0 * r + r * r)) / 3
    }
    return v
  }
  const [alt, ust] = [ic[0][0], ic[ic.length - 1][0]]
  const yukseklik = (ml: number) => {
    let [a, b] = [alt, ust]
    if (ml <= 0) return alt
    for (let i = 0; i < 40; i++) {
      const o = (a + b) / 2
      if (hacim(o) < ml) a = o
      else b = o
    }
    return (a + b) / 2
  }
  return { hacim, yaricap, yukseklik, enCok: birikmis[birikmis.length - 1] }
}

/** Yuvarlak dip köşesi: yatay tabandan dik (veya eğik) duvara geçiş */
export function dipKosesi(r: number, k: number, y0 = 0, adim = 7): Profil {
  return Array.from({ length: adim + 1 }, (_, i) => {
    const a = (i / adim) * (Math.PI / 2)
    return [y0 + k - k * Math.cos(a), r - k + k * Math.sin(a)]
  })
}
