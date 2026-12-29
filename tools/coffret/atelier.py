"""Matières et outils communs aux rendus Blender du Souk (coffret, dos de carte)."""
import math

import bpy
from mathutils import Matrix, Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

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

SABLE, _n, _k, SB = matiere('sable'); SB.inputs['Base Color'].default_value = (1, .26, .02, 1); SB.inputs['Emission Color'].default_value = (1, .24, .012, 1); SB.inputs['Emission Strength'].default_value = .5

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

def lampe(pos, cible, taille, force, teinte, taille_y=None):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = force; d.color = teinte; d.size = taille
    if taille_y: d.shape = 'RECTANGLE'; d.size_y = taille_y
    o = bpy.data.objects.new('l', d); scene.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(cible) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()

def medaillon(M):
    """Le sablier du jeu dans son cadran d'or, posé par la matrice `M`."""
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
    def sable(pts):
        n = len(pts); o = objet('sable', [(x, y, z) for z in (.11, .134) for x, y in pts], [tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], SABLE, 0, lisse=False); o.matrix_world = M
    sable([(-.09, -.195), (.09, -.195), (.055, -.12), (0, -.085), (-.055, -.12)]); sable([(0, .02), (.05, .1), (-.05, .1)])
