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


def b4(s: Senaryo):
    # Görev 1: her tanecik dakikada 1/4 olasılıkla karşıya geçer
    sol, sag = 640.0, 0.0
    for dk in range(21):
        a, b = sol / 4, sag / 4
        if dk < 5 or dk == 20:
            if dk < 5:
                s.dogru(all(abs(x - round(x)) < 1e-9 for x in (sol, sag, a, b)), f"{dk}. dakikada tam sayı")
            net = round(a - b)
            s.ara(satir(f"{dk}. dakika", round(sol), round(sag), round(a), round(b), f"{net} sağa" if net else "0"))
        sol, sag = sol - a + b, sag + a - b
    # Görev 3: alyuvarın hacmi
    b = 0.4
    v = lambda c: b + (1 - b) * 0.9 / c
    for ad, c in (("%0,9 tuzlu su | Hücrenin içine denk", 0.9), ("%1,8 tuzlu su | İki katı", 1.8), ("%0,6 tuzlu su | Üçte ikisi", 0.6)):
        s.ara(f"| {ad} | %{yaz(100 * v(c))} |")
    s.dogru(abs(v(0.45) - 1.6) < 1e-9 and v(0.6) < v(0.5) < v(0.45), "%0,6'da hacim, patlama sınırındaki hacmin altında")
    # Görev 4: soğan hücresi; 0,3 M ile denk, saf suda duvar basıncıyla dengelenir
    b, c0, rt, e = 0.1, 0.3, 8.314462e-3 * 298.15, 10
    s.ara(f"| 0,6 M şekerli su | İki katı | %{yaz(100 * (b + (1 - b) * c0 / 0.6))} |")
    alt, ust = 1.0, 1.5
    for _ in range(80):
        m = (alt + ust) / 2
        alt, ust = (m, ust) if rt * c0 * (1 - b) / (m - b) > e * (m - 1) else (alt, m)
    s.ara(f"| Saf su | Yok | %{yaz(100 * alt)} |")
    s.ara(f"V ≈ {yaz(alt, 2)} ve basınç ≈ {yaz(e * (alt - 1), 1)} MPa")
    # Görev 5: patates
    veri = [(12, 13.8), (13, 14.3), (10, 10.7), (14, 14.6), (11, 11.2), (12, 11.6), (11, 10), (14, 12.1)]
    onceki = None
    for i, (x, y) in enumerate(veri):
        d = 100 * (y - x) / x
        m = yaz(abs(d), 1)
        s.ara(satir(f"{yaz(i / 10, 1)} M" + (" (saf su)" if i == 0 else ""), f"{yaz(x, 1)} g", f"{yaz(y, 1)} g", ("+" if d > 0 else "−") + "%" + m))
        if onceki is not None and onceki > 0 > d:
            s.dogru(i == 5, "işaret 0,4 ile 0,5 M arasında değişiyor")
        s.dogru(onceki is None or d < onceki, "değişim konsantrasyonla azalıyor")
        onceki = d


def orman(g0=1000.0, w0=20.0, k=100.0, b0=70.0, yil=40, adim=200):
    """Bitki (%), kızılgeyik ve kurt; her yılın başındaki değerler."""
    b, g, w = b0, g0, w0
    cikti, d = [(b, g, w)], 1 / adim
    for _ in range(yil):
        for _ in range(adim):
            db = 0.3 * b * (1 - b / k) - 0.00009 * g * b
            dg = g * (0.005 * b - 0.15 - 0.01 * w)
            dw = 0.25 * w * (g / 1000 - 1)
            b, g, w = b + db * d, g + dg * d, w + dw * d
        cikti.append((b, g, w))
    return cikti


def b8(s: Senaryo):
    on = lambda x: yaz(round(x / 10) * 10)
    olagan = orman()
    s.dogru(all(abs(b - 70) < 1e-6 and abs(g - 1000) < 1e-6 and abs(w - 20) < 1e-6 for b, g, w in olagan), "başlangıç denge noktası")
    kurak = orman(k=60, yil=10)
    for y in (0, 1, 3, 5, 10):
        b, g, w = kurak[y]
        s.ara(satir(y, f"%{yaz(b)}", on(g), yaz(w)))
    kurtsuz = orman(w0=0, yil=100)
    tepe = max(range(101), key=lambda y: kurtsuz[y][1])
    s.dogru(tepe == 11, "en yüksek geyik sayısı 11. yılda")
    for y in (0, 5, 11, 20, 30, 40):
        b, g, _ = kurtsuz[y]
        s.ara(satir(y, "1000", "%70", on(g) + (" (en yüksek)" if y == tepe else ""), f"%{yaz(b)}"))
    s.dogru(abs((0.005 * 70 - 0.15) - 0.20) < 1e-9, "kurtsuz artış yılda %20 ile başlar")
    for ad, k in (("Olağan", 100), ("Olağanın %60'ı", 60)):
        for g0 in (200, 1000, 3000):
            o = orman(g0=g0, w0=0, k=k, b0=0.7 * k, yil=100)
            s.ara(satir(ad, g0, on(max(g for _, g, _ in o)), f"Yaklaşık {yaz(round(o[100][1] / 100) * 100)}"))
    # Enerji
    for i, ad in enumerate(("Üretici (bitki)", "Otçul (kızılgeyik)", "Etçil (kurt)")):
        s.ara(satir(ad, *(f"{yaz(10000 * p ** i)} kJ" for p in (0.05, 0.10, 0.20))))
    for i, ad in enumerate(("Bitki", "Kızılgeyik", "Kurt")):
        s.ara(satir(ad, f"{yaz(10000 / 10 ** i)} kJ", f"{10 ** i} birim"))


def bakteri(nesil: int, antibiyotik: bool = True, duyarli=999_990.0, direncli=10.0, sinir=1_000_000):
    """(duyarlı, dirençli) dizisi. Antibiyotikte duyarlılar her nesilde onda birine iner, dirençliler ikiye katlanır."""
    cikti = [(duyarli, direncli)]
    for _ in range(nesil):
        if antibiyotik:
            duyarli *= 2 * 0.05
            if duyarli < 0.5:
                duyarli = 0.0
        else:
            duyarli *= 2
        direncli *= 2
        t = duyarli + direncli
        if t > sinir:
            duyarli, direncli = duyarli * sinir / t, direncli * sinir / t
        cikti.append((duyarli, direncli))
    return cikti


def b26(s: Senaryo):
    def oran(u, r):
        o = 100 * r / (u + r)
        return f"%{yaz(o, 3 if o < 0.01 else 1 if o < 1 or 99 < o < 99.95 else 0)}"

    var, yok = bakteri(20), bakteri(20, antibiyotik=False)
    for n in (0, 2, 4, 6, 10, 17, 20):
        u, r = (round(x) for x in var[n])
        s.ara(satir(n, yaz(u + r), yaz(u), yaz(r), oran(u, r)))
    for n in (0, 20):
        u, r = (round(x) for x in yok[n])
        s.ara(satir(n, yaz(u + r), yaz(u), yaz(r), oran(u, r)))
    toplam = [round(u) + round(r) for u, r in var]
    s.dogru(min(toplam) == 260 and toplam.index(260) == 4, "en düşük toplam 4. nesilde 260")
    s.dogru(toplam.index(1_000_000, 1) == 17, "kap 17. nesilde dolar")
    ikinci = bakteri(20, duyarli=0.0, direncli=1_000_000.0)
    s.dogru(min(u + r for u, r in ikinci) == 1_000_000, "ikinci verilişte sayı düşmez")
    s.ara("| İlk kez verildi (Görev 3) | %0,001 | 1\u00a0000\u00a0000 | 260 |".replace("\u00a0", " "))
    # Görev 5: günde iki nesil
    for gun, virus in ((0, 100), (2, 1000), (5, 100), (8, 1)):
        s.ara(satir(gun, f"{virus} birim", f"{virus} birim", oran(*yok[2 * gun]), oran(*var[2 * gun])))
    s.ara(f"10 × {yaz(2 ** 17)} = {yaz(10 * 2 ** 17)}")
    # Görev 2: kopyaların hepsinde aynı koloniler
    s.dogru(s.metin.count("| Var | 3 | 17, 42, 88 |") == 3, "üç kopyada aynı koloniler")


def b13(s: Senaryo):
    # Görev 1: boy değişimi; pazı 100°'de, üç başlı 90°'de ölçülmüş, açıyla orantılı
    pazi, uc = round(12.8 * 0.56, 1), round(12.7 * 0.28, 1)
    isaret = lambda x: ("+" if x > 0 else "") + yaz(x, 1)
    for aci in (30, 60, 90, 120):
        s.ara(satir(f"{aci}°" + (" (başlangıç)" if aci == 30 else ""), f"{isaret(-pazi * (aci - 30) / 100)} cm", f"{isaret(uc * (aci - 30) / 90)} cm"))
    # Görev 4: kaldıraç
    for yuk in (0, 1, 2, 4):
        f = 9.81 * (1.6 * 16 + yuk * 33) / 4.5
        s.ara(satir(f"{yuk} kg" if yuk else "Yük yok", "90°'de sabit", "Değişmiyor", f"{yaz(f)} N"))
    s.dogru(abs(0.0223 * 70 - 1.6) < 0.05, "önkol ve el yaklaşık 1,6 kg")
    # Görev 5: sarkomer
    a, ak = 1.60, 1.27
    boylar = (3.40, 3.00, 2.60)
    s.ara(satir("Sarkomer (Z'den Z'ye)", *(yaz(x, 2) for x in boylar)))
    s.ara(satir("Miyozin ipliği = A bandı", *(yaz(a, 2) for _ in boylar)))
    s.ara(satir("Aktin ipliği (her biri)", *(yaz(ak, 2) for _ in boylar)))
    s.ara(satir("I bandı", *(yaz(x - a, 2) for x in boylar)))
    h = [round(x - 2 * ak, 6) for x in boylar]
    s.ara(satir("H bandı", *(yaz(x, 2) for x in h)))
    s.ara(satir("Bir yandaki üst üste binme", *(yaz(round((a - x) / 2, 6), 2) for x in h)))
    s.dogru(all(x > 0 for x in h), "H bandı hiçbir durumda sıfıra inmiyor")
    n = 0.128 / 2.8e-6
    s.dogru(45_500 < n < 46_500, "uç uca yaklaşık 46 000 sarkomer")
    s.dogru(yaz(46_000 * 0.80e-6 * 100, 1) == "3,7", "toplam kısalma 3,7 cm")
    # Aktarma 2
    s.ara(f"Sarkomer {yaz(a + 1.60, 2)} µm'den {yaz(a + 1.20, 2)} µm'ye inmiştir")


SENARYOLAR = {"b17": b17, "b4": b4, "b8": b8, "b26": b26, "b13": b13}

if __name__ == "__main__":
    secilen = [a.lower() for a in sys.argv[1:]] or list(SENARYOLAR)
    for ad in secilen:
        s = Senaryo(ad)
        SENARYOLAR[ad](s)
        print(f"{ad}: {s.sayac} denetim")
    for h in hatalar:
        print("HATA", h)
    sys.exit(1 if hatalar else 0)
