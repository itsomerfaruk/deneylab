import { birimBagla } from '@/kutuphane/birim'
import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, GUVENLIK, KAPANIS, MATEMATIK, ON_BILGI, OZET, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const bagla = <T,>(x: T) => birimBagla(x, ['mWb', 'Wb', 'cm²', 'm²', 'V', 'A', 'W', 'T', 's', 'sarım'])
const { g1, g2, g3, g4, g5 } = bagla(GOREVLER)

/** F24: Elektriği Üret. Senaryosu: docs/senaryolar/f24.md */
export const modul: Modul = {
  id: 'f24',
  onBilgi: bagla(ON_BILGI),
  guvenlik: bagla(GUVENLIK),
  soru: bagla(SORU),
  tahminler: bagla(TAHMINLER),
  deney: {
    Saglayici: Laboratuvar,
    Sahne: LabSahne,
    gorevler: [
      { id: 'g1', ...g1, Panel: Panel1 },
      { id: 'g2', ...g2, Panel: Panel2 },
      { id: 'g3', ...g3, Panel: Panel3 },
      { id: 'g4', baslik: g4.baslik, metin: g4.metin, ipucu: g4.ipucu, soru: g4.soru, hipotez: true, Panel: Panel4 },
      { id: 'g5', ...g5, Panel: Panel5 },
    ],
  },
  aciklama: { zincir: bagla(ZINCIR), ozet: bagla(OZET), matematik: bagla(MATEMATIK) },
  aktarmalar: bagla(AKTARMALAR),
  kapanis: bagla(KAPANIS),
}
