"""Alyuvar resimleri: ortası çukur disk, on iki duruş ve iki ton. Hazır model kullanılmaz; biçim Evans ve Fung'un (1972) bağıntısındandır.
Çalıştırma: python3 araclar/modeller/alyuvar.py  → src/gorseller/alyuvar.webp (12 sütun, 2 satır: parlak, koyu)
"""
import math

import bpy
from mathutils import Euler
from PIL import Image

from ortak import KOK, sifirla

BOY, SUTUN = 144, 12
sifirla()
s = bpy.context.scene
R = 3.91


def yarim(r):
    k = 1 - (r / R) ** 2
    return 0.5 * math.sqrt(max(0, k)) * (0.81 + 7.83 * (r / R) ** 2 - 4.39 * (r / R) ** 4)


prof = [(R * math.sin(i / 40 * math.pi / 2),) for i in range(41)]
ust = [(r, yarim(r)) for (r,) in prof]
hat = ust + [(r, -z) for r, z in reversed(ust[:-1])]
v, f, N = [], [], 72
for r, z in hat:
    for k in range(N):
        a = k / N * 2 * math.pi
        v.append((r * math.cos(a), r * math.sin(a), z))
for i in range(len(hat) - 1):
    for k in range(N):
        f.append((i * N + k, i * N + (k + 1) % N, (i + 1) * N + (k + 1) % N, (i + 1) * N + k))
m = bpy.data.meshes.new("a")
m.from_pydata(v, [], f)
m.validate()
o = bpy.data.objects.new("a", m)
bpy.context.collection.objects.link(o)
for p in m.polygons:
    p.use_smooth = True
mal = bpy.data.materials.new("m")
mal.use_nodes = True
p = mal.node_tree.nodes["Principled BSDF"]
p.inputs["Roughness"].default_value = 0.34
p.inputs["Subsurface Weight"].default_value = 0.45
p.inputs["Subsurface Radius"].default_value = (1.2, 0.25, 0.15)
p.inputs["Subsurface Scale"].default_value = 0.8
m.materials.append(mal)
cam = bpy.data.cameras.new("c")
cam.type = "ORTHO"
cam.ortho_scale = R * 2.12
c = bpy.data.objects.new("c", cam)
c.location = (0, 0, 30)
bpy.context.collection.objects.link(c)
s.camera = c
w = bpy.data.worlds.new("w")
s.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (1, 0.93, 0.9, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.55
for yon, guc in (((-0.7, -0.5, 0), 3.2), ((0.9, 0.7, 0), 0.9)):
    l = bpy.data.lights.new("l", "SUN")
    l.energy = guc
    l.angle = 0.4
    lo = bpy.data.objects.new("l", l)
    lo.rotation_euler = yon
    bpy.context.collection.objects.link(lo)
s.render.engine = "CYCLES"
s.cycles.samples = 96
s.cycles.use_denoising = False
s.render.film_transparent = True
s.render.resolution_x = s.render.resolution_y = BOY
s.view_settings.view_transform = "Standard"
kagit = Image.new("RGBA", (BOY * SUTUN, BOY * 2))
for satir, renk in enumerate(((0.62, 0.012, 0.012, 1), (0.21, 0.004, 0.012, 1))):
    p.inputs["Base Color"].default_value = renk
    for i in range(SUTUN):
        o.rotation_euler = Euler((math.radians(8 + i * 7.2), math.radians((i * 47) % 30 - 15), math.radians(i * 40)))
        s.render.filepath = "/tmp/a.png"
        bpy.ops.render.render(write_still=True)
        kagit.paste(Image.open("/tmp/a.png").convert("RGBA"), (i * BOY, satir * BOY))
hedef = KOK / "src/gorseller/alyuvar.webp"
kagit.save(hedef, quality=86, method=6)
print(hedef.stat().st_size // 1024, "KB")
