import { birimBagla } from '@/kutuphane/birim'
import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, GUVENLIK, KAPANIS, MATEMATIK, ON_BILGI, OZET, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const bagla = <T,>(x: T) => birimBagla(x, ['M', 'g'])
const { g1, g2, g3, g4, g5 } = bagla(GOREVLER)

/** B4: Zardan Geçiş. Senaryosu: docs/senaryolar/b4.md */
export const modul: Modul = {
  id: 'b4',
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
      { id: 'g2', ...g2, Panel: Panel2 },
      { id: 'g3', baslik: g3.baslik, metin: g3.metin, ipucu: g3.ipucu, soru: g3.soru, hipotez: true, Panel: Panel3 },
      { id: 'g4', ...g4, Panel: Panel4 },
      { id: 'g5', baslik: g5.baslik, metin: g5.metin, ipucu: g5.ipucu, soru: g5.soru, Panel: Panel5 },
    ],
  },
  aciklama: { zincir: ZINCIR, ozet: OZET, matematik: bagla(MATEMATIK) },
  aktarmalar: bagla(AKTARMALAR),
  kapanis: KAPANIS,
}
