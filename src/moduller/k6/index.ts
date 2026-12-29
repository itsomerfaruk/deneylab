import { birimBagla } from '@/kutuphane/birim'
import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, GUVENLIK, KAPANIS, ON_BILGI, OZET, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

const bagla = <T,>(x: T) => birimBagla(x, ['°C', 'kPa', 'mL', 'W', 'g/mol', 'g', 'm', 'atm'])
const { g1, g2, g3, g4, g5 } = bagla(GOREVLER)
/** İkinci bölüm hipotezden sonra, panelde görünür */
const hipotezli = ({ baslik, metin, ipucu, soru }: typeof g1 | typeof g3) => ({ baslik, metin, ipucu, soru, hipotez: true })

/** K6: Dağda Çay Demlemek. Senaryosu: docs/senaryolar/k6.md */
export const modul: Modul = {
  id: 'k6',
  onBilgi: bagla(ON_BILGI),
  guvenlik: bagla(GUVENLIK),
  soru: bagla(SORU),
  tahminler: bagla(TAHMINLER),
  deney: {
    Saglayici: Laboratuvar,
    Sahne: LabSahne,
    ucGorunum: true,
    gorevler: [
      { id: 'g1', ...hipotezli(g1), Panel: Panel1 },
      { id: 'g2', ...g2, Panel: Panel2 },
      { id: 'g3', ...hipotezli(g3), Panel: Panel3 },
      { id: 'g4', ...g4, Panel: Panel4 },
      { id: 'g5', ...g5, Panel: Panel5 },
    ],
  },
  aciklama: { zincir: bagla(ZINCIR), ozet: bagla(OZET) },
  aktarmalar: bagla(AKTARMALAR),
  kapanis: KAPANIS,
}
