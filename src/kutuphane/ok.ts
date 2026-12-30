/** Kutular arasındaki ok: başladığı ve vardığı kutu */
export type Ok = [string, string]
export const okVar = (l: Ok[], [a, b]: Ok) => l.some((x) => x[0] === a && x[1] === b)
