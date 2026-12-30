"""B8: Görev 2'deki altı ilişkinin ve Görev 5'teki yedi fotokapan kaydının resimleri. Hayvanlar b8_hayvan.py'dendir; tüyleri tek tek çizilir.
Avlanma, ölen hayvan ve kan gösterilmez. Hazır model veya fotoğraf kullanılmaz.
Çalıştırma: python3 araclar/modeller/b8_kare.py [ad ...]  → src/moduller/b8/kareler/*.webp
"""
import math
import sys

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image

import b8_hayvan as H
from b8_bitki import MESE_YAPRAK, ag, buyut, dallar, malzeme, ot, yapraklar
from ortak import KOK, boru, sifirla, zup

HEDEF = KOK / "src/moduller/b8/kareler"
BITKI = KOK / "src/moduller/b8/sahne"
V = Vector
POST = {
    "geyik": [(0.02, 0.012, 0.008), (0.115, 0.052, 0.022), (0.27, 0.125, 0.052), (0.42, 0.25, 0.13), (0.78, 0.66, 0.47)],
    "kurt": [(0.012, 0.012, 0.012), (0.075, 0.064, 0.054), (0.22, 0.18, 0.14), (0.44, 0.37, 0.28), (0.78, 0.72, 0.62)],
    "tilki": [(0.012, 0.010, 0.010), (0.045, 0.025, 0.018), (0.42, 0.155, 0.040), (0.60, 0.33, 0.15), (0.84, 0.80, 0.74)],
    "domuz": [(0.012, 0.010, 0.009), (0.040, 0.031, 0.025), (0.105, 0.080, 0.060), (0.23, 0.185, 0.14), (0.80, 0.75, 0.62)],
    "tavsan": [(0.012, 0.010, 0.010), (0.12, 0.085, 0.055), (0.29, 0.205, 0.125), (0.48, 0.37, 0.25), (0.86, 0.83, 0.78)],
}


def rampa(tur, t):
    k = (0, 0.28, 0.52, 0.75, 1)
    c = np.array(POST[tur])
    return np.stack([np.interp(t, k, c[:, i]) for i in range(3)], -1)


def boyali(ad, puruz):
    """Rengi köşelere veya tüylere yazılmış malzeme"""
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    a = n.new("ShaderNodeAttribute")
    a.attribute_name = "renk"
    b = n["Principled BSDF"]
    b.inputs["Roughness"].default_value = puruz
    l.new(a.outputs["Color"], b.inputs["Base Color"])
    return m


def tuyle(o, tur, boy, adet=90000, kalin=0.0011, dik=0.30, tohum=1, akis=(-1, 0, -0.38), boylar=None, pay=0.16):
    """Her tüy yüzeye yatar: akış yönü (geriye ve aşağı) yüzeye izdüşürülür, biraz dikleştirilir. dik: yüzeyden kalkma"""
    boylar = boylar or KISA.get(tur)
    r = np.random.default_rng(tohum)
    m = o.data
    nv, nf = len(m.vertices), len(m.polygons)
    co, no = np.empty(nv * 3), np.empty(nv * 3)
    m.vertices.foreach_get("co", co)
    m.vertices.foreach_get("normal", no)
    co, no = co.reshape(-1, 3), no.reshape(-1, 3)
    m.calc_loop_triangles()
    uc = np.empty(len(m.loop_triangles) * 3, int)
    m.loop_triangles.foreach_get("vertices", uc)
    uc = uc.reshape(-1, 3)
    c = np.empty(nv * 4)
    m.color_attributes["Color"].data.foreach_get("color", c)
    ton = c.reshape(-1, 4)[:, 1]
    a = m.color_attributes.new("renk", "FLOAT_COLOR", "POINT")
    a.data.foreach_set("color", np.concatenate([rampa(tur, ton) * 0.8, np.ones((nv, 1))], 1).ravel())
    m.materials.clear()
    m.materials.append(boyali(tur, 0.6))
    for p in m.polygons:
        p.use_smooth = True
    p0, p1, p2 = co[uc[:, 0]], co[uc[:, 1]], co[uc[:, 2]]
    alan = np.linalg.norm(np.cross(p1 - p0, p2 - p0), axis=1)
    # Göz, burun, tırnak ve boynuz tüysüzdür
    ciplak = (ton[uc] < 0.05).any(1)
    if tur == "geyik" and "k" not in o:
        ciplak |= co[uc][:, :, 2].mean(1) > 1.72
    alan[ciplak] = 0
    s = r.choice(len(uc), adet, p=alan / alan.sum())
    u, v = r.random(adet), r.random(adet)
    ters = u + v > 1
    u[ters], v[ters] = 1 - u[ters], 1 - v[ters]
    w = np.stack([1 - u - v, u, v], 1)
    yer = (co[uc[s]] * w[..., None]).sum(1)
    n = (no[uc[s]] * w[..., None]).sum(1)
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    t = (ton[uc[s]] * w).sum(1)
    f = np.array(akis, float)
    y = f - (n @ f)[:, None] * n
    y /= np.maximum(np.linalg.norm(y, axis=1, keepdims=True), 0.25)
    # Tutam tutam küçük yön değişimleri
    g = sum(np.sin(yer @ (r.normal(size=3) * 90) + k)[:, None] * r.normal(size=3) for k in range(5)) * (0.006 if tur == "geyik" else 0.02)
    L = boy * r.uniform(0.7, 1.15, adet) * (np.array([boylar(V(q)) for q in yer]) if boylar else 1)
    y = y + n * dik + g + r.normal(0, 0.10, (adet, 3))
    y /= np.linalg.norm(y, axis=1, keepdims=True)
    P = np.stack([yer + (y * k - n * 0.32 * dik * k * k) * L[:, None] for k in (0, 0.35, 0.7, 1.0)], 1)
    h = bpy.data.hair_curves.new("tuy")
    h.add_curves([4] * adet)
    h.points.foreach_set("position", P.astype(np.float32).ravel())
    h.points.foreach_set("radius", np.tile(np.array([1.0, 0.9, 0.62, 0.12]) * kalin, adet).astype(np.float32))
    renk = h.attributes.new("renk", "FLOAT_COLOR", "POINT")
    q = rampa(tur, np.clip(t + r.normal(0, 0.03, adet), 0, 1)) * r.uniform(0.84, 1.13, adet)[:, None]
    # Dip koyu, uç açık
    q = np.stack([q * k for k in (0.80, 0.92, 1.03, 1.10)], 1).reshape(-1, 3)
    renk.data.foreach_set("color", np.concatenate([q, np.ones((len(q), 1))], 1).astype(np.float32).ravel())
    h.materials.append(boyali("tuy", 0.5))
    k = bpy.data.objects.new("tuy", h)
    bpy.context.collection.objects.link(k)
    k.parent = o
    return o


def kisa(bas, r, bacak, az=0.4):
    """Baş, kulak ve bacaklarda kısa tüy"""
    def f(c):
        u = math.dist((c.x, c.z), bas)
        a = min(1, max(0, (u - r) / (r * 0.8)))
        b = min(1, max(0, (c.z - bacak) / (bacak * 0.5)))
        return az + (1 - az) * min(a, b)
    return f


KISA = {"kurt": lambda c: 0.28 + 0.72 * min(min(1, max(0, (0.60 - c.x) / 0.14)), min(1, max(0, (c.z - 0.20) / 0.22))), "tavsan": kisa((0.17, 0.21), 0.085, 0.035, 0.45), "tilki": kisa((0.42, 0.50), 0.13, 0.17), "domuz": kisa((0.80, 0.42), 0.26, 0.30, 0.35)}


def koy(o, x, y, don=0.0, k=1.0, z=0.0):
    o.location, o.rotation_euler, o.scale = (x, y, z), (0, 0, math.radians(don)), (k, k, k)
    o.hide_render = False
    return o


def zemin(rng, cim=170, yari=5.5, yaprak=2600, yogun=1.0, kuru=False):
    """Toprak, dökülmüş yapraklar ve ot kümeleri"""
    n = 90
    xs, ys = np.meshgrid(np.linspace(-9, 9, n), np.linspace(-4, 16, n), indexing="ij")
    z = 0.05 * np.sin(xs * 0.9) * np.cos(ys * 0.7) + 0.03 * np.sin(xs * 2.3 + ys)
    v = np.stack([xs, ys, z], -1).reshape(-1, 3)
    f = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(n - 1) for j in range(n - 1)]
    ag("yer", v, f, np.clip(0.5 + 0.28 * rng.normal(size=len(v)), 0, 1), malzeme("yer", [(0.045, 0.034, 0.018), (0.095, 0.082, 0.036), (0.10, 0.13, 0.036)], 0.95))
    y = np.stack([rng.uniform(-3.2, 3.2, yaprak), rng.uniform(-2.2, 5, yaprak), rng.uniform(0.0, 0.035, yaprak)], 1)
    a = rng.uniform(0, 6.283, yaprak)
    yapraklar("dokuntu", y, np.stack([np.cos(a), np.sin(a), np.zeros(yaprak)], 1), 0.10, MESE_YAPRAK, rng.beta(2, 2, yaprak), malzeme("dokuntu", [(0.075, 0.040, 0.016), (0.20, 0.105, 0.036), (0.34, 0.21, 0.075)], 0.7, 0.2), rng, 0.22)
    if not cim:
        return
    kum = []
    for tohum, cicek in ((3, False), (8, not kuru)):
        once = set(bpy.data.objects)
        ot(tohum, kuru, cicek=cicek)
        c = bpy.data.collections.new("k")
        for o in [o for o in bpy.data.objects if o not in once]:
            bpy.context.collection.objects.unlink(o)
            c.objects.link(o)
        kum.append(c)
    for _ in range(cim):
        d = rng.uniform(0, 1) ** 0.6
        x, yy = rng.uniform(-yari, yari) * (0.4 + 0.6 * d), -1.6 + d * 9
        if abs(x) < 1.3 and -0.9 < yy < 0.55 and rng.random() < 0.72:
            continue
        ekle(rng, kum, x, yy, rng.uniform(0.55, 1.05) * yogun)
    # Hayvanın çevresinde kısa otlar
    for _ in range(int(cim * 0.9)):
        ekle(rng, kum[:1], rng.uniform(-1.7, 1.7), rng.uniform(-1.9, 0.9), rng.uniform(0.16, 0.40) * yogun)


def ekle(rng, kum, x, yy, k):
    if True:
        o = bpy.data.objects.new("i", None)
        o.instance_type = "COLLECTION"
        o.instance_collection = kum[int(len(kum) > 1 and rng.random() < 0.09)]
        o.location, o.scale, o.rotation_euler = (x, yy, 0.0), (k, k, k * rng.uniform(0.6, 1.0)), (0, 0, rng.uniform(0, 6.28))
        bpy.context.collection.objects.link(o)


def levha(dosya, x, y, boy, parlak=0.9, z=-0.05):
    """Arkadaki ağaçlar: b8_bitki.py resimleri"""
    im = bpy.data.images.load(str(BITKI / f"{dosya}.webp"), check_existing=True)
    en = boy * im.size[0] / im.size[1]
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, boy / 2 + z), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.scale = (en, boy, 1)
    m = bpy.data.materials.new("l")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    t = n.new("ShaderNodeTexImage")
    t.image = im
    e = n.new("ShaderNodeEmission")
    e.inputs[1].default_value = parlak
    s = n.new("ShaderNodeBsdfTransparent")
    k = n.new("ShaderNodeMixShader")
    l.new(t.outputs[0], e.inputs[0])
    l.new(t.outputs[1], k.inputs[0])
    l.new(s.outputs[0], k.inputs[1])
    l.new(e.outputs[0], k.inputs[2])
    l.new(k.outputs[0], n["Material Output"].inputs[0])
    o.data.materials.append(m)
    o.visible_shadow = False


def arka(rng, uzak=16, n=26, parlak=0.8):
    for i in range(n):
        levha(("mese1", "cam1", "mese2", "cam2")[i % 4], (i - n / 2) * 2.1 + rng.uniform(-1, 1), uzak + rng.uniform(0, 9), rng.uniform(10, 15), parlak * rng.uniform(0.75, 1.05))
    orman_alti(rng, uzak, parlak)


def orman_alti(rng, uzak, parlak):
    # Ağaçların arasını kapatan çalılar ve daha uzaktaki taçlar
    for i in range(34):
        levha("fidan", (i - 17) * 1.15 + rng.uniform(-0.5, 0.5), uzak - 1.5 + rng.uniform(0, 3), rng.uniform(1.6, 3.6), parlak * rng.uniform(0.45, 0.8))
    for i in range(22):
        levha(("mese1", "mese2")[i % 2], (i - 11) * 3.4 + rng.uniform(-1, 1), uzak + 11 + rng.uniform(0, 4), rng.uniform(9, 13), parlak * rng.uniform(0.45, 0.7), -rng.uniform(3.6, 6.5))


def govde_kabuk(x, y, r, boy=6.0, tohum=5, yosun=False):
    """Yakındaki meşe gövdesi: derin çatlaklı kabuk"""
    rng = np.random.default_rng(tohum)
    N, M = 260, 300
    t = np.linspace(0, 2 * np.pi, N, endpoint=False)
    z = np.linspace(-0.1, boy, M)
    T, Z = np.meshgrid(t, z, indexing="ij")
    c = np.abs(np.sin(T * 13 + 1.1 * np.sin(Z * 2.1 + T) + 0.7 * np.sin(Z * 5.3 + T * 3) + 0.35 * np.sin(Z * 17 + T * 7))) ** 0.5
    d = np.abs(np.sin(Z * 9 + 2.0 * np.sin(T * 7) + 1.2 * np.sin(T * 13 + Z * 3))) ** 0.45
    kab = c * (0.55 + 0.45 * d)
    R = r * (1 + 0.35 * np.exp(-(Z + 0.1) * 2.2)) + 0.045 * (kab - 0.6) + rng.normal(0, 0.0022, T.shape)
    P = np.stack([x + np.cos(T) * R, y + np.sin(T) * R, Z], -1)
    f = [(i * M + j, ((i + 1) % N) * M + j, ((i + 1) % N) * M + j + 1, i * M + j + 1) for i in range(N) for j in range(M - 1)]
    ag("kabuk", P.reshape(-1, 3), f, np.clip(kab * 0.62 + 0.1 * np.sin(Z * 3 + T * 2) + rng.normal(0, 0.10, T.shape), 0, 1).ravel(), malzeme("kabuk", [(0.022, 0.017, 0.012), (0.085, 0.066, 0.048), (0.20, 0.165, 0.125), (0.29, 0.25, 0.20)], 0.95))
    if not yosun:
        return
    # Karayosunu yastıkları: gövdenin nemli yanında binlerce küçük sürgün
    kume = [(rng.uniform(-2.6, -0.9), rng.uniform(0.1, boy * 0.42) , rng.uniform(0.07, 0.24)) for _ in range(20)]
    n = 80000
    k = np.array(kume)[rng.integers(len(kume), size=n)]
    a = k[:, 0] + rng.normal(0, 1, n) * k[:, 2] / r * 0.42
    h = k[:, 1] + rng.normal(0, 1, n) * k[:, 2] * 0.5
    ka = 0.03 * np.exp(-((a - k[:, 0]) * r / k[:, 2] / 0.5) ** 2 - ((h - k[:, 1]) / k[:, 2] / 0.55) ** 2)
    rr = r * (1 + 0.35 * np.exp(-(h + 0.1) * 2.2)) + 0.008 + ka
    yer = np.stack([x + np.cos(a) * rr, y + np.sin(a) * rr, h], 1)
    yon = np.stack([np.cos(a), np.sin(a), np.full(n, 0.45)], 1)
    yapraklar("yosun", yer, yon, 0.030, [(0, 0.10, 0), (0.6, 0.13, 0.03), (1, 0, 0.05), (0.6, -0.13, 0.03), (0, -0.10, 0)], rng.beta(2, 2, n) * 0.7 + ka * 9, malzeme("yosun", [(0.024, 0.052, 0.008), (0.070, 0.135, 0.014), (0.17, 0.27, 0.030), (0.32, 0.41, 0.075)], 0.75, 0.25), rng, 0.55)


def cek(ad, kam, hedef, mercek=60, en=720, boy=450, acik=2.4, ornek=int(__import__("os").environ.get("ORNEK", 110))):
    s = bpy.context.scene
    c = bpy.data.cameras.new("c")
    c.lens = mercek
    c.dof.use_dof = True
    c.dof.focus_distance = (V(hedef) - V(kam)).length
    c.dof.aperture_fstop = acik
    o = bpy.data.objects.new("c", c)
    o.location = kam
    o.rotation_euler = (V(hedef) - V(kam)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    s.camera = o
    w = bpy.data.worlds.new("w")
    s.world = w
    w.use_nodes = True
    b = w.node_tree.nodes["Background"]
    b.inputs[0].default_value = (0.66, 0.80, 1.0, 1)
    b.inputs[1].default_value = 0.8
    for yon, guc, renk, aci in (((50, 0, -48), 4.2, (1, 0.91, 0.76), 0.03), ((62, 0, 55), 0.7, (0.8, 0.9, 1), 0.6)):
        l = bpy.data.lights.new("l", "SUN")
        l.energy, l.color, l.angle = guc, renk, aci
        k = bpy.data.objects.new("l", l)
        k.rotation_euler = [math.radians(x) for x in yon]
        bpy.context.collection.objects.link(k)
    s.render.engine = "CYCLES"
    s.cycles.samples = ornek
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.denoising_prefilter = "ACCURATE"
    s.cycles.max_bounces = 5
    s.cycles.transparent_max_bounces = 24
    s.cycles_curves.shape = "RIBBONS"
    s.render.resolution_x, s.render.resolution_y = en, boy
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.view_settings.exposure = 0.25
    s.render.filepath = "/tmp/kare.png"
    bpy.ops.render.render(write_still=True)
    HEDEF.mkdir(parents=True, exist_ok=True)
    yol = HEDEF / f"{ad}.webp"
    Image.open("/tmp/kare.png").convert("RGB").save(yol, quality=80, method=6)
    print(f"{ad}: {yol.stat().st_size // 1024} KB", flush=True)


# ---------- Kareler ----------
def kurt_geyik(r):
    koy(tuyle(H.geyik("g", False, "durur"), "geyik", 0.020, 170000, 0.0011, 0.10), 1.55, 2.6, 25)
    koy(tuyle(H.geyik("g2", False, "yurur"), "geyik", 0.020, 170000, 0.0011, 0.10, tohum=2), 3.1, 4.4, 10)
    koy(tuyle(H.kurt("k", "iz"), "kurt", 0.058, 150000, 0.0010, 0.24), -1.25, 0.2, 18)
    zemin(r, 210, 6)
    arka(r)
    return dict(kam=(-0.6, -6.6, 1.25), hedef=(0.45, 1.2, 0.72), mercek=52)


def iki_erkek(r):
    for ad, x, d, t in (("g", -1.62, 0, 1), ("g2", 1.62, 180, 2)):
        koy(tuyle(H.geyik(ad, True, "durur"), "geyik", 0.022, 190000, 0.0011, 0.12, tohum=t), x, 0.4, d)
    zemin(r, 200, 6)
    arka(r)
    return dict(kam=(0.2, -7.6, 1.35), hedef=(0, 0.4, 1.12), mercek=50)


def geyik_tavsan(r):
    koy(tuyle(H.geyik("g", False, "otlar"), "geyik", 0.020, 170000, 0.0011, 0.10), -0.45, 1.0, 5)
    koy(tuyle(H.tavsan("t"), "tavsan", 0.019, 130000, 0.00035, 0.26), 1.05, -1.35, 160, 1.25)
    zemin(r, 230, 5.5, yogun=0.75)
    arka(r)
    return dict(kam=(0.5, -5.8, 0.85), hedef=(0.35, 0.3, 0.55), mercek=50, acik=3.6)


def dal_yap(r, y=0.0):
    p = [(-1.4, 0.05, 0.0), (-0.9, 0.0, 0.07), (-0.4, 0.02, 0.05), (0.1, 0.0, 0.09), (0.6, 0.05, 0.16), (1.2, 0.1, 0.30)]
    h = np.array([[r.uniform(-1.1, 1.3), r.uniform(-0.05, 0.5), r.uniform(0.12, 0.75)] for _ in range(150)])
    h = h[(np.abs(h[:, 0] - 0.05) > 0.34) | (h[:, 1] > 0.3)]
    q, ata = buyut(r, h, [np.array(a) + (np.array(b) - np.array(a)) * t for a, b in zip(p, p[1:]) for t in np.linspace(0, 0.9, 7)], 0.075, 0.6, 0.12)
    dallar(q, ata, 0.004, 2.4, 0.034, malzeme("dalk", [(0.045, 0.034, 0.024), (0.12, 0.092, 0.066), (0.21, 0.17, 0.13)], 0.95), r)
    s = r.choice(np.arange(45, len(q)), 420)
    yer = q[s] + r.normal(0, 0.03, (len(s), 3))
    yapraklar("yap", yer, r.normal(0, 1, (len(s), 3)) * 0.4 + np.array([0.2, -0.2, -0.3]), 0.13, MESE_YAPRAK, r.beta(2.4, 2, len(s)), malzeme("yap", [(0.04, 0.085, 0.014), (0.085, 0.165, 0.026), (0.17, 0.26, 0.045)], 0.5, 0.35), r, 0.5)
    return q


def renkli(ad, renk, puruz=0.55):
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*renk, 1)
    b.inputs["Roughness"].default_value = puruz
    return m


def palamut(x, y, z, k=1.0, egim=0.5):
    for ad, prof, m in (("govde", [(0, 0), (0.0085, 0.004), (0.0105, 0.014), (0.0092, 0.024), (0.004, 0.031), (0, 0.0335)], renkli("palamut", (0.20, 0.115, 0.035), 0.3)), ("kapcik", [(0, -0.004), (0.008, -0.002), (0.0125, 0.005), (0.0117, 0.0125), (0.0105, 0.0128)], renkli("kapcik", (0.15, 0.115, 0.07), 0.95))):
        n = 28
        v = [(r_ * math.cos(a / n * 6.283), r_ * math.sin(a / n * 6.283), h) for r_, h in prof for a in range(n)]
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)]
        me = bpy.data.meshes.new(ad)
        me.from_pydata(v, [], f)
        for q in me.polygons:
            q.use_smooth = True
        me.materials.append(m)
        o = bpy.data.objects.new(ad, me)
        o.location, o.rotation_euler, o.scale = (x, y, z), (egim, 0.3, 0), (k, k, k)
        bpy.context.collection.objects.link(o)


def alakarga(r):
    """Eurasya alakargası: pembemsi kahverengi gövde, mavi kanat lekesi, siyah bıyık, beyaz kuyruk sokumu; gagasında palamut"""
    e = H.A
    g = H.Govde()
    g.ekle(lambda p: H.elips(p, e(0, 0.085, 0), e(0.088, 0.054, 0.046), 34), 0.02)
    g.ekle(lambda p: H.elips(p, e(0.030, 0.100, 0), e(0.050, 0.052, 0.043), 30), 0.03)
    g.ekle(lambda p: H.elips(p, e(0.070, 0.158, 0), e(0.034, 0.030, 0.028), 20), 0.03)
    g.ekle(lambda p: H.elips(p, e(0.052, 0.178, 0), e(0.026, 0.013, 0.015), 22), 0.012)
    o = g.ag("kus", (-0.14, -0.01, -0.09), (0.16, 0.24, 0.09), 0.0022, 24000)
    a = o.data.color_attributes.new("renk", "FLOAT_COLOR", "POINT")
    pem, ko, ac, si = (0.36, 0.20, 0.145), (0.27, 0.145, 0.10), (0.80, 0.74, 0.66), (0.010, 0.010, 0.012)
    for v in o.data.vertices:
        x, y, z = v.co.x, v.co.z, abs(v.co.y)
        c = np.array(pem) * (0.85 + 0.3 * r.random())
        if y < 0.045 and x < 0.02:
            c = np.array(ac)
        q = e(x - 0.092, y - 0.143, 0)
        if abs(q[0]) < 0.017 and -0.017 < q[1] < 0.004 and z > 0.008:
            c = np.array(si)
        if x > 0.080 and y < 0.140 and z < 0.017:
            c = np.array(ac)
        if y > 0.176:
            c = np.array(ko if math.sin(x * 900) > -0.2 else (0.05, 0.03, 0.025))
        a.data[v.index].color = (*c, 1)
    m = renkli("kus", pem, 0.8)
    n = m.node_tree.nodes.new("ShaderNodeVertexColor")
    n.layer_name = "renk"
    m.node_tree.links.new(n.outputs[0], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
    par = [o]

    def tel(ad, n, r0, r1, m):
        k = boru(ad, n, r0, r1, cevre=12)
        k.data.materials.append(m)
        par.append(k)
        return k
    siyah, mavi, beyaz = renkli("s", si, 0.45), renkli("m", (0.035, 0.20, 0.62), 0.4), renkli("b", (0.85, 0.84, 0.82), 0.7)
    # Kanat tüyleri: her yanda üst üste binen uzun, yassı yapraklar
    for z in (1, -1):
        for i in range(9):
            t = i / 8
            kok, uc = e(0.040 - 0.018 * t, 0.128 - 0.040 * t, 0.043 * z), e(-0.088 - 0.030 * (1 - t), 0.052 - 0.012 * t, (0.036 + 0.002 * i) * z)
            k = H.yaprak(f"k{i}", kok, uc, 0.0135, 0.001, (0.2, 0.3, z), 0)
            k.data.materials.append(beyaz if i in (4, 5) else siyah if i > 2 else renkli(f"kk{i}", (0.30, 0.165, 0.115), 0.7))
            par.append(k)
        for i in range(12):
            k = H.yaprak(f"m{i}", (0.050 - i * 0.0036, 0.100 - i * 0.0030, 0.0475 * z), (0.030 - i * 0.0036, 0.080 - i * 0.0030, 0.050 * z), 0.0058, 0.001, (0.1, 0.2, z), 0)
            k.data.materials.append(mavi if i % 2 else siyah)
            par.append(k)
        k = H.kure("goz", e(0.083, 0.166, 0.0255 * z), 0.0058, 0)
        k.data.materials.append(renkli("iris", (0.42, 0.55, 0.70), 0.2))
        par.append(k)
        k = H.kure("bebek", e(0.0845, 0.166, 0.0292 * z), 0.0033, 0)
        k.data.materials.append(renkli("beb", (0.004, 0.004, 0.004), 0.1))
        par.append(k)
        # Ayak dala tutunur
        tel("bacak", [(0.004, 0.050, 0.018 * z), (0.010, 0.026, 0.020 * z), (0.006, 0.002, 0.020 * z)], 0.0030, 0.0026, renkli("bacak", (0.24, 0.135, 0.09), 0.6))
        for d in (-0.012, 0.0, 0.012):
            tel("parmak", [(0.006, 0.002, 0.020 * z), (0.024, 0.004, 0.020 * z + d), (0.031, -0.008, 0.020 * z + d * 1.2)], 0.0024, 0.0014, renkli("bacak", (0.24, 0.135, 0.09), 0.6))
    for i in range(6):
        k = H.yaprak(f"kuy{i}", (-0.055, 0.046, 0.004 * (i - 2.5)), (-0.205, -0.012, 0.008 * (i - 2.5)), 0.014, 0.001, (0.3, 1, 0), 0)
        k.data.materials.append(siyah)
        par.append(k)
    tel("gaga", [(0.098, 0.158, 0), (0.118, 0.156, 0), (0.134, 0.150, 0)], 0.0088, 0.0016, siyah)
    tel("gaga2", [(0.096, 0.148, 0), (0.114, 0.143, 0), (0.128, 0.139, 0)], 0.0065, 0.0014, siyah)
    bpy.ops.object.empty_add()
    kok = bpy.context.object
    for k in par:
        k.parent = kok
    kok.location, kok.scale, kok.rotation_euler = (0.02, 0.0, 0.094), (1.0, 1.0, 1.0), (0, 0, math.radians(-14))
    palamut(0.128, -0.031, 0.229, 1.0, 1.35)
    dal_yap(r)
    arka(r, 9, 22, 0.95)
    for i in range(16):
        levha("fidan", (i - 8) * 0.9, 6 + (i % 3) * 0.7, 2.6, 0.75, -2.2 + (i % 4) * 0.35)
    return dict(kam=(0.10, -1.35, 0.27), hedef=(0.02, 0, 0.20), mercek=70, acik=3.2)


def yosun(r):
    govde_kabuk(-0.15, 0.5, 0.42, 5, yosun=True)
    zemin(r, 150, 5, yogun=0.8)
    arka(r)
    return dict(kam=(0.35, -2.35, 1.0), hedef=(-0.05, 0.4, 0.88), mercek=42, acik=3.4)


def kene(r):
    """Geyiğin kulağının dibinde, tüylerin arasında bir kene"""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=0.30, location=(0, 0, -0.27))
    o = bpy.context.object
    a = o.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    for d in a.data:
        d.color = (1, 0.50 + 0.05 * r.normal(), 0, 1)
    o["k"] = 9
    tuyle(o, "geyik", 0.030, 190000, 0.00034, 0.20, akis=(-1, -0.25, 0))
    g = H.Govde()
    e = H.A
    g.ekle(lambda p: H.elips(p, e(0, 0.006, 0), e(0.0105, 0.0052, 0.0082)), 0.002)
    g.ekle(lambda p: H.elips(p, e(0.0095, 0.0062, 0), e(0.0038, 0.0022, 0.0028)), 0.0015)
    k = g.ag("kene", (-0.013, -0.002, -0.011), (0.016, 0.014, 0.011), 0.0004, 9000)
    k.data.materials.append(renkli("kene", (0.105, 0.032, 0.014), 0.28))
    for p in k.data.polygons:
        p.use_smooth = True
    par = [k]
    kal = H.kure("kalkan", (0.0055, 0.0094, 0), 0.0044, 0)
    kal.scale = (1, 0.95, 0.36)
    kal.data.materials.append(renkli("kalkan", (0.022, 0.010, 0.007), 0.22))
    par.append(kal)
    for z in (1, -1):
        for i in range(4):
            x = 0.0075 - i * 0.0042
            d = (0.75 - i * 0.5)
            b = boru("b", [(x, 0.005, 0.006 * z), (x + d * 0.004, 0.0088, 0.0105 * z), (x + d * 0.009, 0.0058, 0.0150 * z), (x + d * 0.012, 0.0016, 0.0180 * z)], 0.00085, 0.00045, cevre=8)
            b.data.materials.append(renkli("bk", (0.075, 0.026, 0.012), 0.35))
            par.append(b)
    bpy.ops.object.empty_add()
    t = bpy.context.object
    for x in par:
        x.parent = t
    t.location, t.scale, t.rotation_euler = (0.0, -0.004, 0.0355), (1.5, 1.5, 1.5), (math.radians(8), 0, math.radians(38))
    return dict(kam=(0.02, -0.19, 0.15), hedef=(0, 0, 0.036), mercek=62, acik=9)


def mese_ot(r):
    govde_kabuk(-1.1, 1.6, 0.36, 7)
    zemin(r, 320, 6)
    arka(r)
    for i in range(3):
        levha("fidan", 0.9 + i * 0.9, 1.4 + i * 0.8, 1.35, 1.0)
    return dict(kam=(0.2, -5.2, 0.8), hedef=(0.1, 1.0, 0.95), mercek=42, acik=4)


def tavsan(r):
    koy(tuyle(H.tavsan("t"), "tavsan", 0.019, 130000, 0.00035, 0.26), 0.0, 0.0, 18)
    zemin(r, 230, 4, yogun=0.42)
    arka(r, 12)
    return dict(kam=(0.35, -1.65, 0.30), hedef=(0.02, 0, 0.13), mercek=62, acik=4)


def geyik(r):
    koy(tuyle(H.geyik("g", True, "durur"), "geyik", 0.022, 190000, 0.0011, 0.12), -0.55, 1.4, 14)
    koy(tuyle(H.geyik("g2", False, "otlar"), "geyik", 0.020, 170000, 0.0011, 0.10, tohum=3), 1.5, 2.9, -165)
    zemin(r, 230, 6, yogun=0.9)
    arka(r)
    return dict(kam=(0.4, -5.6, 1.15), hedef=(0.1, 1.4, 1.02), mercek=45)


def domuz(r):
    koy(tuyle(H.domuz("d"), "domuz", 0.085, 110000, 0.0014, 0.22), -0.1, 0.2, 16)
    zemin(r, 90, 5, 5200, 0.7)
    for _ in range(16):
        palamut(r.uniform(0.3, 1.5), r.uniform(-0.9, 0.1), 0.035, 1.5, r.uniform(0, 3))
    arka(r)
    return dict(kam=(0.7, -3.9, 0.72), hedef=(0.12, 0.2, 0.42), mercek=50, acik=3)


def tilki(r):
    koy(tuyle(H.tilki("t"), "tilki", 0.040, 150000, 0.00065, 0.24), 0.02, 0.1, 14)
    zemin(r, 170, 4, 4200, 0.55)
    arka(r, 13)
    return dict(kam=(0.4, -2.5, 0.48), hedef=(-0.06, 0.1, 0.30), mercek=55, acik=3)


def kurt(r):
    koy(tuyle(H.kurt("k", "yurur"), "kurt", 0.058, 150000, 0.0010, 0.24), 0.0, 0.1, 16)
    koy(tuyle(H.kurt("k2", "durur"), "kurt", 0.058, 150000, 0.0010, 0.24, tohum=4), 1.4, 2.6, 160)
    zemin(r, 180, 5, 3600, 0.7)
    arka(r)
    return dict(kam=(0.6, -4.0, 0.80), hedef=(0.08, 0.2, 0.54), mercek=52, acik=3)


def mantar(r):
    zemin(r, 40, 4, 9000, 0.4)
    # Yatan çürük kütük ve üstünde şapkalı mantarlar
    govde_kabuk(0, 0, 0.17, 2.6, 9)
    k = bpy.data.objects["kabuk"]
    k.rotation_euler, k.location = (0, math.pi / 2, 0.12), (-1.3, 0.25, 0.13)
    n = 40
    for x, y, z, b, e in ((-0.28, 0.02, 0.24, 1.0, 0.1), (-0.17, -0.04, 0.22, 0.72, -0.2), (-0.36, -0.03, 0.22, 0.6, 0.25), (0.16, 0.05, 0.25, 0.86, 0.12), (0.27, 0.0, 0.24, 0.62, -0.18), (0.42, -0.36, 0.0, 1.1, 0.1), (0.52, -0.42, 0.0, 0.75, -0.15), (-0.55, -0.40, 0.0, 0.9, 0.14)):
        prof = [(0.013, 0), (0.0115, 0.03), (0.011, 0.075), (0.012, 0.086), (0.046, 0.079), (0.052, 0.083), (0.048, 0.098), (0.034, 0.113), (0.016, 0.121), (0, 0.123)]
        v = [(q * math.cos(a / n * 6.283) * (1 + 0.03 * math.sin(3 * a / n * 6.283)), q * math.sin(a / n * 6.283), h) for q, h in prof for a in range(n)]
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)]
        o = ag("mantar", v, f, np.repeat([0.1, 0.12, 0.12, 0.15, 0.3, 0.75, 0.85, 0.95, 1, 1], n), malzeme("mantar", [(0.72, 0.64, 0.50), (0.55, 0.40, 0.22), (0.40, 0.20, 0.075), (0.27, 0.12, 0.045)], 0.45))
        for q in o.data.polygons:
            q.use_smooth = True
        o.location, o.scale, o.rotation_euler = (x, y, z), (b * 0.82, b * 0.82, b), (0.1, e, 0)
    arka(r, 9)
    return dict(kam=(0.12, -1.75, 0.42), hedef=(-0.02, -0.05, 0.22), mercek=55, acik=3.6)


KARELER = {"kurt-geyik": kurt_geyik, "iki-erkek": iki_erkek, "geyik-tavsan": geyik_tavsan, "alakarga": alakarga, "yosun": yosun, "kene": kene,
           "mese-ot": mese_ot, "tavsan": tavsan, "geyik": geyik, "domuz": domuz, "tilki": tilki, "kurt": kurt, "mantar": mantar}
if __name__ == "__main__":
    for i, (ad, f) in enumerate(KARELER.items()):
        if sys.argv[1:] and ad not in sys.argv[1:]:
            continue
        sifirla()
        cek(ad, **f(np.random.default_rng(40 + i)))
