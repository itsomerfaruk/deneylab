import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, KAPANIS, MATEMATIK, ON_BILGI, OZET, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const { g1, g2, g3, g4, g5 } = GOREVLER

/** F5: Yüzer mi, Batar mı? Senaryosu: docs/senaryolar/f5.md */
export const modul: Modul = {
  id: 'f5',
  onBilgi: ON_BILGI,
  soru: SORU,
  tahminler: TAHMINLER,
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
  aciklama: { zincir: ZINCIR, ozet: OZET, matematik: MATEMATIK },
  aktarmalar: AKTARMALAR,
  kapanis: KAPANIS,
}
