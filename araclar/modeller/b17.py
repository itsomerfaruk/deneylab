"""B17: gövde, akciğerler, damarlar ve kalbin kesiti.

Kaynak: HuBMAP CCF 3D Reference Object Library v1.2 (CC BY 4.0), erkek organ modelleri:
VH_M_Heart, VH_M_Blood_Vasculature, VH_M_Lung, VH_M_Skin. Kol ve boyun damarlarının uzantıları bizim çizimimizdir.
Çalıştırma: KAYNAK=/indirilen/klasor GLTFPACK=/yol/gltfpack python3 araclar/modeller/b17.py
"""
import math

import bpy
import bmesh
from mathutils import Vector

from ortak import KOK, azalt, birlestir, bmesh_ile, boru, degistirici, duzgun, kaydet, kaynat, ortam_golgesi, sifirla, yukle

HEDEF = KOK / "src/moduller/b17/sahne"
KALP, DAMAR, AKCIGER, DERI = (f"v1.2-VH_M_{x}.glb" for x in ("Heart", "Blood_Vasculature", "Lung", "Skin"))

# ---------- 1. Gövde ----------
sifirla()
deri = yukle(DERI)[0]
kaynat(deri, 1e-5)


def kirp(bm):
    # Gövde kalça hizasında biter; kollar bütündür. Tepedeki düz kesik kubbeyle kapatılır.
    sil = [v for v in bm.verts if v.co.z < 0.045 and abs(v.co.x) < 0.27]
    bmesh.ops.delete(bm, geom=sil, context="VERTS")
    for v in bm.verts:
        if v.co.z > 0.9:
            r = math.hypot(v.co.x, (v.co.y + 0.012) * 0.8) / 0.062
            v.co.z += 0.016 * max(0, 1 - r * r)


bmesh_ile(deri, kirp)
degistirici(deri, "SMOOTH", factor=0.5, iterations=4)
azalt(deri, 15000)
deri.name = "deri"

akc = []
for yan, d in (("sag", "right_.*segment"), ("sol", "left_.*segment")):
    o = birlestir(yukle(AKCIGER, d), f"akciger-{yan}")
    # Bölütler açık yüzeylerdir; kenarları kaynatılır, köşe sayısı zaten azdır
    kaynat(o, 2e-4)
    degistirici(o, "SMOOTH", factor=0.4, iterations=2)
    akc.append(o)
bronslar = birlestir(yukle(AKCIGER, "_bronchus$|carina|posterior_basal$"), "bronslar")
azalt(bronslar, 13000)
soluk = birlestir(yukle(AKCIGER, "tracheal_cartilage|VH_M_trachea$|thyroid|cricoid"), "soluk-borusu")
azalt(soluk, 5000)

yurek = []
for ad, d, n in (("d-sol-karincik", "left_ventricle", 2600), ("d-sag-karincik", "right_ventricle", 2600), ("d-sag-kulakcik", "right_cardiac_atrium", 2600), ("d-sol-kulakcik", "left_cardiac_atrium", 2600)):
    o = birlestir(yukle(KALP, d), ad)
    azalt(o, n)
    yurek.append(o)

KOL = [(0.075, 0.617, -0.006), (0.14, 0.598, -0.02), (0.195, 0.54, -0.026), (0.232, 0.455, -0.022), (0.262, 0.365, -0.02), (0.30, 0.285, -0.018), (0.35, 0.192, -0.015), (0.395, 0.105, 0.0), (0.43, 0.055, 0.008)]


def kaydir(l, dx=0.0, dy=0.0, dz=0.0):
    return [(x + dx, y + dy, z + dz) for x, y, z in l]


def ayna(l):
    return [(-x, y, z) for x, y, z in l]


def parmaklar(kok, r, dz):
    """Önkol ve elde dallanan ince damarlar"""
    l = []
    x, y, z = kok
    for i, (ax, ay) in enumerate(((0.035, 0.045), (0.055, 0.015), (0.06, -0.02), (0.048, -0.05), (0.02, -0.07))):
        l.append(boru(f"p{i}", [(x, y, z), (x + ax * 0.45, y + ay * 0.45, z + 0.012), (x + ax, y + ay, z + 0.022 + dz)], r, r * 0.45, cevre=6, cozunurluk=4))
    return l


def aynala(o):
    k = o.copy()
    k.data = o.data.copy()
    bpy.context.collection.objects.link(k)

    def f(bm):
        for v in bm.verts:
            v.co.x *= -1
        bmesh.ops.reverse_faces(bm, faces=bm.faces)

    bmesh_ile(k, f)
    return k


kol_a = [boru("ka", [(0.026, 0.606, 0.006), *KOL], 0.0052, 0.0024)] + parmaklar(KOL[-1], 0.0018, 0)
kol_a += [aynala(o) for o in kol_a]
sag_bag = boru("sb", [(-0.026, 0.603, 0.024), (-0.04, 0.612, 0.012), (-0.075, 0.617, -0.006)], 0.0058, 0.0052)
boyun_a = [boru("ba", [(0.031, 0.675, 0.03), (0.034, 0.72, 0.02), (0.036, 0.765, 0.012), (0.03, 0.80, 0.02)], 0.0036, 0.002)]
boyun_a += [boru("bs", [(-0.024, 0.604, 0.026), (-0.03, 0.65, 0.03), (-0.034, 0.72, 0.02), (-0.036, 0.765, 0.012), (-0.03, 0.80, 0.02)], 0.0042, 0.002)]
# Kalçaya inen dallar
kalca_a = [boru("ia", [(0.012, 0.195, 0.022), (0.035 * y, 0.14, 0.012), (0.075 * y, 0.08, 0.02), (0.088 * y, 0.05, 0.035)], 0.0065, 0.0045) for y in (1, -1)]
atar = birlestir(yukle(DAMAR, "ascending_aorta|aortic_arch|descending_aorta|subclavian_artery|carotid_artery|brachiocephalic_artery|renal_artery|celiac|splenic_artery|common_hepatic_artery|superior_mesenteric_artery")
                 + kol_a + [sag_bag] + boyun_a + kalca_a, "atardamar")
azalt(atar, 13000)

KOLV = kaydir(KOL, 0.004, 0.014, 0.012)
kol_v = [boru("kv", [(0.045, 0.61, 0.032), *KOLV], 0.0066, 0.003)] + parmaklar(KOLV[-1], 0.002, 0.008)
kol_v += [aynala(o) for o in kol_v]
boyun_v = [boru("bv", [(0.046 * y, 0.606, 0.03), (0.05 * y, 0.66, 0.022), (0.05 * y, 0.72, 0.006), (0.046 * y, 0.785, 0.004)], 0.0062, 0.0035) for y in (1, -1)]
kalca_v = [boru("iv", [(-0.022, 0.185, -0.002), (0.03 * y, 0.13, -0.008), (0.082 * y, 0.075, 0.008), (0.1 * y, 0.05, 0.026)], 0.008, 0.0055) for y in (1, -1)]
toplar = birlestir(yukle(DAMAR, "vena_cava|brachiocephalic_vein|renal_vein|hepatic_vein") + kol_v + boyun_v + kalca_v, "toplardamar")
azalt(toplar, 11000)
ak_atar = birlestir(yukle(DAMAR, "pulmonary_trunk|pulmonary_artery"), "akciger-atardamari")
azalt(ak_atar, 4200)
ak_toplar = birlestir(yukle(DAMAR, "pulmonary_vein"), "akciger-toplardamari")
azalt(ak_toplar, 3400)
tac = birlestir(yukle(DAMAR, "coronary|descending_artery|marginal_(branch|artery)$|cardiac_vein|diagonal|coronary_sinus|left_marginal|right_marginal"), "tac-damarlari")
azalt(tac, 6000)

hepsi = [deri, *akc, bronslar, soluk, *yurek, atar, toplar, ak_atar, ak_toplar, tac]
for o in hepsi:
    duzgun(o)
deri.hide_render = True
for o in (*akc, bronslar, soluk):
    o.hide_render = True
ortam_golgesi([*yurek, atar, toplar, ak_atar, ak_toplar, tac], 0.03, guc=0.8)
kaydet([deri, *akc, bronslar, soluk], HEDEF / "b17-govde.glb", renkli=False)
kaydet([*yurek, atar, toplar, ak_atar, ak_toplar, tac], HEDEF / "b17-damar.glb")

# ---------- 2. Kalbin kesiti ----------
sifirla()
EGIM = 0.59
SABIT = 0.312
n = Vector((0, -1, EGIM)).normalized()


def kes(o, sabit, kaydirma=0.0):
    """Öndeki yarı kalkar; kesilen duvar kapanır ve 'kesit' malzemesini alır."""
    o.data.materials.clear()
    for ad in ("doku", "kesit"):
        o.data.materials.append(bpy.data.materials.get(ad) or bpy.data.materials.new(ad))

    def f(bm):
        d = (sabit + kaydirma) / math.sqrt(1 + EGIM * EGIM)
        r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=n * d, plane_no=n, clear_outer=True)
        k = [e for e in r["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
        for y in bmesh.ops.triangle_fill(bm, edges=k, use_beauty=True, normal=n)["geom"]:
            if isinstance(y, bmesh.types.BMFace):
                y.material_index = 1
                if y.normal.dot(n) < 0:
                    y.normal_flip()

    bmesh_ile(o, f)


parca = []
for ad, d, adet, sabit in (
    ("sol-karincik", "left_ventricle", 9000, SABIT),
    ("sag-karincik", "right_ventricle", 11000, SABIT),
    ("bolme", "septum", 5000, SABIT + 0.0006),
    ("sag-kulakcik", "right_cardiac_atrium", 11000, SABIT),
    ("sol-kulakcik", "left_cardiac_atrium", 9000, SABIT - 0.011),
    ("kaslar", "papillary", 1600, SABIT),
    ("kapak-uclu", "tricuspid", 4000, SABIT + 0.0003),
    ("kapak-ikili", "mitral", 3600, SABIT + 0.0003),
):
    o = birlestir(yukle(KALP, d), ad)
    azalt(o, adet)
    kes(o, sabit)
    parca.append(o)
for ad, d, adet in (("kapak-aort", "aortic_valve", 2400), ("kapak-akciger", "pulmonary_valve", 3600)):
    o = birlestir(yukle(KALP, d), ad)
    azalt(o, adet)
    parca.append(o)
for o in parca:
    duzgun(o, 1 if len(o.data.materials) > 1 else None)
ortam_golgesi(parca, 0.022, guc=0.9)
kaydet(parca, HEDEF / "b17-kesit.glb")
