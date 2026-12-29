"""Karşılama görseli: "Yüzer mi, Batar mı?" (F5).

Tahta blok ve küçük çelik bilye suyun ÜSTÜNDE, iplerde durur. Deneyin sonucu bilerek
gösterilmez. Su durgundur, ipler gergin ve düşeydir.

Kap, gerçek 600 mL'lik beherin oranlarındadır: çap 9 cm, yükseklik 12 cm. 1 birim = 4,74 cm.
Ölçek çizgileri iç hacimden hesaplanır; su tam 400 mL'dir.
"""
from ortak import *

a = ayarlar(2400, 1320, 110)
s = yeni_sahne(a, guc=0.5)

duvar = kareli_duvar("duvar", "#1d56de", "#8fb4ff", aralik=1.0, kalinlik=0.016, guc=0.55)
kutu("duvar", (60, 0.1, 30), (0, 2.0, 10), duvar)
kutu("tezgah", (60, 12, 0.5), (0, -4.0, -0.25), duz("tezgah", "#f6f4ee", 0.3, kaplama=0.25), pah=0.05)

X = 2.15 if a.kadraj == "genis" else 0.0
CM = 1.9 / 9.0  # 1 cm kaç birim
R0, H, K = 0.95, 2.55, 0.05
B = 0.1  # taban kalınlığı
ML100 = 100 / (math.pi * ((R0 - K) / CM) ** 2) * CM  # 100 mL'nin yüksekliği
SU = B + 4 * ML100
MEN = 0.022  # suyun kenarda tırmanma yüksekliği (menisküs)
AGIZ = math.radians(200)  # dökme ağzının yönü: sol, biraz öne

cam = saydam("cam", "#f6fffe", 1.5, "#f1fbfa")
su = saydam("su", "#f3feff", 1.333, "#eefafd")
# Camın suya değen iç yüzünde kırılma, iki maddenin kırılma indislerinin oranıyla olur
cam_su = saydam("cam_su", "#e2f8fb", 1.5 / 1.333, "#eefafd")


def yay(mx, mz, r, bas, son, n=10):
    return [
        (mx + r * math.cos(math.radians(bas + (son - bas) * i / n)), mz + r * math.sin(math.radians(bas + (son - bas) * i / n)))
        for i in range(n + 1)
    ]


c1, c2 = 0.17, 0.13
DILIM = 360
profil = [(0, 0.012), (R0 * 0.5, 0.012)] + yay(R0 - c1, c1 + 0.006, c1, -90, 0, 24)
profil += [(R0, c1 + 0.05), (R0, H * 0.5)]
# Dışa kıvrılan ağız kenarı
profil += [(R0, H - 0.2 + 0.02 * i) for i in range(6)]
profil += [(R0 + 0.075 * (i / 8) ** 2, H - 0.1 + 0.1 * i / 8) for i in range(1, 9)]
profil += yay(R0 + 0.075 - K / 2, H + 0.004, K / 2, 0, 180, 16)
profil += [(R0 - K + 0.075 * (i / 8) ** 2, H - 0.1 + 0.1 * i / 8) for i in range(7, -1, -1)]
profil += [(R0 - K, H - 0.12 - 0.02 * i) for i in range(5)]
profil += [(R0 - K, SU + MEN)]
su_basi = len(profil) - 1
profil += [(R0 - K, B + c2 + 0.05)] + yay(R0 - K - c2, B + c2, c2, 0, -90, 20) + [(R0 * 0.5, B), (0, B)]
kap = donel("kap", profil, (X, 0, 0), cam, DILIM)
kap.data.materials.append(cam_su)
for i, yuz in enumerate(kap.data.polygons):
    if i // DILIM >= su_basi:
        yuz.material_index = 1
# Dökme ağzı: üst kenar dar bir açıda dışa ve hafifçe aşağı çekilir
for v in kap.data.vertices:
    r = math.hypot(v.co.x, v.co.y)
    if v.co.z > H - 0.32 and r > R0 * 0.8:
        fark = (math.atan2(v.co.y, v.co.x) - AGIZ + math.pi) % (2 * math.pi) - math.pi
        yk = min(1.0, (v.co.z - (H - 0.32)) / 0.32)
        g = math.exp(-((fark / 0.17) ** 2)) * yk * yk * (3 - 2 * yk)
        v.co.x += 0.2 * g * v.co.x / r
        v.co.y += 0.2 * g * v.co.y / r
        v.co.z -= 0.02 * g

# Su yüzeyi: camın iç yüzüne kadar uzanan, kenarda hafifçe tırmanan açık yüzey
Ri = R0 - K
sp = [(0, SU), (Ri - 0.6, SU)] + [
    (Ri - x, SU + MEN * math.exp(-x / 0.032)) for x in (0.35, 0.2, 0.13, 0.09, 0.065, 0.045, 0.03, 0.018, 0.008, 0)
]
yuzey = donel("su", sp, (X, 0, 0), su, DILIM)
if yuzey.data.polygons[0].normal.z < 0:
    yuzey.data.flip_normals()

# Cama basılı ölçek: çizgiler ve sayılar silindirin yüzeyini izler
baski = duz("baski", "#ffffff", 0.6)
ON = math.radians(-90 - 5)  # kameraya bakan yön


def cama_sar(mesh_ob, z, aci):
    """Düz (x, y) çizimi dış yüzeye sarar: x yay boyunca, y yukarı."""
    for v in mesh_ob.data.vertices:
        t = aci + v.co.x / R0
        v.co = ((R0 + 0.004) * math.cos(t), (R0 + 0.004) * math.sin(t), z + v.co.y)
    mesh_ob.location = (X, 0, 0)


def cizgi(uzunluk, kalinlik, z, aci):
    bm = bmesh.new()
    n = 24
    ust = [bm.verts.new((uzunluk * i / n, kalinlik / 2, 0)) for i in range(n + 1)]
    alt = [bm.verts.new((uzunluk * i / n, -kalinlik / 2, 0)) for i in range(n + 1)]
    for i in range(n):
        bm.faces.new((alt[i], alt[i + 1], ust[i + 1], ust[i]))
    cama_sar(ekle("cizgi", bm, baski), z, aci)


def yazi(metin, boy, z, aci):
    c = bpy.data.curves.new("yazi", "FONT")
    c.body = metin
    c.size = boy
    c.align_y = "CENTER"
    c.resolution_u = 8
    gecici = bpy.data.objects.new("gecici", c)
    bpy.context.collection.objects.link(gecici)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(gecici.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(gecici)
    me.materials.clear()
    me.materials.append(baski)
    o = bpy.data.objects.new("yazi", me)
    bpy.context.collection.objects.link(o)
    cama_sar(o, z, aci)


BAS = ON + 0.16
for i in range(1, 11):
    z = B + ML100 * i / 2
    tam = i % 2 == 0
    cizgi(0.26 if tam else 0.15, 0.014, z, BAS)
    if tam:
        yazi(str(i * 50), 0.15, z, BAS + 0.33)
yazi("mL", 0.13, B + 5 * ML100 + 0.17, BAS + 0.36)

# Asılı cisimler: suyun üstünde, kabın ağzında
celik = duz("celik", "#d5dae2", 0.09, 1.0)
ip = duz("ip", "#f7f3ea", 0.85)
BB, BX = 0.74, X - 0.27
BZ = 2.2 + BB * 0.46
blok = kutu("blok", (BB, BB, BB * 0.92), (BX, 0.0, BZ), ahsap("ahsap"), pah=0.024, pah_parca=4)
blok.rotation_euler = (0, 0, math.radians(27))
ust_z = BZ + BB * 0.46
cubuk("vida", 0.018, (BX, 0, ust_z - 0.02), (BX, 0, ust_z + 0.04), celik)
halka("kanca", 0.048, 0.013, (BX, 0, ust_z + 0.08), celik, (math.radians(90), 0, math.radians(27)))
cubuk("ip1", 0.01, (BX, 0, ust_z + 0.124), (BX, 0, 12), ip)
R, CX, CY = 0.155, X + 0.5, -0.05
CZ = 2.87
kure("bilye", R, (CX, CY, CZ), duz("bilye", "#c9ced8", 0.06, 1.0))
cubuk("boyun", 0.02, (CX, CY, CZ + R - 0.012), (CX, CY, CZ + R + 0.036), celik)
halka("kanca2", 0.036, 0.011, (CX, CY, CZ + R + 0.07), celik, (math.radians(90), 0, 0.3))
cubuk("ip2", 0.01, (CX, CY, CZ + R + 0.102), (CX, CY, 12), ip)

# Işık: sol üstte büyük yumuşak pencere, sağda dar kenar ışığı
alan_isigi("pencere", (-5.5, -6.5, 8.5), (X - 0.3, 0.5, 1.2), 5.0, 900, "#fff7ea", 4.0)
alan_isigi("kenar", (9.0, -1.5, 5.0), (X, 0, 1.6), 1.6, 330, "#e6f3ff", 4.5)
alan_isigi("duvar_isigi", (X + 0.4, -0.6, 9.5), (X + 0.2, 2.0, 1.2), 9.0, 420, "#ffffff", 1.2)

# Uzun odak: kenardaki cisimler yana doğru genişlemez
if a.kadraj == "genis":
    kamera((0.0, -27.0, 4.9), (0.0, 0.0, 1.72), 112, (0, 0.0), diyafram=5.6, netlik=26.8)
else:
    kamera((-2.15, -27.0, 4.9), (0.0, 0.0, 1.62), 226, diyafram=5.6, netlik=26.8)
ciz()
