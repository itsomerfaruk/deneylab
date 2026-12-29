import type { Modul } from '@/sablon/tipler'
import { AKTARMALAR, GOREVLER, GUVENLIK, KAPANIS, MATEMATIK, ON_BILGI, OZET, SORU, TAHMINLER, ZINCIR } from './icerik'
import { Laboratuvar } from './lab'
import { LabSahne } from './LabSahne'
import { Panel1, Panel2, Panel3, Panel4, Panel5 } from './paneller'

/** Sayı ile birimi satır sonunda ayrılmasın: "0,30 mWb", "6 V" */
function birimBagla<T>(x: T): T {
  if (typeof x === 'string') return x.replace(/(\d) (mWb|Wb|cm²|m²|V|A|W|T|s|sarım)(?![\p{L}])/gu, '$1\u00A0$2') as T
  if (Array.isArray(x)) return x.map(birimBagla) as T
  // Geri bildirimlerin bir bölümü işlevdir; sonuçları aynı biçimde bağlanır
  if (typeof x === 'function') return ((...a: unknown[]) => birimBagla((x as (...a: unknown[]) => unknown)(...a))) as T
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, birimBagla(v)])) as T
  return x
}
const { g1, g2, g3, g4, g5 } = birimBagla(GOREVLER)

/** F24: Elektriği Üret. Senaryosu: docs/senaryolar/f24.md */
export const modul: Modul = {
  id: 'f24',
  onBilgi: birimBagla(ON_BILGI),
  guvenlik: birimBagla(GUVENLIK),
  soru: birimBagla(SORU),
  tahminler: birimBagla(TAHMINLER),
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
  aciklama: { zincir: birimBagla(ZINCIR), ozet: birimBagla(OZET), matematik: birimBagla(MATEMATIK) },
  aktarmalar: birimBagla(AKTARMALAR),
  kapanis: birimBagla(KAPANIS),
}
