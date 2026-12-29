"""Karşılama görseli: "Yüzer mi, Batar mı?" (F5).

Büyük tahta blok ve küçük çelik bilye suyun ÜSTÜNDE, iplerde durur. Deneyin sonucu bilerek
gösterilmez. Su durgundur, ipler gergin ve düşeydir.
"""
from ortak import *

a = ayarlar(2400, 1320, 110)
s = yeni_sahne(a, guc=0.5)

duvar = kareli_duvar("duvar", "#1d56de", "#8fb4ff", aralik=1.0, kalinlik=0.016, guc=0.55)
kutu("duvar", (60, 0.1, 30), (0, 2.0, 10), duvar)
kutu("tezgah", (60, 12, 0.5), (0, -4.0, -0.25), duz("tezgah", "#f6f4ee", 0.3, kaplama=0.25), pah=0.05)

X = 2.6 if a.kadraj == "genis" else 0.0
R0, H, K, SU = 1.62, 2.4, 0.07, 1.6
cam = saydam("cam", "#f6fffe", 1.5, "#f1fbfa")
su = saydam("su", "#f3feff", 1.333, "#eefafd")
# Camın suya değen iç yüzünde kırılma, iki maddenin kırılma indislerinin oranıyla olur
cam_su = saydam("cam_su", "#e2f8fb", 1.5 / 1.333, "#eefafd")


def yay(mx, mz, r, bas, son, n=10):
    return [
        (mx + r * math.cos(math.radians(bas + (son - bas) * i / n)), mz + r * math.sin(math.radians(bas + (son - bas) * i / n)))
        for i in range(n + 1)
    ]


# Cam kap: köşesi yuvarlatılmış kalın taban, dışa kıvrık ağız
c1, c2 = 0.2, 0.15
B = K * 1.7  # taban kalınlığı
profil = [(0, 0.012), (R0 * 0.5, 0.012)] + yay(R0 - c1, c1 + 0.006, c1, -90, 0, 24)
profil += [(R0, c1 + 0.06), (R0, H * 0.5), (R0, H - 0.05)]
profil += yay(R0 - K / 2 + 0.012, H, K / 2 + 0.012, -20, 200, 24)
MEN = 0.05  # suyun kenarda tırmanma yüksekliği (menisküs)
profil += [(R0 - K, H - 0.06), (R0 - K, SU + MEN)]
su_basi = len(profil) - 1
profil += [(R0 - K, B + c2 + 0.05)]
profil += yay(R0 - K - c2, B + c2, c2, 0, -90, 20) + [(R0 * 0.5, B), (0, B)]
DILIM = 360
kap = donel("kap", profil, (X, 0, 0), cam, DILIM)
kap.data.materials.append(cam_su)
for i, yuz in enumerate(kap.data.polygons):
    if i // DILIM >= su_basi:
        yuz.material_index = 1

# Su yüzeyi: camın iç yüzüne kadar uzanan, kenarda hafifçe tırmanan açık yüzey
Ri = R0 - K
sp = [(0, SU), (Ri - 0.8, SU)] + [
    (Ri - x, SU + MEN * math.exp(-x / 0.035)) for x in (0.4, 0.2, 0.13, 0.09, 0.065, 0.045, 0.03, 0.018, 0.008, 0)
]
yuzey = donel("su", sp, (X, 0, 0), su, DILIM)
if yuzey.data.polygons[0].normal.z < 0:
    yuzey.data.flip_normals()

# Asılı cisimler
celik = duz("celik", "#d5dae2", 0.09, 1.0)
ip = duz("ip", "#f7f3ea", 0.85)
BZ, BB = 2.98, 1.12
blok = kutu("blok", (BB, BB, BB * 0.86), (X - 0.42, 0.0, BZ), ahsap("ahsap"), pah=0.035, pah_parca=4)
blok.rotation_euler = (0, 0, math.radians(27))
ust_z = BZ + BB * 0.43
cubuk("vida", 0.022, (X - 0.42, 0, ust_z - 0.02), (X - 0.42, 0, ust_z + 0.05), celik)
halka("kanca", 0.06, 0.016, (X - 0.42, 0, ust_z + 0.1), celik, (math.radians(90), 0, math.radians(27)))
cubuk("ip1", 0.012, (X - 0.42, 0, ust_z + 0.155), (X - 0.42, 0, 12), ip)
R, CZ = 0.2, 2.72
kure("bilye", R, (X + 0.95, -0.05, CZ), duz("bilye", "#c9ced8", 0.06, 1.0))
cubuk("boyun", 0.024, (X + 0.95, -0.05, CZ + R - 0.015), (X + 0.95, -0.05, CZ + R + 0.045), celik)
halka("kanca2", 0.045, 0.013, (X + 0.95, -0.05, CZ + R + 0.085), celik, (math.radians(90), 0, 0.3))
cubuk("ip2", 0.012, (X + 0.95, -0.05, CZ + R + 0.125), (X + 0.95, -0.05, 12), ip)

# Işık: sol üstte büyük yumuşak pencere, sağda dar kenar ışığı
alan_isigi("pencere", (-5.5, -6.5, 8.5), (X - 0.3, 0.5, 1.2), 5.0, 900, "#fff7ea", 4.0)
alan_isigi("kenar", (9.0, -1.5, 5.0), (X, 0, 1.6), 1.6, 330, "#e6f3ff", 4.5)
alan_isigi("duvar_isigi", (X + 0.4, -0.6, 9.5), (X + 0.2, 2.0, 1.2), 3.4, 300, "#ffffff", 1.2)

if a.kadraj == "genis":
    kamera((0.0, -13.5, 3.05), (0.0, 0.0, 2.05), 46, (0, -0.025), diyafram=5.6, netlik=13.3)
else:
    kamera((0.0, -13.5, 3.05), (0.0, 0.0, 2.02), 104, diyafram=5.6, netlik=13.3)
ciz()
