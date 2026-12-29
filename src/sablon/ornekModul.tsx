import { Check } from 'lucide-react'
import { Button } from '@/bilesenler/ui/button'
import type { Modul, SahneProps } from './tipler'

/** Simülasyon değildir: gerçek sahnenin duracağı yeri ve görev bağlantısını gösterir. */
function OrnekSahne({ gorevTamamla, tamamlananlar }: SahneProps) {
  return (
    <div className="kareli koyu-zemin flex min-h-88 flex-col items-center justify-center gap-6 rounded-xl p-6 text-center text-white">
      <p className="max-w-md font-display text-2xl font-semibold">Simülasyon sahnesi burada duracak</p>
      <p className="max-w-md">Gerçek simülasyonda görevler deney yapıldıkça tamamlanır. Bu örnekte düğmelerle deneyebilirsin.</p>
      <div className="flex flex-wrap justify-center gap-3">
        {ornekModul.deney.gorevler.map((g, i) => (
          <Button key={g.id} variant="beyaz" disabled={tamamlananlar.includes(g.id)} onClick={() => gorevTamamla(g.id)}>
            {tamamlananlar.includes(g.id) && <Check aria-hidden />}
            {i + 1}. görevi tamamla
          </Button>
        ))}
      </div>
    </div>
  )
}

export const ornekModul: Modul = {
  id: 'ornek',
  onBilgi: 'Gerekirse burada tek cümlelik bir ön bilgi hatırlatması olur. Deneyin sonucu söylenmez.',
  modelUyarisi: true,
  guvenlik: ['Koruyucu gözlük tak', 'Eldiven giy', 'Bunu evde denemeyin'],
  soru: {
    metin: 'Burada, öğrencilerin sık yaptığı yanlışı ortaya çıkaran soru yazar.',
    secenekler: [
      { id: 'a', metin: 'Yanılgıyı içeren yanıt' },
      { id: 'b', metin: 'Bilimsel yanıt' },
      { id: 'c', metin: 'Emin değilim' },
    ],
  },
  tahmin: {
    metin: 'Burada deney anlatılır ve “Sence ne olacak?” diye sorulur.',
    secenekler: [
      { id: 'a', metin: 'Birinci tahmin' },
      { id: 'b', metin: 'İkinci tahmin' },
      { id: 'c', metin: 'Üçüncü tahmin' },
    ],
  },
  deney: {
    Sahne: OrnekSahne,
    gorevler: [
      { id: 'g1', metin: 'Birinci görev: düzeneği kur ve ilk ölçümü al.', ipucu: 'Takılan öğrenciye küçük bir ipucu.' },
      { id: 'g2', metin: 'İkinci görev: yalnızca bir değeri değiştir, yeniden ölç.' },
      { id: 'g3', metin: 'Üçüncü görev: iki sonucu karşılaştır.' },
    ],
  },
  aciklama: {
    geriBildirim: {
      a: 'Birinci tahmini seçenlere özel geri bildirim burada yazar.',
      b: 'İkinci tahmini seçenlere özel geri bildirim burada yazar.',
      c: 'Üçüncü tahmini seçenlere özel geri bildirim burada yazar.',
    },
    zincir: [
      { neden: 'Deneyde değiştirdiğin şey', sonuc: 'Gözlediğin ilk değişim' },
      { neden: 'Gözlediğin ilk değişim', sonuc: 'Deneyin sonucu' },
    ],
    ozet: ['Konu anlatımı deneyden sonra, öğrencinin gördüğüne dayanarak bu bölümde verilir.'],
  },
  aktarma: {
    metin: 'Burada aynı bilginin kullanıldığı yeni bir durum sorulur.',
    secenekler: [
      { id: 'a', metin: 'Yanlış yanıt', dogru: false, geriBildirim: 'Yanlış yanıta özel ipucu burada yazar. Öğrenci yeniden dener.' },
      { id: 'b', metin: 'Doğru yanıt', dogru: true, geriBildirim: 'Doğru yanıtın kısa gerekçesi burada yazar.' },
    ],
  },
}
