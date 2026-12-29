import { Check } from 'lucide-react'
import { Button } from '@/bilesenler/ui/button'
import type { Modul, SahneProps } from './tipler'

/** Simülasyon değildir: gerçek sahnenin duracağı yeri ve görev bağlantısını gösterir. */
function OrnekSahne({ gorevTamamla, veri, veriYaz }: SahneProps) {
  const yapilan = (veri.yapilan as string[] | undefined) ?? []
  return (
    <div className="kareli koyu-zemin flex min-h-88 flex-col items-center justify-center gap-6 rounded-xl p-6 text-center text-white">
      <p className="max-w-md font-display text-2xl font-semibold">Simülasyon sahnesi burada duracak</p>
      <p className="max-w-md">Gerçek simülasyonda görevler deney yapıldıkça tamamlanır. Bu örnekte düğmelerle deneyebilirsin.</p>
      <div className="flex flex-wrap justify-center gap-3">
        {ornekModul.deney.gorevler.map((g, i) => (
          <Button
            key={g.id}
            variant="beyaz"
            disabled={yapilan.includes(g.id)}
            onClick={() => {
              veriYaz((v) => ({ ...v, yapilan: [...((v.yapilan as string[]) ?? []), g.id] }))
              gorevTamamla(g.id)
            }}
          >
            {yapilan.includes(g.id) && <Check aria-hidden />}
            {i + 1}. görevi tamamla
          </Button>
        ))}
      </div>
    </div>
  )
}

const bildirim = (metin: string) => ({ baslik: 'Örnek geri bildirim', metin })

export const ornekModul: Modul = {
  id: 'ornek',
  onBilgi: 'Gerekirse burada tek cümlelik bir ön bilgi hatırlatması olur. Deneyin sonucu söylenmez.',
  modelUyarisi: true,
  guvenlik: ['Koruyucu gözlük tak', 'Eldiven giy', 'Bunu evde denemeyin'],
  soru: {
    id: 'soru',
    metin: 'Burada, öğrencilerin sık yaptığı yanlışı ortaya çıkaran soru yazar.',
    secenekler: [
      { id: 'a', metin: 'Yanılgıyı içeren yanıt', karsilik: { baslik: 'Bunu sınayalım', metin: 'Sonucu söylemeyen karşılık burada yazar.' }, geriBildirim: bildirim('Yanılgıyı seçenlere özel metin.') },
      { id: 'b', metin: 'Bilimsel yanıt', dogru: true, geriBildirim: bildirim('Bilimsel yanıtı seçenlere özel metin.') },
      { id: 'c', metin: 'Emin değilim', geriBildirim: bildirim('Emin olmayanlara özel metin.') },
    ],
  },
  tahminler: [
    {
      id: 't1',
      metin: 'Burada deney anlatılır ve “Sence ne olacak?” diye sorulur.',
      secenekler: [
        { id: 'a', metin: 'Birinci tahmin', geriBildirim: bildirim('Birinci tahmini seçenlere özel geri bildirim burada yazar.') },
        { id: 'b', metin: 'İkinci tahmin', dogru: true, geriBildirim: bildirim('İkinci tahmini seçenlere özel geri bildirim burada yazar.') },
      ],
    },
    {
      id: 't2',
      metin: 'Gerekirse ikinci bir tahmin sorusu olur.',
      secenekler: [
        { id: 'a', metin: 'Değişir', geriBildirim: bildirim('“Değişir” diyenlere özel metin.') },
        { id: 'b', metin: 'Değişmez', dogru: true, geriBildirim: bildirim('“Değişmez” diyenlere özel metin.') },
      ],
    },
  ],
  deney: {
    Sahne: OrnekSahne,
    gorevler: [
      { id: 'g1', metin: 'Birinci görev: düzeneği kur ve ilk ölçümü al.', ipucu: 'Takılan öğrenciye küçük bir ipucu.' },
      { id: 'g2', metin: 'İkinci görev: yalnızca bir değeri değiştir, yeniden ölç.' },
      {
        id: 'g3',
        metin: 'Üçüncü görev: iki sonucu karşılaştır.',
        soru: {
          id: 'g3',
          metin: 'Görevin sonunda verine dayanan bir soru olabilir.',
          secenekler: [
            { id: 'a', metin: 'Veriye uymayan sonuç', geriBildirim: bildirim('Öğrenciyi tablosuna geri gönderen ipucu.') },
            { id: 'b', metin: 'Veriye uyan sonuç', dogru: true, geriBildirim: bildirim('Kısa gerekçe.') },
          ],
        },
      },
    ],
  },
  aciklama: {
    zincir: [
      { neden: 'Deneyde değiştirdiğin şey', sonuc: 'Gözlediğin ilk değişim' },
      { neden: 'Gözlediğin ilk değişim', sonuc: 'Deneyin sonucu' },
    ],
    ozet: ['Konu anlatımı deneyden sonra, öğrencinin gördüğüne dayanarak bu bölümde verilir.'],
    matematik: ['İsteyen öğrencinin açtığı matematiksel model burada yazar.'],
  },
  aktarmalar: [
    {
      id: 'a1',
      metin: 'Burada aynı bilginin kullanıldığı yeni bir durum sorulur.',
      secenekler: [
        { id: 'a', metin: 'Yanlış yanıt', geriBildirim: bildirim('Yanlış yanıta özel ipucu burada yazar.') },
        { id: 'b', metin: 'Doğru yanıt', dogru: true, geriBildirim: bildirim('Doğru yanıtın kısa gerekçesi burada yazar.') },
      ],
    },
    {
      id: 'a2',
      metin: 'Gerekirse ikinci bir yeni durum sorulur.',
      secenekler: [
        { id: 'a', metin: 'Uymayan sonuç', geriBildirim: bildirim('İkinci durumun ipucu.') },
        { id: 'b', metin: 'Uyan sonuç', dogru: true, geriBildirim: bildirim('İkinci durumun gerekçesi.') },
      ],
    },
  ],
}
