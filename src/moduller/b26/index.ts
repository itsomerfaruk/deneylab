import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, EK_BILGI, GOREVLER, GUVENLIK, KAPANIS, KAVRAM, MATEMATIK, ON_BILGI, OZET, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const { g1, g2, g3, g4, g5 } = GOREVLER

/** B26: Dirençli Bakteriler. Senaryosu: docs/senaryolar/b26.md */
export const modul: Modul = {
  id: 'b26',
  onBilgi: ON_BILGI,
  guvenlik: GUVENLIK,
  soru: SORU,
  tahminler: TAHMINLER,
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
  aciklama: { zincir: ZINCIR, ozet: OZET, matematik: MATEMATIK, not: { baslik: 'Kavram kartı', metin: KAVRAM }, ek: { baslik: 'Ek bilgi: Direnç başka nasıl yayılır?', metin: EK_BILGI } },
  aktarmalar: AKTARMALAR,
  kapanis: KAPANIS,
}
