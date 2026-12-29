import { ArrowLeftRight, CircleHelp, FlaskRound, Lightbulb, Target, type LucideIcon } from 'lucide-react'

/** Her simülasyonun değişmeyen öğrenme akışı (docs/PROJE.md, bölüm 5). */
export const ADIMLAR: { kisa: string; ad: string; anlatim: string; Simge: LucideIcon }[] = [
  { kisa: 'Soru', ad: 'Soruyla başla', anlatim: 'Doğru sandığın bir düşünceyle karşılaşırsın.', Simge: CircleHelp },
  { kisa: 'Tahmin', ad: 'Tahmin et', anlatim: 'Deneyden önce ne olacağını söylersin. Yanılmak serbest.', Simge: Target },
  { kisa: 'Deney', ad: 'Dene', anlatim: 'Görevleri izler, değerleri değiştirir ve ölçersin.', Simge: FlaskRound },
  { kisa: 'Neden', ad: 'Nedenini bul', anlatim: 'Gördüğünün nedenini, tahmininle karşılaştırarak öğrenirsin.', Simge: Lightbulb },
  { kisa: 'Aktarma', ad: 'Yeni durumda kullan', anlatim: 'Öğrendiğini hiç görmediğin bir örneğe uygularsın.', Simge: ArrowLeftRight },
]
