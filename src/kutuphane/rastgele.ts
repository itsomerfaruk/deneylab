/** Tekrarlanabilir rastgele sayı: görüntü her açılışta aynıdır */
export function rastgele(tohum: number) {
  let s = tohum
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}
