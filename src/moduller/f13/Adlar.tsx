import { useCallback, useRef } from 'react'
import * as THREE from 'three'
import type { Benzetim } from './benzetim'
import type { Yansit } from './sahne/Sahne3B'
import { GUC, METRE, metreMatrisi } from './sahne/yerlesim'

const v = new THREE.Vector3()
const ADLAR = { guc: 'Güç kaynağı', A: 'Ampermetre', V: 'Voltmetre' } as const
type Ad = keyof typeof ADLAR

/** Aletlerin adları, sahnenin üstünde. Dönen işlev her çizimde yerlerini tazeler. */
export function useAdlar(b: Benzetim) {
  const ogeler = useRef<Partial<Record<Ad, HTMLSpanElement | null>>>({})
  const tazele = useCallback((f: Yansit) => {
    const gucle = b.kurulum.uretec.tur === 'guc'
    for (const ad of Object.keys(ADLAR) as Ad[]) {
      const el = ogeler.current[ad]
      if (!el) continue
      if (ad === 'guc') v.set(GUC.x, GUC.boy + 0.4, GUC.z)
      else v.set(0, METRE.boy + 0.5, 0).applyMatrix4(metreMatrisi(ad, gucle))
      const p = f(v.x, v.y, v.z)
      el.style.visibility = (ad === 'guc' && !gucle) || b.yakin ? 'hidden' : 'visible'
      el.style.transform = `translate(${p.sol}px, ${p.ust}px) translate(-50%, -100%)`
    }
  }, [b])
  const adlar = (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {(Object.keys(ADLAR) as Ad[]).map((ad) => (
        <span key={ad} ref={(el) => { ogeler.current[ad] = el }} className="absolute top-0 left-0 rounded bg-slate-950/85 px-1.5 py-0.5 text-[0.6875rem] font-semibold whitespace-nowrap text-white sm:px-2 sm:text-sm">
          {ADLAR[ad]}
        </span>
      ))}
    </div>
  )
  return { adlar, tazele }
}
