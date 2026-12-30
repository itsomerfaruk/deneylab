import { birimBagla } from '@/kutuphane/birim'
import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, GUVENLIK, KAPANIS, MATEMATIK, ON_BILGI, OZET, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const bagla = <T,>(x: T) => birimBagla(x, ['µm', 'cm', 'kg', 'N'])
const { g1, g2, g3, g4, g5 } = bagla(GOREVLER)

/** B13: Kol Nasıl Bükülür? Senaryosu: docs/senaryolar/b13.md */
export const modul: Modul = {
  id: 'b13',
  onBilgi: ON_BILGI,
  guvenlik: GUVENLIK,
  modelKaynagi: { metin: '3B kol modeli: BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japonya). Küçültüldü, renklendirildi; türetilen model aynı lisansla dağıtılır.', adres: 'https://lifesciencedb.jp/bp3d/' },
  soru: bagla(SORU),
  tahminler: bagla(TAHMINLER),
  deney: {
    Saglayici: Laboratuvar,
    Sahne: LabSahne,
    ucGorunum: true,
    gorevler: [
      { id: 'g1', ...g1, Panel: Panel1 },
      { id: 'g2', baslik: g2.baslik, metin: g2.metin, ipucu: g2.ipucu, soru: g2.soru, hipotez: true, Panel: Panel2 },
      { id: 'g3', ...g3, Panel: Panel3 },
      { id: 'g4', ...g4, Panel: Panel4 },
      { id: 'g5', baslik: g5.baslik, metin: g5.metin, ipucu: g5.ipucu, soru: g5.soru, Panel: Panel5 },
    ],
  },
  aciklama: { zincir: ZINCIR, ozet: OZET, matematik: bagla(MATEMATIK) },
  aktarmalar: bagla(AKTARMALAR),
  kapanis: KAPANIS,
}
