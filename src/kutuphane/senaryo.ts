import { readFileSync } from 'node:fs'
import type { Bildirim, Soru } from '@/sablon/tipler'

/** Yalnızca testlerde kullanılır: ekrandaki metin ve sayıları onaylı senaryo dosyasıyla karşılaştırır. */
export const duz = (s: string) => s.replaceAll('**', '').replace(/\s+/g, ' ')

export function senaryo(id: string) {
  const ham = readFileSync(`docs/senaryolar/${id}.md`, 'utf8')
  return {
    ham,
    belge: duz(ham),
    /** Tablonun satırları; başlık satırıyla bulunur, hücreler dosyada yazdığı gibidir */
    tablo(baslik: string, bolum = '') {
      const s = ham.slice(bolum ? ham.indexOf(bolum) : 0).split('\n')
      const i = s.findIndex((x) => x.startsWith(baslik))
      if (i < 0) throw new Error(`Tablo bulunamadı: ${baslik}`)
      const son = s.findIndex((x, k) => k > i && !x.startsWith('|'))
      return s.slice(i + 2, son).map((x) => x.replaceAll('**', '').split('|').slice(1, -1).map((h) => h.trim()))
    },
  }
}
/** Seçeneğin senaryo tablosundaki satırı */
export function secenekSatiri(x: Soru['secenekler'][number]) {
  const g = x.geriBildirim as Bildirim
  const l = [x.metin, x.karsilik && `${x.karsilik.baslik} ${x.karsilik.metin}`, `${g.baslik} ${g.metin}`.trim()].filter(Boolean).join(' | ')
  return `| \`${x.id}\`${x.dogru ? ' ✓' : ''} | ${duz(l)} |`
}
