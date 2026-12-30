import { birimBagla } from '@/kutuphane/birim'
import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, GUVENLIK, KAPANIS, MATEMATIK, ON_BILGI, OZET, OZET_12, OZET_9, SORU, TAHMINLER, ZINCIR, ZINCIR_12 } from './icerik'
import { laboratuvarYap } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4Dokuz, Panel4Oniki, Panel5 } from './paneller'

const bagla = <T,>(x: T) => birimBagla(x, ['°C', 'pF', 'D'])
const { g1, g2, g3, g4_9, g4_12, g5_12 } = bagla(GOREVLER)
const LAB = { 9: laboratuvarYap(9), 12: laboratuvarYap(12) }

/** K4: Molekül Atölyesi. Senaryosu: docs/senaryolar/k4.md. Görev 4, 5, zincir ve özet sınıfa göre değişir; ilerleme sınıf başına saklanır. */
export const modul = (sinif: number): Modul => {
  const on2 = sinif === 12
  return {
    id: on2 ? 'k4-12' : 'k4-9',
    onBilgi: bagla(ON_BILGI),
    guvenlik: bagla(GUVENLIK),
    soru: bagla(SORU),
    tahminler: bagla(TAHMINLER),
    deney: {
      Saglayici: LAB[on2 ? 12 : 9],
      Sahne: LabSahne,
      ucGorunum: true,
      gorevler: [
        { id: 'g1', ...g1, Panel: Panel1 },
        { id: 'g2', baslik: g2.baslik, metin: g2.metin, ipucu: g2.ipucu, soru: g2.soru, hipotez: true, Panel: Panel2 },
        { id: 'g3', ...g3, Panel: Panel3 },
        ...(on2
          ? [{ id: 'g4', ...g4_12, Panel: Panel4Oniki }, { id: 'g5', ...g5_12, Panel: Panel5 }]
          : [{ id: 'g4', baslik: g4_9.baslik, metin: g4_9.metin, ipucu: g4_9.ipucu, soru: g4_9.soru, hipotez: true, Panel: Panel4Dokuz }]),
      ],
    },
    aciklama: { zincir: bagla(on2 ? [...ZINCIR, ...ZINCIR_12] : ZINCIR), ozet: bagla([...OZET, on2 ? OZET_12 : OZET_9]), matematik: bagla(MATEMATIK) },
    aktarmalar: bagla(AKTARMALAR),
    aktarmaIstegeBagli: on2 || undefined,
    kapanis: KAPANIS,
  }
}
