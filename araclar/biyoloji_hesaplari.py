#!/usr/bin/env python3
"""Biyoloji senaryolarındaki tabloları yeniden hesaplar ve senaryo dosyasıyla karşılaştırır.

Kullanım:  python3 araclar/biyoloji_hesaplari.py [b17 b4 ...]   (ad verilmezse hepsi)

Her senaryonun işlevi, beklenen tablo satırlarını bağıntılardan üretir. Satır senaryo dosyasında aynen
bulunmazsa hata verir. Simülasyon kodlanırken `fizik.ts` testleri için de başvuru kaynağıdır.
"""
import sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
hatalar: list[str] = []


def yaz(x: float, basamak: int = 0) -> str:
    """Türkçe sayı: virgüllü ondalık, beş ve daha çok basamakta binlik boşluk, gerçek eksi işareti."""
    d = Decimal(repr(x)).quantize(Decimal(1).scaleb(-basamak), rounding=ROUND_HALF_UP)
    if d == 0:
        d = abs(d)
    s = f"{abs(d):f}"
    tam, _, kesir = s.partition(".")
    if len(tam) > 4:
        tam = f"{int(tam):,}".replace(",", " ")
    return ("−" if d < 0 else "") + tam + ("," + kesir if kesir else "")


def satir(*hucre) -> str:
    return "| " + " | ".join(str(h) for h in hucre) + " |"


class Senaryo:
    def __init__(self, ad: str):
        self.ad = ad
        self.metin = (KOK / "docs/senaryolar" / f"{ad}.md").read_text(encoding="utf-8")
        self.sayac = 0

    def ara(self, parca: str, aciklama: str = ""):
        """Parça senaryoda aynen geçmeli."""
        self.sayac += 1
        if parca not in self.metin:
            hatalar.append(f"{self.ad}: bulunamadı{' (' + aciklama + ')' if aciklama else ''}: {parca}")

    def dogru(self, kosul: bool, aciklama: str):
        self.sayac += 1
        if not kosul:
            hatalar.append(f"{self.ad}: tutmuyor: {aciklama}")


def b17(s: Senaryo):
    # Bir dakikada pompalanan kan
    durumlar = [("Dinlenme", 80, 72.5), ("Hafif egzersiz", 100, 95), ("Ağır egzersiz", 175, 100)]
    dk = {}
    for ad, hiz, atim in durumlar:
        dk[ad] = hiz * atim
        s.ara(satir(ad, f"Dakikada {hiz}", f"{yaz(atim, 1 if atim % 1 else 0)} mL", f"{yaz(dk[ad] / 1000, 1)} L"))
    organ = {
        "İskelet kasları": (1200, 4500, 12500), "Kalp kası": (250, 350, 750), "Beyin": (750, 750, 750),
        "Deri": (500, 1500, 1900), "Böbrekler": (1100, 900, 600), "Sindirim organları": (1400, 1100, 600),
        "Öteki organlar": (600, 400, 400),
    }
    for ad, d in organ.items():
        s.ara(satir(ad, *(f"{yaz(x)} mL" for x in d)))
    toplam = [sum(d[i] for d in organ.values()) for i in range(3)]
    s.ara(satir("Toplam", *(f"{yaz(x)} mL" for x in toplam)))
    s.dogru(toplam == list(dk.values()), "organ toplamları kalbin pompaladığına eşit")
    # Hız 80'de tutulursa
    oteki = toplam[2] - 12500
    for hiz, ek in ((175, ""), (80, " (tutulmuş)")):
        kalan = hiz * 100 - oteki
        s.ara(satir(f"Dakikada {hiz}{ek}", f"{yaz(hiz * 100 / 1000, 1)} L", f"{yaz(oteki / 1000, 1)} L",
                    f"{yaz(kalan / 1000, 1)} L", f"%{yaz(100 * kalan / 12500)}"))
    # Damar boyunca hız (mm/s)
    q = dk["Dinlenme"] / 60  # cm³/s
    v = {ad: 10 * q / a for ad, a in
         {"Aort": 2.5, "Atardamarcıklar": 40, "Kılcal damarlar": 2500, "Toplardamarcıklar": 250, "Ana toplardamarlar": 8}.items()}
    for ad, a, b in (("Aort", "2,5", 0), ("Atardamarcıklar", "40", 0), ("Kılcal damarlar", "2500", 2),
                     ("Toplardamarcıklar", "250", 1), ("Ana toplardamarlar", "8", 0)):
        s.ara(f"| {a} cm² | {yaz(v[ad], b)} mm/s |", ad)
    s.dogru(abs(v["Aort"] / v["Kılcal damarlar"] - 1000) < 1e-6, "aort/kılcal hız oranı 1000")
    s.dogru(290 < v["Ana toplardamarlar"] / v["Kılcal damarlar"] < 330, "ana toplardamar yaklaşık 300 kat hızlı")
    # Kılcal damar
    for ad, kb, yon in (("Atardamar ucu", 35, "Dışarı"), ("Orta", 25, "Net geçiş yok"), ("Toplardamar ucu", 18, "İçeri")):
        n = kb - 25
        s.ara(satir(ad, f"{kb} mmHg", "25 mmHg", f"{'+' if n > 0 else ''}{yaz(n)} mmHg", yon))
        s.dogru((n > 0) == (yon == "Dışarı") and (n < 0) == (yon == "İçeri"), f"{ad} yönü")
    kalan = 24 - 20.4
    for saat in (0, 4, 12, 24):
        s.ara(satir(f"{saat} saat", "0 L", f"{yaz(kalan * saat / 24, 1 if saat else 0)} L"))
    # Kapakçık kartı: kapakçık, arkasındaki basınç önündekinden büyükse açıktır
    for ad, kul, kar, aort, k1, k2 in (("Karıncık doluyor", 8, 5, 85, "Açık", "Kapalı"),
                                       ("Karıncık kasılmaya başladı", 10, 50, 80, "Kapalı", "Kapalı"),
                                       ("Kan aorta geçiyor", 10, 120, 118, "Kapalı", "Açık"),
                                       ("Karıncık gevşemeye başladı", 10, 60, 100, "Kapalı", "Kapalı")):
        s.ara(satir(ad, f"{kul} mmHg", f"{kar} mmHg", f"{aort} mmHg", k1, k2))
        s.dogru((kul > kar) == (k1 == "Açık") and (kar > aort) == (k2 == "Açık"), f"{ad} kapakçıkları")


SENARYOLAR = {"b17": b17}

if __name__ == "__main__":
    secilen = [a.lower() for a in sys.argv[1:]] or list(SENARYOLAR)
    for ad in secilen:
        s = Senaryo(ad)
        SENARYOLAR[ad](s)
        print(f"{ad}: {s.sayac} denetim")
    for h in hatalar:
        print("HATA", h)
    sys.exit(1 if hatalar else 0)
