import { birimBagla } from '@/kutuphane/birim'
import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GERCEK_NOT, GOREVLER, KAPANIS, ON_BILGI, OZET, SORU, TAHMINLER, UYARI, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const bagla = <T,>(x: T) => birimBagla(x, ['Hz', 'mm', 'km', 'cm'])
const { g1, g2, g3, g4, g5 } = bagla(GOREVLER)

/** F16: Deprem ve Rezonans. Senaryosu: docs/senaryolar/f16.md */
export const modul: Modul = {
  id: 'f16',
  onBilgi: bagla(ON_BILGI),
  uyari: UYARI,
  soru: bagla(SORU),
  tahminler: bagla(TAHMINLER),
  deney: {
    Saglayici: Laboratuvar,
    Sahne: LabSahne,
    gorevler: [
      { id: 'g1', ...g1, Panel: Panel1 },
      { id: 'g2', ...g2, Panel: Panel2 },
      { id: 'g3', baslik: g3.baslik, metin: g3.metin, ipucu: g3.ipucu, soru: g3.soru, hipotez: true, Panel: Panel3 },
      { id: 'g4', ...g4, Panel: Panel4 },
      { id: 'g5', ...g5, Panel: Panel5 },
    ],
  },
  aciklama: { zincir: bagla(ZINCIR), ozet: bagla(OZET), not: GERCEK_NOT },
  aktarmalar: bagla(AKTARMALAR),
  kapanis: KAPANIS,
}
