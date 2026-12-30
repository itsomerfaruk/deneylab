/** B17'nin bütün sayıları ve bağıntıları. Kaynaklar: docs/senaryolar/b17.md, bölüm 9. Arayüzden bağımsızdır. */

export type DurumId = 'dinlenme' | 'hafif' | 'agir'
export const DURUMLAR: Record<DurumId, { ad: string; hiz: number; atim: number }> = {
  dinlenme: { ad: 'Dinlenme', hiz: 80, atim: 72.5 },
  hafif: { ad: 'Hafif egzersiz', hiz: 100, atim: 95 },
  agir: { ad: 'Ağır egzersiz', hiz: 175, atim: 100 },
}
export const DURUM_SIRA = ['dinlenme', 'hafif', 'agir'] as const
/** Bir dakikada pompalanan kan (mL) = kalp atış hızı × bir atışta pompalanan kan */
export const dakikada = (hiz: number, atim: number) => hiz * atim

/** Organlara bir dakikada giden kan (mL): dinlenme, hafif, ağır */
export const ORGANLAR = [
  { id: 'kas', ad: 'İskelet kasları', kan: [1200, 4500, 12500] },
  { id: 'kalp', ad: 'Kalp kası', kan: [250, 350, 750] },
  { id: 'beyin', ad: 'Beyin', kan: [750, 750, 750] },
  { id: 'deri', ad: 'Deri', kan: [500, 1500, 1900] },
  { id: 'bobrek', ad: 'Böbrekler', kan: [1100, 900, 600] },
  { id: 'sindirim', ad: 'Sindirim organları', kan: [1400, 1100, 600] },
  { id: 'oteki', ad: 'Öteki organlar', kan: [600, 400, 400] },
] as const
export const organToplami = (d: DurumId) => ORGANLAR.reduce((n, o) => n + o.kan[DURUM_SIRA.indexOf(d)], 0)

export const TUTULAN_HIZ = 80
/** Ağır egzersizde bu hızla kaslara kalan kan ve ihtiyacının yüzdesi; öteki organların ihtiyacı değişmez */
export function agirEgzersiz(hiz: number) {
  const kan = dakikada(hiz, DURUMLAR.agir.atim)
  const kas = ORGANLAR[0].kan[2]
  const oteki = organToplami('agir') - kas
  const kalan = kan - oteki
  return { kan, oteki, kalan, yuzde: (100 * kalan) / kas }
}

export type OlcuId = 'aort' | 'kol' | 'ana-toplar' | 'akciger-atar' | 'akciger-toplar'
/** Oksijen doygunluğu (%): sol kalpten çıkan ve sağ kalbe dönen kan */
export const [ZENGIN, FAKIR] = [98, 75]
export const OLCULER: { id: OlcuId; ad: string; yol: string; uzaklasir: boolean; doygunluk: number; kalpUcu: string; otekiUc: string }[] = [
  { id: 'aort', ad: 'Aort', yol: 'Sol karıncıktan organlara', uzaklasir: true, doygunluk: ZENGIN, kalpUcu: 'Sol karıncık', otekiUc: 'Organlar' },
  { id: 'kol', ad: 'Kol atardamarı', yol: 'Aorttan kola', uzaklasir: true, doygunluk: ZENGIN, kalpUcu: 'Aort', otekiUc: 'Kol' },
  { id: 'ana-toplar', ad: 'Ana toplardamarlar', yol: 'Organlardan sağ kulakçığa', uzaklasir: false, doygunluk: FAKIR, kalpUcu: 'Sağ kulakçık', otekiUc: 'Organlar' },
  { id: 'akciger-atar', ad: 'Akciğer atardamarı', yol: 'Sağ karıncıktan akciğerlere', uzaklasir: true, doygunluk: FAKIR, kalpUcu: 'Sağ karıncık', otekiUc: 'Akciğer' },
  { id: 'akciger-toplar', ad: 'Akciğer toplardamarı', yol: 'Akciğerlerden sol kulakçığa', uzaklasir: false, doygunluk: ZENGIN, kalpUcu: 'Sol kulakçık', otekiUc: 'Akciğer' },
]
export const renkAdi = (doygunluk: number) => (doygunluk > 90 ? 'Parlak kırmızı' : 'Koyu kırmızı')

/** Damar boyunca: ortalama basınç, toplam kesit alanı (cm²) ve duvar */
export const DAMARLAR = [
  { ad: 'Aort', basinc: '100 mmHg', alan: 2.5, duvar: 'Kalın ve esnek', basamak: 0, tur: 'atardamar' },
  { ad: 'Atardamarcıklar', basinc: '100 ile 35 mmHg arasında', alan: 40, duvar: 'Kaslı; daralıp genişleyebilir', basamak: 0, tur: 'atardamar' },
  { ad: 'Kılcal damarlar', basinc: "35'ten 18 mmHg'ye iner", alan: 2500, duvar: 'Tek sıra hücre', basamak: 2, tur: 'kilcal' },
  { ad: 'Toplardamarcıklar', basinc: '18 ile 0 mmHg arasında', alan: 250, duvar: 'İnce', basamak: 1, tur: 'toplardamar' },
  { ad: 'Ana toplardamarlar', basinc: '0 mmHg\'ye yakın', alan: 8, duvar: 'İnce, içi geniş', basamak: 0, tur: 'toplardamar' },
] as const
/** Kanın hızı (mm/s) = bir saniyede geçen kan (cm³) ÷ toplam kesit alanı (cm²) × 10 */
export const kanHizi = (alan: number, kan = dakikada(DURUMLAR.dinlenme.hiz, DURUMLAR.dinlenme.atim)) => (kan / 60 / alan) * 10

export const OZMOTIK = 25
export const NOKTALAR = [
  { ad: 'Atardamar ucu', kan: 35 },
  { ad: 'Orta', kan: 25 },
  { ad: 'Toplardamar ucu', kan: 18 },
] as const
export const net = (kan: number) => kan - OZMOTIK
export type Yon = 'Dışarı' | 'Net geçiş yok' | 'İçeri'
export const YONLER: Yon[] = ['Dışarı', 'Net geçiş yok', 'İçeri']
export const yon = (n: number): Yon => (n > 0 ? 'Dışarı' : n < 0 ? 'İçeri' : 'Net geçiş yok')

/** Günde kılcal damarlardan çıkan ve geri dönen sıvı (L) */
export const GUNLUK = { cikan: 24, donen: 20.4 }
/** Lenf damarı kapalıyken dokularda biriken sıvı (L) */
export const birikme = (saat: number, kapali: boolean) => (kapali ? ((GUNLUK.cikan - GUNLUK.donen) * saat) / 24 : 0)
export const SAATLER = [0, 4, 12, 24] as const

/** İsteğe bağlı kapakçık kartı: kapakçık, arkasındaki basınç önündekinden büyükse açıktır */
export const ANLAR = [
  { ad: 'Karıncık doluyor', kulakcik: 8, karincik: 5, aort: 85, faz: 0.6 },
  { ad: 'Karıncık kasılmaya başladı', kulakcik: 10, karincik: 50, aort: 80, faz: 0.035 },
  { ad: 'Kan aorta geçiyor', kulakcik: 10, karincik: 120, aort: 118, faz: 0.17 },
  { ad: 'Karıncık gevşemeye başladı', kulakcik: 10, karincik: 60, aort: 100, faz: 0.39 },
] as const
export const acikMi = (arka: number, on: number) => arka > on

/** Görev 1'deki on durağın kanı: kurala göre akciğerden sonra zengin, dokulardan sonra fakir */
export const durakZengin = (durak: number) => durak >= 3 && durak < 8
