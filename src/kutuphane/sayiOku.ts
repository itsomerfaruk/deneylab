/** Öğrencinin yazdığı sayı: virgül de nokta da kabul edilir, sonuna birim yazılmış olabilir. Sayı değilse null. */
export function sayiOku(yazi: string, birim = ''): number | null {
  let s = yazi.trim().replace(/[−–]/g, '-')
  if (birim && s.toLocaleLowerCase('tr').endsWith(birim.toLocaleLowerCase('tr'))) s = s.slice(0, -birim.length).trim()
  return /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/.test(s) ? Number(s.replace(',', '.')) : null
}
