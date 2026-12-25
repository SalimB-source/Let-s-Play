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

SORTIE = Path(sys.argv[1]); LARGEUR = int(sys.argv[2]) if len(sys.argv) > 2 else 1400
ECH = int(sys.argv[3]) if len(sys.argv) > 3 else 160

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Dimensions : L en x, P en y, corps jusqu'à H, puis un couvercle en arc.
L, P, H = 3.3, 2.1, 1.0
FLECHE = .62
RAYON = ((P / 2) ** 2 + FLECHE ** 2) / (2 * FLECHE)
Z0 = H + .09 + FLECHE - RAYON
DEMI = math.asin(P / 2 / RAYON)

# ── Matières ────────────────────────────────────────────────────────────────
def matiere(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    n = m.node_tree; return m, n.nodes, n.links, n.nodes['Principled BSDF']

def rampe(nodes, stops):
    r = nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for el, (p, c) in zip(e, stops): el.position = p; el.color = (*c, 1)
    return r

def bois():
    m, N, K, b = matiere('ebene')
    c = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.1, 15, 15)
    inf = N.new('ShaderNodeObjectInfo'); dec = N.new('ShaderNodeVectorMath'); dec.operation = 'ADD'
    ech = N.new('ShaderNodeVectorMath'); ech.operation = 'SCALE'; ech.inputs[0].default_value = (7, 3, 5)
    K.new(inf.outputs['Random'], ech.inputs['Scale']); K.new(c.outputs['Object'], dec.inputs[0]); K.new(ech.outputs[0], dec.inputs[1]); K.new(dec.outputs[0], mp.inputs[0])
    g = N.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 2.2; g.inputs['Detail'].default_value = 9; g.inputs['Distortion'].default_value = .9; K.new(mp.outputs[0], g.inputs[0])
    r = rampe(N, [(.3, (.007, .003, .002)), (.5, (.045, .017, .009)), (.66, (.12, .044, .018)), (.8, (.03, .011, .006))]); K.new(g.outputs[0], r.inputs[0])
    K.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .42
    b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .24
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .03; K.new(g.outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    return m

def or_vieilli(nom, clair, sombre, rug, martele=.12):
    m, N, K, b = matiere(nom); b.inputs['Metallic'].default_value = 1
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .09; ao.samples = 8
    c = N.new('ShaderNodeTexCoord'); g = N.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 7; g.inputs['Detail'].default_value = 8; K.new(c.outputs['Object'], g.inputs[0])
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = .5; mu.inputs[2].default_value = -.25; K.new(g.outputs[0], mu.inputs[0])
    ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; K.new(ao.outputs['AO'], ad.inputs[0]); K.new(mu.outputs[0], ad.inputs[1])
    r = rampe(N, [(.32, (.02, .008, .003)), (.62, sombre), (.9, clair)]); K.new(ad.outputs[0], r.inputs[0]); K.new(r.outputs[0], b.inputs['Base Color'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs[3].default_value = rug - .1; rr.inputs[4].default_value = rug + .16; K.new(g.outputs[0], rr.inputs[0]); K.new(rr.outputs[0], b.inputs['Roughness'])
    v = N.new('ShaderNodeTexNoise'); v.inputs['Scale'].default_value = 26; v.inputs['Detail'].default_value = 4; K.new(c.outputs['Object'], v.inputs[0])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = martele; bp.inputs['Distance'].default_value = .02; K.new(v.outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    return m

BOIS = bois()
OR = or_vieilli('or', (1, .66, .25), (.5, .24, .06), .27)
FILET = or_vieilli('filet', (1, .72, .32), (.62, .32, .09), .22, .05)
EMAIL, _n, _k, b = matiere('email'); b.inputs['Base Color'].default_value = (.045, .008, .008, 1); b.inputs['Roughness'].default_value = .2; b.inputs['Coat Weight'].default_value = 1
GEMME, _n, _k, GB = matiere('gemme'); GB.inputs['Base Color'].default_value = (1, .16, .008, 1); GB.inputs['Roughness'].default_value = .05; GB.inputs['Emission Color'].default_value = (1, .15, .004, 1); GB.inputs['Emission Strength'].default_value = .55
JOINT, _n, _k, JB = matiere('joint'); JB.inputs['Base Color'].default_value = (.004, .002, .001, 1); JB.inputs['Emission Color'].default_value = (1, .3, .035, 1); JB.inputs['Emission Strength'].default_value = 0

# ── Outils ──────────────────────────────────────────────────────────────────
def objet(nom, verts, faces, mat, biseau=.015, seg=3, lisse=True):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(v) for v in verts], [], faces); me.validate(); me.update()
    o = bpy.data.objects.new(nom, me); scene.collection.objects.link(o); me.materials.append(mat)
    bpy.context.view_layer.objects.active = o
    if biseau:
        mo = o.modifiers.new('b', 'BEVEL'); mo.width = biseau; mo.segments = seg; mo.limit_method = 'ANGLE'; mo.angle_limit = math.radians(38); mo.harden_normals = True
    for p in me.polygons: p.use_smooth = lisse
    return o

def pave(x0, x1, y0, y1, z0, z1, mat, biseau=.015):
    v = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
    return objet('pave', v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], mat, biseau)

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

def fil(points, rayon, mat, ferme=False, matrice=None):
    c = bpy.data.curves.new('fil', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = rayon; c.bevel_resolution = 3; c.materials.append(mat)
    s = c.splines.new('POLY'); s.points.add(len(points) - 1); s.use_cyclic_u = ferme
    for p, q in zip(s.points, points): p.co = (*q, 1)
    o = bpy.data.objects.new('fil', c); scene.collection.objects.link(o)
    if matrice: o.matrix_world = matrice
    return o

def rivet(p, n, r=.036):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=r)
    o = bpy.context.object; o.data.materials.append(FILET); bpy.ops.object.shade_smooth()
    o.matrix_world = Matrix.Translation(p) @ Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, .62, 1))

def disque(r, h, matrice, mat, seg=96, biseau=.012):
    v = [(math.cos(2 * math.pi * i / seg) * r, math.sin(2 * math.pi * i / seg) * r, z) for z in (0, h) for i in range(seg)]
    f = [tuple(reversed(range(seg))), tuple(range(seg, 2 * seg))] + [(i, (i + 1) % seg, seg + (i + 1) % seg, seg + i) for i in range(seg)]
    o = objet('disque', v, f, mat, biseau); o.matrix_world = matrice; return o

def tore(R, r, matrice, mat):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=120, minor_segments=16)
    o = bpy.context.object; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); o.matrix_world = matrice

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

# ── Le médaillon au sablier ─────────────────────────────────────────────────
M = Matrix.Translation(arc(0, -.02))
disque(.56, .1, M, OR, biseau=.03); tore(.55, .036, M @ Matrix.Translation((0, 0, .1)), FILET)
disque(.47, .115, M, EMAIL, biseau=.008); tore(.46, .02, M @ Matrix.Translation((0, 0, .115)), FILET); tore(.375, .009, M @ Matrix.Translation((0, 0, .116)), FILET)
for k in range(24):
    a = k * math.pi / 12; c, s = math.cos(a), math.sin(a)
    fil([(c * .395, s * .395, .117), (c * (.44 if k % 6 else .45), s * (.44 if k % 6 else .45), .117)], .011 if k % 6 == 0 else .006, FILET, matrice=M)
for k in range(16):
    a = (k + .5) * math.pi / 8; rivet(M @ Vector((math.cos(a) * .513, math.sin(a) * .513, .1)), Vector((0, 0, 1)), .02)
Zs = .125
for sy in (-1, 1): fil([(-.16, sy * .255, Zs), (.16, sy * .255, Zs)], .024, FILET, matrice=M); fil([(-.125, sy * .215, Zs), (.125, sy * .215, Zs)], .012, FILET, matrice=M)
def verre(s): return [(s * (.018 + .105 * math.sin(min(1, abs(y) / .2) * math.pi / 2) ** 1.5), y, Zs) for y in [(-.2 + .4 * i / 40) for i in range(41)]]
for s in (-1, 1): fil(verre(s), .014, FILET, matrice=M)
SABLE, _n, _k, SB = matiere('sable'); SB.inputs['Base Color'].default_value = (1, .26, .02, 1); SB.inputs['Emission Color'].default_value = (1, .24, .012, 1); SB.inputs['Emission Strength'].default_value = .5
def sable(pts):
    n = len(pts); o = objet('sable', [(x, y, z) for z in (.11, .134) for x, y in pts], [tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], SABLE, 0, lisse=False); o.matrix_world = M
sable([(-.09, -.195), (.09, -.195), (.055, -.12), (0, -.085), (-.055, -.12)]); sable([(0, .02), (.05, .1), (-.05, .1)])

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
def lampe(pos, cible, taille, force, teinte, taille_y=None):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = force; d.color = teinte; d.size = taille
    if taille_y: d.shape = 'RECTANGLE'; d.size_y = taille_y
    o = bpy.data.objects.new('l', d); scene.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(cible) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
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
