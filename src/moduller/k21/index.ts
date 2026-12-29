import { birimBagla } from '@/kutuphane/birim'
import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, GUVENLIK, KAPANIS, MATEMATIK, ON_BILGI, OZET, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const bagla = <T,>(x: T) => birimBagla(x, ['mL', 'M', 'mmol', 'mS/cm', 'milimol'])
const { g1, g2, g3, g4, g5 } = bagla(GOREVLER)

/** K21: Titrasyon Ustası. Senaryosu: docs/senaryolar/k21.md */
export const modul: Modul = {
  id: 'k21',
  onBilgi: bagla(ON_BILGI),
  guvenlik: bagla(GUVENLIK),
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
      { id: 'g5', ...g5, Panel: Panel5 },
    ],
  },
  aciklama: { zincir: bagla(ZINCIR), ozet: bagla(OZET), matematik: bagla(MATEMATIK) },
  aktarmalar: bagla(AKTARMALAR),
  kapanis: KAPANIS,
}
