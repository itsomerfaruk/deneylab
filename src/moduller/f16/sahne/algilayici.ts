import * as THREE from 'three'
import { golgeli, krom, kutu, mesh, plastik, silY, silZ } from '@/sahne3b/parca'
import { DIREK_Z, MODEL_Z, PLAKA } from './yerlesim'

const UC = MODEL_Z - PLAKA.en / 2
/** Işıklı başlığın ön yüzü ile plaka arasındaki açıklık (cm) */
const ARALIK = 7
/**
 * Konum algılayıcı: tablanın arkasında, masaya basan direk ve plakaya bakan ışıklı başlık.
 * Tablaya değmediği için tepenin yere göre hareketini ölçer.
 */
export function algilayiciYap(tepeY: number) {
  const g = new THREE.Group()
  const mil = krom(0.2, '#d5dae0')
  const siyah = plastik('#1a1f27', 0.45, 0.35)
  const boy = tepeY + 2.4
  g.add(silY(2.7, 1.1, new THREE.MeshPhysicalMaterial({ color: '#20262f', metalness: 0.5, roughness: 0.45 }), 0, 0.55, DIREK_Z, 2.5), silY(0.42, boy, mil, 0, boy / 2, DIREK_Z))
  g.add(kutu(1.7, 1.8, 1.7, 0.2, siyah, 0, tepeY, DIREK_Z))
  const bas = UC - ARALIK
  const kol = bas - 3.6 - DIREK_Z
  g.add(silZ(0.32, kol, mil, 0, tepeY, DIREK_Z + kol / 2))
  g.add(kutu(2.6, 2.6, 4, 0.3, siyah, 0, tepeY, bas - 2), kutu(2.64, 0.5, 2.6, 0.1, plastik('#e4a11b', 0.4), 0, tepeY + 0.55, bas - 2.2))
  g.add(silZ(0.75, 0.3, krom(0.3), 0, tepeY - 0.2, bas + 0.1), silZ(0.55, 0.32, new THREE.MeshPhysicalMaterial({ color: '#3a0508', roughness: 0.05, clearcoat: 1, emissive: '#ff2030', emissiveIntensity: 0.8 }), 0, tepeY - 0.2, bas + 0.12))
  golgeli(g)
  const isin = mesh(new THREE.CylinderGeometry(0.07, 0.07, ARALIK, 10), new THREE.MeshBasicMaterial({ color: '#ff3040', transparent: true, opacity: 0.75, toneMapped: false }), 0, tepeY - 0.2, bas + ARALIK / 2)
  isin.rotation.x = Math.PI / 2
  g.add(isin)
  return g
}
