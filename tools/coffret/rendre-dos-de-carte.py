#!/usr/bin/env python3
"""Rend le dos des cartes de l'ouverture, assorti au Coffret du Souk.

    pip install bpy
    python3 tools/coffret/rendre-dos-de-carte.py SORTIE.png [largeur] [échantillons]

Vue d'aplomb, au format exact d'une carte (176 × 238), sans marge : le cadre
n'est jamais rogné et le motif est centré.
"""
import math
import sys

import bpy
from mathutils import Matrix, Vector

from atelier import EMAIL, FILET, OR, fil, lampe, matiere, medaillon, pave, rampe, rivet, scene, tore

LARGEUR = int(sys.argv[2]) if len(sys.argv) > 2 else 704
ECH = int(sys.argv[3]) if len(sys.argv) > 3 else 96
X, Y = .88, 1.19                                        # demi-dimensions de la carte
A = math.pi

# Laque grenat, plus sombre vers les bords.
LAQUE, N, K, b = matiere('laque')
c = N.new('ShaderNodeTexCoord'); d = N.new('ShaderNodeVectorMath'); d.operation = 'LENGTH'; K.new(c.outputs['Object'], d.inputs[0])
r = rampe(N, [(.2, (.24, .014, .018)), (.8, (.1, .007, .011)), (1, (.045, .004, .007))]); K.new(d.outputs['Value'], r.inputs[0]); K.new(r.outputs[0], b.inputs['Base Color'])
b.inputs['Roughness'].default_value = .8
# Vus d'aplomb, la laque et l'émail refléteraient la lampe : on les rend mats, seul l'or brille.
e = EMAIL.node_tree.nodes['Principled BSDF']; e.inputs['Coat Weight'].default_value = 0; e.inputs['Base Color'].default_value = (.07, .007, .009, 1)
for m in (b, e): m.inputs['Specular IOR Level'].default_value = 0
BRONZE, _n, _k, b = matiere('bronze'); b.inputs['Base Color'].default_value = (.2, .055, .024, 1); b.inputs['Metallic'].default_value = .7; b.inputs['Roughness'].default_value = .5
pave(-X - .1, X + .1, -Y - .1, Y + .1, -.1, 0, LAQUE, 0)

def trait(points, rayon=.008, mat=FILET, ferme=True): fil([(x, y, .002) for x, y in points], rayon, mat, ferme)
def etoile(cx, cy, r, rayon=.007, mat=FILET):
    for t in (0, A / 4): trait([(cx + r * math.cos(t + k * A / 2), cy + r * math.sin(t + k * A / 2)) for k in range(4)], rayon, mat)

# Le treillis d'étoiles, ton sur ton.
PAS = .22
for i in range(-3, 4):
    for j in range(-5, 6):
        x, y = i * PAS, j * PAS
        if math.hypot(x, y) > .66: etoile(x, y, .085, .0032, BRONZE)

# Le cadre : une baguette d'or, un filet, des angles rentrants.
for s in (-1, 1):
    pave(min(s * X * 1.1, s * (X - .03)), max(s * X * 1.1, s * (X - .03)), -Y - .1, Y + .1, 0, .04, OR, .012)
    pave(-X + .03, X - .03, min(s * Y * 1.1, s * (Y - .03)), max(s * Y * 1.1, s * (Y - .03)), 0, .04, OR, .012)
def cadre(m, e):
    x, y = X - m, Y - m; p = []
    for sx, sy, a0 in ((1, 1, -A / 2), (-1, 1, 0), (-1, -1, A / 2), (1, -1, A)):
        p += [(sx * x + e * math.cos(a0 - k * A / 24), sy * y + e * math.sin(a0 - k * A / 24)) for k in range(13)]
    return p
trait(cadre(.095, .13), .0095); trait(cadre(.122, .13), .0045)
for sx in (-1, 1):
    for sy in (-1, 1): etoile(sx * (X - .118), sy * (Y - .118), .05, .006); rivet(Vector((sx * (X - .118), sy * (Y - .118), .004)), Vector((0, 0, 1)), .018)

# Le médaillon et son étoile à seize pointes.
for t in range(4): trait([(.66 * math.cos(t * A / 8 + k * A / 2), .66 * math.sin(t * A / 8 + k * A / 2)) for k in range(4)], .0105)
tore(.665, .009, Matrix.Translation((0, 0, .004)), FILET)
medaillon(Matrix.Scale(.9, 4))

# En haut et en bas : une palmette et ses volutes, en miroir.
for sy in (-1, 1):
    etoile(0, sy * .86, .1, .0085); rivet(Vector((0, sy * .86, .004)), Vector((0, 0, 1)), .032)
    for sx in (-1, 1):
        trait([(sx * (.13 + .3 * t / 30), sy * (.86 + .055 * math.sin(t / 30 * 2 * A))) for t in range(31)], .008, FILET, False)
        trait([(sx * (.43 + .085 * math.sin(k * .24) * (1 - k / 40)), sy * (.775 + .085 * math.cos(k * .24) * (1 - k / 40))) for k in range(34)], .008, FILET, False)
        for t, h in ((.21, 1), (.33, -1)): trait([(sx * t, sy * (.86 + h * .02)), (sx * (t + .02), sy * (.86 + h * .075)), (sx * (t + .075), sy * (.86 + h * .095)), (sx * (t + .055), sy * (.86 + h * .035))], .006)

lampe((-.5, .8, 5), (0, 0, 0), 3.6, 58, (1, .74, .44))
lampe((-3.4, 3.2, 2.1), (0, 0, 0), 1.6, 130, (1, .66, .34)); lampe((3.6, 2.6, 2.2), (0, 0, 0), 1.6, 75, (1, .6, .3))
lampe((-.6, -4.2, 2.2), (0, 0, 0), 2.2, 80, (1, .7, .44)); lampe((3.4, -2.4, 1.6), (0, 0, 0), 1, 22, (.7, .76, 1))
w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .026, .014, 1)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); scene.collection.objects.link(cam); scene.camera = cam
cam.location = (0, 0, 6); cd.type = 'ORTHO'; cd.ortho_scale = 2 * Y
r = scene.render; r.engine = 'CYCLES'; r.resolution_x = LARGEUR; r.resolution_y = round(LARGEUR * 238 / 176); r.image_settings.file_format = 'PNG'
scene.cycles.samples = ECH; scene.cycles.use_denoising = True; scene.cycles.max_bounces = 5; scene.cycles.device = 'CPU'
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Punchy'; scene.view_settings.exposure = .45
r.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
