#!/usr/bin/env python3
"""Modélise et rend les cinq coffres de quête (Blender Cycles, sans interface).

    pip install bpy                                  # Blender en module Python
    python3 tools/coffret/rendre-coffres.py GENRE SORTIE [largeur] [échantillons]

GENRE vaut bronze, argent, or, royal ou legende. Écrit `SORTIE/coffre-GENRE.png`
(fermé) et `SORTIE/coffre-GENRE-eveille.png` (la même image, la lumière filtrant
par la jointure et la serrure), sur fond transparent. Même atelier que le
Coffret du Souk : aucun modèle ni texture externes.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

import atelier
from atelier import (GB, JB, JOINT, SB, GEMME, fil, lampe, matiere, medaillon, objet, or_vieilli, pave, rampe, rivet, scene, tore)

GENRE = sys.argv[1]; SORTIE = Path(sys.argv[2])
LARGEUR = int(sys.argv[3]) if len(sys.argv) > 3 else 640
ECH = int(sys.argv[4]) if len(sys.argv) > 4 else 96

METAL_OR = ((1, .66, .22), (.5, .24, .05)); FILET_OR = ((1, .76, .34), (.62, .32, .08))
ARGENT = ((.86, .92, 1), (.3, .36, .44)); FILET_ARGENT = ((.95, .98, 1), (.42, .48, .56))
FER = ((.3, .29, .28), (.085, .08, .078))
# Panneaux (trois tons), ferrures, filets, gemme, lumière, ornements.
GENRES = {
    'bronze': dict(bois=((.05, .02, .008), (.25, .105, .036), (.42, .2, .075)), metal=FER, filet=((.42, .4, .38), (.13, .12, .115)), serrure=METAL_OR, gemme=(1, .3, .02), feu=(1, .32, .04), sangles=2, coins=False),
    'argent': dict(bois=((.008, .016, .035), (.03, .065, .125), (.07, .14, .24)), metal=ARGENT, filet=FILET_ARGENT, serrure=ARGENT, gemme=(.02, .3, 1), feu=(.16, .5, 1), sangles=2, coins=True),
    'or': dict(bois=((.055, .003, .003), (.24, .012, .009), (.42, .035, .02)), metal=METAL_OR, filet=FILET_OR, serrure=METAL_OR, gemme=(1, .02, .02), feu=(1, .42, .05), sangles=3, coins=True, faitage=True),
    'royal': dict(bois=((.002, .02, .05), (.006, .085, .19), (.02, .2, .36)), metal=METAL_OR, filet=FILET_OR, serrure=METAL_OR, gemme=(.02, .62, 1), feu=(.1, .62, 1), sangles=2, coins=True, medaillon=True, pieds=True),
    'legende': dict(bois=((.018, .003, .045), (.085, .014, .2), (.2, .05, .42)), metal=METAL_OR, filet=FILET_OR, serrure=METAL_OR, gemme=(.55, .05, 1), feu=(.58, .16, 1), sangles=2, coins=True, cristaux=True, pieds=True),
}
G = GENRES[GENRE]

def bois(teintes):
    m, N, K, b = matiere('panneau')
    c = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 9, 9)
    inf = N.new('ShaderNodeObjectInfo'); dec = N.new('ShaderNodeVectorMath'); dec.operation = 'ADD'
    ech = N.new('ShaderNodeVectorMath'); ech.operation = 'SCALE'; ech.inputs[0].default_value = (7, 3, 5)
    K.new(inf.outputs['Random'], ech.inputs['Scale']); K.new(c.outputs['Object'], dec.inputs[0]); K.new(ech.outputs[0], dec.inputs[1]); K.new(dec.outputs[0], mp.inputs[0])
    g = N.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.8; g.inputs['Detail'].default_value = 8; g.inputs['Distortion'].default_value = .8; K.new(mp.outputs[0], g.inputs[0])
    s, t, h = teintes
    r = rampe(N, [(.3, s), (.48, t), (.64, h), (.8, t)]); K.new(g.outputs[0], r.inputs[0]); K.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .4; b.inputs['Coat Weight'].default_value = .55; b.inputs['Coat Roughness'].default_value = .2
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .4; bp.inputs['Distance'].default_value = .03; K.new(g.outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    return m

BOIS = bois(G['bois'])
METAL = or_vieilli('metal', *G['metal'], .3 if GENRE != 'bronze' else .42, .14)
FILET = or_vieilli('filet-genre', *G['filet'], .24, .05); atelier.FILET = FILET
SERRURE = or_vieilli('serrure', *G['serrure'], .26, .06)
for noeud, force in ((GB, .28), (JB, 0), (SB, .5)):
    noeud.inputs['Emission Color'].default_value = (*(G['gemme'] if noeud is GB else G['feu']), 1); noeud.inputs['Emission Strength'].default_value = force
GB.inputs['Base Color'].default_value = (*G['gemme'], 1); SB.inputs['Base Color'].default_value = (*G['feu'], 1)

# Trapu : à cent pixels de large, ce sont la masse et le bombé qui se lisent.
L, P, H = 2.7, 1.85, 1.08
FLECHE = .62
RAYON = ((P / 2) ** 2 + FLECHE ** 2) / (2 * FLECHE)
JEU = .1                                                # le jour sous le couvercle, d'où filtre la lumière
Z0 = H + JEU + .08 + FLECHE - RAYON
DEMI = math.asin(P / 2 / RAYON)

def arc(a, r=0, x=0): return Vector((x, math.sin(a) * (RAYON + r), Z0 + math.cos(a) * (RAYON + r)))
def bande_arc(x0, x1, a0, a1, r0, r1, mat, pas=28, biseau=.02):
    v, f = [], []
    for i in range(pas + 1):
        a = a0 + (a1 - a0) * i / pas
        v += [arc(a, r0, x0), arc(a, r0, x1), arc(a, r1, x1), arc(a, r1, x0)]
        if i: k = (i - 1) * 4; f += [(k + j, k + (j + 1) % 4, k + 4 + (j + 1) % 4, k + 4 + j) for j in range(4)]
    f += [(3, 2, 1, 0), tuple(pas * 4 + j for j in range(4))]
    return objet('arc', v, f, mat, biseau)

# ── Le corps : quatre planches épaisses entre deux cadres ───────────────────
for i in range(4):
    z0, z1 = .12 + (H - .12) * i / 4, .12 + (H - .12) * (i + 1) / 4
    pave(-L / 2, L / 2, -P / 2, P / 2, z0 + .009, z1 - .009, BOIS, .034)
e = .09
pave(-L / 2 - e, L / 2 + e, -P / 2 - e, P / 2 + e, 0, .2, METAL, .04)
pave(-L / 2 - .06, L / 2 + .06, -P / 2 - .06, P / 2 + .06, H - .14, H, METAL, .028)
pave(-L / 2 + .02, L / 2 - .02, -P / 2 + .02, P / 2 - .02, H, H + JEU + .06, JOINT, 0)
# ── Le couvercle bombé ──────────────────────────────────────────────────────
douves = 7
for i in range(douves):
    a0, a1 = -DEMI + 2 * DEMI * i / douves, -DEMI + 2 * DEMI * (i + 1) / douves
    bande_arc(-L / 2, L / 2, a0 + .007, a1 - .007, -.16, 0, BOIS, 6, .03)
for s in (-1, 1):
    n = 40; v = [arc(-DEMI + 2 * DEMI * i / n, -.03, s * (L / 2 - .05)) for i in range(n + 1)]
    v += [p + Vector((s * .05, 0, 0)) for p in v]; m = n + 1
    objet('joue', v, [tuple(range(m)), tuple(reversed(range(m, 2 * m)))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)], BOIS, 0, lisse=False)
z0, z1 = H + JEU, H + JEU + .18
pave(-L / 2 - .08, L / 2 + .08, -P / 2 - .08, -P / 2 + .1, z0, z1, METAL, .03); pave(-L / 2 - .08, L / 2 + .08, P / 2 - .1, P / 2 + .08, z0, z1, METAL, .03)
for s in (-1, 1): pave(min(s * (L / 2 + .08), s * (L / 2 - .08)), max(s * (L / 2 + .08), s * (L / 2 - .08)), -P / 2 + .1, P / 2 - .1, z0, z1, METAL, .03)

# ── Sangles : larges, rivetées, du sol au faîte ─────────────────────────────
axes = [(-.78, .15), (.78, .15), (-L / 2 + .06, .13), (L / 2 - .06, .13)]
if G['sangles'] == 3: axes.append((0, .17))
for xc, dl in axes:
    bande_arc(xc - dl, xc + dl, -DEMI - .01, DEMI + .01, -.03, .075, METAL)
    for s in (-1, 1): bande_arc(xc + s * dl - .028, xc + s * dl + .028, -DEMI - .01, DEMI + .01, -.03, .11, FILET)
    pave(xc - dl, xc + dl, -P / 2 - .075, -P / 2 + .02, .18, H - .1, METAL, .02)
    for s in (-1, 1): pave(xc + s * dl - .028, xc + s * dl + .028, -P / 2 - .11, -P / 2 + .02, .18, H - .1, FILET, .018)
    for k in range(7): a = -DEMI * .9 + 2 * DEMI * .9 * k / 6; rivet(arc(a, .075, xc), arc(a, 1) - arc(a, 0), .056)
    for z in (.36, .62): rivet(Vector((xc, -P / 2 - .075, z)), Vector((0, -1, 0)), .056)
# Les flancs : deux montants, et la poignée tombante.
for s in (-1, 1):
    x = s * (L / 2)
    for yc in (-P / 2 + .12, P / 2 - .12, ): pave(min(x, x + s * .08), max(x, x + s * .08), yc - .13, yc + .13, .18, H - .1, METAL, .02)
    fil([(x + s * (.06 + .07 * math.sin(t / 24 * math.pi)), -.3 + .6 * t / 24, .72 - .24 * math.sin(t / 24 * math.pi)) for t in range(25)], .045, FILET)
    for y in (-.3, .3): rivet(Vector((x + s * .03, y, .74)), Vector((s, 0, 0)), .09)
if G['coins']:
    for sx in (-1, 1):
        for z0, z1 in ((0, .42), (H - .32, H + .02)):
            x = sx * L / 2; pave(min(x + sx * .115, x - sx * .3), max(x + sx * .115, x - sx * .3), -P / 2 - .13, -P / 2 + .3, z0, z1, METAL, .045)
            rivet(Vector((x - sx * .1, -P / 2 - .13, (z0 + z1) / 2)), Vector((0, -1, 0)), .07)
if G.get('pieds'):
    for sx in (-1, 1):
        for sy in (-1, 1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.2, location=(sx * (L / 2 - .08), sy * (P / 2 - .08), -.08)); o = bpy.context.object; o.data.materials.append(FILET); bpy.ops.object.shade_smooth(); o.scale = (1, 1, .85)
if G.get('faitage'):
    # Une crête de fleurons d'or le long du faîte.
    bande_arc(-L / 2, L / 2, -.1, .1, 0, .13, METAL)
    for k in range(5): rivet(Vector((-1.08 + k * .54, 0, arc(0, .16).z)), Vector((0, 0, 1)), .13 if k != 2 else .19)

# ── La serrure : un grand écu et sa pierre ──────────────────────────────────
F = Matrix.Translation((0, -P / 2 - .08, H - .06)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
def ecu(t, z0, z1, mat, bis):
    pts = []
    for i in range(64):
        u = 2 * math.pi * i / 64; r = t * (1 + .1 * math.cos(4 * u)); y = r * math.sin(u) * 1.12
        pts.append((r * math.cos(u) * (1 if y > 0 else 1 + .28 * y / t), y))
    n = 64; o = objet('ecu', [(x, y, z) for z in (z0, z1) for x, y in pts], [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, bis); o.matrix_world = F
    fil([(x * .92, y * .92, z1) for x, y in pts], .02, SERRURE, True, F)
ecu(.42, 0, .12, SERRURE, .03); ecu(.29, .06, .16, BOIS, .012)
tore(.2, .036, F @ Matrix.Translation((0, 0, .17)), SERRURE)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.185); g = bpy.context.object; g.data.materials.append(GEMME); g.matrix_world = F @ Matrix.Translation((0, 0, .16)) @ Matrix.Diagonal((1, 1, .75, 1))
for t in range(4): a = math.pi / 4 + t * math.pi / 2; rivet(F @ Vector((math.cos(a) * .31, math.sin(a) * .33, .12)), Vector((0, -1, 0)), .036)

if G.get('medaillon'):
    a = -.52
    medaillon(Matrix.Translation(arc(a, -.03)) @ Matrix.Rotation(-a, 4, 'X') @ Matrix.Diagonal((.95, .95, 1.3, 1)))
if G.get('cristaux'):
    # Des améthystes percent le couvercle, comme si le butin poussait dessous.
    import random; h = random.Random(7)
    for x, a, t, inc in ((0, -.12, .72, 0), (-.3, -.3, .5, -.35), (.32, -.22, .56, .32), (-.12, .3, .5, -.1), (.2, .32, .42, .25), (-.46, .04, .36, -.6), (.5, .1, .36, .6), (.08, -.5, .34, .1), (-.2, -.62, .24, -.3)):
        n = 6; r = t * .24; v = [(math.cos(k * math.pi / 3) * r * q, math.sin(k * math.pi / 3) * r * q, z) for q, z in ((.75, -.1), (1.08, t * .62)) for k in range(n)] + [(r * .2, 0, t)]
        o = objet('cristal', v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)] + [tuple(reversed(range(n)))], GEMME, .008, lisse=False)
        o.matrix_world = Matrix.Translation(arc(a, .02, x)) @ Matrix.Rotation(-a, 4, 'X') @ Matrix.Rotation(inc, 4, 'Y') @ Matrix.Rotation(h.random() * 3, 4, 'Z')

# ── Lumière, caméra, rendu ──────────────────────────────────────────────────
froid = GENRE in ('argent', 'royal', 'legende')
lampe((-3.4, 3.4, 4.6), (0, 0, 1), 1.5, 260, G['feu'] if froid else (1, .62, .28)); lampe((3.8, 2.9, 4.2), (0, 0, 1), 1.3, 190, (1, .7, .4))
lampe((-2.2, -4.8, 4.2), (0, 0, .7), 2.6, 330, (1, .88, .74)); lampe((4.6, -3, 1.8), (0, 0, .7), .8, 70, (.6, .72, 1), 2.6)
lampe((0, -.6, 6), (0, 0, 1), 1, 50, (1, .93, .82), 3)
w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.07, .055, .05, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); scene.collection.objects.link(cam); scene.camera = cam
cd.lens = 86 if G.get('cristaux') else 92; el, az = math.radians(27), math.radians(27); dist = 10; vise = Vector((-.02, 0, .98 if G.get('cristaux') else .82))
cam.location = vise + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist; cam.rotation_euler = (vise - cam.location).to_track_quat('-Z', 'Y').to_euler()
r = scene.render; r.engine = 'CYCLES'; r.film_transparent = True; r.resolution_x = LARGEUR; r.resolution_y = round(LARGEUR * .9)
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
scene.cycles.samples = ECH; scene.cycles.use_denoising = True; scene.cycles.max_bounces = 6; scene.cycles.device = 'CPU'
scene.view_settings.view_transform = 'Standard'; scene.view_settings.exposure = -.3
r.use_persistent_data = True
r.filepath = str(SORTIE / f'coffre-{GENRE}.png'); bpy.ops.render.render(write_still=True)
# L'éveil : la même scène, la lumière filtre par la jointure, la pierre s'allume.
JB.inputs['Emission Strength'].default_value = 9; GB.inputs['Emission Strength'].default_value = 1.9; SB.inputs['Emission Strength'].default_value = 5
fb = FILET.node_tree.nodes['Principled BSDF']; fb.inputs['Emission Color'].default_value = (*G['feu'], 1); fb.inputs['Emission Strength'].default_value = .3
r.filepath = str(SORTIE / f'coffre-{GENRE}-eveille.png'); bpy.ops.render.render(write_still=True)
