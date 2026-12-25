#!/usr/bin/env python3
"""Modélise et rend le Coffret du Souk (Blender Cycles, sans interface).

    pip install bpy                                  # Blender en module Python
    python3 tools/coffret/rendre-coffret.py SORTIE [largeur] [échantillons]

Écrit `SORTIE/coffret.png` (fermé) et `SORTIE/coffret-eveille.png` (la même
image, la lumière filtrant par la jointure et les gravures), sur fond
transparent. Tout est construit ici : aucun modèle ni texture externes.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

from atelier import (BOIS, EMAIL, FILET, GB, GEMME, JB, JOINT, OR, SB, fil, lampe, medaillon, objet, pave, rivet, scene, tore)

SORTIE = Path(sys.argv[1]); LARGEUR = int(sys.argv[2]) if len(sys.argv) > 2 else 1400
ECH = int(sys.argv[3]) if len(sys.argv) > 3 else 160

# Dimensions : L en x, P en y, corps jusqu'à H, puis un couvercle en arc.
L, P, H = 3.3, 2.1, 1.0
FLECHE = .62
RAYON = ((P / 2) ** 2 + FLECHE ** 2) / (2 * FLECHE)
Z0 = H + .09 + FLECHE - RAYON
DEMI = math.asin(P / 2 / RAYON)

def arc(a, r=0, x=0):
    """Point du couvercle à l'angle `a` (0 = faîte), décalé de `r` vers l'extérieur."""
    return Vector((x, math.sin(a) * (RAYON + r), Z0 + math.cos(a) * (RAYON + r)))

def bande_arc(x0, x1, a0, a1, r0, r1, mat, pas=28, biseau=.012):
    v, f = [], []
    for i in range(pas + 1):
        a = a0 + (a1 - a0) * i / pas
        v += [arc(a, r0, x0), arc(a, r0, x1), arc(a, r1, x1), arc(a, r1, x0)]
        if i:
            k = (i - 1) * 4
            f += [(k + j, k + (j + 1) % 4, k + 4 + (j + 1) % 4, k + 4 + j) for j in range(4)]
    f += [(3, 2, 1, 0), tuple(pas * 4 + j for j in range(4))]
    return objet('arc', v, f, mat, biseau)

# ── Le corps ────────────────────────────────────────────────────────────────
nb = 4
for i in range(nb):
    z0, z1 = .1 + (H - .1) * i / nb, .1 + (H - .1) * (i + 1) / nb
    pave(-L / 2, L / 2, -P / 2, P / 2, z0 + .006, z1 - .006, BOIS, .022)
pave(-L / 2 - .07, L / 2 + .07, -P / 2 - .07, P / 2 + .07, 0, .13, OR, .03)
pave(-L / 2 - .045, L / 2 + .045, -P / 2 - .045, P / 2 + .045, H - .1, H, OR, .018)
pave(-L / 2 + .02, L / 2 - .02, -P / 2 + .02, P / 2 - .02, H, H + .09, JOINT, 0)
# ── Le couvercle : douves de bois, cerclages, rebord ────────────────────────
douves = 9
for i in range(douves):
    a0, a1 = -DEMI + 2 * DEMI * i / douves, -DEMI + 2 * DEMI * (i + 1) / douves
    bande_arc(-L / 2, L / 2, a0 + .004, a1 - .004, -.14, 0, BOIS, 6, .02)
for s in (-1, 1):                                       # les joues du couvercle
    n = 40; v = [arc(-DEMI + 2 * DEMI * i / n, -.03, s * (L / 2 - .05)) for i in range(n + 1)]
    v += [p + Vector((s * .04, 0, 0)) for p in v]; m = n + 1
    objet('joue', v, [tuple(range(m)), tuple(reversed(range(m, 2 * m)))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)], BOIS, 0, lisse=False)
pave(-L / 2 - .06, L / 2 + .06, -P / 2 - .06, -P / 2 + .1, H + .045, H + .17, OR, .02)
pave(-L / 2 - .06, L / 2 + .06, P / 2 - .1, P / 2 + .06, H + .045, H + .17, OR, .02)
for s in (-1, 1): pave(min(s * (L / 2 + .06), s * (L / 2 - .08)), max(s * (L / 2 + .06), s * (L / 2 - .08)), -P / 2 + .1, P / 2 - .1, H + .045, H + .17, OR, .02)

XB = .98                                                # l'axe des deux grandes sangles
for xc, dl in ((-XB, .15), (XB, .15), (-L / 2 + .07, .13), (L / 2 - .07, .13)):
    bande_arc(xc - dl, xc + dl, -DEMI - .01, DEMI + .01, -.03, .05, OR)
    for s in (-1, 1): bande_arc(xc + s * dl - .022, xc + s * dl + .022, -DEMI - .01, DEMI + .01, -.03, .082, FILET, biseau=.016)
    pave(xc - dl, xc + dl, -P / 2 - .05, -P / 2 + .02, .1, H - .06, OR, .015)
    for s in (-1, 1): pave(xc + s * dl - .022, xc + s * dl + .022, -P / 2 - .08, -P / 2 + .02, .1, H - .06, FILET, .014)
    for k in range(9):
        a = -DEMI * .92 + 2 * DEMI * .92 * k / 8; rivet(arc(a, .05, xc), arc(a, 1, 0) - arc(a, 0, 0))
    for z in (.27, .52, .77): rivet(Vector((xc, -P / 2 - .05, z)), Vector((0, -1, 0)))
    # Une torsade gravée court entre les rivets.
    for sg in (-1, 1): fil([arc(-DEMI * .95 + 2 * DEMI * .95 * k / 240, .052, xc + sg * .062 * math.cos(k / 240 * 8 * math.pi)) for k in range(241)], .0085, FILET)

# ── Les gravures du couvercle : étoiles à huit branches et arabesques ───────
def sur_arc(x, s, r=.004): return arc(s / RAYON, r, x)
def ligne_arc(pts, rayon=.011, ferme=True, mat=None):
    fin = []
    n = len(pts)
    for i in range(n if ferme else n - 1):
        (x0, s0), (x1, s1) = pts[i], pts[(i + 1) % n]
        fin += [sur_arc(x0 + (x1 - x0) * t / 8, s0 + (s1 - s0) * t / 8) for t in range(8)]
    if not ferme: fin.append(sur_arc(*pts[-1]))
    return fil(fin, rayon, mat or FILET, ferme)
def etoile(cx, cs, r):
    for d in (0, math.pi / 4):
        ligne_arc([(cx + r * math.cos(d + k * math.pi / 2), cs + r * math.sin(d + k * math.pi / 2)) for k in range(4)])
    ligne_arc([(cx + r * .42 * math.cos(k * math.pi / 12), cs + r * .42 * math.sin(k * math.pi / 12)) for k in range(24)], .009)
    rivet(sur_arc(cx, cs, .01), sur_arc(cx, cs, 1) - sur_arc(cx, cs, 0), .026)
def volute(cx, cs, r, sx, ss):
    ligne_arc([(cx + sx * r * (1 - k / 44) * math.cos(k * .22), cs + ss * r * (1 - k / 44) * math.sin(k * .22)) for k in range(38)], .0105, False)
bord = RAYON * DEMI
for sx in (-1, 1):
    xm = sx * 1.315
    for cs in (-.72, -.24, .24, .72): etoile(xm, cs, .135)
    for cs in (-.48, 0, .48): ligne_arc([(xm - .13, cs), (xm, cs - .06), (xm + .13, cs), (xm, cs + .06)], .008)
    # Cadre et volutes du panneau central, autour du médaillon.
    for ss in (-1, 1):
        volute(sx * .56, ss * .74, .2, sx, ss); volute(sx * .27, ss * .97, .08, -sx, ss); volute(sx * .7, ss * .3, .1, sx, -ss)
        ligne_arc([(0, ss * (bord - .14)), (sx * .76, ss * (bord - .14)), (sx * .76, 0)], .012, False)
        # Une tige en S relie les volutes et porte trois feuilles.
        tige = [(sx * (.7 - .5 * t / 30), ss * (.42 + .44 * t / 30 + .07 * math.sin(t / 30 * 2 * math.pi))) for t in range(31)]
        ligne_arc(tige, .0105, False)
        for t, k in ((6, 1), (15, -1), (24, 1)):
            x, y = tige[t]; dx, dy = sx * -.05 * k, ss * .1 * k
            ligne_arc([(x, y), (x + dx + dy * .3, y + dy * .55), (x + dx * 1.3, y + dy * 1.25), (x + dx - dy * .3, y + dy * .55)], .0085)
        if sx > 0: etoile(0, ss * .82, .105)

medaillon(Matrix.Translation(arc(0, -.02)))

# ── La serrure ──────────────────────────────────────────────────────────────
F = Matrix.Translation((0, -P / 2 - .03, H - .12)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
def ecu(e, z0, z1, mat, bis):
    pts = []
    for i in range(48):
        t = 2 * math.pi * i / 48; r = e * (1 + .13 * math.cos(4 * t) + .06 * math.cos(8 * t)); pts.append((r * math.cos(t) * .95, r * math.sin(t) * 1.08))
    n = 48; o = objet('ecu', [(x, y, z) for z in (z0, z1) for x, y in pts], [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, bis); o.matrix_world = F
    fil([(x * .93, y * .93, z1) for x, y in pts], .014, FILET, True, F)
ecu(.36, 0, .09, OR, .02); ecu(.25, .05, .12, EMAIL, .01)
tore(.13, .026, F @ Matrix.Translation((0, 0, .13)), FILET)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.115); g = bpy.context.object; g.data.materials.append(GEMME); g.matrix_world = F @ Matrix.Translation((0, 0, .13)) @ Matrix.Diagonal((1, 1, .7, 1))
for t in range(4): a = math.pi / 4 + t * math.pi / 2; rivet(F @ Vector((math.cos(a) * .29, math.sin(a) * .31, .09)), Vector((0, -1, 0)), .028)
# Étoiles gravées sur la façade.
for sx in (-1, 1):
    for cx, r in ((.6, .2),):
        for d in (0, math.pi / 4): fil([(sx * cx + r * math.cos(d + k * math.pi / 2), -P / 2 - .004, .53 + r * math.sin(d + k * math.pi / 2)) for k in range(4)], .011, FILET, True)
        fil([(sx * cx + r * .4 * math.cos(k * math.pi / 12), -P / 2 - .004, .53 + r * .4 * math.sin(k * math.pi / 12)) for k in range(24)], .009, FILET, True)
        rivet(Vector((sx * cx, -P / 2 - .004, .53)), Vector((0, -1, 0)), .026)

# ── Cornières sculptées ─────────────────────────────────────────────────────
for sx in (-1, 1):
    for z0, z1 in ((.0, .36), (H - .3, H + .02)):
        x = sx * (L / 2); pave(min(x + sx * .09, x - sx * .3), max(x + sx * .09, x - sx * .3), -P / 2 - .095, -P / 2 + .2, z0, z1, OR, .03)
        rivet(Vector((x - sx * .12, -P / 2 - .095, (z0 + z1) / 2)), Vector((0, -1, 0)), .05)

# ── Lumière, caméra, rendu ──────────────────────────────────────────────────
lampe((-3.6, 3.2, 4.6), (0, 0, 1), 1.5, 330, (1, .68, .36)); lampe((3.8, 2.9, 4.4), (0, 0, 1), 1.3, 250, (1, .62, .3))
lampe((0, -4.6, 3.4), (0, 0, .7), 3.6, 150, (1, .8, .6), 1); lampe((-4.6, -2.4, 1.6), (0, 0, .7), .7, 60, (1, .6, .3), 2.6); lampe((4.6, -2.4, 1.8), (0, 0, .7), .7, 45, (.6, .7, 1), 2.6)
lampe((0, .2, 6.5), (0, 0, 1), .5, 60, (1, .9, .75), 4)
w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .028, .018, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); scene.collection.objects.link(cam); scene.camera = cam
cd.lens = 102; el = math.radians(56); dist = 11.2; vise = Vector((0, -.14, .74))
cam.location = vise + Vector((0, -math.cos(el), math.sin(el))) * dist; cam.rotation_euler = (vise - cam.location).to_track_quat('-Z', 'Y').to_euler()
r = scene.render; r.engine = 'CYCLES'; r.film_transparent = True; r.resolution_x = LARGEUR; r.resolution_y = round(LARGEUR * .76)
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
scene.cycles.samples = ECH; scene.cycles.use_denoising = True; scene.cycles.max_bounces = 6; scene.cycles.device = 'CPU'
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Punchy'; scene.view_settings.exposure = .2
r.use_persistent_data = True
r.filepath = str(SORTIE / 'coffret.png'); bpy.ops.render.render(write_still=True)
# L'éveil : la même scène, la lumière filtre par la jointure et les gravures.
JB.inputs['Emission Strength'].default_value = 26; GB.inputs['Emission Strength'].default_value = 3; SB.inputs['Emission Strength'].default_value = 3
fb = FILET.node_tree.nodes['Principled BSDF']; fb.inputs['Emission Color'].default_value = (1, .24, .015, 1); fb.inputs['Emission Strength'].default_value = .42
r.filepath = str(SORTIE / 'coffret-eveille.png'); bpy.ops.render.render(write_still=True)
