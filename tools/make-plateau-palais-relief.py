"""Construit le relief du Palais du Pharaon (GLB texturé + carte de hauteurs du duel).

Usage : python3 tools/make-plateau-palais-relief.py <illustration.jpg> <sortie.glb> [public/plateau-palais-du-pharaon-relief.png]
Dépendances : numpy, pillow, scipy, trimesh."""
import sys
import numpy as np
import trimesh
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB")
W, H = img.size
NX, NY = 480, 320          # résolution de la grille
SX, SZ = 1.5, 1.0          # dimensions du plateau (unités)

# coordonnées des zones exprimées sur une base 900x600
gx = np.linspace(0, 900, NX)[None, :].repeat(NY, 0)
gy = np.linspace(0, 600, NY)[:, None].repeat(NX, 1)

def rect(x0, y0, x1, y1):
    return (gx >= x0) & (gx <= x1) & (gy >= y0) & (gy <= y1)

def smooth(mask, r=2):
    m = Image.fromarray((mask * 255).astype(np.uint8)).resize((NX, NY)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(m, dtype=np.float32) / 255

h = np.zeros((NY, NX), np.float32)
# berges extérieures et canaux d'eau
h += 0.03
water = rect(55, 95, 150, 600) | rect(750, 95, 845, 600)
h[water] = -0.035
# bordures du dallage
h[rect(150, 110, 185, 600) | rect(715, 110, 750, 600)] = 0.045
# façade du temple et palier haut
h[gy < 95] = 0.09
cols = np.zeros_like(h, bool)
for cx in (180, 350, 545, 700):
    cols |= rect(cx - 25, 0, cx + 25, 95)
h[cols] = 0.22
# marches hautes (montent vers le temple)
st = rect(385, 95, 505, 185)
h[st] = np.maximum(h[st], np.floor((185 - gy[st]) / 15) * 0.012)
# marches basses (descendent vers le joueur)
sb = rect(380, 490, 525, 600)
h[sb] = -np.floor((gy[sb] - 490) / 18) * 0.008
# socles des sphinx
plinths = [(215, 100, 300, 260), (595, 100, 680, 265), (155, 385, 285, 600), (615, 385, 745, 600)]
plinth_mask = np.zeros_like(h, bool)
for p in plinths:
    m = rect(*p)
    plinth_mask |= m
    h[m] = 0.05
# piédestaux des braseros
braz = np.zeros_like(h, bool)
for cx, cy in ((168, 298), (730, 298)):
    d = np.hypot(gx - cx, gy - cy)
    braz |= d < 42
    h[d < 48] = np.maximum(h[d < 48], 0.05)
    ring = (d > 28) & (d < 40)
    h[ring] = 0.11
    h[d <= 28] = 0.085

from scipy.ndimage import gaussian_filter
h = gaussian_filter(h, 0.8)

# relief issu de la luminance : fort sur les statues, léger sur le dallage
lum = np.asarray(img.convert("L").resize((NX, NY)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
w = np.full_like(h, 0.012)
w[water] = 0.004
statue = smooth(plinth_mask.astype(np.float32), 3)
w += statue * 0.09
w += smooth(braz.astype(np.float32), 2) * 0.03
h = h + (lum - 0.35) * w
h = h.astype(np.float32)

# --- surface supérieure ---
xs = np.linspace(-SX / 2, SX / 2, NX)
zs = np.linspace(-SZ / 2, SZ / 2, NY)
X, Z = np.meshgrid(xs, zs)
top_v = np.stack([X, h, Z], -1).reshape(-1, 3)
u = np.linspace(0, 1, NX)
v = np.linspace(1, 0, NY)
U, V = np.meshgrid(u, v)
top_uv = np.stack([U, V], -1).reshape(-1, 2)
idx = np.arange(NX * NY).reshape(NY, NX)
a, b, c, d = idx[:-1, :-1], idx[:-1, 1:], idx[1:, :-1], idx[1:, 1:]
faces = np.concatenate([np.stack([a, c, b], -1).reshape(-1, 3), np.stack([b, c, d], -1).reshape(-1, 3)])
tex = img
mat = trimesh.visual.material.PBRMaterial(baseColorTexture=tex, metallicFactor=0.0, roughnessFactor=0.85)
top = trimesh.Trimesh(top_v, faces, visual=trimesh.visual.TextureVisuals(uv=top_uv, material=mat), process=False)

# --- socle : bords verticaux + fond, couleur pierre sombre ---
base_y = -0.08
edge = np.concatenate([idx[0, :], idx[:, -1], idx[-1, ::-1], idx[::-1, 0]])
ring_top = top_v[edge]
ring_bot = ring_top.copy(); ring_bot[:, 1] = base_y
n = len(edge)
sv = np.concatenate([ring_top, ring_bot])
sf = []
for i in range(n):
    j = (i + 1) % n
    sf += [[i, n + i, j], [j, n + i, n + j]]
bottom_c = np.array([[0, base_y, 0]])
sv = np.concatenate([sv, bottom_c])
ci = len(sv) - 1
for i in range(n):
    j = (i + 1) % n
    sf.append([n + j, n + i, ci])
side = trimesh.Trimesh(sv, np.array(sf), process=False)
side.visual = trimesh.visual.ColorVisuals(side, face_colors=[58, 46, 36, 255])

scene = trimesh.Scene()
scene.add_geometry(top, node_name="plateau_surface")
scene.add_geometry(side, node_name="plateau_socle")
scene.export(out)
print("ok", len(top_v), len(faces))

# carte de hauteurs pour le moteur du duel (0-255 + plage dans les unités du plateau)
if len(sys.argv) > 3:
    lo, hi = float(h.min()), float(h.max())
    Image.fromarray(np.round((h - lo) / (hi - lo) * 255).astype(np.uint8)).save(sys.argv[3])
    print("relief", sys.argv[3], round(lo / SX, 5), round(hi / SX, 5))
