export type Kalite = 0 | 1 | 2

export function webglVar() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}
export function ilkKalite(): Kalite {
  const telefon = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700
  return telefon || (navigator.hardwareConcurrency ?? 8) <= 4 ? 1 : 2
}
