"""Ham çizimleri sitede kullanılan WebP dosyalarına çevirir.

Kullanım: python son-islem.py <ham klasör>   (genis.png, kare.png, fizik.png, kimya.png, biyoloji.png)
Geniş görselin sol üstünde, yazının arkasında kalan duvar kareleri yumuşatılır.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ham = Path(sys.argv[1])
cikti = Path(__file__).resolve().parents[2] / "src" / "gorseller"

g = np.asarray(Image.open(ham / "genis.png").convert("RGB")).astype(float)
h, w, _ = g.shape
# Duvarın bittiği satır: en sol sütunlarda kırmızının birden arttığı yer
sol = g[:, : w // 50, 0].mean(axis=1)
sinir = int(np.argmax(np.diff(sol[h // 2 :])) + h // 2)
x = np.linspace(0, 1, w)
pay = 0.72 * np.clip((0.56 - x) / 0.2, 0, 1)
hedef = np.array([32, 86, 224.0])
g[:sinir] = g[:sinir] * (1 - pay[None, :, None]) + hedef * pay[None, :, None]
Image.fromarray(g.clip(0, 255).astype("uint8")).save(cikti / "yuzer-mi-genis.webp", quality=84, method=6)

for ad, yeni in (("kare", "yuzer-mi-kare"), ("fizik", "fizik"), ("kimya", "kimya"), ("biyoloji", "biyoloji")):
    Image.open(ham / f"{ad}.png").convert("RGB").save(cikti / f"{yeni}.webp", quality=84, method=6)
print("tamam, duvar sınırı:", sinir)
