"""Construit la carte de hauteurs de la Nécropole des dalles pour le duel en 3D.

Usage : python3 tools/make-plateau-necropole-relief.py <illustration.jpg> <sortie.png>
Dépendances : numpy, pillow, scipy.
Affiche la plage `bas`/`haut` (fraction de la largeur de l'image) à reporter
dans `terrainModele` du thème `necropole-des-dalles`.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter

src, out = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB")
NX, NY = 640, 360                 # grille au format 16:9 de la peinture
W = 1.5                           # largeur de référence du plateau (unités)

# repères relevés sur la peinture réduite à 900×506
gx = np.linspace(0, 900, NX)[None, :].repeat(NY, 0)
gy = np.linspace(0, 506, NY)[:, None].repeat(NX, 1)

def rect(x0, y0, x1, y1):
    return (gx >= x0) & (gx <= x1) & (gy >= y0) & (gy <= y1)

h = np.zeros((NY, NX), np.float32)

# le Nil : la berge descend vers l'eau, la surface reste plane et basse
berge = np.clip((gy - 398) / 22, 0, 1)
h -= berge * 0.05

# le grand cercle de pierre : une dalle surélevée, son anneau gravé un peu plus haut
d = np.hypot(gx - 450, gy - 205)
h[d < 162] = 0.018
anneau = (d > 128) & (d < 158)
h[anneau] = 0.026
h[(d > 158) & (d < 162)] = 0.012

# les pyramides vues d'en haut : quatre faces jusqu'à la pointe
def pyramide(x0, y0, x1, y1, haut):
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    t = np.maximum(np.abs(gx - cx) / rx, np.abs(gy - cy) / ry)
    m = t < 1
    h[m] = np.maximum(h[m], (1 - t[m]) * haut)

pyramide(12, 10, 78, 78, 0.12)
pyramide(95, 12, 150, 68, 0.095)
pyramide(12, 98, 68, 154, 0.095)
pyramide(820, 10, 890, 82, 0.125)

# blocs épars et ruines des bords
for zone in [(170, 0, 310, 30), (620, 0, 770, 32), (860, 120, 900, 270), (0, 185, 25, 295)]:
    m = rect(*zone)
    h[m] = np.maximum(h[m], 0.014)

# roseaux et palmeraies au bord de l'eau
for cx, cy in [(30, 400), (120, 400), (260, 398), (300, 410), (610, 405), (830, 400), (880, 405)]:
    r = np.hypot(gx - cx, gy - cy)
    m = r < 24
    h[m] = np.maximum(h[m], (1 - r[m] / 24) * 0.03)

h = gaussian_filter(h, 0.9)

# grain de la pierre : relief léger tiré de la luminance (joints creusés)
lum = np.asarray(img.convert("L").resize((NX, NY)).filter(ImageFilter.GaussianBlur(1.0)), np.float32) / 255
grain = np.where(gy < 400, 0.012, 0.002)
pyr = (h > 0.03) & (gy < 160)
grain = np.where(pyr, 0.02, grain)
h = (h + (lum - 0.6) * grain).astype(np.float32)

lo, hi = float(h.min()), float(h.max())
Image.fromarray(np.round((h - lo) / (hi - lo) * 255).astype(np.uint8)).save(out)
print("relief", out, "bas", round(lo / W, 5), "haut", round(hi / W, 5))
