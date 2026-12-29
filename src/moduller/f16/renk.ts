import type { ModelId, Siddet } from './fizik'

/** Modellerin rengi: kat plakasının boyalı ön kenarı ve grafikteki çizgi aynıdır; adı her zaman yanında yazar */
export const MODEL_RENK: Record<ModelId, string> = { yuksek: '#1d4ed8', orta: '#c2410c', alcak: '#0f766e', izolatorlu: '#7c3aed', sonumleyicili: '#a16207' }
/** Şiddetin rengi; Roma rakamı her zaman üstünde yazar */
export const SIDDET_RENK: Record<Siddet, string> = { III: '#cfe3ff', IV: '#8fe3ea', V: '#a8e58a', VI: '#ffe14d', VII: '#ffab40' }
