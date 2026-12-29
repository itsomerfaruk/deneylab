import { useEffect } from 'react'

const SITE = 'DeneyLab'

/** Ön yazım sırasında son sayfanın başlığı buradan okunur (src/sunucu.tsx). */
export const sayfaBilgisi = { baslik: '', aciklama: '', gizli: false }

export function useBaslik(baslik: string, aciklama: string, gizli = false) {
  const tam = baslik.startsWith(SITE) ? baslik : `${baslik} | ${SITE}`
  if (import.meta.env.SSR) Object.assign(sayfaBilgisi, { baslik: tam, aciklama, gizli })
  useEffect(() => {
    document.title = tam
    document.querySelector('meta[name="description"]')?.setAttribute('content', aciklama)
  }, [tam, aciklama])
}
