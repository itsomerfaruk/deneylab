import { birimBagla } from '@/kutuphane/birim'
import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, KAPANIS, MATEMATIK, ON_BILGI, OZET, SAGLIK, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const bagla = <T,>(x: T) => birimBagla(x, ['mmHg', 'mm/s', 'cm²', 'mL', 'L', '000'])
const { g1, g2, g3, g4, g5 } = bagla(GOREVLER)

/** B17: Kalbin Yolculuğu. Senaryosu: docs/senaryolar/b17.md */
export const modul: Modul = {
  id: 'b17',
  onBilgi: bagla(ON_BILGI),
  uyari: bagla(SAGLIK),
  modelKaynagi: { metin: '3B organ modelleri: HuBMAP CCF 3D Reference Object Library (CC BY 4.0). Küçültüldü ve renklendirildi.', adres: 'https://hubmapconsortium.github.io/ccf/pages/ccf-3d-reference-library.html' },
  soru: bagla(SORU),
  tahminler: bagla(TAHMINLER),
  deney: {
    Saglayici: Laboratuvar,
    Sahne: LabSahne,
    ucGorunum: true,
    gorevler: [
      { id: 'g1', baslik: g1.baslik, metin: g1.metin, ipucu: g1.ipucu, soru: g1.soru, Panel: Panel1 },
      { id: 'g2', baslik: g2.baslik, metin: g2.metin, ipucu: g2.ipucu, soru: g2.soru, hipotez: true, Panel: Panel2 },
      { id: 'g3', ...g3, Panel: Panel3 },
      { id: 'g4', ...g4, Panel: Panel4 },
      { id: 'g5', ...g5, Panel: Panel5 },
    ],
  },
  aciklama: { zincir: bagla(ZINCIR), ozet: bagla(OZET), matematik: bagla(MATEMATIK) },
  aktarmalar: bagla(AKTARMALAR),
  kapanis: KAPANIS,
}
