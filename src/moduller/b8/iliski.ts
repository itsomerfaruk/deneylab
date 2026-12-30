import { ILISKILER } from './icerik'

/** İlişkinin iki yanındaki canlılar: "Kurt ve kızılgeyik" → Kurt, Kızılgeyik */
export function ikili(i: number): [string, string] {
  const [a, b] = ILISKILER[i].canlilar.split(' ve ')
  return b ? [a, b[0].toLocaleUpperCase('tr') + b.slice(1)] : ['Birinci erkek', 'İkinci erkek']
}
