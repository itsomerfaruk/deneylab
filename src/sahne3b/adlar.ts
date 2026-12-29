import type * as THREE from 'three'
import type { Yansit } from './SahneTuvali'

const SINIF = 'absolute top-0 left-0 rounded bg-slate-950/85 px-1.5 py-0.5 text-[0.6875rem] font-semibold whitespace-nowrap text-white sm:px-2 sm:text-sm'

/** Parçaların adlarını sahnenin üstündeki katmana, kendi yerlerine yazar */
export function adlariYaz(katman: HTMLElement, yansit: Yansit, adlar: Record<string, THREE.Vector3>) {
  const l = Object.entries(adlar)
  while (katman.children.length < l.length) katman.appendChild(Object.assign(document.createElement('span'), { className: SINIF }))
  ;[...katman.children].forEach((e, i) => {
    const s = e as HTMLElement
    s.hidden = !l[i]
    if (!l[i]) return
    const p = yansit(l[i][1])
    s.textContent = l[i][0]
    // Yazı sahnenin kenarından taşmaz
    const pay = s.offsetWidth / 2 + 4
    const sol = Math.max(pay, Math.min(katman.clientWidth - pay, p.sol))
    s.style.transform = `translate(${sol}px, ${p.ust}px) translate(-50%, -100%)`
  })
}
