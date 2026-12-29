#!/usr/bin/env python3
"""Modélise et rend le coffre de pièces du duel (Blender Cycles, sans interface).

    pip install bpy pillow                           # Blender en module Python
    python3 tools/coffret/rendre-coffre-de-pieces.py SORTIE [largeur] [échantillons] [états]

Écrit `SORTIE/coffre-pieces-ETAT.webp` sur fond transparent, un par état :
ferme (rien à prendre), peu, plein et comble (le butin déborde). Le coffre se
lit entre 20 et 45 pixels : masse trapue, ferrures larges, pièces trop grandes
pour être vraies. Même atelier que le Coffret du Souk, aucun modèle externe.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from PIL import Image

import atelier
from atelier import JB, JOINT, lampe, matiere, objet, or_vieilli, pave, rampe, rivet, scene

SORTIE = Path(sys.argv[1])
LARGEUR = int(sys.argv[2]) if len(sys.argv) > 2 else 256
ECH = int(sys.argv[3]) if len(sys.argv) > 3 else 96
ETATS = sys.argv[4].split(',') if len(sys.argv) > 4 else ['ferme', 'peu', 'plein', 'comble']


def bois():
    m, N, K, b = matiere('acajou')
    c = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 7, 7)
    g = N.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.7; g.inputs['Detail'].default_value = 6; g.inputs['Distortion'].default_value = .7
    K.new(c.outputs['Object'], mp.inputs[0]); K.new(mp.outputs[0], g.inputs[0])
    r = rampe(N, [(.3, (.075, .016, .006)), (.5, (.26, .062, .02)), (.68, (.44, .13, .042))]); K.new(g.outputs[0], r.inputs[0]); K.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .38; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .2
    return m


BOIS = bois()
METAL = or_vieilli('ferrure', (1, .7, .26), (.72, .37, .08), .34, .08)
FILET = or_vieilli('filet-clair', (1, .8, .4), (.7, .4, .12), .22, .04); atelier.FILET = FILET
PIECE = or_vieilli('piece', (1, .74, .2), (.85, .46, .07), .24, .02)
_p = PIECE.node_tree.nodes['Principled BSDF']; _p.inputs['Emission Color'].default_value = (1, .5, .06, 1); _p.inputs['Emission Strength'].default_value = .1
VELOURS, _n, _k, vb = matiere('velours'); vb.inputs['Base Color'].default_value = (.16, .01, .012, 1); vb.inputs['Roughness'].default_value = .85
NOIR, _n, _k, nb = matiere('noir'); nb.inputs['Base Color'].default_value = (.006, .003, .002, 1); nb.inputs['Roughness'].default_value = .6
RUBIS, _n, _k, rb = matiere('rubis'); rb.inputs['Base Color'].default_value = (.85, .01, .03, 1); rb.inputs['Roughness'].default_value = .06; rb.inputs['Coat Weight'].default_value = 1; rb.inputs['Emission Color'].default_value = (1, .02, .04, 1); rb.inputs['Emission Strength'].default_value = .35

L, P, H, E = 2.6, 1.7, 1.12, .13
FLECHE = .62
RAYON = ((P / 2) ** 2 + FLECHE ** 2) / (2 * FLECHE)
DEMI = math.asin(P / 2 / RAYON)


def corps():
    # Une cuve : quatre parois et un fond, le butin repose dedans.
    for i in range(3):
        z0, z1 = .1 + (H - .1) * i / 3, .1 + (H - .1) * (i + 1) / 3
        pave(-L / 2, L / 2, -P / 2, -P / 2 + E, z0 + .012, z1 - .012, BOIS, .035)
        for s in (-1, 1): pave(min(s * L / 2, s * (L / 2 - E)), max(s * L / 2, s * (L / 2 - E)), -P / 2, P / 2, z0 + .012, z1 - .012, BOIS, .035)
    pave(-L / 2, L / 2, P / 2 - E, P / 2, .1, H, BOIS, .03); pave(-L / 2 + .05, L / 2 - .05, -P / 2 + .05, P / 2 - .05, .05, .5, NOIR, 0)
    pave(-L / 2 - .09, L / 2 + .09, -P / 2 - .09, P / 2 + .09, 0, .2, METAL, .045)
    for y0, y1 in ((-P / 2 - .08, -P / 2 + E + .03), (P / 2 - E - .03, P / 2 + .08)): pave(-L / 2 - .08, L / 2 + .08, y0, y1, H - .16, H + .02, METAL, .035)
    for s in (-1, 1): pave(min(s * (L / 2 + .08), s * (L / 2 - E - .03)), max(s * (L / 2 + .08), s * (L / 2 - E - .03)), -P / 2, P / 2, H - .16, H + .02, METAL, .035)
    for x in (-.72, .72):
        pave(x - .17, x + .17, -P / 2 - .1, -P / 2 + .02, .1, H - .05, METAL, .03)
        for z in (.36, .72): rivet(Vector((x, -P / 2 - .1, z)), Vector((0, -1, 0)), .085)
    for sx in (-1, 1):
        x = sx * L / 2
        for z0, z1 in ((-.02, .42), (H - .38, H + .04)): pave(min(x + sx * .13, x - sx * .28), max(x + sx * .13, x - sx * .28), -P / 2 - .14, -P / 2 + .28, z0, z1, METAL, .055)
        pave(min(x, x + sx * .1), max(x, x + sx * .1), P / 2 - .3, P / 2 + .02, .1, H - .05, METAL, .03)


def couvercle(ouverture):
    """Le bombé, construit autour de sa charnière puis basculé en arrière."""
    avant = set(scene.collection.objects)
    zc = H + .1 + FLECHE - RAYON
    def arc(a, r=0, x=0): return Vector((x, math.sin(a) * (RAYON + r), zc + math.cos(a) * (RAYON + r)))
    def bande(x0, x1, a0, a1, r0, r1, mat, pas=24, biseau=.025):
        v, f = [], []
        for i in range(pas + 1):
            a = a0 + (a1 - a0) * i / pas; v += [arc(a, r0, x0), arc(a, r0, x1), arc(a, r1, x1), arc(a, r1, x0)]
            if i: k = (i - 1) * 4; f += [(k + j, k + (j + 1) % 4, k + 4 + (j + 1) % 4, k + 4 + j) for j in range(4)]
        objet('arc', v, f + [(3, 2, 1, 0), tuple(pas * 4 + j for j in range(4))], mat, biseau)
    for i in range(5):
        a0, a1 = -DEMI + 2 * DEMI * i / 5, -DEMI + 2 * DEMI * (i + 1) / 5
        bande(-L / 2, L / 2, a0 + .01, a1 - .01, -.1, 0, BOIS, 8, .03)
    bande(-L / 2 + .06, L / 2 - .06, -DEMI + .03, DEMI - .03, -.14, -.1, VELOURS, biseau=0)
    for s in (-1, 1):
        n = 32; v = [arc(-DEMI + 2 * DEMI * i / n, -.03, s * (L / 2 - .1)) for i in range(n + 1)]; m = n + 1
        v += [p + Vector((s * .1, 0, 0)) for p in v]
        objet('joue', v, [tuple(range(m)), tuple(reversed(range(m, 2 * m)))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)], BOIS, 0, lisse=False)
        bande(min(s * (L / 2 + .07), s * (L / 2 - .17)), max(s * (L / 2 + .07), s * (L / 2 - .17)), -DEMI, DEMI, -.17, .08, METAL)
    for x in (-.72, .72):
        bande(x - .17, x + .17, -DEMI, DEMI, -.16, .08, METAL)
        for k in range(5): a = -DEMI * .8 + DEMI * 1.6 * k / 4; rivet(arc(a, .08, x), arc(a, 1) - arc(a, 0), .08)
    for y0, y1 in ((-P / 2 - .09, -P / 2 + .12), (P / 2 - .12, P / 2 + .09)): pave(-L / 2 - .09, L / 2 + .09, y0, y1, H + .06, H + .26, METAL, .04)
    # Le moraillon et son rubis, au milieu du bord avant.
    pave(-.27, .27, -P / 2 - .2, -P / 2, H - .28, H + .34, FILET, .07)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.17, location=(0, -P / 2 - .2, H + .04)); o = bpy.context.object; o.scale = (1, .6, 1.15); o.data.materials.append(RUBIS)
    bpy.context.view_layer.update()
    charniere = Matrix.Translation((0, P / 2 + .02, H + .05))
    M = charniere @ Matrix.Rotation(-ouverture, 4, 'X') @ charniere.inverted()
    for o in set(scene.collection.objects) - avant: o.matrix_world = M @ o.matrix_world


def piece(p, n, r=.3, tour=0):
    """Une pièce : tranche épaisse, listel, et le losange frappé au centre."""
    M = Matrix.Translation(p) @ Vector((0, 0, 1)).rotation_difference(Vector(n).normalized()).to_matrix().to_4x4() @ Matrix.Rotation(tour, 4, 'Z')
    s = 40; prof = [(0, -.035), (r, -.035), (r, .035), (r * .8, .035), (r * .76, .015), (0, .015)]
    v = [(math.cos(2 * math.pi * i / s) * q, math.sin(2 * math.pi * i / s) * q, z) for q, z in prof[1:-1] for i in range(s)]
    k = len(prof) - 2
    f = [tuple(reversed(range(s))), tuple(range((k - 1) * s, k * s))] + [(j * s + i, j * s + (i + 1) % s, (j + 1) * s + (i + 1) % s, (j + 1) * s + i) for j in range(k - 1) for i in range(s)]
    objet('piece', v, f, PIECE, .008, 2).matrix_world = M
    q = r * .36; objet('frappe', [(q, 0, .012), (0, q * 1.3, .012), (-q, 0, .012), (0, -q * 1.3, .012), (0, 0, .055)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], PIECE, 0, lisse=False).matrix_world = M


def butin(etat):
    """Un dôme plein, couvert de pièces couchées en écailles."""
    haut, bord = {'peu': (.22, -.16), 'plein': (.5, -.02), 'comble': (.78, .06)}[etat]
    a, b = L / 2 - E - .02, P / 2 - E - .02; h = random.Random(11)
    def z(x, y): return H + bord + haut * max(0, 1 - (x / a) ** 2 * .9 - (y / b) ** 2 * .75) ** .8
    n = 28; pts = [(-a + 2 * a * i / n, -b + 2 * b * j / n) for j in range(n + 1) for i in range(n + 1)]
    objet('tas', [(x, y, z(x, y) - .05) for x, y in pts], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], PIECE, 0)
    for j in range(7):
        for i in range(9):
            x = -a + .14 + (2 * a - .28) * (i + (j % 2) * .5) / 8.5 + h.uniform(-.06, .06); y = b - .1 - (2 * b - .12) * j / 6 + h.uniform(-.05, .05)
            d = .03; pente = Vector((-(z(x + d, y) - z(x - d, y)) / (2 * d), -(z(x, y + d) - z(x, y - d)) / (2 * d), 1.3))
            piece((x, y, z(x, y) + h.uniform(-.01, .05)), pente + Vector((h.uniform(-.4, .4), h.uniform(-.55, .15), 0)), .27, h.uniform(0, 3))
    if etat != 'peu':   # Deux pièces dressées face au joueur : elles signent le tas.
        piece((-.34, -.18, z(-.34, -.18) + .2), (-.1, -1, .5), .34, .1); piece((.42, -.05, z(.42, -.05) + .17), (.25, -1, .62), .33, .2)
    if etat == 'comble':
        for x, inc in ((-.98, -.25), (.32, .1), (1.0, .2)): piece((x, -P / 2 - .13, H + .02), (inc, -1, .55), .3, h.uniform(0, 3))
        for x, y, zz, nrm in ((-1.12, -P / 2 - .42, .06, (.1, -.25, 1)), (-.72, -P / 2 - .6, .05, (0, -.1, 1)), (-.86, -P / 2 - .4, .17, (.2, -.6, 1)), (1.05, -P / 2 - .45, .05, (0, -.2, 1)), (1.3, -P / 2 - .3, .28, (.5, -1, .5))): piece((x, y, zz), nrm, .32, h.uniform(0, 3))
        for x, y, r in ((.02, -.34, .2), (-.78, -.3, .15)):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x, y, z(x, y) + .12)); bpy.context.object.data.materials.append(RUBIS)


def rendre(etat):
    for o in list(scene.collection.objects):
        if o != cam: bpy.data.objects.remove(o, do_unlink=True)
    ouvert = etat != 'ferme'
    corps(); couvercle(math.radians(118) if ouvert else 0)
    if ouvert: butin(etat)
    lampe((-3.2, 3, 5.4), (0, 0, 1.2), 1.6, 300, (1, .66, .32)); lampe((3.8, 2.4, 4.6), (0, 0, 1), 1.4, 200, (1, .72, .42))
    lampe((-2.4, -5, 4.6), (0, 0, .9), 2.6, 520, (1, .92, .8)); lampe((4.6, -3.4, 2.2), (0, 0, .8), 1, 130, (.75, .84, 1), 2.6); lampe((0, -1.4, 6.5), (0, 0, 1), 1.2, 170, (1, .93, .8))
    if ouvert: lampe((0, -.35, H + 1.35), (0, .4, H), .8, 26, (1, .62, .16))   # L'or éclaire le velours.
    vise = Vector((0, .12, 1.2 if ouvert else .84)); el, az = math.radians(25), math.radians(20)
    cam.data.ortho_scale = 5 if ouvert else 4.2
    cam.location = vise + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * 12
    cam.rotation_euler = (vise - cam.location).to_track_quat('-Z', 'Y').to_euler()
    brut = SORTIE / f'.{etat}.png'; scene.render.filepath = str(brut); bpy.ops.render.render(write_still=True)
    # Le sujet remplit le carré, posé au bas : à 25 pixels, chaque marge coûte.
    img = Image.open(brut).convert('RGBA'); img = img.crop(img.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox())
    k = min(LARGEUR / img.width, LARGEUR / img.height); img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    carre = Image.new('RGBA', (LARGEUR, LARGEUR)); carre.paste(img, ((LARGEUR - img.width) // 2, LARGEUR - img.height))
    carre.save(SORTIE / f'coffre-pieces-{etat}.webp', quality=88, method=6); brut.unlink()


SORTIE.mkdir(parents=True, exist_ok=True)
w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.16, .12, .1, 1)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; scene.collection.objects.link(cam); scene.camera = cam
r = scene.render; r.engine = 'CYCLES'; r.film_transparent = True; r.resolution_x = r.resolution_y = round(LARGEUR * 1.8)
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
scene.cycles.samples = ECH; scene.cycles.use_denoising = True; scene.cycles.max_bounces = 5; scene.cycles.device = 'CPU'
scene.view_settings.view_transform = 'Standard'; scene.view_settings.exposure = -.1
for etat in ETATS: rendre(etat)
