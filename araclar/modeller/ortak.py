"""3B modelleri küçülten betiklerin ortak parçaları. Blender modülüyle çalışır: pip install bpy==5.3.1 numpy

Kaynak dosyalar depoya konmaz; adresleri docs/KAYNAKLAR.md içindedir. İndirilen klasör KAYNAK değişkeniyle verilir.
Son küçültme gltfpack iledir (npm install gltfpack): paketle() onu çağırır.
"""
import math
import os
import re
import subprocess
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

KAYNAK = Path(os.environ.get("KAYNAK", "kaynak"))
KOK = Path(__file__).resolve().parents[2]


def sifirla():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def yukle(dosya: str, duzen: str = "") -> list:
    """GLB, STL veya OBJ dosyasındaki, adı düzene uyan ağlar. Yeri nesneden ağa işlenir."""
    once = set(bpy.data.objects)
    yol = str(KAYNAK / dosya)
    if yol.endswith(".stl"):
        bpy.ops.wm.stl_import(filepath=yol)
    elif yol.endswith(".obj"):
        bpy.ops.wm.obj_import(filepath=yol)
    else:
        bpy.ops.import_scene.gltf(filepath=yol)
    yeni = [o for o in bpy.data.objects if o not in once]
    tut = [o for o in yeni if o.type == "MESH" and re.search(duzen, o.name)]
    bpy.context.view_layer.update()
    for o in tut:
        m = o.matrix_world.copy()
        o.parent = None
        o.data = o.data.copy()
        o.data.transform(m)
        o.matrix_world = Matrix.Identity(4)
        o.data.materials.clear()
    for o in yeni:
        if o not in tut:
            bpy.data.objects.remove(o)
    return tut


def bmesh_ile(o, is_):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    is_(bm)
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def kaynat(o, d=1e-6):
    bmesh_ile(o, lambda bm: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=d))


def birlestir(l: list, ad: str):
    bpy.ops.object.select_all(action="DESELECT")
    for o in l:
        o.select_set(True)
    bpy.context.view_layer.objects.active = l[0]
    if len(l) > 1:
        bpy.ops.object.join()
    l[0].name = l[0].data.name = ad
    kaynat(l[0])
    return l[0]


def degistirici(o, tur: str, **ayar):
    m = o.modifiers.new("m", tur)
    for k, v in ayar.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)


def azalt(o, ucgen: int):
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if n > ucgen:
        degistirici(o, "DECIMATE", ratio=ucgen / n, use_collapse_triangulate=True)


def duzgun(o, duz_malzeme: int | None = None):
    for p in o.data.polygons:
        p.use_smooth = p.material_index != duz_malzeme


def boru(ad: str, noktalar, r0: float, r1: float, cevre=8, cozunurluk=6):
    """Noktalardan geçen, ucuna doğru incelen boru. Noktalar glTF düzenindedir (y yukarı)."""
    e = bpy.data.curves.new(ad, "CURVE")
    e.dimensions = "3D"
    e.bevel_depth = 1
    e.bevel_resolution = max(0, cevre // 4 - 1)
    e.resolution_u = cozunurluk
    s = e.splines.new("BEZIER")
    s.bezier_points.add(len(noktalar) - 1)
    for i, (b, p) in enumerate(zip(s.bezier_points, noktalar)):
        b.co = zup(p)
        b.handle_left_type = b.handle_right_type = "AUTO"
        b.radius = r0 + (r1 - r0) * i / (len(noktalar) - 1)
    o = bpy.data.objects.new(ad, e)
    bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH")
    return bpy.context.view_layer.objects.active


def zup(p):
    return Vector((p[0], -p[2], p[1]))


def ortam_golgesi(nesneler: list, uzaklik: float, ornek=48, guc=1.0):
    """Çukurlarda koyulaşan yumuşak gölge; köşe rengi olarak yazılır. Bütün görünen nesneler birbirini gölgeler."""
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples = ornek
    if not s.world:
        s.world = bpy.data.worlds.new("w")
    s.world.light_settings.distance = uzaklik
    s.render.bake.target = "VERTEX_COLORS"
    for o in nesneler:
        if not o.data.materials:
            o.data.materials.append(bpy.data.materials.new("m"))
        a = o.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
        o.data.color_attributes.active_color = a
        o.data.color_attributes.render_color_index = o.data.color_attributes.active_color_index
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type="AO")
        d = np.empty(len(a.data) * 4, np.float32)
        a.data.foreach_get("color", d)
        d = d.reshape(-1, 4)
        d[:, :3] = 1 - (1 - np.clip(d[:, :3], 0, 1)) * guc
        d[:, 3] = 1
        a.data.foreach_set("color", d.ravel())


def kaydet(nesneler: list, hedef: Path, renkli=True, ek=()):
    """Seçilen ağları GLB olarak yazar ve gltfpack ile küçültür. Parça adları korunur."""
    ara = Path("/tmp") / (hedef.stem + "-ham.glb")
    bpy.ops.object.select_all(action="DESELECT")
    for o in nesneler:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(ara), export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
                              export_materials="EXPORT", export_texcoords=False, export_normals=True,
                              export_vertex_color="ACTIVE" if renkli else "NONE", export_animations=False)
    hedef.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([os.environ.get("GLTFPACK", "gltfpack"), "-i", str(ara), "-o", str(hedef), "-kn", "-km", "-cc", "-vp", "14", "-vn", "8", "-vc", "8", *ek], check=True)
    ucgen = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in nesneler)
    print(f"{hedef.name}: {ucgen} üçgen, {hedef.stat().st_size // 1024} KB")
