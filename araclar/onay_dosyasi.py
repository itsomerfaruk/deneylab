#!/usr/bin/env python3
"""Senaryodan (docs/senaryolar/<numara>.md) öğretmen onay dosyasını (Word) üretir.

Kullanım:  python3 araclar/onay_dosyasi.py b17 [b4 ...]
Gerekli:   pip install python-docx

Metin elle yazılmaz: soru, yanıt, tablo ve sayılar senaryodan aynen alınır. Senaryo değişirse betik yeniden
çalıştırılır. Düzen, kimyanın ilk onay dosyalarıyla aynıdır (ea98188 kaydı): 1. sayfada nasıl kullanılacağı,
6. bölümde işaret kutulu kontrol soruları, 7. bölümde karar, düzeltmeler, ad ve imza yeri.

Senaryonun 13. bölümü "Onay ve kararlar" olunca dosya onaylı sürüm olarak üretilir: işaret kutuları ve imza yeri kalkar,
yerine öğretmenin notları ve verilen kararlar gelir (kimyanın 3. sürüm dosyaları gibi).
"""
import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor, Twips

KOK = Path(__file__).resolve().parent.parent
GENISLIK = 9866  # A4, 1,8 cm kenar (yirmide bir punto)
MAVI, ACIK, YESIL = RGBColor(0x1D, 0x3F, 0x94), RGBColor(0x2E, 0x74, 0xB5), RGBColor(0x1E, 0x7B, 0x34)
CIZGI, BASLIK_ZEMIN, YAN_ZEMIN = "A9B6CC", "E3EAF8", "F3F6FC"
SURUM, ONAYLI_SURUM = "1. sürüm", "2. sürüm"
BIRIM = "mmHg|mL|L|cm²|cm³|mm/s|mm|cm|m²|µm|nm|kg|kcal|kJ|g|M|N|°C"


# --- Senaryoyu okuma ---------------------------------------------------------------------------

def temizle(s: str) -> str:
    """Bağlantıyı metnine, kaynak numarasını ve ters tırnağı boşa çevirir."""
    s = re.sub(r"\[([^\]]+)\]\((?:[^()\s]|\([^()]*\))+\)", r"\1", s)
    s = re.sub(r"\s*\[\d+\](?:\s*,\s*\[\d+\])*", "", s)
    # Senaryonun bölüm numaraları Word'dekilerle aynı değil
    s = s.replace(" (`docs/PROJE.md`, bölüm 30)", "").replace("Bölüm 3'e öğretmen notu", "1. bölüme öğretmen notu")
    s = re.sub(r"(?<!md`, )bölüm 10'", "5. bölüm'", s).replace("5. bölüm'da", "5. bölümde").replace("5. bölüm'a", "5. bölüme")
    s = s.replace("Bölüm 6, Görev 5'in tablosu", "2. bölüm, Görev 5'in tablosu")
    s = re.sub(r"(\d) (?=\d{3}(?!\d))", "\\1\u00a0", s)  # 12 500
    s = re.sub(rf"(\d) (?=(?:{BIRIM})(?![\wçğıöşüÇĞİÖŞÜ]))", "\\1\u00a0", s)  # sayı ile birimi satır sonunda ayrılmasın
    return s.replace("`", "").strip()


def hucreler(satir: str) -> list[str]:
    return [h.strip() for h in satir.strip().strip("|").split("|")]


def bloklar(metin: str) -> list[tuple]:
    """('h3', ad) ('p', metin) ('tablo', [[...]]) ('liste', [...], sirali) dizisi."""
    out, satirlar, i = [], metin.split("\n"), 0
    while i < len(satirlar):
        s = satirlar[i]
        if not s.strip():
            i += 1
        elif s.startswith("#"):
            d = len(s) - len(s.lstrip("#"))
            out.append((f"h{d}", s.lstrip("# ").strip()))
            i += 1
        elif s.startswith("|"):
            t = []
            while i < len(satirlar) and satirlar[i].startswith("|"):
                if not re.fullmatch(r"\|[\s\-:|]+\|", satirlar[i].strip()):
                    t.append(hucreler(satirlar[i]))
                i += 1
            out.append(("tablo", t))
        elif re.match(r"(- |\d+\. )", s):
            sirali, m = s[0] != "-", []
            while i < len(satirlar) and satirlar[i].strip() and not satirlar[i].startswith(("|", "#")):
                if re.match(r"(- |\d+\. )", satirlar[i]):
                    m.append(re.sub(r"^(- |\d+\. )", "", satirlar[i]))
                else:
                    m[-1] += " " + satirlar[i].strip()
                i += 1
            out.append(("liste", m, sirali))
        else:
            p = []
            while i < len(satirlar) and satirlar[i].strip() and not satirlar[i].startswith(("|", "#")):
                p.append(satirlar[i].strip())
                i += 1
            out.append(("p", " ".join(p)))
    return out


def bolumle(metin: str) -> tuple[str, dict[int, list]]:
    parca = re.split(r"^## (\d+)\. .*$", metin, flags=re.M)
    return parca[0], {int(parca[i]): bloklar(parca[i + 1]) for i in range(1, len(parca), 2)}


# --- Word parçaları ----------------------------------------------------------------------------

def kosu(p, metin: str, boyut=None, renk=None, kalin=False):
    """**kalın** işaretli metni paragrafa ekler."""
    for i, par in enumerate(re.split(r"\*\*", metin)):
        if par:
            r = p.add_run(par)
            r.bold = True if (i % 2 or kalin) else None
            if boyut:
                r.font.size = Pt(boyut)
            if renk is not None:
                r.font.color.rgb = renk


def bosluk(p, once=0, sonra=4, birlikte=False):
    f = p.paragraph_format
    f.space_before, f.space_after, f.keep_with_next = Pt(once), Pt(sonra), birlikte or None


class Belge:
    def __init__(self, no: str):
        self.d = d = Document()
        s = d.sections[0]
        s.page_width, s.page_height = Twips(11906), Twips(16838)
        s.left_margin = s.right_margin = Twips(1020)
        s.top_margin = s.bottom_margin = Twips(1080)
        for ad, boyut, renk, once, sonra, kalin in (("Normal", 11, None, 0, 4, False), ("Title", 20, MAVI, 0, 2, True),
                                                    ("Heading 1", 13.5, MAVI, 10, 4, True), ("Heading 2", 13, ACIK, 8, 3, False)):
            st = d.styles[ad]
            st.font.name, st.font.size, st.font.bold, st.font.italic = "Calibri", Pt(boyut), kalin, False
            rpr = st.element.get_or_add_rPr()
            rf = rpr.find(qn("w:rFonts"))
            for a in list(rf.attrib):
                del rf.attrib[a]
            for a in ("ascii", "hAnsi", "cs", "eastAsia"):
                rf.set(qn(f"w:{a}"), "Calibri")
            if renk is not None:
                st.font.color.rgb = renk
            st.paragraph_format.space_before, st.paragraph_format.space_after = Pt(once), Pt(sonra)
            st.paragraph_format.line_spacing = 1.0
            if ad != "Normal":
                st.paragraph_format.keep_with_next = True
        kenar = d.styles["Title"].element.find(qn("w:pPr")).find(qn("w:pBdr"))
        if kenar is not None:
            kenar.getparent().remove(kenar)
        dil = OxmlElement("w:lang")
        dil.set(qn("w:val"), "tr-TR")
        d.styles["Normal"].element.get_or_add_rPr().append(dil)
        d.settings.element.find(qn("w:zoom")).set(qn("w:percent"), "100")
        p = s.footer.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        kosu(p, f"DeneyLab · {no} senaryosu · Sayfa ", 10)
        self.alan(p, "PAGE")
        kosu(p, " / ", 10)
        self.alan(p, "NUMPAGES")

    @staticmethod
    def alan(p, ad):
        for tur in ("begin", None, "separate", "metin", "end"):
            r = p.add_run()
            r.font.size = Pt(10)
            if tur is None:
                e = OxmlElement("w:instrText")
                e.set(qn("xml:space"), "preserve")
                e.text = ad
            elif tur == "metin":
                r.text = "1"
                continue
            else:
                e = OxmlElement("w:fldChar")
                e.set(qn("w:fldCharType"), tur)
            r._r.append(e)

    def baslik(self, ad, duzey=1):
        self.d.add_heading(ad, duzey)

    def paragraf(self, metin, birlikte=False, renk=None, kalin=False, once=0):
        p = self.d.add_paragraph()
        kosu(p, temizle(metin), renk=renk, kalin=kalin)
        bosluk(p, once, 4, birlikte)
        return p

    def liste(self, maddeler, sirali=False):
        for i, m in enumerate(maddeler, 1):
            p = self.d.add_paragraph()
            kosu(p, (f"{i}. " if sirali else "· ") + temizle(m))
            p.paragraph_format.left_indent, p.paragraph_format.first_line_indent = Twips(330), Twips(-190)
            bosluk(p, 0, 2)

    def tablo(self, satirlar, basliklar=None, genislikler=None, yan_zemin=False, yukseklik=None, bitisik=False):
        satirlar = [[temizle(h) for h in s] for s in satirlar]
        hepsi = ([basliklar] if basliklar else []) + satirlar
        n = len(hepsi[0])
        g = genislikler or self.genislik_bul(hepsi, n)
        boyut = 11 if n <= 5 else 10 if n <= 7 else 9
        t = self.d.add_table(rows=0, cols=n)
        t.alignment, t.autofit = WD_TABLE_ALIGNMENT.LEFT, False
        for kol, w in zip(t.columns, g):
            kol.width = Twips(w)
        for i, s in enumerate(hepsi):
            r = t.add_row()
            trpr = r._tr.get_or_add_trPr()
            trpr.append(OxmlElement("w:cantSplit"))
            bas = bool(basliklar) and i == 0
            if bas:
                trpr.append(OxmlElement("w:tblHeader"))
            if yukseklik and yukseklik[i]:
                r.height = Twips(yukseklik[i])
            for j, h in enumerate(s):
                c = r.cells[j]
                c.width = Twips(g[j])
                self.hucre_bicimi(c, BASLIK_ZEMIN if bas else YAN_ZEMIN if yan_zemin and j == 0 else None)
                for k, par in enumerate(h.split("\n")):
                    p = c.paragraphs[0] if k == 0 else c.add_paragraph()
                    kosu(p, par, boyut if boyut != 11 else None, kalin=bas)
                    # Küçük tablolar bölünmesin; başlık satırı ilk veri satırıyla kalsın
                    bosluk(p, 0, 0, bas or bitisik or (len(hepsi) <= 7 and i < len(hepsi) - 1))
        p = self.d.add_paragraph()
        bosluk(p, 0, 0, bitisik)
        p.paragraph_format.line_spacing = Pt(8)

    @staticmethod
    def genislik_bul(hepsi, n):
        """İçeriğe göre: hiçbir sözcük bölünmesin, kalan yer uzun sütunlara gitsin."""
        duz = [[re.sub(r"\*\*", "", s[j]) for s in hepsi] for j in range(n)]
        birim = 128 if n <= 5 else 116 if n <= 7 else 106
        en_az = [min(3200, max(max((len(w) for w in re.split(r"[ \n]", x)), default=1) for x in k) * birim + 230) for k in duz]
        istek = [max(max(len(x) for x in k) * 105 + 200, en_az[j]) for j, k in enumerate(duz)]
        if sum(en_az) >= GENISLIK:
            g = [w * GENISLIK / sum(en_az) for w in en_az]
        elif sum(istek) <= GENISLIK:
            g = [w * GENISLIK / sum(istek) for w in istek]
        else:
            fazla = [(i - e) ** 0.6 if i > e else 0 for i, e in zip(istek, en_az)]
            bos = GENISLIK - sum(en_az)
            g = [e + bos * f / sum(fazla) for e, f in zip(en_az, fazla)]
        g = [int(x) for x in g]
        g[-1] += GENISLIK - sum(g)
        return g

    @staticmethod
    def hucre_bicimi(c, zemin):
        pr = c._tc.get_or_add_tcPr()
        k = OxmlElement("w:tcBorders")
        for yon in ("top", "left", "bottom", "right"):
            e = OxmlElement(f"w:{yon}")
            for a, v in (("val", "single"), ("sz", "4"), ("color", CIZGI)):
                e.set(qn(f"w:{a}"), v)
            k.append(e)
        pr.append(k)
        if zemin:
            z = OxmlElement("w:shd")
            for a, v in (("val", "clear"), ("color", "auto"), ("fill", zemin)):
                z.set(qn(f"w:{a}"), v)
            pr.append(z)
        m = OxmlElement("w:tcMar")
        for yon, w in (("top", 35), ("left", 90), ("bottom", 35), ("right", 90)):
            e = OxmlElement(f"w:{yon}")
            e.set(qn("w:w"), str(w))
            e.set(qn("w:type"), "dxa")
            m.append(e)
        pr.append(m)
        v = OxmlElement("w:vAlign")
        v.set(qn("w:val"), "center")
        pr.append(v)


# --- Senaryodan onay dosyasına ------------------------------------------------------------------

def soru_yaz(b: Belge, kok: str, tablo: list[list[str]]):
    """Doğru yanıt ve geri bildirimi üstte; yanlış yanıtlar ve geri bildirimleri tabloda."""
    veri = tablo[1:]
    dogru = [s for s in veri if "✓" in s[0]]
    assert len(dogru) == 1, f"Tek doğru yanıt olmalı: {kok}"
    b.paragraf(kok, birlikte=True, kalin=True, once=6)
    b.paragraf("**Doğru yanıt:** " + dogru[0][1], birlikte=True, renk=YESIL)
    b.paragraf("**Geri bildirimi:** " + dogru[0][-1].replace("**", ""), birlikte=True)
    b.tablo([[s[1], s[-1]] for s in veri if s is not dogru[0]], genislikler=[3700, 6166], yan_zemin=True)


def uret(ad: str) -> Path:
    yol = KOK / "docs/senaryolar" / f"{ad}.md"
    ust, B = bolumle(yol.read_text(encoding="utf-8"))
    no, adi = re.search(r"^# (\w+) senaryosu: (.+)$", ust, flags=re.M).groups()
    tarih = re.search(r"Son güncelleme: ([^·]+) ·", ust).group(1)
    ders = re.search(r"^(\d+\. sınıf .+?) · Önerilen", ust, flags=re.M).group(1)
    program = "2018 programı" if "2018" in " ".join(x[1] for x in B[1] if x[0] == "p" and x[1].startswith("**Kaynak")) else "2026 programı"
    onayli = not any(x[0] == "liste" for x in B[13])
    b = Belge(no)
    b.d.core_properties.title, b.d.core_properties.author = f"{adi}: öğretmen onay dosyası", "DeneyLab"
    b.d.core_properties.comments = ""
    b.d.add_paragraph(adi, style="Title")
    if onayli:
        b.paragraf(f"{ders} ({program}) · Onaylı senaryo, {ONAYLI_SURUM} · {tarih}")
        b.paragraf(next(x[1] for x in B[13] if x[0] == "p") + f" Metinler senaryo dosyasıyla (docs/senaryolar/{ad}.md) aynıdır. "
                   "Öğretmenin notları ve sonradan yapılan değişiklikler 6. bölümdedir.")
    else:
        b.paragraf(f"{ders} ({program}) · Öğretmen onay dosyası, {SURUM} · {tarih}")
        b.paragraf(f"**Nasıl kullanılır?** Bu dosya, docs/senaryolar/{ad}.md senaryosundan üretildi; soru, yanıt ve sayılar oradakiyle aynıdır. "
                   "Okurken 6. bölümdeki kutuları işaretleyin, 7. bölümde kararınızı yazın. Metinleri ve ön kararları yapay zekâ hazırladı; "
                   "henüz hiçbir öğretmen onaylamadı.")

    # 1. Dersin özeti
    b.baslik("1. Dersin özeti")
    for x in B[1]:
        if x[0] == "tablo":
            surec = any("Süreç" in h for h in x[1][0])
            for s in x[1][1:]:
                b.paragraf(f"**{s[0]}.** {s[1]}" + (f" {s[2]}" if surec else ""))
        elif x[0] == "p" and not x[1].startswith(("**Terimler",)):
            b.paragraf(x[1], birlikte=x[1].endswith(":**"))
        elif x[0] == "liste":
            b.liste(x[1], x[2])
    b.paragraf("**Hedeflenen yanılgılar**", birlikte=True)
    t = next(x[1] for x in B[2] if x[0] == "tablo")
    b.tablo([s[:2] for s in t[1:]], t[0][:2], [3600, 6266])
    b.paragraf("**Önerilen ders akışı (dakika)**", birlikte=True)
    t = next(x[1] for x in B[3] if x[0] == "tablo")
    b.tablo(t[1:], t[0])
    b.paragraf("**Tekrar dersi (40 dakika).** " + next(x[1] for x in B[3] if x[0] == "p" and x[1].startswith("Görev süreleri")))
    for x in B[3]:
        if x[0] == "p" and x[1].startswith("**Öğretmene not"):
            b.paragraf(x[1])

    # 2. Deney ve ölçümler: 6. bölüm, sorular dışında olduğu gibi
    b.baslik("2. Deney ve ölçümler")
    b.paragraf(next(x[1] for x in B[4] if x[1].startswith("**Ön bilgi")))
    sorular, gorev, bekleyen, i = [], None, None, 0
    d6 = B[6]
    while i < len(d6):
        x = d6[i]
        sonraki = d6[i + 1][0] if i + 1 < len(d6) else ""
        if x[0] == "h3":
            gorev = x[1] if x[1].startswith("Görev ") else None
            if gorev:
                b.baslik(gorev, 2)
            else:
                b.paragraf(f"**{x[1]}**", birlikte=True)
        elif x[0] == "p" and x[1].startswith("**Sonuç sorusu"):
            bekleyen = temizle(re.sub(r"^\*\*Sonuç sorusu[^:]*:\*\*\s*", "", x[1]))
        elif x[0] == "tablo" and bekleyen and x[1][0][0] == "Kimlik":
            hipotez = " (hipotez)" if x[1][0][1] == "Hipotez" else ""
            ayrac = "" if gorev.endswith("?") and not hipotez else ":"
            sorular.append((f"{gorev}{hipotez}{ayrac} {bekleyen}", x[1]))
            bekleyen = None
        elif bekleyen and x[0] == "p":
            pass  # "Hipotez seçilince yorum yapılmaz" açıklaması 3. bölümün başında bir kez yazar
        elif x[0] == "p":
            if not re.match(r"\[\d+\]", x[1]):
                b.paragraf(x[1], birlikte=sonraki in ("tablo", "liste"))
        elif x[0] == "tablo":
            b.tablo(x[1][1:], x[1][0])
        elif x[0] == "liste":
            b.liste(x[1], x[2])
        i += 1

    # 3. Sorular
    b.baslik("3. Sorular, doğru yanıtlar ve geri bildirimler")
    b.paragraf('Solda yanlış yanıt, sağda öğrencinin göreceği geri bildirim var. Soru ve tahminlerin geri bildirimi deneyden sonra, 4. adımda '
               'verilir. "Hipotez" yazan sorularda öğrenci önce seçer, geri bildirimi ölçümden sonra alır.')
    kok = next(x[1] for x in B[4] if x[0] == "p" and x[1].startswith("**Soru"))
    t = next(x[1] for x in B[4] if x[0] == "tablo")
    soru_yaz(b, "Soru: " + re.sub(r"^\*\*[^*]+\*\*\s*", "", kok).replace("**", ""), t)
    b.paragraf("**Sorunun yanıtını seçince hemen çıkan karşılıklar (doğru veya yanlış demez)**", birlikte=True)
    b.tablo([[s[1], s[2]] for s in t[1:]], genislikler=[3700, 6166], yan_zemin=True)

    def adim_sorulari(bolum):
        ad_, kok_ = None, None
        for x in B[bolum]:
            if x[0] == "h3":
                ad_ = x[1]
            elif x[0] == "p" and x[1].startswith("**Ekran metni") and ad_:
                kok_ = re.sub(r"^\*\*[^*]+\*\*\s*", "", x[1]).replace("**", "")
            elif x[0] == "tablo" and ad_:
                soru_yaz(b, f"{ad_}: {kok_}", x[1])

    adim_sorulari(5)
    for k, t in sorular:
        soru_yaz(b, k, t)
    adim_sorulari(8)
    b.paragraf(next(x[1] for x in B[8] if x[0] == "p" and x[1].startswith("**Kapanış")))

    # 4. Açıklama
    b.baslik("4. Deneyden sonraki açıklama")
    for x in B[7]:
        if x[0] == "p" and not x[1].startswith("Önce öğrencinin"):
            b.paragraf(x[1], birlikte=x[1].endswith(":**"), once=4 if x[1].endswith(":**") else 0)
        elif x[0] == "tablo":
            b.tablo(x[1][1:], x[1][0])
        elif x[0] == "liste":
            b.liste(x[1], x[2])

    # 5. Kabuller
    b.baslik("5. Kabuller ve sadeleştirmeler")
    b.liste(next(x[1] for x in B[10] if x[0] == "liste"))
    b.paragraf("**Kullanılan bağıntı ve sabitler**", birlikte=True, once=4)
    t = next(x[1] for x in B[9] if x[0] == "tablo")
    b.tablo([s[:2] for s in t[1:]], t[0][:2], [3400, 6466])
    b.paragraf(f"Kaynakların bağlantıları senaryo dosyasında, 2. ve 9. bölümdedir (docs/senaryolar/{ad}.md).")
    if onayli:
        b.baslik("6. Öğretmenin notları ve verilen kararlar")
        for x in [x for x in B[13]][1:]:
            if x[0] == "tablo":
                b.tablo(x[1][1:], x[1][0], [3400, 6466] if len(x[1][0]) == 2 else None)
            else:
                b.paragraf(x[1], birlikte=x[1].endswith(":**"))
        cikti = yol.with_name(f"{ad}-ogretmen-onay.docx")
        b.d.save(cikti)
        return cikti
    b.paragraf("**Hazırlarken verilen kararlar**", birlikte=True)
    t = next(x[1] for x in B[13] if x[0] == "tablo")
    b.tablo(t[1:], t[0])

    # 6. Kontrol soruları
    b.baslik("6. Kontrol soruları")
    b.paragraf('Her satırda "Uygun" veya "Düzeltilmeli" sütununu işaretleyin. "Ön karar" yapay zekânındır, sizi bağlamaz.', birlikte=True)
    satirlar = []
    for m in next(x[1] for x in B[13] if x[0] == "liste"):
        m = re.sub(r"^\[ \]\s*", "", m)
        soru, _, karar = m.partition(" **Ön karar: ")
        satirlar.append([soru + ("\nÖn karar: " + karar.replace("**", "") if karar else ""), "☐", "☐", ""])
    b.tablo(satirlar, ["Soru", "Uygun", "Düzeltilmeli", "Notunuz"], [5216, 950, 1400, 2300])

    # 7. Onay
    b.baslik("7. Onay ve düzeltmeler")
    b.tablo([["☐", "Onaylıyorum."], ["☐", "Aşağıdaki düzeltmeler yapılırsa onaylıyorum."],
             ["☐", "Düzeltmelerden sonra yeniden görmek istiyorum."]], ["Seçiniz", "Karar"], [1200, 8666], bitisik=True)
    b.tablo([["Düzeltmeler", ""], ["Adı soyadı", ""], ["Tarih ve imza", ""]], genislikler=[2200, 7666], yan_zemin=True,
            yukseklik=[2400, 420, 700])
    cikti = yol.with_name(f"{ad}-ogretmen-onay.docx")
    b.d.save(cikti)
    return cikti


if __name__ == "__main__":
    for a in sys.argv[1:]:
        print(uret(a.lower()).relative_to(KOK))
