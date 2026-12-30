"""B13: sağ kolun kemikleri, pazı kası, üç başlı kol kası ve derisi.

Kaynak: BodyParts3D, (c) The Database Center for Life Science, CC Attribution-Share Alike 2.1 Japan.
STL dosyaları github.com/Kevin-Mattheus-Moerman/BodyParts3D deposundan indirildi (FMA numarası = dosya adı).
Türetilen b13-kol.glb aynı lisansla dağıtılır. Değişiklikler: kol dik konuma döndürüldü, üçgenler azaltıldı, eller birleştirildi, renk ve gölge eklendi.
Birim santimetredir; başlangıç noktası dirsek eklemidir. +x öne, +y yukarı, +z dışarı (kameraya) bakar.
Kasların eksen eğrileri b13-kas.json dosyasına yazılır; kasılma bu eğrilerle tarayıcıda hesaplanır.
Çalıştırma: KAYNAK=/indirilen/stl/klasoru GLTFPACK=/yol/gltfpack python3 araclar/modeller/b13.py
"""
import json
import math

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

from ortak import KOK, azalt, birlestir, bmesh_ile, degistirici, duzgun, kaydet, kaynat, ortam_golgesi, sifirla, yukle

HEDEF = KOK / "src/moduller/b13/sahne"
DIRSEK = Vector((6.6, -21.0, 105.0))
OMUZ = Vector((7.35, -16.5, 132.4))
# mm → cm; öne = -y, içeri = x, yukarı = z (Blender'ın düzeninde: x öne, y içeri, z yukarı)
CEVIR = Matrix(((0, -0.1, 0, 0), (0.1, 0, 0, 0), (0, 0, 0.1, 0), (0, 0, 0, 1)))
DIK = (OMUZ - DIRSEK).rotation_difference(Vector((0, 0, 1))).to_matrix().to_4x4() @ Matrix.Translation(-DIRSEK)


def al(*no):
    l = []
    for f in no:
        o = yukle(f"FMA{f}.stl")[0]
        o.data.transform(DIK @ CEVIR)
        l.append(o)
    return l


sifirla()
EL = [24435, 24437, 24439, 24441, 24443, 23725, 24446, 24448, 24464, 24466, 24468, 24470, 24472, *range(24450, 24464)]


def kemik(ad, no, ucgen):
    o = birlestir(al(*no), ad)
    kaynat(o, 1e-3)
    azalt(o, ucgen)
    return o


pazu = kemik("pazu-kemigi", [23130], 5200)
onkol = kemik("onkol-kemikleri", [23464, 23467], 5200)
el = kemik("el-kemikleri", EL, 9000)
omuz = kemik("omuz-kemikleri", [13395, 13322], 6000)

KASLAR = {"pazi-kisa": 37684, "pazi-uzun": 37686, "uc-basli-ic": 37695, "uc-basli-dis": 37697, "uc-basli-uzun": 37699}
kaslar, egri = [], {}
for ad, no in KASLAR.items():
    o = al(no)[0]
    o.name = o.data.name = ad
    kaynat(o, 1e-3)
    v = np.array([p.co for p in o.data.vertices])
    z0, z1 = v[:, 2].min(), v[:, 2].max()
    N = 24
    # Eksen: yatay kesitlerin ortası ve alanı
    nokta, alan = [], []
    for i in range(N):
        z = z1 + (z0 - z1) * i / (N - 1)
        k = v[abs(v[:, 2] - z) < max(0.35, (z1 - z0) / N * 0.7)]
        nokta.append([*((k.min(0) + k.max(0)) / 2)[:2], z])
        a = k[:, :2] - k[:, :2].mean(0)
        alan.append(float(np.sqrt(np.linalg.eigvalsh(np.cov(a.T) + 1e-6 * np.eye(2))).prod()))
    nokta = np.array(nokta)
    for _ in range(2):
        nokta[1:-1, :2] = (nokta[:-2, :2] + 2 * nokta[1:-1, :2] + nokta[2:, :2]) / 4
    alan = np.array(alan) / max(alan)
    egri[ad] = {"eksen": [[round(float(p[0]), 3), round(float(p[2]), 3), round(float(-p[1]), 3)] for p in nokta], "alan": [round(float(a), 3) for a in alan]}
    azalt(o, 5200)
    kaslar.append(o)

# Deri: bütün gövdenin derisinden sağ kol kesilir
deri = al(7163)[0]


def kirp(bm):
    sil = []
    for p in bm.verts:
        x, y, z = p.co
        ic = 4.6 if z < 19 else 4.6 + (z - 19) * 0.55
        if not (-40 < z < 33 and y < ic and math.hypot(x if z > 0 else x - 0.19 * -z, y if z > 0 else y) < 10.5 + max(0, -z - 20) * 0.6):
            sil.append(p)
    bmesh.ops.delete(bm, geom=sil, context="VERTS")


bmesh_ile(deri, kirp)
bpy.context.view_layer.objects.active = deri
bpy.ops.object.select_all(action="DESELECT")
deri.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.separate(type="LOOSE")
bpy.ops.object.mode_set(mode="OBJECT")
parca = sorted([o for o in bpy.context.selected_objects if o.type == "MESH"], key=lambda o: -len(o.data.vertices))
print("deri parçaları", [len(o.data.vertices) for o in parca[:6]])
deri = parca[0]
for o in parca[1:]:
    bpy.data.objects.remove(o)
azalt(deri, 60000)
degistirici(deri, "SMOOTH", factor=0.5, iterations=6)
azalt(deri, 16000)
deri.name = deri.data.name = "deri"

hepsi = [pazu, onkol, el, omuz, *kaslar]
for o in [*hepsi, deri]:
    duzgun(o)
deri.hide_render = True
ortam_golgesi(hepsi, 3.0, ornek=48, guc=0.8)
# Kiriş payı yeşil kanala yazılır: kesiti küçük olan uçlar
for o in kaslar:
    e = egri[o.name]
    z = np.array([p[1] for p in e["eksen"]])[::-1]
    a = np.array(e["alan"])[::-1]
    c = o.data.color_attributes["Color"]
    for i, p in enumerate(o.data.vertices):
        t = float(np.interp(p.co.z, z, a))
        k = min(1, max((0.30 - t) / 0.16, (5.4 - p.co.z) / 3.4 if o.name.startswith("uc") else 0, 0))
        c.data[i].color = (max(c.data[i].color[0], 0.8 * k), k, 0, 1)
for o in [pazu, onkol, el, omuz]:
    c = o.data.color_attributes["Color"]
    for d in c.data:
        d.color = (d.color[0], d.color[0], d.color[0], 1)
deri.hide_render = False
kaydet([*hepsi, deri], HEDEF / "b13-kol.glb")
(HEDEF / "b13-kas.json").write_text(json.dumps(egri, separators=(",", ":")))
bpy.ops.wm.save_as_mainfile(filepath="/tmp/b13.blend")
