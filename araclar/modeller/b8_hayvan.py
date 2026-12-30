"""B8: kızılgeyik (erkek, dişi) ve kurt. Hazır model kullanılmaz; gövde, uzaklık alanlarının yumuşak birleşimiyle kurulur.

Ölçüler (m): kızılgeyik omuz yüksekliği erkek 1,20, dişi 1,05; kurt 0,75.
Köşe renkleri: R ortam gölgesi, G post tonu (0 koyu, 1 açık), B bacak evresi (yürüyüşte hangi bacak: 0 yok, 0,25-1).
Çalıştırma: GLTFPACK=/yol/gltfpack python3 araclar/modeller/b8_hayvan.py
"""
import math

import bpy
import numpy as np
from skimage.measure import marching_cubes

from ortak import KOK, azalt, birlestir, boru, degistirici, duzgun, kaydet, ortam_golgesi, sifirla, zup

HEDEF = KOK / "src/moduller/b8/sahne"
A = lambda *x: np.array(x, float)


# ---------- Uzaklık alanları ----------
def koni(p, a, b, r1, r2, yan=1.0):
    """İki ucu farklı kalınlıkta yuvarlak koni; yan: z yönünde yassılık"""
    s = A(1, 1, 1 / yan)
    p, a, b = p * s, a * s, b * s
    ba = b - a
    t = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * ba, axis=-1) - (r1 + (r2 - r1) * t)


def elips(p, c, r, aci=0.0):
    """Yumurta biçimi; aci: yan görünüşte eğim (derece)"""
    q = p - c
    k, s = math.cos(math.radians(aci)), math.sin(math.radians(aci))
    q = np.stack([q[..., 0] * k + q[..., 1] * s, -q[..., 0] * s + q[..., 1] * k, q[..., 2]], -1)
    n = np.linalg.norm(q / r, axis=-1)
    g = np.linalg.norm(q / (r * r), axis=-1)
    return n * (n - 1) / np.maximum(g, 1e-6)


def birles(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def gurultu(p, f, tohum):
    r = np.random.default_rng(tohum)
    n = np.zeros(p.shape[:-1])
    for _ in range(7):
        d = r.normal(size=3)
        n += np.sin(p @ (d * f) + r.uniform(0, 6.28))
    return n / 7


class Govde:
    def __init__(self, tuy=0.0, tuy_f=60):
        self.l = []
        self.tuy, self.tuy_f = tuy, tuy_f

    def ekle(self, f, k=0.05, iki=False):
        self.l.append((f, k, iki))

    def alan(self, p):
        d = None
        for f, k, iki in self.l:
            for s in ((1, -1) if iki else (1,)):
                x = f(p * A(1, 1, s))
                d = x if d is None else birles(d, x, k)
        if self.tuy:
            d = d + self.tuy * gurultu(p * A(1, 1.6, 1.6), self.tuy_f, 3) * np.clip((p[..., 1] - 0.3) * 4, 0, 1)
        return d

    def ag(self, ad, alt, ust, adim, ucgen):
        eks = [np.arange(a, b, adim) for a, b in zip(alt, ust)]
        izgara = np.stack(np.meshgrid(*eks, indexing="ij"), -1)
        v, f, *_ = marching_cubes(self.alan(izgara), 0, spacing=(adim,) * 3)
        v += np.array(alt)
        m = bpy.data.meshes.new(ad)
        m.from_pydata([zup(x) for x in v], [], [tuple(int(k) for k in x) for x in f])
        o = bpy.data.objects.new(ad, m)
        bpy.context.collection.objects.link(o)
        degistirici(o, "SMOOTH", factor=0.5, iterations=3)
        azalt(o, ucgen)
        return o


def bacak(g, n, r, k=0.03, yan=0.85):
    """Eklem noktaları ve oralardaki kalınlık; bacaklar gövdeden dar açıyla ayrılır"""
    for (a, b), (x, y) in zip(zip(n, n[1:]), zip(r, r[1:])):
        g.ekle(lambda p, a=A(*a), b=A(*b), x=x, y=y: koni(p, a, b, x, y, yan), k)


def kure(ad, c, r, ton):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=r, location=zup(c))
    o = bpy.context.object
    o.name = ad
    o["ton"] = ton
    return o


def yaprak(ad, kok, uc, en, kalin, one, ton):
    """Kulak: kökte dar, ortada geniş, ucu sivri, öne doğru oyuk"""
    kok, uc, one = A(*kok), A(*uc), A(*one)
    e = uc - kok
    boy = np.linalg.norm(e)
    e /= boy
    y = np.cross(e, one)
    y /= np.linalg.norm(y)
    o_ = np.cross(y, e)
    N, M = 9, 7
    v, f = [], []
    for s in (0, 1):
        for i in range(N):
            t = i / (N - 1)
            w = en * (math.sin(math.pi * min(1, t * 0.86 + 0.12)) ** 0.8) * (1 if t < 0.99 else 0.05)
            for j in range(M):
                u = j / (M - 1) * 2 - 1
                p = kok + e * boy * t + y * w * u + o_ * (0.55 * w * u * u - (kalin if s else 0) * math.sin(math.pi * (0.1 + 0.85 * t)))
                v.append(zup(p))
    for s in (0, 1):
        for i in range(N - 1):
            for j in range(M - 1):
                k = s * N * M + i * M + j
                q = (k, k + 1, k + M + 1, k + M)
                f.append(q if s else q[::-1])
    m = bpy.data.meshes.new(ad)
    m.from_pydata(v, [], f)
    o = bpy.data.objects.new(ad, m)
    bpy.context.collection.objects.link(o)
    o["ton"] = ton
    return o


# ---------- Kızılgeyik ----------
def geyik(ad, erkek, poz):
    g = Govde(0.0018, 95)
    s = 1.0 if erkek else 0.9
    e = A
    # Gövde: derin göğüs, yukarı çekik karın, yuvarlak sağrı
    g.ekle(lambda p: elips(p, e(0.27, 0.92, 0), e(0.36, 0.255, 0.185), 4), 0.06)
    g.ekle(lambda p: elips(p, e(-0.10, 0.945, 0), e(0.42, 0.225, 0.19), -2), 0.08)
    g.ekle(lambda p: elips(p, e(-0.44, 0.985, 0), e(0.27, 0.20, 0.165), -10), 0.08)
    g.ekle(lambda p: koni(p, e(0.36, 1.115, 0), e(-0.42, 1.125, 0), 0.06, 0.055, 0.9), 0.07)
    # Omuz ve but kasları
    g.ekle(lambda p: elips(p, e(0.36, 0.90, 0.10), e(0.14, 0.235, 0.075), -14), 0.05, True)
    g.ekle(lambda p: elips(p, e(-0.45, 0.88, 0.095), e(0.175, 0.235, 0.085), 14), 0.05, True)
    otlar = poz == "otlar"
    if otlar:
        ense, bogaz, bas = e(0.52, 1.00, 0), e(0.86, 0.56, 0), e(0.955, 0.40, 0)
        yon = e(0.42, -0.90, 0)
    else:
        ense, bogaz, bas = e(0.50, 1.08, 0), e(0.735, 1.40, 0), e(0.80, 1.485, 0)
        yon = e(0.86, -0.50, 0)
    yon = yon / np.linalg.norm(yon)
    ust = e(-yon[1], yon[0], 0) if not otlar else e(0.90, 0.42, 0)
    k = 1.22 if erkek else 1.0
    # Boyun: gövdede geniş, başa doğru incelir; erkekte yele
    g.ekle(lambda p: koni(p, e(0.38, 0.98, 0), ense * 0.45 + bogaz * 0.55, 0.185 * k ** 0.5, 0.098 * k, 0.72), 0.09)
    g.ekle(lambda p: koni(p, ense * 0.45 + bogaz * 0.55, bas, 0.098 * k, 0.074, 0.78), 0.05)
    # Baş: uzun, düz burun
    g.ekle(lambda p: koni(p, bas, bas + yon * 0.09, 0.083, 0.076, 0.82), 0.03)
    g.ekle(lambda p: koni(p, bas + yon * 0.08 + ust * 0.012, bas + yon * 0.275, 0.066, 0.041, 0.80), 0.035)
    g.ekle(lambda p: koni(p, bas + yon * 0.05 - ust * 0.045, bas + yon * 0.24 - ust * 0.022, 0.046, 0.026, 0.8), 0.03)
    g.ekle(lambda p: elips(p, bas + yon * 0.288, e(0.036, 0.034, 0.031)), 0.02)
    # Bacaklar: ön (omuz, dirsek, bilek, topuk, tırnak), arka (kalça, diz, art diz, topuk, tırnak)
    adim = {"durur": (0, 0, 0, 0), "otlar": (0.05, -0.07, 0.03, -0.04), "yurur": (0.17, -0.15, -0.13, 0.16)}[poz]
    for i, (z, a) in enumerate(((0.105, adim[0]), (-0.105, adim[1]))):
        kal = max(0, a) * 0.35
        bacak(g, [(0.34, 0.84, z), (0.29 + a * 0.15, 0.70, z), (0.325 + a * 0.62 + kal * 0.3, 0.42 + kal * 0.25, z * 0.95), (0.315 + a, 0.125 + kal * 0.1, z * 0.92), (0.345 + a, 0.035 + kal * 0.05, z * 0.92)], [0.095, 0.070, 0.036, 0.0245, 0.029])
        g.ekle(lambda p, a=a, z=z, kal=kal: elips(p, e(0.327 + a * 0.62 + kal * 0.3, 0.425 + kal * 0.25, z * 0.95), e(0.037, 0.052, 0.034)), 0.02)
    for i, (z, a) in enumerate(((0.10, adim[2]), (-0.10, adim[3]))):
        kal = max(0, a) * 0.3
        bacak(g, [(-0.42, 0.92, z), (-0.355 + a * 0.3, 0.73, z * 1.12), (-0.555 + a * 0.62, 0.50 + kal * 0.2, z), (-0.515 + a, 0.13 + kal * 0.1, z * 0.95), (-0.48 + a, 0.035 + kal * 0.05, z * 0.95)], [0.13, 0.092, 0.037, 0.026, 0.030])
        g.ekle(lambda p, a=a, z=z, kal=kal: elips(p, e(-0.565 + a * 0.62, 0.50 + kal * 0.2, z), e(0.042, 0.055, 0.033), 20), 0.02)
    g.ekle(lambda p: koni(p, e(-0.665, 1.06, 0), e(-0.725, 0.93, 0), 0.035, 0.022, 0.8), 0.03)
    govde = g.ag("govde", (-0.95, -0.03, -0.42), (1.32, 1.72, 0.42), 0.0115, 7600)
    par = [govde]
    kulak = bas - yon * 0.03 + ust * 0.045
    for z in (1, -1):
        par.append(yaprak("kulak", kulak + e(0, 0, 0.052 * z), kulak + ust * 0.07 - yon * 0.075 + e(0, 0, 0.185 * z), 0.042, 0.012, yon + ust * 0.2 + e(0, 0, 0.5 * z), 0.5))
        par.append(kure("goz", bas + yon * 0.085 + ust * 0.034 + e(0, 0, 0.056 * z), 0.0155, 0.0))
        par.append(kure("burun", bas + yon * 0.315 + ust * 0.004 + e(0, 0, 0.012 * z), 0.0205, 0.02))
    if erkek:
        B = lambda x, y, z, q=1: bas + yon * x + ust * y + e(0, 0, z * q)
        for q in (1, -1):
            # Ana dal geriye ve yana açılır, uçta taç yapar; her dalda öne bakan çatallar
            ana = [B(-0.015, 0.06, 0.045, q), B(-0.10, 0.17, 0.10, q), B(-0.23, 0.34, 0.24, q), B(-0.27, 0.54, 0.33, q), B(-0.20, 0.72, 0.36, q)]
            d = [boru("dal", ana, 0.0215, 0.012, cevre=8, cozunurluk=5)]
            for n, r in (
                ([ana[0] + ust * 0.02, B(0.09, 0.13, 0.085, q), B(0.17, 0.24, 0.10, q)], 0.0135),
                ([ana[1], B(0.03, 0.27, 0.17, q), B(0.10, 0.37, 0.20, q)], 0.012),
                ([ana[2], B(-0.10, 0.47, 0.32, q), B(-0.03, 0.57, 0.35, q)], 0.0125),
                ([ana[3] * 0.5 + ana[4] * 0.5, B(-0.33, 0.73, 0.37, q), B(-0.37, 0.83, 0.39, q)], 0.011),
                ([ana[4], B(-0.10, 0.80, 0.33, q), B(-0.03, 0.87, 0.29, q)], 0.011),
                ([ana[4], B(-0.20, 0.84, 0.42, q), B(-0.19, 0.93, 0.45, q)], 0.011),
            ):
                d.append(boru("cat", n, r, 0.0035, cevre=6, cozunurluk=4))
            for o in d:
                o["ton"] = 0.36
            par += d
    for o in par[1:]:
        o["parca"] = 1
    return bitir(ad, par, geyik_tonu(erkek, yon, bas), s)


def geyik_tonu(erkek, yon, bas):
    def f(p, n):
        x, y, z = p
        t = 0.52
        # Koyu sırt çizgisi, açık karın, sağrıda açık ayna, koyu boyun (erkek) ve bacak
        t -= 0.16 * max(0, 1 - abs(z) / 0.05) * (1 if y > 1.03 and n[1] > 0.5 else 0)
        if y > 0.6 and n[1] < -0.35:
            t += 0.24 * min(1, (-n[1] - 0.35) * 2.2)
        ayna = max(0, 1 - math.hypot((x + 0.70) / 0.12, (y - 1.0) / 0.17, z / 0.13))
        t += 0.62 * min(1, ayna * 2.6)
        if y < 0.62:
            t -= 0.10 * min(1, (0.62 - y) * 3)
        if y < 0.05:
            t = 0.04
        u = (np.array([x, y, z]) - bas) @ yon
        if erkek and 0.42 < x and u < 0 and y > 0.75:
            t -= 0.16 * min(1, (x - 0.42) * 6)
        if u > 0.2 and x > 0.6:
            t -= 0.12
        return t
    return f


# ---------- Kurt ----------
def kurt(ad, poz):
    g = Govde(0.0042, 75)
    e = A
    yatar = poz == "yatar"
    dy = -0.40 if yatar else 0.0
    g.ekle(lambda p: elips(p, e(0.20, 0.585 + dy, 0), e(0.235, 0.165, 0.118), 5), 0.05)
    g.ekle(lambda p: elips(p, e(-0.06, 0.60 + dy, 0), e(0.29, 0.128, 0.108), 3), 0.06)
    g.ekle(lambda p: elips(p, e(-0.31, 0.60 + dy, 0), e(0.17, 0.135, 0.105), -8), 0.06)
    g.ekle(lambda p: koni(p, e(0.24, 0.70 + dy, 0), e(-0.30, 0.685 + dy, 0), 0.045, 0.04, 1), 0.05)
    g.ekle(lambda p: elips(p, e(0.25, 0.56 + dy, 0.068), e(0.095, 0.155, 0.052), -10), 0.04, True)
    g.ekle(lambda p: elips(p, e(-0.33, 0.53 + dy, 0.068), e(0.115, 0.155, 0.055), 12), 0.04, True)
    bas = {"iz": e(0.625, 0.40, 0), "durur": e(0.555, 0.80, 0), "yurur": e(0.60, 0.70, 0), "yatar": e(0.545, 0.385, 0)}[poz]
    yon = {"iz": e(0.80, -0.60, 0), "durur": e(0.97, -0.24, 0), "yurur": e(0.96, -0.28, 0), "yatar": e(0.97, -0.22, 0)}[poz]
    yon = yon / np.linalg.norm(yon)
    ust = e(-yon[1], yon[0], 0)
    kok = e(0.30, 0.64 + dy, 0)
    # Kalın, tüylü boyun ve yanaklar
    g.ekle(lambda p: koni(p, kok, bas - yon * 0.05, 0.166, 0.118, 0.86), 0.07)
    g.ekle(lambda p: elips(p, bas - yon * 0.035 - ust * 0.03, e(0.078, 0.095, 0.108)), 0.04)
    g.ekle(lambda p: elips(p, bas + yon * 0.015 + ust * 0.012, e(0.088, 0.070, 0.079)), 0.025)
    g.ekle(lambda p: koni(p, bas + yon * 0.075 - ust * 0.012, bas + yon * 0.190 - ust * 0.022, 0.054, 0.037, 0.86), 0.03)
    g.ekle(lambda p: koni(p, bas + yon * 0.05 - ust * 0.045, bas + yon * 0.165 - ust * 0.050, 0.034, 0.022, 0.9), 0.02)
    if yatar:
        for z in (0.085, -0.085):
            bacak(g, [(0.24, 0.17, z), (0.20, 0.08, z * 1.05), (0.46, 0.035, z * 1.0), (0.60, 0.028, z * 0.95)], [0.06, 0.045, 0.028, 0.030])
            bacak(g, [(-0.33, 0.16, z * 1.2), (-0.14, 0.09, z * 1.9), (-0.33, 0.04, z * 1.9), (-0.17, 0.028, z * 2.0)], [0.10, 0.055, 0.032, 0.030])
    else:
        a1, a2, b1, b2 = {"durur": (0, 0, 0, 0), "yurur": (0.15, -0.13, -0.12, 0.14), "iz": (0.12, -0.08, -0.09, 0.12)}[poz]
        for z, a in ((0.072, a1), (-0.072, a2)):
            kal = max(0, a) * 0.25
            bacak(g, [(0.235, 0.52, z), (0.185 + a * 0.2, 0.43, z), (0.225 + a * 0.65, 0.225 + kal * 0.25, z * 0.95), (0.215 + a, 0.065 + kal * 0.1, z * 0.92), (0.262 + a, 0.028 + kal * 0.1, z * 0.92)], [0.064, 0.047, 0.029, 0.024, 0.027])
        for z, a in ((0.072, b1), (-0.072, b2)):
            kal = max(0, a) * 0.2
            bacak(g, [(-0.32, 0.55, z), (-0.245 + a * 0.35, 0.40, z * 1.1), (-0.425 + a * 0.65, 0.255 + kal * 0.2, z), (-0.395 + a, 0.07 + kal * 0.1, z * 0.95), (-0.345 + a, 0.028 + kal * 0.1, z * 0.95)], [0.092, 0.058, 0.026, 0.024, 0.027])
    # Gür kuyruk
    if yatar:
        k = [(-0.45, 0.22, 0), (-0.60, 0.10, 0.06), (-0.62, 0.05, 0.22), (-0.50, 0.045, 0.34)]
    else:
        k = [(-0.455, 0.635, 0), (-0.555, 0.52, 0), (-0.60, 0.38, 0), (-0.60, 0.25, 0)]
    for (a, b), (x, y) in zip(zip(k, k[1:]), ((0.036, 0.055), (0.055, 0.058), (0.058, 0.018))):
        g.ekle(lambda p, a=A(*a), b=A(*b), x=x, y=y: koni(p, a, b, x, y, 0.95), 0.03)
    govde = g.ag("govde", (-0.78, -0.03, -0.30 if not yatar else -0.45), (0.95, 1.0, 0.30 if not yatar else 0.45), 0.0085, 7200)
    par = [govde]
    kulak = bas - yon * 0.028 + ust * 0.055
    for z in (1, -1):
        par.append(yaprak("kulak", kulak + e(0, 0, 0.047 * z) - ust * 0.012, kulak + ust * 0.093 - yon * 0.012 + e(0, 0, 0.066 * z), 0.034, 0.010, yon + e(0, 0, 0.35 * z), 0.34))
        par.append(kure("goz", bas + yon * 0.082 + ust * 0.021 + e(0, 0, 0.036 * z), 0.0092, 0.0))
    par.append(kure("burun", bas + yon * 0.226 - ust * 0.010, 0.0175, 0.0))
    for o in par[1:]:
        o["parca"] = 1

    def ton(p, n):
        x, y, z = p
        y0 = y - dy
        t = 0.50 + 0.10 * math.sin(x * 9 + 1) * 0.3
        t -= 0.24 * max(0, min(1, (n[1] - 0.15) * 1.4)) * (1 if y0 > 0.55 else 0)
        t += 0.24 * max(0, min(1, (-n[1] - 0.1) * 2)) * max(0, min(1, (0.60 - y0) * 9))
        if not yatar:
            t += 0.17 * max(0, min(1, (0.46 - y) * 9))
        q = np.array([x, y, z]) - bas
        u, w = q @ yon, q @ ust
        if -0.09 < u and np.linalg.norm(q) < 0.27:
            t = 0.44
            t += 0.44 * max(0, min(1, (-0.002 - w) * 34))
            if u > 0.09 and w > -0.02:
                t = 0.36
        if x < -0.55 and (y0 < 0.36 or yatar):
            t -= 0.18
        return t
    return bitir(ad, par, ton, 1.0)


# ---------- Yalnızca fotokapan karelerinde görünen hayvanlar ----------
def tilki(ad):
    """Kurdun küçüğü: ince burun, büyük kulak, çok gür kuyruk"""
    g = Govde(0.002, 90)
    e = A
    g.ekle(lambda p: elips(p, e(0.13, 0.36, 0), e(0.16, 0.095, 0.075), 4), 0.04)
    g.ekle(lambda p: elips(p, e(-0.08, 0.365, 0), e(0.20, 0.082, 0.072)), 0.05)
    g.ekle(lambda p: elips(p, e(-0.24, 0.365, 0), e(0.11, 0.088, 0.072), -8), 0.04)
    bas, yon = e(0.36, 0.49, 0), e(0.95, -0.30, 0)
    yon = yon / np.linalg.norm(yon)
    ust = e(-yon[1], yon[0], 0)
    g.ekle(lambda p: koni(p, e(0.18, 0.39, 0), bas - yon * 0.03, 0.085, 0.062, 0.85), 0.04)
    g.ekle(lambda p: elips(p, bas - yon * 0.01, e(0.056, 0.050, 0.060)), 0.02)
    g.ekle(lambda p: koni(p, bas + yon * 0.045 - ust * 0.008, bas + yon * 0.135 - ust * 0.022, 0.029, 0.013, 0.9), 0.02)
    for z, a in ((0.045, 0.07), (-0.045, -0.06)):
        bacak(g, [(0.15, 0.32, z), (0.12 + a * 0.2, 0.25, z), (0.14 + a * 0.65, 0.13, z), (0.135 + a, 0.035, z), (0.16 + a, 0.014, z)], [0.038, 0.028, 0.017, 0.014, 0.016], 0.02)
    for z, a in ((0.045, -0.06), (-0.045, 0.07)):
        bacak(g, [(-0.24, 0.33, z), (-0.18 + a * 0.3, 0.24, z), (-0.29 + a * 0.6, 0.15, z), (-0.275 + a, 0.04, z), (-0.245 + a, 0.014, z)], [0.056, 0.036, 0.016, 0.014, 0.016], 0.02)
    k = [(-0.32, 0.39, 0), (-0.42, 0.33, 0), (-0.55, 0.25, 0), (-0.66, 0.21, 0)]
    for (a, b), (x, y) in zip(zip(k, k[1:]), ((0.024, 0.050), (0.050, 0.060), (0.060, 0.016))):
        g.ekle(lambda p, a=A(*a), b=A(*b), x=x, y=y: koni(p, a, b, x, y), 0.02)
    par = [g.ag("govde", (-0.80, -0.02, -0.18), (0.62, 0.72, 0.18), 0.0062, 14000)]
    kulak = bas - yon * 0.015 + ust * 0.03
    for z in (1, -1):
        par.append(yaprak("kulak", kulak + e(0, 0, 0.030 * z), kulak + ust * 0.085 + e(0, 0, 0.046 * z), 0.028, 0.007, yon + e(0, 0, 0.35 * z), 0.12))
        par.append(kure("goz", bas + yon * 0.047 + ust * 0.013 + e(0, 0, 0.026 * z), 0.0075, 0.0))
    par.append(kure("burun", bas + yon * 0.150 - ust * 0.018, 0.0095, 0.0))

    def ton(p, n):
        x, y, z = p
        t = 0.55
        q = np.array(p) - bas
        u, w = q @ yon, q @ ust
        if y < 0.155 and x > -0.40:
            t = 0.12
        if n[1] < -0.3 and y > 0.2:
            t = 0.85
        if np.linalg.norm(q) < 0.17 and w < -0.012 and u > -0.05:
            t = 0.98
        if x < -0.60:
            t = 0.98
        return t
    return bitir(ad, par, ton, 1.0)


def domuz(ad):
    g = Govde(0.004, 60)
    e = A
    g.ekle(lambda p: elips(p, e(0.22, 0.57, 0), e(0.34, 0.27, 0.185), 6), 0.08)
    g.ekle(lambda p: elips(p, e(-0.20, 0.53, 0), e(0.36, 0.225, 0.175), 4), 0.08)
    g.ekle(lambda p: koni(p, e(0.34, 0.80, 0), e(-0.25, 0.70, 0), 0.06, 0.05), 0.08)
    bas = e(0.62, 0.50, 0)
    yon = e(0.80, -0.60, 0)
    ust = e(0.60, 0.80, 0)
    g.ekle(lambda p: koni(p, e(0.36, 0.60, 0), bas, 0.215, 0.140, 0.80), 0.07)
    g.ekle(lambda p: koni(p, bas, bas + yon * 0.30, 0.125, 0.052, 0.78), 0.05)
    g.ekle(lambda p: koni(p, bas + yon * 0.30, bas + yon * 0.335, 0.054, 0.052, 0.95), 0.012)
    for z, a in ((0.10, 0.06), (-0.10, -0.05)):
        bacak(g, [(0.30, 0.42, z), (0.27 + a * 0.3, 0.30, z), (0.29 + a * 0.7, 0.18, z), (0.285 + a, 0.05, z), (0.31 + a, 0.02, z)], [0.10, 0.062, 0.038, 0.030, 0.033])
    for z, a in ((0.10, -0.05), (-0.10, 0.06)):
        bacak(g, [(-0.36, 0.45, z), (-0.31 + a * 0.3, 0.31, z), (-0.42 + a * 0.6, 0.20, z), (-0.40 + a, 0.05, z), (-0.37 + a, 0.02, z)], [0.14, 0.078, 0.038, 0.030, 0.033])
    g.ekle(lambda p: koni(p, e(-0.55, 0.60, 0), e(-0.62, 0.36, 0.02), 0.018, 0.012), 0.02)
    par = [g.ag("govde", (-0.75, -0.03, -0.32), (1.05, 0.95, 0.32), 0.011, 15000)]
    kulak = bas + ust * 0.10 - yon * 0.03
    for z in (1, -1):
        par.append(yaprak("kulak", kulak + e(0, 0, 0.075 * z), kulak + ust * 0.13 - yon * 0.03 + e(0, 0, 0.125 * z), 0.045, 0.012, yon + e(0, 0, 0.5 * z), 0.2))
        par.append(kure("goz", bas + yon * 0.105 + ust * 0.082 + e(0, 0, 0.066 * z), 0.0105, 0.0))
        d = boru("dis", [bas + yon * 0.21 - ust * 0.030 + e(0, 0, 0.045 * z), bas + yon * 0.225 + ust * 0.005 + e(0, 0, 0.066 * z), bas + yon * 0.215 + ust * 0.045 + e(0, 0, 0.070 * z)], 0.009, 0.003, cevre=8)
        d["ton"] = 1.0
        par.append(d)
        par.append(kure("burun", bas + yon * 0.383 + e(0, 0, 0.017 * z), 0.011, 0.0))
    return bitir(ad, par, lambda p, n: 0.42 - 0.2 * max(0, n[1]) - (0.2 if p[1] < 0.3 else 0) + (0.15 if n[1] < -0.4 else 0), 1.0)


def tavsan(ad):
    g = Govde(0.0012, 130)
    e = A
    g.ekle(lambda p: elips(p, e(-0.03, 0.125, 0), e(0.155, 0.092, 0.068), 12), 0.03)
    g.ekle(lambda p: elips(p, e(-0.115, 0.105, 0.040), e(0.070, 0.075, 0.034)), 0.02, True)
    g.ekle(lambda p: koni(p, e(-0.13, 0.022, 0.048), e(-0.02, 0.016, 0.050), 0.020, 0.017), 0.015, True)
    bas, yon = e(0.165, 0.175, 0), e(0.86, -0.50, 0)
    ust = e(0.50, 0.86, 0)
    g.ekle(lambda p: koni(p, e(0.07, 0.14, 0), bas, 0.060, 0.042), 0.03)
    g.ekle(lambda p: elips(p, bas, e(0.044, 0.040, 0.036)), 0.02)
    g.ekle(lambda p: koni(p, bas + yon * 0.02, bas + yon * 0.055, 0.030, 0.021, 0.95), 0.015)
    g.ekle(lambda p: koni(p, e(0.085, 0.10, 0.030), e(0.105, 0.018, 0.026), 0.020, 0.011), 0.015, True)
    g.ekle(lambda p: elips(p, e(-0.195, 0.13, 0), e(0.026, 0.026, 0.022)), 0.012)
    par = [g.ag("govde", (-0.26, -0.01, -0.13), (0.29, 0.30, 0.13), 0.0033, 14000)]
    k = bas - yon * 0.016 + ust * 0.028
    for z in (1, -1):
        par.append(yaprak("kulak", k + e(0, 0, 0.012 * z), k + ust * 0.115 - yon * 0.050 + e(0, 0, 0.036 * z), 0.017, 0.004, yon + e(0, 0, 0.7 * z), 0.45))
        par.append(kure("goz", bas + yon * 0.016 + ust * 0.010 + e(0, 0, 0.0325 * z), 0.0088, 0.0))
    par.append(kure("burun", bas + yon * 0.076, 0.0055, 0.25))
    return bitir(ad, par, lambda p, n: 0.5 - 0.12 * max(0, n[1]) + (0.42 if n[1] < -0.35 or p[0] < -0.195 else 0), 1.0)


def bitir(ad, par, ton, olcek):
    """Post tonu ve bacak evresi köşe rengine yazılır, ortam gölgesiyle birleşir"""
    for o in par:
        m = o.data
        a = m.color_attributes.new("ton", "FLOAT_COLOR", "POINT")
        for i, v in enumerate(m.vertices):
            p = (v.co.x, v.co.z, -v.co.y)
            if "ton" in o:
                t, b = o["ton"], 0.0
            else:
                n = (v.normal.x, v.normal.z, -v.normal.y)
                t = min(1, max(0, ton(p, n)))
                b = 0.0
            a.data[i].color = (1, t, b, 1)
    for o in par:
        duzgun(o)
    o = birlestir(par, ad)
    # Ortam gölgesi: zemin de gölgeler
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, 0))
    yer = bpy.context.object
    ortam_golgesi([o], 0.7, ornek=32, guc=0.85)
    bpy.data.objects.remove(yer)
    c, t = o.data.color_attributes["Color"], o.data.color_attributes["ton"]
    for i in range(len(o.data.vertices)):
        c.data[i].color = (c.data[i].color[0], t.data[i].color[1], t.data[i].color[2], 1)
    o.data.color_attributes.remove(t)
    o.data.color_attributes.active_color = o.data.color_attributes["Color"]
    for v in o.data.vertices:
        v.co *= olcek
    o.name = o.data.name = ad
    o.hide_render = True
    return o


if __name__ == "__main__":
    sifirla()
    l = [
        geyik("geyik-erkek", True, "durur"), geyik("geyik-disi", False, "durur"), geyik("geyik-otlar", False, "otlar"), geyik("geyik-yurur", False, "yurur"),
        kurt("kurt-durur", "durur"), kurt("kurt-yurur", "yurur"), kurt("kurt-iz", "iz"), kurt("kurt-yatar", "yatar"),
    ]
    # Uzaktaki geyikler az üçgenlidir
    for o in l[:4]:
        k = o.copy()
        k.data = o.data.copy()
        bpy.context.collection.objects.link(k)
        azalt(k, 1500)
        k.name = k.data.name = o.name + "-uzak"
        l.append(k)
    kaydet(l, HEDEF / "b8-hayvan.glb")
