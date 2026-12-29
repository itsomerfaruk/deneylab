import { Check, Clock } from 'lucide-react'
import { Badge } from './ui/badge'
import { yayinda, type Simulasyon } from '@/veri/simulasyonlar'

export function DurumRozeti({ s, className }: { s: Simulasyon; className?: string }) {
  if (yayinda(s))
    return (
      <Badge variant="acik" className={className}>
        <Check aria-hidden /> Açık
      </Badge>
    )
  const sirada = s.durum !== 'planlandi'
  const ek = s.durum === 'siradaki' ? ', ilk sırada' : sirada ? ', hazırlanıyor' : ''
  return (
    <Badge variant={sirada ? 'sirada' : 'yakinda'} className={className}>
      <Clock aria-hidden /> Yakında{ek}
    </Badge>
  )
}
