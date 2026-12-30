"""B8: meşe, karaçam, fidan ve ot kümeleri. Dallar uzay doldurma yöntemiyle (Runions ve ark., 2007) büyütülür, yapraklar tek tek
yerleştirilir ve Blender'da saydam zeminli resme çevrilir. Sahnede kameraya dönük levhalar olarak durur.
Çalıştırma: python3 araclar/modeller/b8_bitki.py [ad ...]  → src/moduller/b8/sahne/*.webp
"""
import math
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image
from scipy.spatial import cKDTree

from ortak import KOK, sifirla

HEDEF = KOK / "src/moduller/b8/sahne"


def malzeme(ad, renkler, puruz=0.7, gecir=0.0):
    """Yaprak yaprak değişen renk; gecir: ışığı geçirme"""
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Roughness"].default_value = puruz
    a = n.new("ShaderNodeVertexColor")
    a.layer_name = "renk"
    r = n.new("ShaderNodeValToRGB")
    while len(r.color_ramp.elements) < len(renkler):
        r.color_ramp.elements.new(0.5)
    for i, c in enumerate(renkler):
        r.color_ramp.elements[i].position = i / (len(renkler) - 1)
        r.color_ramp.elements[i].color = (*c, 1)
    l.new(a.outputs[0], r.inputs[0])
    l.new(r.outputs[0], b.inputs["Base Color"])
    if gecir:
        t = n.new("ShaderNodeBsdfTranslucent")
        k = n.new("ShaderNodeMixShader")
        k.inputs[0].default_value = gecir
        l.new(r.outputs[0], t.inputs[0])
        l.new(b.outputs[0], k.inputs[1])
        l.new(t.outputs[0], k.inputs[2])
        l.new(k.outputs[0], n["Material Output"].inputs[0])
    return m


def ag(ad, v, f, renk, m):
    """v: (N,3), f: yüz dizisi (aynı köşe sayısında), renk: köşe başına 0-1"""
    o = bpy.data.meshes.new(ad)
    f = np.asarray(f)
    o.vertices.add(len(v))
    o.vertices.foreach_set("co", np.asarray(v, np.float32).ravel())
    k = f.shape[1]
    o.loops.add(f.size)
    o.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
    o.polygons.add(len(f))
    o.polygons.foreach_set("loop_start", np.arange(0, f.size, k, dtype=np.int32))
    o.update(calc_edges=True)
    a = o.color_attributes.new("renk", "FLOAT_COLOR", "POINT")
    r = np.ones((len(v), 4), np.float32)
    r[:, :3] = np.asarray(renk)[:, None]
    a.data.foreach_set("color", r.ravel())
    o.materials.append(m)
    n = bpy.data.objects.new(ad, o)
    bpy.context.collection.objects.link(n)
    return n


def buyut(rng, hedefler, govde, adim, etki, oldur, tur=170):
    """Uzay doldurma: dallar çevrelerindeki boş noktalara doğru uzar"""
    p = [np.array(x, float) for x in govde]
    ata = list(range(-1, len(p) - 1))
    h = hedefler.copy()
    for _ in range(tur):
        if not len(h):
            break
        d, i = cKDTree(np.array(p)).query(h)
        yakin = d < etki
        yon = {}
        for q, k in zip(h[yakin], i[yakin]):
            u = q - p[k]
            yon.setdefault(k, np.zeros(3))
            yon[k] += u / (np.linalg.norm(u) + 1e-9)
        if not yon:
            break
        for k, u in yon.items():
            u = u / (np.linalg.norm(u) + 1e-9) + rng.normal(0, 0.12, 3) + np.array([0, 0, 0.05])
            p.append(p[k] + adim * u / np.linalg.norm(u))
            ata.append(k)
        d, _ = cKDTree(np.array(p)).query(h)
        h = h[d > oldur]
    return np.array(p), np.array(ata)


def dallar(p, ata, uc_r, us, enbuyuk, mal, rng):
    """Boru kuralı: bir dalın kalınlığı, taşıdığı dallardan gelir"""
    r = np.zeros(len(p))
    cocuk = [[] for _ in p]
    for i in range(len(p) - 1, 0, -1):
        cocuk[ata[i]].append(i)
    for i in range(len(p) - 1, -1, -1):
        r[i] = uc_r if not cocuk[i] else sum(r[c] ** us for c in cocuk[i]) ** (1 / us)
    r = np.minimum(r, enbuyuk)
    V, F, R = [], [], []
    for i in range(1, len(p)):
        a, b = p[ata[i]], p[i]
        e = (b - a) / (np.linalg.norm(b - a) + 1e-9)
        x = np.cross(e, [0.3, 0.9, 0.1])
        x /= np.linalg.norm(x)
        y = np.cross(e, x)
        n = 9 if r[i] > 0.06 else 5
        t = np.arange(n) / n * 2 * np.pi
        h = np.cos(t)[:, None] * x + np.sin(t)[:, None] * y
        k = len(V)
        ra = min(r[ata[i]], r[i] * 1.35)
        kab = 1 + 0.03 * rng.normal(size=n) if r[i] > 0.08 else np.ones(n)
        V += list(a + h * ra * kab[:, None]) + list(b + h * r[i] * kab[:, None])
        R += list(np.clip(0.5 + 0.25 * rng.normal(size=2 * n), 0, 1))
        F += [(k + j, k + (j + 1) % n, k + n + (j + 1) % n, k + n + j) for j in range(n)]
    ag("dal", V, F, R, mal)
    return r, cocuk


def yapraklar(ad, yer, yon, boy, sekil, renk, mal, rng, egim=0.6):
    """Aynı yaprak biçimi, her biri kendi yerinde ve yönünde"""
    n = len(yer)
    s = np.array(sekil, float)
    k = len(s)
    e = yon + rng.normal(0, egim, (n, 3))
    e /= np.linalg.norm(e, axis=1)[:, None]
    u = np.cross(e, rng.normal(size=(n, 3)) * 0.8 + np.array([0, 0, 1.0]))
    u /= np.linalg.norm(u, axis=1)[:, None] + 1e-9
    w = np.cross(u, e)
    b = (boy * rng.uniform(0.7, 1.25, n))[:, None, None]
    V = yer[:, None] + b * (s[None, :, :1] * e[:, None] + s[None, :, 1:2] * u[:, None] + s[None, :, 2:3] * w[:, None])
    F = np.arange(n * k).reshape(n, k)
    ag(ad, V.reshape(-1, 3), F, np.repeat(np.clip(renk, 0, 1), k), mal)


MESE_YAPRAK = [(0, 0, 0), (0.22, 0.10, 0.02), (0.30, 0.22, 0.04), (0.42, 0.15, 0.03), (0.55, 0.30, 0.05), (0.66, 0.18, 0.03), (0.82, 0.24, 0.02), (1, 0, 0),
               (0.82, -0.24, 0.02), (0.66, -0.18, 0.03), (0.55, -0.30, 0.05), (0.42, -0.15, 0.03), (0.30, -0.22, 0.04), (0.22, -0.10, 0.02)]


def mese(tohum, boy=15.0, yari=6.2):
    rng = np.random.default_rng(tohum)
    # Taç: birkaç yuvarlak kümenin birleşimi
    kume = [(np.array([rng.uniform(-0.55, 0.55) * yari, rng.uniform(-0.5, 0.5) * yari, boy * rng.uniform(0.40, 0.80)]), yari * rng.uniform(0.38, 0.58)) for _ in range(11)] + [(np.array([0, 0, boy * 0.66]), yari * 0.72)]
    h = []
    while len(h) < 2600:
        c, r = kume[rng.integers(len(kume))]
        q = rng.normal(size=3)
        q = c + q / np.linalg.norm(q) * r * rng.uniform(0.35, 1) ** 0.5
        if q[2] > boy * 0.24:
            h.append(q)
    g = [(0.12 * math.sin(z * 0.8), 0.1 * math.cos(z * 0.6), z) for z in np.arange(0, boy * 0.36, 0.35)]
    p, ata = buyut(rng, np.array(h), g, 0.36, 3.2, 0.62)
    kabuk = malzeme("kabuk", [(0.045, 0.035, 0.027), (0.115, 0.092, 0.072), (0.21, 0.175, 0.14)], 0.95)
    r, cocuk = dallar(p, ata, 0.016, 2.35, 0.44, kabuk, rng)
    uc = np.array([i for i in range(len(p)) if r[i] < 0.055 and i > len(g)])
    s = rng.choice(uc, 46000)
    y = p[s] + rng.normal(0, 0.20, (len(s), 3))
    m = p.mean(0)
    yon = y - m
    yon /= np.linalg.norm(yon, axis=1)[:, None]
    yap = malzeme("yaprak", [(0.028, 0.060, 0.012), (0.060, 0.125, 0.022), (0.115, 0.195, 0.035), (0.20, 0.26, 0.055)], 0.55, 0.32)
    yapraklar("yaprak", y, yon + np.array([0, 0, -0.25]), 0.27, MESE_YAPRAK, rng.beta(2.2, 2.6, len(s)), yap, rng, 0.7)
    return boy * 1.0, yari * 1.2


def cam(tohum, boy=17.0, yari=3.6, tac=0.30):
    rng = np.random.default_rng(tohum)
    kabuk = malzeme("kabuk", [(0.05, 0.032, 0.024), (0.15, 0.085, 0.055), (0.29, 0.17, 0.11)], 0.95)
    p, ata = [np.array([0.0, 0, 0])], [-1]
    gov = []
    for z in np.arange(0.4, boy, 0.4):
        p.append(np.array([0.10 * math.sin(z * 0.35 + tohum), 0.08 * math.cos(z * 0.3), z]))
        ata.append(len(p) - 2)
        gov.append(len(p) - 1)
    uc = []
    for k in gov:
        z = p[k][2]
        t = z / boy
        if t < tac or rng.random() < 0.12:
            continue
        # Alt dallar uzun ve düşük, üst dallar kısa ve kalkık
        u = (t - tac) / (1 - tac)
        L = yari * (1 - u) ** 0.75 * (0.55 + 0.45 * min(1, u * 6)) * rng.uniform(0.75, 1.1) + 0.35
        for _ in range(rng.integers(3, 6)):
            a = rng.uniform(0, 2 * np.pi)
            e = np.array([math.cos(a), math.sin(a), -0.12 + 0.75 * u])
            o = k
            n = max(2, int(L / 0.4))
            for j in range(n):
                q = p[o] + 0.4 * (e + np.array([0, 0, 0.10 * j])) / np.linalg.norm(e) + rng.normal(0, 0.03, 3)
                p.append(q)
                ata.append(o)
                o = len(p) - 1
                if j >= 1:
                    for y in (-1, 1):
                        w = np.array([-math.sin(a) * y, math.cos(a) * y, 0.18]) * 0.75 + e * 0.6
                        o2 = o
                        for _ in range(max(1, int((n - j) * 0.5))):
                            p.append(p[o2] + 0.34 * w / np.linalg.norm(w) + rng.normal(0, 0.03, 3))
                            ata.append(o2)
                            o2 = len(p) - 1
                            uc.append((o2, w))
                uc.append((o, e))
    P = np.array(p)
    dallar(P, np.array(ata), 0.014, 2.5, 0.29, kabuk, rng)
    igne = malzeme("igne", [(0.020, 0.050, 0.014), (0.045, 0.098, 0.024), (0.085, 0.150, 0.036), (0.15, 0.21, 0.055)], 0.5, 0.22)
    N = 105
    yer = np.repeat(np.array([P[i] for i, _ in uc]), N, 0)
    yon = np.repeat(np.array([w / np.linalg.norm(w) for _, w in uc]), N, 0)
    yer = yer + yon * rng.uniform(-0.34, 0.08, (len(yer), 1)) + rng.normal(0, 0.045, yer.shape)
    yapraklar("igne", yer, yon * 0.9 + np.array([0, 0, 0.35]), 0.27, [(0, 0.028, 0), (1, 0.010, 0), (1, -0.010, 0), (0, -0.028, 0)], rng.beta(2, 2.6, len(yer)), igne, rng, 0.8)
    return boy + 0.7, yari * 1.15


def fidan(tohum, boy=1.5):
    """Geyiklerin yediği genç meşe ve çalı"""
    rng = np.random.default_rng(tohum)
    h = []
    while len(h) < 420:
        q = rng.normal(size=3)
        q = np.array([0, 0, boy * 0.60]) + q / np.linalg.norm(q) * rng.uniform(0.3, 1) ** 0.5 * np.array([0.62, 0.55, 0.42]) * boy
        if q[2] > 0.18:
            h.append(q)
    p, ata = buyut(rng, np.array(h), [(0, 0, 0), (0.01, 0, 0.09), (0.02, 0.01, 0.18), (0.01, 0.02, 0.27)], 0.075, 0.7, 0.13)
    dallar(p, ata, 0.0035, 2.3, 0.03, malzeme("kabuk", [(0.07, 0.05, 0.035), (0.16, 0.12, 0.08)], 0.9), rng)
    s = rng.choice(np.arange(6, len(p)), 1500)
    y = p[s] + rng.normal(0, 0.035, (len(s), 3))
    yon = y - np.array([0, 0, boy * 0.4])
    yapraklar("yaprak", y, yon / np.linalg.norm(yon, axis=1)[:, None] + np.array([0, 0, -0.1]), 0.125, MESE_YAPRAK, rng.beta(2.4, 2, len(s)), malzeme("yaprak", [(0.05, 0.10, 0.016), (0.10, 0.19, 0.03), (0.19, 0.29, 0.05), (0.30, 0.36, 0.09)], 0.55, 0.34), rng, 0.7)
    return boy * 1.12, boy * 0.72


def ot(tohum, kuru=False, cicek=False):
    rng = np.random.default_rng(tohum)
    n, k = 620, 6
    V, F, R = [], [], []
    for i in range(n):
        x0 = rng.normal(0, 0.26)
        y0 = rng.normal(0, 0.10)
        L = rng.uniform(0.22, 0.62) * (1 - min(0.5, abs(x0)))
        a = rng.uniform(0, 6.28)
        eg = rng.uniform(0.05, 0.75)
        w = rng.uniform(0.0035, 0.0075)
        t = rng.uniform(0, 1)
        yan = np.array([math.cos(a + 1.57), math.sin(a + 1.57), 0]) * w
        b = len(V)
        for j in range(k + 1):
            u = j / k
            q = np.array([x0 + math.cos(a) * eg * L * u * u, y0 + math.sin(a) * eg * L * u * u * 0.5, L * u * (1 - 0.28 * eg * u)])
            V += [q - yan * (1 - u) ** 0.7, q + yan * (1 - u) ** 0.7]
            R += [t * 0.7 + 0.3 * u] * 2
        F += [(b + 2 * j, b + 2 * j + 1, b + 2 * j + 3, b + 2 * j + 2) for j in range(k)]
    renk = [(0.16, 0.115, 0.045), (0.32, 0.24, 0.10), (0.48, 0.38, 0.18)] if kuru else [(0.040, 0.080, 0.012), (0.095, 0.17, 0.026), (0.20, 0.28, 0.06)]
    ag("ot", V, F, R, malzeme("ot", renk, 0.6, 0.3))
    if cicek:
        y = np.stack([rng.normal(0, 0.24, 26), rng.normal(0, 0.08, 26), rng.uniform(0.26, 0.5, 26)], 1)
        yer = np.repeat(y, 7, 0)
        a = np.tile(np.arange(7) / 7 * 6.283, 26)
        yapraklar("cicek", yer, np.stack([np.cos(a), np.sin(a), np.full(len(a), 0.35)], 1), 0.026, [(0, 0.12, 0), (0.6, 0.34, 0), (1, 0, 0), (0.6, -0.34, 0), (0, -0.12, 0)], np.full(len(a), 0.5), malzeme("cicek", [(0.8, 0.78, 0.7), (0.85, 0.83, 0.76)], 0.6, 0.3), rng, 0.08)
    return 0.62, 0.62


def resim(ad, boy, yari, h_px, ornek=72):
    s = bpy.context.scene
    en = 2 * yari
    cam_ = bpy.data.cameras.new("c")
    cam_.type = "ORTHO"
    c = bpy.data.objects.new("c", cam_)
    e = math.radians(7)
    d = Vector((0, -math.cos(e), math.sin(e)))
    pay = 0.02 * boy
    orta = Vector((0, 0, boy / 2))
    c.location = orta + d * 60
    c.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    cam_.clip_end = 200
    bpy.context.collection.objects.link(c)
    s.camera = c
    H, W = h_px, int(round(h_px * en / (boy + 2 * pay)))
    cam_.ortho_scale = max(en, boy + 2 * pay)
    s.render.resolution_x, s.render.resolution_y = W, H
    w = bpy.data.worlds.new("w")
    s.world = w
    w.use_nodes = True
    b = w.node_tree.nodes["Background"]
    b.inputs[0].default_value = (0.62, 0.76, 1.0, 1)
    b.inputs[1].default_value = 0.85
    for yon, guc, renk in (((math.radians(48), 0, math.radians(-42)), 4.6, (1, 0.93, 0.82)), ((math.radians(65), 0, math.radians(60)), 0.6, (0.8, 0.9, 1))):
        l = bpy.data.lights.new("l", "SUN")
        l.energy, l.color, l.angle = guc, renk, 0.02
        o = bpy.data.objects.new("l", l)
        o.rotation_euler = yon
        bpy.context.collection.objects.link(o)
    s.render.engine = "CYCLES"
    s.cycles.samples = ornek
    s.cycles.use_denoising = False
    s.cycles.max_bounces = 5
    s.render.film_transparent = True
    s.view_settings.view_transform = "Standard"
    s.render.filepath = "/tmp/bitki.png"
    bpy.ops.render.render(write_still=True)
    r = Image.open("/tmp/bitki.png").convert("RGBA")
    # Saydam kenarlarda koyu çizgi kalmasın diye renk dışa yayılır
    a = np.array(r).astype(np.float32)
    al = a[..., 3:] / 255
    dol, ag_ = a[..., :3] * al, al.copy()
    from scipy.ndimage import gaussian_filter
    g = gaussian_filter(dol, (3, 3, 0)) / np.maximum(gaussian_filter(ag_, (3, 3, 0)), 1e-3)
    a[..., :3] = np.where(al > 0.5, a[..., :3], np.clip(g, 0, 255))
    HEDEF.mkdir(parents=True, exist_ok=True)
    yol = HEDEF / f"{ad}.webp"
    Image.fromarray(a.astype(np.uint8), "RGBA").save(yol, quality=80, alpha_quality=88, method=6, exact=True)
    print(f"{ad}: {W}x{H}, {yol.stat().st_size // 1024} KB")


LISTE = {
    "mese1": (lambda: mese(4), 704), "mese2": (lambda: mese(11, 13.5, 6.6), 640), "cam1": (lambda: cam(3), 768), "cam2": (lambda: cam(8, 14.5, 3.4, 0.16), 704),
    "fidan": (lambda: fidan(5), 320), "ot1": (lambda: ot(2), 256), "ot2": (lambda: ot(7, cicek=True), 256), "ot-kuru": (lambda: ot(9, True), 256),
}
if __name__ == "__main__":
    for ad in sys.argv[1:] or LISTE:
        sifirla()
        f, h = LISTE[ad]
        boy, yari = f()
        resim(ad, boy, yari, h)
