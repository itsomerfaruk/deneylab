import { MODELLER, yuvarla, type ModelId } from './fizik'

/** Ekrandaki sayı: virgüllü */
export const sayi = (x: number, basamak: number) => yuvarla(x, basamak).toFixed(basamak).replace('.', ',').replace('-', '−')
/** Tepenin genliği: "20,1 mm" */
export const mm = (x: number) => `${sayi(x, 1)} mm`
/** Görev 3'te orta modelin adı "Yalın"dır */
export const modelAdi = (id: ModelId, gelistirme: boolean) => (gelistirme && id === 'orta' ? 'Yalın' : MODELLER[id].ad)
