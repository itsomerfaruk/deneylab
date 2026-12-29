"""DeneyLab görselleri için ortak Blender (Cycles) yardımcıları.

Kurulum : pip install bpy pillow
Çalıştırma: python yuzer_mi.py cikti.png --genislik 2400 --yukseklik 1260 --ornek 256
"""
import argparse
import math

import bpy
import bmesh


def ayarlar(genislik, yukseklik, ornek):
    p = argparse.ArgumentParser()
    p.add_argument("cikti")
    p.add_argument("--genislik", type=int, default=genislik)
    p.add_argument("--yukseklik", type=int, default=yukseklik)
    p.add_argument("--ornek", type=int, default=ornek)
    p.add_argument("--kadraj", default="genis")
    return p.parse_args()


def srgb(h):
    """#rrggbb rengini Blender'ın doğrusal renk uzayına çevirir."""
    h = h.lstrip("#")
    k = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in k) + (1.0,)


def yeni_sahne(a, dunya="#dfe9ff", guc=0.45):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = a.ornek
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.015
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 32
    s.cycles.transmission_bounces = 32
    s.cycles.transparent_max_bounces = 16
    s.cycles.caustics_refractive = False
    s.cycles.caustics_reflective = False
    s.cycles.sample_clamp_indirect = 6
    s.render.resolution_x = a.genislik
    s.render.resolution_y = a.yukseklik
    s.render.resolution_percentage = 100
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = a.cikti
    s.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("dunya")
    s.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = srgb(dunya)
    bg.inputs[1].default_value = guc
    return s


def malzeme(ad):
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    t = m.node_tree
    return m, t, next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")


def duz(ad, renk, puruz=0.5, metal=0.0, kaplama=0.0):
    m, _, b = malzeme(ad)
    b.inputs["Base Color"].default_value = srgb(renk)
    b.inputs["Roughness"].default_value = puruz
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = kaplama
    return m


def saydam(ad, renk, kirilma, golge="#ffffff", puruz=0.0):
    """Cam veya sıvı. Gölge ışınlarında saydam davranır; böylece içi kararmaz."""
    m, t, b = malzeme(ad)
    b.inputs["Base Color"].default_value = srgb(renk)
    b.inputs["Roughness"].default_value = puruz
    b.inputs["IOR"].default_value = kirilma
    b.inputs["Transmission Weight"].default_value = 1.0
    cikis = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL")
    yol = t.nodes.new("ShaderNodeLightPath")
    sd = t.nodes.new("ShaderNodeBsdfTransparent")
    sd.inputs[0].default_value = srgb(golge)
    kar = t.nodes.new("ShaderNodeMixShader")
    t.links.new(yol.outputs["Is Shadow Ray"], kar.inputs[0])
    t.links.new(b.outputs[0], kar.inputs[1])
    t.links.new(sd.outputs[0], kar.inputs[2])
    t.links.new(kar.outputs[0], cikis.inputs[0])
    return m


def ekle(ad, bm, mlz, yumusak=False, pah=0.0, pah_parca=3):
    me = bpy.data.meshes.new(ad)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(ad, me)
    bpy.context.collection.objects.link(o)
    if mlz:
        me.materials.append(mlz)
    if yumusak:
        for f in me.polygons:
            f.use_smooth = True
    if pah:
        b = o.modifiers.new("pah", "BEVEL")
        b.width = pah
        b.segments = pah_parca
        b.limit_method = "ANGLE"
    return o


def kutu(ad, boyut, konum, mlz, pah=0.0, pah_parca=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= boyut[0]
        v.co.y *= boyut[1]
        v.co.z *= boyut[2]
    o = ekle(ad, bm, mlz, pah=pah, pah_parca=pah_parca)
    o.location = konum
    return o


def kure(ad, r, konum, mlz, dilim=96):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=dilim, v_segments=dilim // 2, radius=r)
    o = ekle(ad, bm, mlz, yumusak=True)
    o.location = konum
    return o


def cubuk(ad, r, a, b, mlz, dilim=24):
    """a noktasından b noktasına silindir (ip, tel, çubuk)."""
    from mathutils import Vector

    a, b = Vector(a), Vector(b)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=dilim, radius1=r, radius2=r, depth=(b - a).length)
    o = ekle(ad, bm, mlz, yumusak=True)
    for f in o.data.polygons:  # uç kapakları düz kalır
        f.use_smooth = len(f.vertices) == 4
    o.location = (a + b) / 2
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (b - a).to_track_quat("Z", "Y")
    return o


def halka(ad, R, r, konum, mlz, donus=(0, 0, 0)):
    bm = bmesh.new()
    n, k = 64, 20
    v = [  # simit yüzeyi
        [
            bm.verts.new(
                (
                    (R + r * math.cos(2 * math.pi * j / k)) * math.cos(2 * math.pi * i / n),
                    (R + r * math.cos(2 * math.pi * j / k)) * math.sin(2 * math.pi * i / n),
                    r * math.sin(2 * math.pi * j / k),
                )
            )
            for j in range(k)
        ]
        for i in range(n)
    ]
    for i in range(n):
        for j in range(k):
            bm.faces.new((v[i][j], v[(i + 1) % n][j], v[(i + 1) % n][(j + 1) % k], v[i][(j + 1) % k]))
    o = ekle(ad, bm, mlz, yumusak=True)
    o.location = konum
    o.rotation_euler = donus
    return o


def donel(ad, profil, konum, mlz, dilim=128):
    """(r, z) profilini düşey eksen çevresinde döndürür (cam kap, sıvı)."""
    bm = bmesh.new()
    halkalar = []
    for r, z in profil:
        if r < 1e-6:
            halkalar.append([bm.verts.new((0, 0, z))])
        else:
            halkalar.append(
                [
                    bm.verts.new((r * math.cos(2 * math.pi * i / dilim), r * math.sin(2 * math.pi * i / dilim), z))
                    for i in range(dilim)
                ]
            )
    for h1, h2 in zip(halkalar, halkalar[1:]):
        for i in range(dilim):
            j = (i + 1) % dilim
            if len(h1) == 1 and len(h2) > 1:
                bm.faces.new((h1[0], h2[i], h2[j]))
            elif len(h2) == 1 and len(h1) > 1:
                bm.faces.new((h1[i], h2[0], h1[j]))
            elif len(h1) > 1:
                bm.faces.new((h1[i], h2[i], h2[j], h1[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bm.calc_volume(signed=True) < 0:  # ters yüzeyde kırılma tersine döner
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    o = ekle(ad, bm, mlz, yumusak=True)
    o.location = konum
    return o


def kareli_duvar(ad, zemin, cizgi, aralik=0.5, kalinlik=0.012, guc=1.0):
    """Milimetrik kâğıt gibi kareli duvar malzemesi (x ve z eksenlerinde)."""
    m, t, b = malzeme(ad)
    b.inputs["Roughness"].default_value = 0.75
    b.inputs["Specular IOR Level"].default_value = 0.15
    kor = t.nodes.new("ShaderNodeTexCoord")
    ayr = t.nodes.new("ShaderNodeSeparateXYZ")
    t.links.new(kor.outputs["Object"], ayr.inputs[0])

    def mat(islem, x, y):
        n = t.nodes.new("ShaderNodeMath")
        n.operation = islem
        for i, d in enumerate((x, y)):
            if d is None:
                continue
            if isinstance(d, (int, float)):
                n.inputs[i].default_value = d
            else:
                t.links.new(d, n.inputs[i])
        return n.outputs[0]

    cizgiler = []
    for eksen in ("X", "Z"):
        for adim, kal, siddet in ((aralik, kalinlik, 1.0), (aralik / 5, kalinlik * 0.55, 0.38)):
            k = mat("PINGPONG", mat("ADD", ayr.outputs[eksen], 500.0), adim / 2)
            cizgiler.append(mat("MULTIPLY", mat("LESS_THAN", k, kal / 2), siddet))
    top = cizgiler[0]
    for c in cizgiler[1:]:
        top = mat("MAXIMUM", top, c)
    top = mat("MULTIPLY", top, guc)
    kar = t.nodes.new("ShaderNodeMix")
    kar.data_type = "RGBA"
    renkler = [g for g in kar.inputs if g.type == "RGBA"]
    kar.inputs[0].default_value = 0
    t.links.new(top, kar.inputs[0])
    renkler[0].default_value = srgb(zemin)
    renkler[1].default_value = srgb(cizgi)
    cik = next(c for c in kar.outputs if c.type == "RGBA")
    t.links.new(cik, b.inputs["Base Color"])
    return m


def ahsap(ad, acik="#dcaa72", koyu="#a8662f"):
    """Çam görünümü. Lifler x ekseni boyunca uzanır: yan yüzlerde uzun damar, uçta halka görünür."""
    m, t, b = malzeme(ad)
    n = t.nodes
    kor = n.new("ShaderNodeTexCoord")
    esle = n.new("ShaderNodeMapping")
    esle.inputs["Location"].default_value = (0.0, 0.42, 0.95)
    esle.inputs["Rotation"].default_value = (0.0, 0.05, 0.07)
    esle.inputs["Scale"].default_value = (0.22, 1.0, 1.0)
    t.links.new(kor.outputs["Object"], esle.inputs[0])
    dal = n.new("ShaderNodeTexWave")
    dal.wave_type = "RINGS"
    dal.rings_direction = "X"
    dal.wave_profile = "SAW"
    dal.inputs["Scale"].default_value = 3.0
    dal.inputs["Distortion"].default_value = 1.6
    dal.inputs["Detail"].default_value = 2.0
    dal.inputs["Detail Scale"].default_value = 0.9
    t.links.new(esle.outputs[0], dal.inputs[0])
    ramp = n.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].color, e[0].position = srgb(acik), 0.1
    e[1].color, e[1].position = srgb(koyu), 0.9
    son = e.new(1.0)
    son.color = srgb("#cf9759")
    t.links.new(dal.outputs[1], ramp.inputs[0])
    esle2 = n.new("ShaderNodeMapping")
    esle2.inputs["Scale"].default_value = (0.05, 1.0, 1.0)
    t.links.new(kor.outputs["Object"], esle2.inputs[0])
    ince = n.new("ShaderNodeTexNoise")
    ince.inputs["Scale"].default_value = 70
    ince.inputs["Detail"].default_value = 5
    t.links.new(esle2.outputs[0], ince.inputs[0])
    r2 = n.new("ShaderNodeValToRGB")
    e = r2.color_ramp.elements
    e[0].color, e[0].position = (0.45, 0.36, 0.3, 1), 0.36
    e[1].color, e[1].position = (1, 1, 1, 1), 0.6
    t.links.new(ince.outputs[0], r2.inputs[0])
    kar = n.new("ShaderNodeMix")
    kar.data_type = "RGBA"
    kar.blend_type = "MULTIPLY"
    kar.inputs[0].default_value = 0.4
    rg = [g for g in kar.inputs if g.type == "RGBA"]
    t.links.new(ramp.outputs[0], rg[0])
    t.links.new(r2.outputs[0], rg[1])
    t.links.new(next(c for c in kar.outputs if c.type == "RGBA"), b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.55
    tum = n.new("ShaderNodeBump")
    tum.inputs["Strength"].default_value = 0.18
    tum.inputs["Distance"].default_value = 0.008
    t.links.new(ince.outputs[0], tum.inputs["Height"])
    t.links.new(tum.outputs[0], b.inputs["Normal"])
    return m


def alan_isigi(ad, konum, hedef, boyut, guc, renk="#ffffff", boyut_y=None):
    from mathutils import Vector

    l = bpy.data.lights.new(ad, "AREA")
    l.shape = "RECTANGLE"
    l.size = boyut
    l.size_y = boyut_y or boyut
    l.energy = guc
    l.color = srgb(renk)[:3]
    o = bpy.data.objects.new(ad, l)
    bpy.context.collection.objects.link(o)
    o.location = konum
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (Vector(hedef) - Vector(konum)).to_track_quat("-Z", "Y")
    return o


def kamera(konum, hedef, odak, kaydir=(0, 0), diyafram=None, netlik=None):
    from mathutils import Vector

    c = bpy.data.cameras.new("kamera")
    c.lens = odak
    c.shift_x, c.shift_y = kaydir
    if diyafram:
        c.dof.use_dof = True
        c.dof.aperture_fstop = diyafram
        c.dof.focus_distance = netlik or (Vector(hedef) - Vector(konum)).length
    o = bpy.data.objects.new("kamera", c)
    bpy.context.collection.objects.link(o)
    o.location = konum
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (Vector(hedef) - Vector(konum)).to_track_quat("-Z", "Y")
    bpy.context.scene.camera = o
    return o


def ciz():
    bpy.ops.render.render(write_still=True)
