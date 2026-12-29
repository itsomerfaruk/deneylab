"""Ders kartlarının görselleri. Kullanım: python ders.py cikti.png --kadraj fizik|kimya|biyoloji"""
import random

from ortak import *
from mathutils import Matrix, Vector

a = ayarlar(960, 600, 160)
s = yeni_sahne(a, guc=0.55)
RENK = {
    "fizik": ("#3a93d4", "#cfeaff"),
    "kimya": ("#8f74e0", "#e4dbff"),
    "biyoloji": ("#62b88c", "#d3f3e1"),
}[a.kadraj]
kutu("duvar", (60, 0.1, 30), (0, 2.4, 10), kareli_duvar("duvar", *RENK, aralik=1.0, kalinlik=0.016, guc=0.7))
kutu("tezgah", (60, 12, 0.5), (0, -3.6, -0.25), duz("tezgah", "#f6f4ee", 0.3, kaplama=0.25), pah=0.05)
celik = duz("celik", "#ccd1da", 0.07, 1.0)


def fizik():
    """Newton sarkacı: soldaki bilye kaldırılmış, bırakılmak üzere. İpler V biçiminde ve gergin."""
    koyu = duz("taban", "#2b2f3a", 0.35, kaplama=0.6)
    kutu("taban", (4.3, 2.1, 0.22), (0, 0, 0.12), koyu, pah=0.06, pah_parca=5)
    ust, r, dy = 3.3, 0.34, 0.82
    for y in (-dy, dy):
        for x in (-1.85, 1.85):
            cubuk("dik", 0.055, (x, y, 0.2), (x, y, ust), celik, 40)
            kure("kose", 0.055, (x, y, ust), celik, 32)
        cubuk("ust", 0.055, (-1.85, y, ust), (1.85, y, ust), celik, 40)
    boy = ust - 0.95
    ip = duz("ip", "#eef1f5", 0.4)
    for i in range(5):
        x0 = (i - 2) * 2 * r
        aci = math.radians(-30 if i == 0 else 0)
        m = Vector((x0 + boy * math.sin(aci), 0, ust - boy * math.cos(aci)))
        kure("bilye", r, m, celik, 128)
        yon = (Vector((x0, 0, ust)) - m).normalized()
        bag = m + yon * (r + 0.05)
        cubuk("dugme", 0.045, m + yon * (r - 0.03), bag, celik, 24)
        for y in (-dy, dy):
            cubuk("ip", 0.009, bag, (x0, y, ust), ip, 12)
    kamera((1.9, -11.5, 3.0), (-0.3, 0.0, 1.68), 68, diyafram=4)


def dolu_cam(ad, dis, ic, seviye_z, sivi_renk, konum):
    """dis: dış profil (alttan ağza), ic: iç profil (ağızdan alta). Sıvı seviyesi iç profile eklenir."""
    cam = saydam(ad + "cam", "#f8fffe", 1.5, "#f3fbfa")
    ara = saydam(ad + "ara", sivi_renk, 1.5 / 1.34, sivi_renk)
    yuzey = saydam(ad + "yuzey", "#ffffff", 1.34, sivi_renk)
    yeni, bas = [], None
    for p1, p2 in zip(ic, ic[1:]):
        yeni.append(p1)
        if p1[1] > seviye_z >= p2[1] and bas is None:
            t = (p1[1] - seviye_z) / (p1[1] - p2[1])
            rs = p1[0] + (p2[0] - p1[0]) * t
            bas = len(dis) + len(yeni)
            yeni.append((rs, seviye_z))
    yeni.append(ic[-1])
    D = 256
    o = donel(ad, dis + yeni, konum, cam, D)
    o.data.materials.append(ara)
    for i, f in enumerate(o.data.polygons):
        if i // D >= bas:
            f.material_index = 1
    y = donel(ad + "sivi", [(0, seviye_z - 0.02), (rs - 0.12, seviye_z - 0.02), (rs - 0.05, seviye_z - 0.013), (rs, seviye_z)], konum, yuzey, D)
    if y.data.polygons[0].normal.z < 0:
        y.data.flip_normals()


def egri(noktalar, n=14):
    """Köşeleri yumuşatan Catmull-Rom eğrisi."""
    p = [noktalar[0]] + noktalar + [noktalar[-1]]
    c = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            c.append(
                tuple(
                    0.5 * (2 * p[i][e] + (p[i + 1][e] - p[i - 1][e]) * t + (2 * p[i - 1][e] - 5 * p[i][e] + 4 * p[i + 1][e] - p[i + 2][e]) * t * t + (3 * p[i][e] - p[i - 1][e] - 3 * p[i + 1][e] + p[i + 2][e]) * t**3)
                    for e in (0, 1)
                )
            )
    return c + [noktalar[-1]]


def kimya():
    """Erlen ve beher, içlerinde renkli çözeltiler."""
    k = 0.05
    dis = [(0, 0.01), (0.9, 0.01)] + egri([(1.08, 0.02), (1.24, 0.1), (1.27, 0.26), (1.16, 0.55), (0.42, 2.0), (0.34, 2.3), (0.34, 2.75), (0.35, 2.86), (0.45, 2.93)])
    ic = egri([(0.44, 2.98), (0.34, 2.94), (0.34 - k, 2.84), (0.34 - k, 2.32), (0.42 - k, 2.02), (1.16 - k, 0.56), (1.27 - k, 0.27), (1.2 - k, 0.14), (1.05, 0.08)]) + [(0.8, 0.075), (0, 0.075)]
    dolu_cam("erlen", dis, ic, 1.18, "#8a4be8", (-0.95, 0.1, 0))
    dis = [(0, 0.01), (0.55, 0.01)] + egri([(0.68, 0.015), (0.79, 0.07), (0.82, 0.2), (0.82, 1.0), (0.82, 1.78), (0.84, 1.88), (0.9, 1.93)])
    ic = egri([(0.9, 1.97), (0.82, 1.95), (0.775, 1.85), (0.77, 1.0), (0.77, 0.22), (0.74, 0.12), (0.66, 0.08)]) + [(0.5, 0.075), (0, 0.075)]
    dolu_cam("beher", dis, ic, 1.05, "#27b9d6", (1.32, -0.35, 0))
    kamera((0.3, -11.5, 2.5), (0.15, 0.0, 1.5), 72, diyafram=4)


def yaprak_malzemesi():
    m, t, b = malzeme("yaprak")
    n = t.nodes
    uv = n.new("ShaderNodeUVMap")
    ayr = n.new("ShaderNodeSeparateXYZ")
    t.links.new(uv.outputs[0], ayr.inputs[0])

    def mat(islem, x, y=None):
        d = n.new("ShaderNodeMath")
        d.operation = islem
        for i, v in enumerate((x, y)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                d.inputs[i].default_value = v
            else:
                t.links.new(v, d.inputs[i])
        return d.outputs[0]

    # u: boy (0-1), v: orta damardan uzaklık (-1..1)
    u, v = ayr.outputs["X"], mat("ABSOLUTE", ayr.outputs["Y"])
    orta = mat("SUBTRACT", 1.0, mat("DIVIDE", v, 0.045))
    yan = mat("PINGPONG", mat("SUBTRACT", mat("MULTIPLY", u, 9.0), mat("MULTIPLY", mat("POWER", v, 0.85), 2.1)), 0.5)
    yan = mat("SUBTRACT", 1.0, mat("DIVIDE", yan, 0.05))
    damar = mat("MAXIMUM", mat("MAXIMUM", orta, mat("MULTIPLY", yan, 0.75)), 0.0)
    gur = n.new("ShaderNodeTexNoise")
    gur.inputs["Scale"].default_value = 7
    ramp = n.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].color, e[0].position = srgb("#1f6b2c"), 0.3
    e[1].color, e[1].position = srgb("#4f9e3a"), 0.75
    t.links.new(gur.outputs[0], ramp.inputs[0])
    kar = n.new("ShaderNodeMix")
    kar.data_type = "RGBA"
    rg = [g for g in kar.inputs if g.type == "RGBA"]
    t.links.new(mat("MULTIPLY", damar, 0.9), kar.inputs[0])
    t.links.new(ramp.outputs[0], rg[0])
    rg[1].default_value = srgb("#b9d98a")
    renk = next(c for c in kar.outputs if c.type == "RGBA")
    t.links.new(renk, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.36
    b.inputs["Coat Weight"].default_value = 0.15
    tum = n.new("ShaderNodeBump")
    tum.inputs["Strength"].default_value = 0.55
    tum.inputs["Distance"].default_value = 0.025
    tum.invert = True
    t.links.new(damar, tum.inputs["Height"])
    t.links.new(tum.outputs[0], b.inputs["Normal"])
    # Işığı geçiren ince doku
    ger = n.new("ShaderNodeBsdfTranslucent")
    ger.inputs[0].default_value = srgb("#8fd24a")
    ekm = n.new("ShaderNodeMixShader")
    ekm.inputs[0].default_value = 0.28
    cikis = next(x for x in n if x.type == "OUTPUT_MATERIAL")
    t.links.new(b.outputs[0], ekm.inputs[1])
    t.links.new(ger.outputs[0], ekm.inputs[2])
    t.links.new(ekm.outputs[0], cikis.inputs[0])
    return m


def yaprak(kok, yon, boy, en, mlz, sark=0.5, don=0.0):
    """Orta damar çevresinde hafif katlanmış, ucu sarkan yaprak ve sapı."""
    kok = Vector(kok)
    yatay = Vector((yon[0], yon[1], 0)).normalized()
    yanal = Matrix.Rotation(don, 3, yatay) @ Vector((-yatay.y, yatay.x, 0))
    bm = bmesh.new()
    uvk = bm.loops.layers.uv.new("uv")
    N, M = 60, 24
    egim0 = math.atan2(yon[2], math.hypot(yon[0], yon[1]))
    p, izg, koor = kok.copy(), [], {}
    for i in range(N + 1):
        u = i / N
        eg = egim0 - sark * u * 1.6
        tep = Matrix.Rotation(don, 3, yatay) @ Vector((0, 0, 1))
        dik = (tep * math.cos(eg) - yatay * math.sin(eg)).normalized()
        g = en * (math.sin(math.pi * u**0.72) ** 0.85) * (1 - 0.25 * u) if 0 < u < 1 else 0.0
        satir = []
        for j in range(M + 1):
            v = 2 * j / M - 1
            dalga = 0.013 * boy * math.sin(u * 21 + (2 if v > 0 else 0)) * abs(v) ** 3
            q = p + yanal * (v * g) + dik * (abs(v) ** 1.3 * g * 0.32 + dalga)
            vv = bm.verts.new(q)
            koor[vv] = (u, v)
            satir.append(vv)
        izg.append(satir)
        p = p + (yatay * math.cos(eg) + Vector((0, 0, 1)) * math.sin(eg)) * (boy / N)
    for i in range(N):
        for j in range(M):
            f = bm.faces.new((izg[i][j], izg[i + 1][j], izg[i + 1][j + 1], izg[i][j + 1]))
            f.smooth = True
            for l in f.loops:
                l[uvk].uv = koor[l.vert]
    o = ekle("yaprak", bm, mlz)
    return o


def biyoloji():
    """Saksıda genç bir bitki: damarlı yapraklar, toprak ve pişmiş toprak saksı."""
    kil, t, b = malzeme("kil")
    g = t.nodes.new("ShaderNodeTexNoise")
    g.inputs["Scale"].default_value = 9
    g.inputs["Detail"].default_value = 8
    r = t.nodes.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].color, e[0].position = srgb("#b4552f"), 0.3
    e[1].color, e[1].position = srgb("#d67b4d"), 0.75
    t.links.new(g.outputs[0], r.inputs[0])
    t.links.new(r.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.85
    saksi = [(0, 0.01), (0.66, 0.01), (0.7, 0.04), (0.88, 0.92), (0.9, 0.95), (0.98, 0.96), (1.0, 0.99), (1.03, 1.27), (1.01, 1.31), (0.93, 1.31), (0.91, 1.28), (0.88, 1.0), (0.86, 0.9), (0, 0.9)]
    donel("saksi", saksi, (0, 0, 0), kil, 160)
    top, t, b = malzeme("toprak")
    b.inputs["Base Color"].default_value = srgb("#2e2018")
    b.inputs["Roughness"].default_value = 1.0
    rnd = random.Random(4)
    donel("toprak", [(0, 1.2), (0.5, 1.19), (0.9, 1.14)], (0, 0, 0), top, 80)
    for _ in range(900):
        rr, th = 0.88 * math.sqrt(rnd.random()), rnd.random() * 6.283
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rnd.uniform(0.012, 0.05))
        for v in bm.verts:
            v.co *= rnd.uniform(0.7, 1.25)
        o = ekle("t", bm, top, yumusak=False)
        o.location = (rr * math.cos(th), rr * math.sin(th), 1.2 - 0.06 * rr)
    yp = yaprak_malzemesi()
    sap = duz("sap", "#5d8f3c", 0.5)
    onceki = Vector((0, 0, 1.12))
    govde = [onceki + Vector((0.09 * math.sin(z * 1.7), 0.03 * z, z)) for z in [i * 0.08 for i in range(0, 23)]]
    for i, (p1, p2) in enumerate(zip(govde, govde[1:])):
        cubuk("govde", 0.052 - 0.0012 * i, p1, p2, sap, 20)
        kure("ek", 0.052 - 0.0012 * i, p2, sap, 20)
    for i, aci, egim, boy, en, sark, don in (
        (7, -12, 0.35, 1.5, 0.5, 0.45, -0.35),
        (9, 196, 0.45, 1.55, 0.52, 0.5, 0.4),
        (12, -62, 0.5, 1.15, 0.42, 0.6, 0.0),
        (14, 128, 0.7, 1.2, 0.42, 0.5, 0.1),
        (17, 22, 0.8, 1.2, 0.42, 0.55, -0.4),
        (19, 222, 0.9, 1.05, 0.36, 0.55, 0.45),
        (22, -40, 1.25, 0.72, 0.22, 0.4, 0.2),
        (22, 140, 1.25, 0.6, 0.18, 0.35, 0.2),
    ):
        th = math.radians(aci)
        yon = Vector((math.cos(th), math.sin(th), egim)).normalized()
        k = govde[i]
        uc = k + yon * 0.24
        cubuk("yaprak_sapi", 0.022, k, uc, sap, 12)
        yaprak(uc, yon, boy, en, yp, sark, don)
    kamera((0.0, -11.5, 3.3), (0.0, 0.0, 1.72), 68, diyafram=4)


{"fizik": fizik, "kimya": kimya, "biyoloji": biyoloji}[a.kadraj]()
pencere = alan_isigi("pencere", (-5.5, -6.5, 8.0), (0, 0.5, 1.0), 4.5, 700, "#fff8ec", 3.6)
if a.kadraj == "kimya":  # camda sert beyaz leke yerine yumuşak, dar bir parlama
    pencere.visible_glossy = False
    alan_isigi("parlama", (-6.0, -6.0, 3.6), (0, 0, 1.4), 1.1, 26, "#ffffff", 3.0)
alan_isigi("kenar", (7.0, -1.5, 5.0), (0, 0, 1.5), 1.6, 260, "#e6f3ff", 4.0)
alan_isigi("duvar_isigi", (0.4, -0.4, 9.5), (0.2, 2.4, 1.2), 3.0, 170, "#ffffff", 1.2)
ciz()
