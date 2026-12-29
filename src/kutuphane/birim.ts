/** Sayı ile birimi satır sonunda ayrılmasın: "0,30 mWb", "6 V". Metin, liste, nesne ve metin üreten işlevlerde çalışır. */
export function birimBagla<T>(x: T, birimler: string[]): T {
  const kural = new RegExp(`(\\d) (${birimler.join('|')})(?![\\p{L}])`, 'gu')
  const isle = (y: unknown): unknown => {
    if (typeof y === 'string') return y.replace(kural, '$1\u00A0$2')
    if (Array.isArray(y)) return y.map(isle)
    // Geri bildirimlerin bir bölümü işlevdir; sonuçları aynı biçimde bağlanır
    if (typeof y === 'function') return (...a: unknown[]) => isle(y(...a))
    if (y && typeof y === 'object') return Object.fromEntries(Object.entries(y).map(([k, v]) => [k, isle(v)]))
    return y
  }
  return isle(x) as T
}
